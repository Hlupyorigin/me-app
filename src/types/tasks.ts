export type Task = {
  id: string
  title: string
  dueDate: string | null
  done: boolean
  sourceText: string
}

export type ParsedTask = {
  title: string
  dueDate: string | null
}

export type ParsedTaskResult = {
  summary: string
  tasks: ParsedTask[]
}
