import type { ParsedTask, Task } from '../types/tasks'
import { getApiAuthHeader } from './authApi'
import { useApiAuth } from './config'

const TASKS_KEY = 'me.tasks.items'

type StoredTasks = Record<string, Task[]>

function readAllTasks(): StoredTasks {
  const stored = window.localStorage.getItem(TASKS_KEY)

  if (!stored) {
    return {}
  }

  try {
    return JSON.parse(stored) as StoredTasks
  } catch {
    window.localStorage.removeItem(TASKS_KEY)
    return {}
  }
}

function writeAllTasks(records: StoredTasks) {
  window.localStorage.setItem(TASKS_KEY, JSON.stringify(records))
}

function generateId() {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function getUserTasks(userId: string) {
  return readAllTasks()[userId] ?? []
}

export function addUserTasks(userId: string, sourceText: string, tasks: ParsedTask[]) {
  const records = readAllTasks()
  const existing = records[userId] ?? []
  const nextTasks = tasks.map((task) => ({
    ...task,
    id: generateId(),
    done: false,
    sourceText,
  }))

  records[userId] = [...nextTasks, ...existing]
  writeAllTasks(records)

  return records[userId]
}

export function setUserTaskDone(userId: string, taskId: string, done: boolean) {
  const records = readAllTasks()
  const existing = records[userId] ?? []

  records[userId] = existing.map((task) => (task.id === taskId ? { ...task, done } : task))
  writeAllTasks(records)

  return records[userId]
}

export async function loadUserTasks(userId: string) {
  if (!useApiAuth) {
    return getUserTasks(userId)
  }

  const response = await fetch('/api/tasks', {
    headers: getApiAuthHeader(),
  })

  if (!response.ok) {
    return getUserTasks(userId)
  }

  const payload = await response.json() as { tasks: Task[] }
  return payload.tasks
}

export async function persistUserTasks(userId: string, sourceText: string, tasks: ParsedTask[]) {
  const localTasks = addUserTasks(userId, sourceText, tasks)

  if (!useApiAuth) {
    return localTasks
  }

  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getApiAuthHeader() ?? {}),
    },
    body: JSON.stringify({ sourceText, tasks }),
  })

  if (!response.ok) {
    return localTasks
  }

  const payload = await response.json() as { tasks: Task[] }
  return payload.tasks
}

export async function persistUserTaskDone(userId: string, taskId: string, done: boolean) {
  const localTasks = setUserTaskDone(userId, taskId, done)

  if (!useApiAuth) {
    return localTasks
  }

  const response = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(getApiAuthHeader() ?? {}),
    },
    body: JSON.stringify({ done }),
  })

  if (!response.ok) {
    return localTasks
  }

  const payload = await response.json() as { tasks: Task[] }
  return payload.tasks
}
