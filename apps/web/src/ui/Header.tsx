'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Icon } from './icons'

/** Today's date, in the visitor's own time zone. */
export function Today() {
  const [d, set] = useState('')
  useEffect(() => set(new Date().toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })), [])
  return <span className="today">{d}</span>
}

export function Nav({ items }: { items: { label: string; href: string }[] }) {
  const path = usePathname()
  return (
    <nav className="nav" id="nav" aria-label="Main">
      {items.map((i) => (
        <a key={i.href} href={i.href} className={i.href === '/advertise-with-us/' ? 'nav-adv' : undefined} aria-current={path === i.href ? 'page' : undefined}>
          {i.label}
        </a>
      ))}
    </nav>
  )
}

export function ThemeSwitch() {
  const [t, set] = useState('light')
  useEffect(() => set(document.documentElement.dataset.theme || 'light'), [])
  const pick = (v: string) => {
    document.documentElement.dataset.theme = v
    try {
      localStorage.setItem('isme-theme', v)
    } catch {
      /* private browsing: the choice lasts for this page only */
    }
    set(v)
  }
  return (
    <div className="theme" role="group" aria-label="Colour mode">
      <button type="button" aria-pressed={t === 'light'} aria-label="Light mode" title="Light mode" onClick={() => pick('light')}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </svg>
      </button>
      <button type="button" aria-pressed={t === 'dark'} aria-label="Dark mode" title="Dark mode" onClick={() => pick('dark')}>
        <Icon name="moon" size={18} />
      </button>
    </div>
  )
}
