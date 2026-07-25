import type { ParsedFinanceResult } from '../types/finance'

type ParseFinanceInput = {
  apiKey: string
  locale: string
  text: string
}

export async function parseFinanceText(input: ParseFinanceInput) {
  const response = await fetch('/api/finance/parse', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })

  const payload = await response.json().catch(() => null) as
    | (ParsedFinanceResult & { error?: string; message?: string })
    | null

  if (!response.ok || !payload) {
    throw new Error(payload?.error ?? payload?.message ?? 'finance_parse_failed')
  }

  return payload
}
