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
      <section className="maintenance-panel">
        <p>Me.</p>
        <h1>Under Maintenance</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Admin password"
            aria-label="Admin password"
          />
          <button type="submit">Enter</button>
        </form>
        {message && <span role="alert">{message}</span>}
      </section>
    </main>
  )
}
