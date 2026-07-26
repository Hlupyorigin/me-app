import { type FormEvent, useEffect, useState } from 'react'

type AdminStatus = {
  isMaintenance: boolean
  isUnlocked: boolean
}

type MaintenanceGateProps = {
  children: React.ReactNode
}

export function MaintenanceGate({ children }: MaintenanceGateProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null)
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/admin/status')
      .then((response) => response.json())
      .then((nextStatus: AdminStatus) => setStatus(nextStatus))
      .catch(() => setStatus({ isMaintenance: false, isUnlocked: true }))
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    const response = await fetch('/api/admin/unlock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    })

    if (!response.ok) {
      setMessage('Wrong password.')
      return
    }

    setStatus({ isMaintenance: true, isUnlocked: true })
  }

  if (!status) {
    return <div className="maintenance-screen" />
  }

  if (!status.isMaintenance || status.isUnlocked) {
    return children
  }

  return (
    <main className="maintenance-screen">
      <div className="maintenance-ambient" aria-hidden="true">
        <span className="maintenance-ambient__sweep" />
        <span className="maintenance-ambient__grid" />
      </div>

      <section className="maintenance-panel">
        <div className="maintenance-mark">
          <span>Me</span>
          <b>.</b>
        </div>

        <div className="maintenance-cone" aria-hidden="true">
          <span className="maintenance-cone__halo" />
          <span className="maintenance-cone__body" />
          <span className="maintenance-cone__stripe maintenance-cone__stripe--top" />
          <span className="maintenance-cone__stripe maintenance-cone__stripe--bottom" />
          <span className="maintenance-cone__base" />
        </div>

        <div className="maintenance-copy">
          <p>System update in progress</p>
          <h1>Under Maintenance</h1>
          <span>We are shaping the next version of this personal workspace.</span>
        </div>

        <form className="maintenance-unlock" onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Admin password"
            aria-label="Admin password"
          />
          <button type="submit">Enter</button>
        </form>
        {message && <span className="maintenance-error" role="alert">{message}</span>}
      </section>
    </main>
  )
}
