import fs from 'node:fs'
import path from 'node:path'
import type { Database } from './types.js'

const DEFAULT_DB: Database = {
  users: [],
  sessions: [],
}

const dbPath = process.env.DB_PATH ?? path.join(process.cwd(), 'data', 'users.json')

function ensureDbFile() {
  const dir = path.dirname(dbPath)

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(DEFAULT_DB, null, 2), 'utf8')
  }
}

export function readDb(): Database {
  ensureDbFile()

  try {
    const raw = fs.readFileSync(dbPath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<Database>

    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      financeTransactions: Array.isArray(parsed.financeTransactions) ? parsed.financeTransactions : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    }
  } catch {
    return { ...DEFAULT_DB }
  }
}

export function writeDb(db: Database) {
  ensureDbFile()
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8')
}
