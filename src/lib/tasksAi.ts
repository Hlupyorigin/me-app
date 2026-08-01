import type { ParsedTaskResult } from '../types/tasks'

type ParseTasksInput = {
  apiKey: string
  locale: string
  text: string
}

export async function parseTasksText(input: ParseTasksInput) {
  const response = await fetch('/api/tasks/parse', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })

  const payload = await response.json().catch(() => null) as
    | (ParsedTaskResult & { error?: string; message?: string })
    | null

  if (!response.ok || !payload) {
    throw new Error(payload?.error ?? payload?.message ?? 'task_parse_failed')
  }

  return payload
}
