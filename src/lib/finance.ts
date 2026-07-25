import type { FinanceTransaction, ParsedFinanceTransaction } from '../types/finance'
import { getApiAuthHeader } from './authApi'
import { useApiAuth } from './config'

const FINANCE_KEY = 'me.finance.transactions'

type StoredFinance = Record<string, FinanceTransaction[]>

function readAllTransactions(): StoredFinance {
  const stored = window.localStorage.getItem(FINANCE_KEY)

  if (!stored) {
    return {}
  }

  try {
    return JSON.parse(stored) as StoredFinance
  } catch {
    window.localStorage.removeItem(FINANCE_KEY)
    return {}
  }
}

function writeAllTransactions(records: StoredFinance) {
  window.localStorage.setItem(FINANCE_KEY, JSON.stringify(records))
}

function generateId() {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function getUserFinanceTransactions(userId: string) {
  return readAllTransactions()[userId] ?? []
}

export function addUserFinanceTransactions(
  userId: string,
  sourceText: string,
  transactions: ParsedFinanceTransaction[],
) {
  const records = readAllTransactions()
  const existing = records[userId] ?? []
  const nextTransactions = transactions.map((transaction) => ({
    ...transaction,
    id: generateId(),
    sourceText,
  }))

  records[userId] = [...nextTransactions, ...existing]
  writeAllTransactions(records)

  return records[userId]
}

export function clearUserFinanceTransactions(userId: string) {
  const records = readAllTransactions()

  delete records[userId]
  writeAllTransactions(records)
}

export async function loadUserFinanceTransactions(userId: string) {
  if (!useApiAuth) {
    return getUserFinanceTransactions(userId)
  }

  const response = await fetch('/api/finance/transactions', {
    headers: getApiAuthHeader(),
  })

  if (!response.ok) {
    return getUserFinanceTransactions(userId)
  }

  const payload = await response.json() as { transactions: FinanceTransaction[] }
  return payload.transactions
}

export async function persistUserFinanceTransactions(
  userId: string,
  sourceText: string,
  transactions: ParsedFinanceTransaction[],
) {
  const localTransactions = addUserFinanceTransactions(userId, sourceText, transactions)

  if (!useApiAuth) {
    return localTransactions
  }

  const response = await fetch('/api/finance/transactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getApiAuthHeader() ?? {}),
    },
    body: JSON.stringify({ sourceText, transactions }),
  })

  if (!response.ok) {
    return localTransactions
  }

  const payload = await response.json() as { transactions: FinanceTransaction[] }
  return payload.transactions
}
