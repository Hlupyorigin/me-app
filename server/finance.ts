import { callGeminiJson, stripJsonFences } from './gemini.js'

export { classifyGeminiError } from './gemini.js'

type ParsedTransaction = {
  amount: number
  category: string
  date: string
  label: string
  type: 'income' | 'expense'
}

type ParsedFinance = {
  summary: string
  transactions: ParsedTransaction[]
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function buildPrompt(text: string, locale: string) {
  return [
    'Extract finance transactions from the user text.',
    'Return only valid JSON. Do not wrap it in Markdown.',
    'Use EUR amounts as numbers. Infer income vs expense.',
    'If the year is missing, use the current year from today.',
    'Use ISO dates in YYYY-MM-DD format.',
    'Allowed categories: salary, utilities, housing, debt, food, transport, subscriptions, other.',
    'Schema: {"summary":"short Slovak or English sentence","transactions":[{"date":"YYYY-MM-DD","type":"income|expense","category":"salary|utilities|housing|debt|food|transport|subscriptions|other","label":"short label","amount":123.45}]}',
    `Today: ${todayIsoDate()}`,
    `Locale: ${locale}`,
    `User text: ${text}`,
  ].join('\n')
}

function normalizeParsedFinance(parsed: ParsedFinance): ParsedFinance {
  const transactions: ParsedTransaction[] = (Array.isArray(parsed.transactions) ? parsed.transactions : [])
    .map((transaction) => {
      const type: ParsedTransaction['type'] = transaction.type === 'income' ? 'income' : 'expense'

      return {
        amount: Number(transaction.amount),
        category: typeof transaction.category === 'string' ? transaction.category : 'other',
        date: typeof transaction.date === 'string' ? transaction.date : todayIsoDate(),
        label: typeof transaction.label === 'string' ? transaction.label : 'Položka',
        type,
      }
    })
    .filter((transaction) => Number.isFinite(transaction.amount) && transaction.amount > 0)

  return {
    summary: typeof parsed.summary === 'string' && parsed.summary.trim()
      ? parsed.summary.trim()
      : 'Rozpoznané finančné položky',
    transactions,
  }
}

export async function parseFinanceWithGemini(apiKey: string, text: string, locale: string) {
  const responseText = await callGeminiJson(apiKey, buildPrompt(text, locale))
  const parsed = JSON.parse(stripJsonFences(responseText)) as ParsedFinance

  return normalizeParsedFinance(parsed)
}
