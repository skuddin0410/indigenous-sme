'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { Icon } from './icons'

/** Today's date, in the visitor's own time zone. */
export function Today() {
  const [d, set] = useState('')
  useEffect(() => set(new Date().toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })), [])
  return <span className="today">{d}</span>
}

type Item = { label: string; href: string }
/** Sub-menu, as on CanadianSME.ca: Provinces from the CMS menu moves in here, beside Magazine. */
const RESOURCES: Item[] = [{ label: 'Magazine', href: '/magazine/' }, { label: 'Provinces and territories', href: '/provinces/' }]

export function Nav({ items }: { items: Item[] }) {
  const path = usePathname()
  const [open, set] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => !box.current?.contains(e.target as Node) && set(false)
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      set(false)
      box.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', out)
    document.addEventListener('focusin', out)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('focusin', out)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const at = Math.max(0, items.findIndex((i) => i.href === '/provinces/'))
  const rest = items.filter((i) => !RESOURCES.some((r) => r.href === i.href))
  const link = (i: Item) => (
    <a key={i.href} href={i.href} className={i.href === '/advertise-with-us/' ? 'nav-adv' : undefined} aria-current={path === i.href ? 'page' : undefined}>
      {i.label}
    </a>
  )
  return (
    <nav className="nav" id="nav" aria-label="Main">
      {rest.slice(0, at).map(link)}
      <div
        className="nav-sub"
        ref={box}
        onPointerEnter={(e) => e.pointerType === 'mouse' && set(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && set(false)}
      >
        <button type="button" aria-expanded={open} aria-controls="nav-res" className={RESOURCES.some((r) => r.href === path) ? 'on' : undefined} onClick={(e) => set(e.detail === 0 ? !open : true)}>
          Resources <span aria-hidden="true">▾</span>
        </button>
        <div id="nav-res" className={open ? 'nav-dd open' : 'nav-dd'}>
          {RESOURCES.map(link)}
        </div>
      </div>
      {rest.slice(at).map(link)}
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
