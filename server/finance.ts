type GeminiPart = {
  text?: string
}

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[]
    }
  }>
  error?: {
    message?: string
  }
}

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

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite'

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

function parseJsonText(text: string): ParsedFinance {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')

  return JSON.parse(cleaned) as ParsedFinance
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
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: buildPrompt(text, locale),
              },
            ],
          },
        ],
        generationConfig: {
          response_mime_type: 'application/json',
        },
      }),
      headers: {
        'Content-Type': 'application/json',
      },
      method: 'POST',
    },
  )

  const payload = await response.json().catch(() => null) as GeminiResponse | null

  if (!response.ok) {
    throw new Error(payload?.error?.message ?? 'gemini_request_failed')
  }

  const responseText = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('')

  if (!responseText) {
    throw new Error('gemini_empty_response')
  }

  return normalizeParsedFinance(parseJsonText(responseText))
}

export function classifyGeminiError(error: unknown) {
  const message = error instanceof Error ? error.message : 'gemini_request_failed'
  const normalized = message.toLowerCase()

  if (normalized.includes('api key not valid') || normalized.includes('invalid api key')) {
    return {
      error: 'invalid_gemini_key',
      message,
    }
  }

  if (normalized.includes('permission') || normalized.includes('api has not been used')) {
    return {
      error: 'gemini_key_permission',
      message,
    }
  }

  if (normalized.includes('quota') || normalized.includes('rate limit')) {
    return {
      error: 'gemini_quota',
      message,
    }
  }

  if (normalized.includes('not found') || normalized.includes('model')) {
    return {
      error: 'gemini_model_unavailable',
      message,
    }
  }

  return {
    error: 'finance_parse_failed',
    message,
  }
}
