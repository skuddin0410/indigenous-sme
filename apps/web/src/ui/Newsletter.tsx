'use client'

import { type FormEvent, useState } from 'react'

/**
 * Newsletter sign-up. It is always sent to the CMS, which saves it (Audience › Subscribers) and passes it on to
 * the Mailchimp audience set there. The reader stays on this page and never sees a Mailchimp page.
 * confirm: Mailchimp is connected, so new people get an email to confirm their address.
 */
export function Newsletter({ id, confirm, full }: { id: string; confirm: boolean; full?: boolean }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [error, setError] = useState('')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const [first, ...rest] = String(f.get('name') || '').trim().split(/\s+/)
    const body = JSON.stringify({ email: f.get('email'), first, last: rest.join(' '), company: f.get('company') || '', source: location.pathname, company_website: f.get('company_website') || '' })
    setState('busy')
    setError('')
    try {
      const j = await (await fetch('/api/forms/newsletter/', { method: 'POST', headers: { 'content-type': 'application/json' }, body })).json()
      if (j.ok) return setState('done')
      setError(j.error || 'Please try again.')
    } catch {
      setError('We could not sign you up. Please try again.')
    }
    setState('idle')
  }

  if (state === 'done')
    return (
      <p role="status" className="nl-ok">
        {confirm ? 'Thank you! If you are new, please check your inbox to confirm your email address.' : 'Thank you! You are signed up.'}
      </p>
    )
  const trap = (
    <div aria-hidden="true" style={{ position: 'absolute', left: -5000 }}>
      <input type="text" name="company_website" tabIndex={-1} defaultValue="" autoComplete="off" />
    </div>
  )
  const button = (
    <button className="btn btn-maroon" type="submit" disabled={state === 'busy'} style={full ? { alignSelf: 'flex-start' } : undefined}>
      {state === 'busy' ? 'Sending…' : 'Subscribe'}
    </button>
  )
  const message = error ? <p role="alert" style={{ flexBasis: '100%', margin: 0 }}>{error}</p> : null
  if (full)
    return (
      <form method="post" onSubmit={submit} className="nl nl-full" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <label htmlFor="sub-name">Full name</label>
        <input id="sub-name" type="text" name="name" autoComplete="name" />
        <label htmlFor="sub-company">Company</label>
        <input id="sub-company" type="text" name="company" autoComplete="organization" />
        <label htmlFor="sub-email">Email address</label>
        <input id="sub-email" type="email" name="email" required autoComplete="email" />
        {trap}
        {button}
        {message}
      </form>
    )
  return (
    <form method="post" className="nl" onSubmit={submit}>
      <label className="visually-hidden" htmlFor={`${id}-email`}>
        Email address
      </label>
      <input id={`${id}-email`} type="email" name="email" placeholder="Your work email" required autoComplete="email" />
      {trap}
      {button}
      {message}
    </form>
  )
}
