import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { clearSession, getSessionUser, registerUser, signInUser } from './auth.js'
import { getAdminCookie, getAdminStatus, isAdminUnlocked, unlockAdmin } from './admin.js'
import {
  getProfileSettings,
  insertFinanceTransactions,
  insertTasks,
  listFinanceTransactions,
  listTasks,
  setTaskDone,
  upsertProfileSettings,
} from './db.js'
import { classifyGeminiError, parseFinanceWithGemini } from './finance.js'
import { parseTasksWithGemini } from './tasks.js'
import type { FinanceTransaction, Task } from './types.js'

type FinanceTransactionInput = {
  amount?: unknown
  category?: unknown
  date?: unknown
  label?: unknown
  type?: unknown
}

type TaskInput = {
  dueDate?: unknown
  title?: unknown
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distPath = path.join(__dirname, '..', 'dist')

function readToken(req: express.Request) {
  const header = req.headers.authorization

  if (header?.startsWith('Bearer ')) {
    return header.slice('Bearer '.length)
  }

  return typeof req.body?.token === 'string' ? req.body.token : null
}

function generateId() {
  return crypto.randomUUID()
}

async function requireUser(req: express.Request, res: express.Response) {
  const user = await getSessionUser(readToken(req))

  if (!user) {
    res.status(401).json({ error: 'unauthorized' })
    return null
  }

  return user
}

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true })
  })

  app.get('/api/admin/status', (req, res) => {
    res.json(getAdminStatus(req.headers.cookie))
  })

  app.post('/api/admin/unlock', (req, res) => {
    const token = unlockAdmin(String(req.body?.password ?? ''))

    if (!token) {
      res.status(401).json({ error: 'wrong_admin_password' })
      return
    }

    res.setHeader('Set-Cookie', getAdminCookie(token))
    res.json({ ok: true })
  })

  app.use('/api', (req, res, next) => {
    if (!isAdminUnlocked(req.headers.cookie) && req.path !== '/admin/status' && req.path !== '/admin/unlock') {
      res.status(503).json({ error: 'under_maintenance' })
      return
    }

    next()
  })

  app.post('/api/auth/register', async (req, res) => {
    const { email, password, accessName } = req.body ?? {}
    const result = await registerUser(String(email ?? ''), String(password ?? ''), String(accessName ?? ''))

    if ('error' in result) {
      res.status(400).json(result)
      return
    }

    res.json(result)
  })

  app.post('/api/auth/sign-in', async (req, res) => {
    const { email, password } = req.body ?? {}
    const result = await signInUser(String(email ?? ''), String(password ?? ''))

    if ('error' in result) {
      res.status(400).json(result)
      return
    }

    res.json(result)
  })

  app.get('/api/auth/session', async (req, res) => {
    const user = await getSessionUser(readToken(req))

    if (!user) {
      res.status(401).json({ user: null })
      return
    }

    res.json({ user })
  })

  app.post('/api/auth/sign-out', async (req, res) => {
    await clearSession(readToken(req))
    res.json({ ok: true })
  })

  app.get('/api/profile', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    const settings = await getProfileSettings(user.id, user.accessName)
    res.json({
      displayName: settings.displayName,
      geminiApiKey: settings.geminiApiKey,
    })
  })

  app.put('/api/profile', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    const { displayName, geminiApiKey } = req.body ?? {}
    const settings = {
      userId: user.id,
      displayName: String(displayName ?? user.accessName).trim() || user.accessName,
      geminiApiKey: String(geminiApiKey ?? '').trim(),
    }

    await upsertProfileSettings(settings)
    res.json({
      displayName: settings.displayName,
      geminiApiKey: settings.geminiApiKey,
    })
  })

  app.get('/api/finance/transactions', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    const transactions = await listFinanceTransactions(user.id)
    res.json({ transactions })
  })

  app.post('/api/finance/transactions', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    const sourceText = String(req.body?.sourceText ?? '')
    const inputTransactions = (Array.isArray(req.body?.transactions)
      ? req.body.transactions
      : []) as FinanceTransactionInput[]
    const transactions: FinanceTransaction[] = inputTransactions
      .map((transaction) => {
        const type: FinanceTransaction['type'] = transaction.type === 'income' ? 'income' : 'expense'

        return {
          id: generateId(),
          userId: user.id,
          date: String(transaction.date ?? new Date().toISOString().slice(0, 10)),
          type,
          category: String(transaction.category ?? 'other'),
          label: String(transaction.label ?? 'Položka'),
          amount: Number(transaction.amount),
          sourceText,
          createdAt: new Date().toISOString(),
        }
      })
      .filter((transaction) => Number.isFinite(transaction.amount) && transaction.amount > 0)

    const inserted = await insertFinanceTransactions(transactions)
    const allTransactions = await listFinanceTransactions(user.id)
    res.json({ inserted, transactions: allTransactions })
  })

  app.post('/api/finance/parse', async (req, res) => {
    const { apiKey, locale, text } = req.body ?? {}
    const envApiKey = process.env.GEMINI_API_KEY?.trim()
    const cleanApiKey = envApiKey || String(apiKey ?? '').trim()
    const cleanText = String(text ?? '').trim()

    if (!cleanApiKey || !cleanText) {
      res.status(400).json({ error: 'missing_finance_parse_input' })
      return
    }

    try {
      const result = await parseFinanceWithGemini(cleanApiKey, cleanText, String(locale ?? 'sk'))
      res.json(result)
    } catch (error) {
      res.status(502).json(classifyGeminiError(error))
    }
  })

  app.get('/api/tasks', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    const tasks = await listTasks(user.id)
    res.json({ tasks })
  })

  app.post('/api/tasks', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    const sourceText = String(req.body?.sourceText ?? '')
    const inputTasks = (Array.isArray(req.body?.tasks) ? req.body.tasks : []) as TaskInput[]
    const tasks: Task[] = inputTasks
      .map((task) => ({
        id: generateId(),
        userId: user.id,
        title: String(task.title ?? '').trim(),
        dueDate: task.dueDate ? String(task.dueDate) : null,
        done: false,
        sourceText,
        createdAt: new Date().toISOString(),
      }))
      .filter((task) => task.title.length > 0)

    const inserted = await insertTasks(tasks)
    const allTasks = await listTasks(user.id)
    res.json({ inserted, tasks: allTasks })
  })

  app.patch('/api/tasks/:id', async (req, res) => {
    const user = await requireUser(req, res)

    if (!user) {
      return
    }

    await setTaskDone(user.id, req.params.id, Boolean(req.body?.done))
    const tasks = await listTasks(user.id)
    res.json({ tasks })
  })

  app.post('/api/tasks/parse', async (req, res) => {
    const { apiKey, locale, text } = req.body ?? {}
    const envApiKey = process.env.GEMINI_API_KEY?.trim()
    const cleanApiKey = envApiKey || String(apiKey ?? '').trim()
    const cleanText = String(text ?? '').trim()

    if (!cleanApiKey || !cleanText) {
      res.status(400).json({ error: 'missing_task_parse_input' })
      return
    }

    try {
      const result = await parseTasksWithGemini(cleanApiKey, cleanText, String(locale ?? 'sk'))
      res.json(result)
    } catch (error) {
      res.status(502).json(classifyGeminiError(error))
    }
  })

  if (process.env.SERVE_STATIC === 'true') {
    app.use(express.static(distPath))

    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'))
    })
  }

  return app
}
