'use client'

import { type FormEvent, useState } from 'react'

/**
 * Newsletter sign-up. Every sign-up is saved in the CMS (Audience › Subscribers).
 * direct: Mailchimp's API key is not set in the CMS yet, so the browser also posts to Mailchimp itself (in a
 * new tab, as the first version of the site did). Otherwise the CMS passes it on and the thank-you shows here.
 */
export function Newsletter({ id, action, direct, full }: { id: string; action: string; direct: boolean; full?: boolean }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [error, setError] = useState('')
  const u = new URLSearchParams(action.split('?')[1] || '')
  const honeypot = `b_${u.get('u') || ''}_${u.get('id') || ''}`

  async function submit(e: FormEvent<HTMLFormElement>) {
    const f = new FormData(e.currentTarget)
    const name = String(f.get('MMERGE5') || '').trim()
    const [first, ...rest] = name.split(/\s+/)
    const body = JSON.stringify({ email: f.get('EMAIL'), first, last: rest.join(' '), company: f.get('MMERGE6') || '', source: location.pathname, company_website: f.get(honeypot) || '' })
    const send = () => fetch('/api/forms/newsletter/', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true })
    if (direct) {
      send().catch(() => undefined)
      setState('done')
      return // the browser carries on to Mailchimp
    }
    e.preventDefault()
    setState('busy')
    setError('')
    try {
      const j = await (await send()).json()
      if (j.ok) return setState('done')
      setError(j.error || 'Please try again.')
    } catch {
      setError('We could not sign you up. Please try again.')
    }
    setState('idle')
  }

  if (state === 'done' && !direct)
    return (
      <p role="status" style={{ margin: '16px 0 0', fontWeight: 600 }}>
        Thank you! Please check your inbox to confirm your email address.
      </p>
    )
  const trap = (
    <div aria-hidden="true" style={{ position: 'absolute', left: -5000 }}>
      <input type="text" name={honeypot} tabIndex={-1} defaultValue="" autoComplete="off" />
    </div>
  )
  const button = (
    <button className="btn btn-maroon" type="submit" disabled={state === 'busy'} style={full ? { alignSelf: 'flex-start' } : undefined}>
      Subscribe
    </button>
  )
  const message = error ? <p role="alert" style={{ flexBasis: '100%', margin: 0 }}>{error}</p> : null
  const props = { className: 'nl', action: direct ? action : undefined, method: 'post', target: direct ? '_blank' : undefined, onSubmit: submit }
  if (full)
    return (
      <form {...props} className="nl nl-full" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <label htmlFor="sub-name">Full name</label>
        <input id="sub-name" type="text" name="MMERGE5" autoComplete="name" />
        <label htmlFor="sub-company">Company</label>
        <input id="sub-company" type="text" name="MMERGE6" autoComplete="organization" />
        <label htmlFor="sub-email">Email address</label>
        <input id="sub-email" type="email" name="EMAIL" required autoComplete="email" />
        {trap}
        {button}
        {message}
      </form>
    )
  return (
    <form {...props}>
      <label className="visually-hidden" htmlFor={`${id}-email`}>
        Email address
      </label>
      <input id={`${id}-email`} type="email" name="EMAIL" placeholder="Your work email" required autoComplete="email" />
      {trap}
      {button}
      {message}
    </form>
  )
}
