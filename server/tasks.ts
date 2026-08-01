import { callGeminiJson, stripJsonFences } from './gemini.js'

export { classifyGeminiError } from './gemini.js'

type ParsedTaskItem = {
  dueDate: string | null
  title: string
}

type ParsedTasks = {
  summary: string
  tasks: ParsedTaskItem[]
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function buildPrompt(text: string, locale: string) {
  return [
    'Extract to-do tasks from the user text.',
    'Return only valid JSON. Do not wrap it in Markdown.',
    'Each task is a short, actionable title.',
    'If a due date is mentioned or implied (e.g. "tomorrow", "on Friday"), resolve it to an ISO date using today as reference. If no due date is mentioned, use null.',
    'If the year is missing for a date, use the current year from today.',
    'Use ISO dates in YYYY-MM-DD format.',
    'Schema: {"summary":"short Slovak or English sentence","tasks":[{"title":"short task title","dueDate":"YYYY-MM-DD or null"}]}',
    `Today: ${todayIsoDate()}`,
    `Locale: ${locale}`,
    `User text: ${text}`,
  ].join('\n')
}

function normalizeParsedTasks(parsed: ParsedTasks): ParsedTasks {
  const tasks: ParsedTaskItem[] = (Array.isArray(parsed.tasks) ? parsed.tasks : [])
    .map((task) => ({
      title: typeof task.title === 'string' ? task.title.trim() : '',
      dueDate: typeof task.dueDate === 'string' && task.dueDate.trim() ? task.dueDate.trim() : null,
    }))
    .filter((task) => task.title.length > 0)

  return {
    summary: typeof parsed.summary === 'string' && parsed.summary.trim()
      ? parsed.summary.trim()
      : 'Rozpoznané úlohy',
    tasks,
  }
}

export async function parseTasksWithGemini(apiKey: string, text: string, locale: string) {
  const responseText = await callGeminiJson(apiKey, buildPrompt(text, locale))
  const parsed = JSON.parse(stripJsonFences(responseText)) as ParsedTasks

  return normalizeParsedTasks(parsed)
}
