import { useEffect, useMemo, useState } from 'react'
import { useLocale } from '../i18n/useLocale'
import { getUserTasks, loadUserTasks, persistUserTaskDone, persistUserTasks } from '../lib/tasks'
import { parseTasksText } from '../lib/tasksAi'
import type { UserProfileSettings } from '../lib/profile'
import type { ParsedTask, ParsedTaskResult, Task } from '../types/tasks'

type TasksWorkspaceProps = {
  profileSettings: UserProfileSettings
  userId: string
  onOpenSettings: () => void
}

function formatDueDate(value: string | null, locale: string, noDueDateLabel: string) {
  if (!value) {
    return noDueDateLabel
  }

  return new Intl.DateTimeFormat(locale === 'sk' ? 'sk-SK' : 'en-US', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value))
}

function createPreviewTasks(sourceText: string, tasks: ParsedTask[]): Task[] {
  return tasks.map((task, index) => ({
    ...task,
    id: `preview-${index}`,
    done: false,
    sourceText,
  }))
}

function getParseErrorMessage(error: unknown, t: ReturnType<typeof useLocale>['t']) {
  const code = error instanceof Error ? error.message : 'task_parse_failed'

  switch (code) {
    case 'invalid_gemini_key':
      return t.tasks.errors.invalidKey
    case 'gemini_key_permission':
      return t.tasks.errors.keyPermission
    case 'gemini_quota':
      return t.tasks.errors.quota
    case 'gemini_model_unavailable':
      return t.tasks.errors.modelUnavailable
    default:
      return t.tasks.errors.parseFailed
  }
}

export function TasksWorkspace({ profileSettings, userId, onOpenSettings }: TasksWorkspaceProps) {
  const { locale, t } = useLocale()
  const [entryText, setEntryText] = useState('')
  const [tasks, setTasks] = useState(() => getUserTasks(userId))
  const [parseResult, setParseResult] = useState<ParsedTaskResult | null>(null)
  const [parseError, setParseError] = useState('')
  const [isParsing, setIsParsing] = useState(false)

  const previewTasks = useMemo(
    () => (parseResult ? createPreviewTasks(entryText, parseResult.tasks) : []),
    [entryText, parseResult],
  )
  const hasApiKey = profileSettings.geminiApiKey.trim().length > 0
  const pendingCount = tasks.filter((task) => !task.done).length
  const doneCount = tasks.length - pendingCount

  useEffect(() => {
    let cancelled = false

    loadUserTasks(userId).then((loadedTasks) => {
      if (!cancelled) {
        setTasks(loadedTasks)
      }
    })

    return () => {
      cancelled = true
    }
  }, [userId])

  async function handleParse() {
    if (!entryText.trim()) {
      setParseError(t.tasks.errors.emptyText)
      return
    }

    if (!hasApiKey) {
      setParseError(t.tasks.errors.missingKey)
      return
    }

    setParseError('')
    setParseResult(null)
    setIsParsing(true)

    try {
      const result = await parseTasksText({
        apiKey: profileSettings.geminiApiKey,
        locale,
        text: entryText,
      })

      if (result.tasks.length === 0) {
        setParseError(t.tasks.errors.noTasks)
        return
      }

      setParseResult(result)
    } catch (error) {
      setParseError(getParseErrorMessage(error, t))
    } finally {
      setIsParsing(false)
    }
  }

  async function handleConfirm() {
    if (!parseResult) {
      return
    }

    const nextTasks = await persistUserTasks(userId, entryText, parseResult.tasks)

    setTasks(nextTasks)
    setParseResult(null)
    setEntryText('')
  }

  async function handleToggleDone(task: Task) {
    const nextTasks = await persistUserTaskDone(userId, task.id, !task.done)
    setTasks(nextTasks)
  }

  return (
    <div className="finance-workspace">
      <section className="finance-command">
        <div className="finance-command__copy">
          <p className="workspace-panel__label">{t.tasks.aiEntry}</p>
          <h4>{t.tasks.tellMe}</h4>
          <p>{t.tasks.tellMeHint}</p>
        </div>

        <textarea
          value={entryText}
          onChange={(event) => {
            setEntryText(event.target.value)
            setParseError('')
          }}
          placeholder={t.tasks.placeholder}
          rows={5}
        />

        {parseError && (
          <p className="finance-command__error" role="alert">
            {parseError}{' '}
            {!hasApiKey && (
              <button type="button" onClick={onOpenSettings}>
                {t.tasks.openSettings}
              </button>
            )}
          </p>
        )}

        <div className="finance-command__actions">
          <button type="button" onClick={handleParse} disabled={isParsing}>
            {isParsing ? t.tasks.parsing : t.tasks.parse}
          </button>
        </div>
      </section>

      {parseResult && (
        <section className="finance-review">
          <div>
            <p className="workspace-panel__label">{t.tasks.aiUnderstood}</p>
            <h4>{parseResult.summary}</h4>
          </div>

          <div className="finance-review__list">
            {previewTasks.map((task) => (
              <div className="task-row" key={task.id}>
                <span className="task-row__check task-row__check--disabled" aria-hidden="true" />
                <strong>{task.title}</strong>
                <span>{formatDueDate(task.dueDate, locale, t.tasks.noDueDate)}</span>
              </div>
            ))}
          </div>

          <div className="finance-review__actions">
            <button type="button" onClick={() => setParseResult(null)}>
              {t.tasks.reject}
            </button>
            <button type="button" onClick={handleConfirm}>
              {t.tasks.confirm}
            </button>
          </div>
        </section>
      )}

      <section className="finance-summary">
        <article>
          <span>{t.tasks.total}</span>
          <strong>{tasks.length}</strong>
        </article>
        <article>
          <span>{t.tasks.pending}</span>
          <strong>{pendingCount}</strong>
        </article>
        <article>
          <span>{t.tasks.done}</span>
          <strong>{doneCount}</strong>
        </article>
      </section>

      <section className="finance-ledger">
        <p className="workspace-panel__label">{t.tasks.ledger}</p>
        {tasks.length === 0 && <p className="finance-empty">{t.tasks.emptyState}</p>}
        {tasks.map((task) => (
          <button
            type="button"
            className="task-row"
            data-done={task.done}
            key={task.id}
            onClick={() => handleToggleDone(task)}
          >
            <span className="task-row__check" aria-hidden="true" />
            <strong>{task.title}</strong>
            <span>{formatDueDate(task.dueDate, locale, t.tasks.noDueDate)}</span>
          </button>
        ))}
      </section>
    </div>
  )
}
