import { readDb, writeDb } from './store.js'
import type { Database, FinanceTransaction, ProfileSettings, Session, StoredUser, Task } from './types.js'

type SupabaseUserRow = {
  access_name: string
  created_at: string
  email: string
  id: string
  password_hash: string
  password_salt: string
}

type SupabaseSessionRow = {
  created_at: string
  token: string
  user_id: string
}

type SupabaseProfileRow = {
  display_name: string
  gemini_api_key: string | null
  user_id: string
}

type SupabaseFinanceRow = {
  amount: number
  category: string
  created_at: string
  date: string
  id: string
  label: string
  source_text: string
  type: 'income' | 'expense'
  user_id: string
}

type SupabaseTaskRow = {
  created_at: string
  done: boolean
  due_date: string | null
  id: string
  source_text: string
  title: string
  user_id: string
}

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '')
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const useSupabase = Boolean(supabaseUrl && supabaseServiceRoleKey)

function toStoredUser(row: SupabaseUserRow): StoredUser {
  return {
    id: row.id,
    email: row.email,
    accessName: row.access_name,
    createdAt: row.created_at,
    passwordHash: row.password_hash,
    passwordSalt: row.password_salt,
  }
}

function toUserRow(user: StoredUser): SupabaseUserRow {
  return {
    id: user.id,
    email: user.email,
    access_name: user.accessName,
    created_at: user.createdAt,
    password_hash: user.passwordHash,
    password_salt: user.passwordSalt,
  }
}

function toSession(row: SupabaseSessionRow): Session {
  return {
    token: row.token,
    userId: row.user_id,
    createdAt: row.created_at,
  }
}

function toSessionRow(session: Session): SupabaseSessionRow {
  return {
    token: session.token,
    user_id: session.userId,
    created_at: session.createdAt,
  }
}

function toProfile(row: SupabaseProfileRow): ProfileSettings {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    geminiApiKey: row.gemini_api_key ?? '',
  }
}

function toProfileRow(profile: ProfileSettings): SupabaseProfileRow {
  return {
    user_id: profile.userId,
    display_name: profile.displayName,
    gemini_api_key: profile.geminiApiKey || null,
  }
}

function toFinanceTransaction(row: SupabaseFinanceRow): FinanceTransaction {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    type: row.type,
    category: row.category,
    label: row.label,
    amount: Number(row.amount),
    sourceText: row.source_text,
    createdAt: row.created_at,
  }
}

function toFinanceRow(transaction: FinanceTransaction): SupabaseFinanceRow {
  return {
    id: transaction.id,
    user_id: transaction.userId,
    date: transaction.date,
    type: transaction.type,
    category: transaction.category,
    label: transaction.label,
    amount: transaction.amount,
    source_text: transaction.sourceText,
    created_at: transaction.createdAt,
  }
}

function toTask(row: SupabaseTaskRow): Task {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    dueDate: row.due_date,
    done: row.done,
    sourceText: row.source_text,
    createdAt: row.created_at,
  }
}

function toTaskRow(task: Task): SupabaseTaskRow {
  return {
    id: task.id,
    user_id: task.userId,
    title: task.title,
    due_date: task.dueDate,
    done: task.done,
    source_text: task.sourceText,
    created_at: task.createdAt,
  }
}

async function supabaseRequest<T>(path: string, init?: RequestInit): Promise<T> {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error('supabase_not_configured')
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: supabaseServiceRoleKey,
      Authorization: `Bearer ${supabaseServiceRoleKey}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  const payload = await response.json().catch(() => null) as T

  if (!response.ok) {
    throw new Error('supabase_request_failed')
  }

  return payload
}

function readLocalDb(): Required<Database> {
  const db = readDb()

  return {
    users: db.users,
    sessions: db.sessions,
    profiles: db.profiles ?? [],
    financeTransactions: db.financeTransactions ?? [],
    tasks: db.tasks ?? [],
  }
}

function writeLocalDb(db: Required<Database>) {
  writeDb(db)
}

export async function findUserByEmail(email: string) {
  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseUserRow[]>(
      `app_users?email=eq.${encodeURIComponent(email)}&limit=1`,
    )

    return rows[0] ? toStoredUser(rows[0]) : null
  }

  return readLocalDb().users.find((user) => user.email === email) ?? null
}

export async function findUserById(userId: string) {
  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseUserRow[]>(
      `app_users?id=eq.${encodeURIComponent(userId)}&limit=1`,
    )

    return rows[0] ? toStoredUser(rows[0]) : null
  }

  return readLocalDb().users.find((user) => user.id === userId) ?? null
}

export async function insertUser(user: StoredUser) {
  if (useSupabase) {
    await supabaseRequest<SupabaseUserRow[]>('app_users', {
      method: 'POST',
      headers: {
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(toUserRow(user)),
    })
    return
  }

  const db = readLocalDb()
  db.users.push(user)
  writeLocalDb(db)
}

export async function insertSession(session: Session) {
  if (useSupabase) {
    await supabaseRequest<SupabaseSessionRow[]>('app_sessions', {
      method: 'POST',
      headers: {
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(toSessionRow(session)),
    })
    return
  }

  const db = readLocalDb()
  db.sessions.push(session)
  writeLocalDb(db)
}

export async function findSession(token: string) {
  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseSessionRow[]>(
      `app_sessions?token=eq.${encodeURIComponent(token)}&limit=1`,
    )

    return rows[0] ? toSession(rows[0]) : null
  }

  return readLocalDb().sessions.find((session) => session.token === token) ?? null
}

export async function deleteSession(token: string) {
  if (useSupabase) {
    await supabaseRequest<null>(`app_sessions?token=eq.${encodeURIComponent(token)}`, {
      method: 'DELETE',
    })
    return
  }

  const db = readLocalDb()
  db.sessions = db.sessions.filter((session) => session.token !== token)
  writeLocalDb(db)
}

export async function getProfileSettings(userId: string, fallbackName: string) {
  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseProfileRow[]>(
      `profile_settings?user_id=eq.${encodeURIComponent(userId)}&limit=1`,
    )

    return rows[0]
      ? toProfile(rows[0])
      : { userId, displayName: fallbackName, geminiApiKey: '' }
  }

  const profile = readLocalDb().profiles.find((entry) => entry.userId === userId)
  return profile ?? { userId, displayName: fallbackName, geminiApiKey: '' }
}

export async function upsertProfileSettings(profile: ProfileSettings) {
  if (useSupabase) {
    await supabaseRequest<SupabaseProfileRow[]>('profile_settings?on_conflict=user_id', {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(toProfileRow(profile)),
    })
    return
  }

  const db = readLocalDb()
  db.profiles = [
    ...db.profiles.filter((entry) => entry.userId !== profile.userId),
    profile,
  ]
  writeLocalDb(db)
}

export async function listFinanceTransactions(userId: string) {
  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseFinanceRow[]>(
      `finance_transactions?user_id=eq.${encodeURIComponent(userId)}&order=date.desc,created_at.desc`,
    )

    return rows.map(toFinanceTransaction)
  }

  return readLocalDb()
    .financeTransactions
    .filter((transaction) => transaction.userId === userId)
    .sort((left, right) => right.date.localeCompare(left.date))
}

export async function insertFinanceTransactions(transactions: FinanceTransaction[]) {
  if (transactions.length === 0) {
    return []
  }

  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseFinanceRow[]>('finance_transactions', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify(transactions.map(toFinanceRow)),
    })

    return rows.map(toFinanceTransaction)
  }

  const db = readLocalDb()
  db.financeTransactions = [...transactions, ...db.financeTransactions]
  writeLocalDb(db)
  return transactions
}

export async function listTasks(userId: string) {
  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseTaskRow[]>(
      `tasks?user_id=eq.${encodeURIComponent(userId)}&order=done.asc,due_date.asc.nullslast,created_at.desc`,
    )

    return rows.map(toTask)
  }

  return readLocalDb()
    .tasks
    .filter((task) => task.userId === userId)
    .sort((left, right) => {
      if (left.done !== right.done) {
        return left.done ? 1 : -1
      }

      return (left.dueDate ?? '9999-99-99').localeCompare(right.dueDate ?? '9999-99-99')
    })
}

export async function insertTasks(tasks: Task[]) {
  if (tasks.length === 0) {
    return []
  }

  if (useSupabase) {
    const rows = await supabaseRequest<SupabaseTaskRow[]>('tasks', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify(tasks.map(toTaskRow)),
    })

    return rows.map(toTask)
  }

  const db = readLocalDb()
  db.tasks = [...tasks, ...db.tasks]
  writeLocalDb(db)
  return tasks
}

export async function setTaskDone(userId: string, taskId: string, done: boolean) {
  if (useSupabase) {
    await supabaseRequest<null>(
      `tasks?id=eq.${encodeURIComponent(taskId)}&user_id=eq.${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        headers: {
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ done }),
      },
    )
    return
  }

  const db = readLocalDb()
  db.tasks = db.tasks.map((task) =>
    task.id === taskId && task.userId === userId ? { ...task, done } : task,
  )
  writeLocalDb(db)
}
