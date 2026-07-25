import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import { useLocale } from '../i18n/useLocale'
import {
  getUserFinanceTransactions,
  loadUserFinanceTransactions,
  persistUserFinanceTransactions,
} from '../lib/finance'
import { parseFinanceText } from '../lib/financeAi'
import type { UserProfileSettings } from '../lib/profile'
import type {
  FinanceTransaction,
  ParsedFinanceResult,
  ParsedFinanceTransaction,
} from '../types/finance'

type FinanceWorkspaceProps = {
  profileSettings: UserProfileSettings
  userId: string
  onOpenSettings: () => void
}

type CategoryTotal = {
  category: string
  amount: number
  percent: number
}

const categoryLabels: Record<string, string> = {
  debt: 'Splátky',
  food: 'Jedlo',
  housing: 'Bývanie',
  income: 'Príjem',
  other: 'Ostatné',
  salary: 'Výplata',
  subscriptions: 'Predplatné',
  transport: 'Doprava',
  utilities: 'Energie',
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('sk-SK', {
    currency: 'EUR',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(value)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('sk-SK', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value))
}

function getCategoryLabel(category: string) {
  return categoryLabels[category] ?? category
}

function summarizeTransactions(transactions: FinanceTransaction[]) {
  const income = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0)
  const expenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0)

  return {
    balance: income - expenses,
    expenses,
    income,
  }
}

function groupExpensesByCategory(transactions: FinanceTransaction[]): CategoryTotal[] {
  const expenses = transactions.filter((transaction) => transaction.type === 'expense')
  const totalExpenses = expenses.reduce((total, transaction) => total + transaction.amount, 0)
  const totals = expenses.reduce<Record<string, number>>((accumulator, transaction) => {
    accumulator[transaction.category] = (accumulator[transaction.category] ?? 0) + transaction.amount
    return accumulator
  }, {})

  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percent: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
    }))
    .sort((left, right) => right.amount - left.amount)
}

function createPreviewTransactions(
  sourceText: string,
  transactions: ParsedFinanceTransaction[],
): FinanceTransaction[] {
  return transactions.map((transaction, index) => ({
    ...transaction,
    id: `preview-${index}`,
    sourceText,
  }))
}

function getParseErrorMessage(error: unknown, t: ReturnType<typeof useLocale>['t']) {
  const code = error instanceof Error ? error.message : 'finance_parse_failed'

  switch (code) {
    case 'invalid_gemini_key':
      return t.finance.errors.invalidKey
    case 'gemini_key_permission':
      return t.finance.errors.keyPermission
    case 'gemini_quota':
      return t.finance.errors.quota
    case 'gemini_model_unavailable':
      return t.finance.errors.modelUnavailable
    default:
      return t.finance.errors.parseFailed
  }
}

export function FinanceWorkspace({
  profileSettings,
  userId,
  onOpenSettings,
}: FinanceWorkspaceProps) {
  const { locale, t } = useLocale()
  const [entryText, setEntryText] = useState('')
  const [transactions, setTransactions] = useState(() => getUserFinanceTransactions(userId))
  const [parseResult, setParseResult] = useState<ParsedFinanceResult | null>(null)
  const [parseError, setParseError] = useState('')
  const [isParsing, setIsParsing] = useState(false)

  const previewTransactions = useMemo(
    () => parseResult
      ? createPreviewTransactions(entryText, parseResult.transactions)
      : [],
    [entryText, parseResult],
  )
  const visibleTransactions = useMemo(
    () => previewTransactions.length > 0
      ? [...previewTransactions, ...transactions]
      : transactions,
    [previewTransactions, transactions],
  )
  const summary = useMemo(() => summarizeTransactions(visibleTransactions), [visibleTransactions])
  const categoryTotals = useMemo(
    () => groupExpensesByCategory(visibleTransactions),
    [visibleTransactions],
  )
  const hasApiKey = profileSettings.geminiApiKey.trim().length > 0

  useEffect(() => {
    let cancelled = false

    loadUserFinanceTransactions(userId).then((loadedTransactions) => {
      if (!cancelled) {
        setTransactions(loadedTransactions)
      }
    })

    return () => {
      cancelled = true
    }
  }, [userId])

  async function handleParse() {
    if (!entryText.trim()) {
      setParseError(t.finance.errors.emptyText)
      return
    }

    if (!hasApiKey) {
      setParseError(t.finance.errors.missingKey)
      return
    }

    setParseError('')
    setParseResult(null)
    setIsParsing(true)

    try {
      const result = await parseFinanceText({
        apiKey: profileSettings.geminiApiKey,
        locale,
        text: entryText,
      })

      if (result.transactions.length === 0) {
        setParseError(t.finance.errors.noTransactions)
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

    const nextTransactions = await persistUserFinanceTransactions(
      userId,
      entryText,
      parseResult.transactions,
    )

    setTransactions(nextTransactions)
    setParseResult(null)
    setEntryText('')
  }

  return (
    <div className="finance-workspace">
      <section className="finance-command">
        <div className="finance-command__copy">
          <p className="workspace-panel__label">{t.finance.aiEntry}</p>
          <h4>{t.finance.tellMe}</h4>
          <p>{t.finance.tellMeHint}</p>
        </div>

        <textarea
          value={entryText}
          onChange={(event) => {
            setEntryText(event.target.value)
            setParseError('')
          }}
          placeholder={t.finance.placeholder}
          rows={5}
        />

        {parseError && (
          <p className="finance-command__error" role="alert">
            {parseError}{' '}
            {!hasApiKey && (
              <button type="button" onClick={onOpenSettings}>
                {t.finance.openSettings}
              </button>
            )}
          </p>
        )}

        <div className="finance-command__actions">
          <button type="button" onClick={handleParse} disabled={isParsing}>
            {isParsing ? t.finance.parsing : t.finance.parse}
          </button>
        </div>
      </section>

      {parseResult && (
        <section className="finance-review">
          <div>
            <p className="workspace-panel__label">{t.finance.aiUnderstood}</p>
            <h4>{parseResult.summary}</h4>
          </div>

          <div className="finance-review__list">
            {parseResult.transactions.map((transaction, index) => (
              <div className="finance-row" data-type={transaction.type} key={`${transaction.label}-${index}`}>
                <span>{formatDate(transaction.date)}</span>
                <strong>{transaction.label}</strong>
                <small>{getCategoryLabel(transaction.category)}</small>
                <b>{transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}</b>
              </div>
            ))}
          </div>

          <div className="finance-review__actions">
            <button type="button" onClick={() => setParseResult(null)}>
              {t.finance.reject}
            </button>
            <button type="button" onClick={handleConfirm}>
              {t.finance.confirm}
            </button>
          </div>
        </section>
      )}

      <section className="finance-summary">
        <article>
          <span>{t.finance.income}</span>
          <strong>{formatCurrency(summary.income)}</strong>
        </article>
        <article>
          <span>{t.finance.expenses}</span>
          <strong>{formatCurrency(summary.expenses)}</strong>
        </article>
        <article>
          <span>{t.finance.balance}</span>
          <strong>{formatCurrency(summary.balance)}</strong>
        </article>
      </section>

      <section className="finance-visuals">
        <div className="finance-chart">
          <div
            className="finance-chart__donut"
            style={{
              '--spent': `${Math.min(100, summary.income > 0 ? (summary.expenses / summary.income) * 100 : 0)}%`,
            } as CSSProperties}
          >
            <span>{summary.income > 0 ? Math.round((summary.expenses / summary.income) * 100) : 0}%</span>
          </div>
          <div>
            <p className="workspace-panel__label">{t.finance.cashflow}</p>
            <h4>{t.finance.afterPayments} {formatCurrency(summary.balance)}</h4>
          </div>
        </div>

        <div className="finance-categories">
          <p className="workspace-panel__label">{t.finance.categories}</p>
          {categoryTotals.length === 0 && <p className="finance-empty">{t.finance.emptyState}</p>}
          {categoryTotals.map((category) => (
            <div className="finance-category" key={category.category}>
              <div>
                <span>{getCategoryLabel(category.category)}</span>
                <strong>{formatCurrency(category.amount)}</strong>
              </div>
              <div className="finance-category__track">
                <span style={{ width: `${category.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="finance-ledger">
        <p className="workspace-panel__label">{t.finance.ledger}</p>
        {transactions.length === 0 && <p className="finance-empty">{t.finance.emptyState}</p>}
        {transactions.map((transaction) => (
          <div className="finance-row" data-type={transaction.type} key={transaction.id}>
            <span>{formatDate(transaction.date)}</span>
            <strong>{transaction.label}</strong>
            <small>{getCategoryLabel(transaction.category)}</small>
            <b>{transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}</b>
          </div>
        ))}
      </section>
    </div>
  )
}
