export type FinanceTransactionType = 'income' | 'expense'

export type FinanceTransaction = {
  id: string
  date: string
  type: FinanceTransactionType
  category: string
  label: string
  amount: number
  sourceText: string
}

export type ParsedFinanceTransaction = Omit<FinanceTransaction, 'id' | 'sourceText'>

export type ParsedFinanceResult = {
  summary: string
  transactions: ParsedFinanceTransaction[]
}
