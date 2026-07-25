export type StoredUser = {
  id: string
  email: string
  accessName: string
  createdAt: string
  passwordHash: string
  passwordSalt: string
}

export type AuthUser = {
  id: string
  email: string
  accessName: string
  createdAt: string
}

export type Session = {
  token: string
  userId: string
  createdAt: string
}

export type ProfileSettings = {
  userId: string
  displayName: string
  geminiApiKey: string
}

export type FinanceTransactionType = 'income' | 'expense'

export type FinanceTransaction = {
  id: string
  userId: string
  date: string
  type: FinanceTransactionType
  category: string
  label: string
  amount: number
  sourceText: string
  createdAt: string
}

export type AuthErrorCode =
  | 'fill_all_fields'
  | 'password_too_short'
  | 'email_exists'
  | 'enter_credentials'
  | 'no_account'
  | 'wrong_password'

export type Database = {
  financeTransactions?: FinanceTransaction[]
  profiles?: ProfileSettings[]
  users: StoredUser[]
  sessions: Session[]
}
