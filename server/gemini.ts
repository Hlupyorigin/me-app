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

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite'

export async function callGeminiJson(apiKey: string, prompt: string): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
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

  return responseText
}

export function stripJsonFences(text: string) {
  return text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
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
    error: 'ai_parse_failed',
    message,
  }
}
