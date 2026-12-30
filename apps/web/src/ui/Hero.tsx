'use client'

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'

import type { Slide } from '@/lib/heroSlides'

const EVERY = 8000
const out = (href: string) => (href.startsWith('http') && !href.startsWith('https://read.canadiansme.ca') ? { target: '_blank', rel: 'noopener' } : {})

/** The slides at the top of the homepage. They move by themselves, wait while someone is on them, and stay still for people who turned motion off. */
export function Hero({ slides }: { slides: Slide[] }) {
  const [at, setAt] = useState(0)
  // The other slides' pictures wait until the page has loaded, so the first slide shows sooner.
  const [warm, setWarm] = useState(false)
  const [tick, setTick] = useState(0)
  const box = useRef<HTMLElement>(null)
  const held = useRef(false)
  const from = useRef<{ x: number; y: number } | null>(null)
  const n = slides.length

  const go = useCallback(
    (i: number) => {
      setWarm(true)
      setAt((i + n) % n)
      setTick((t) => t + 1)
    },
    [n],
  )

  useEffect(() => {
    const on = () => setTimeout(() => setWarm(true), 1200)
    if (document.readyState === 'complete') on()
    else addEventListener('load', on, { once: true })
    return () => removeEventListener('load', on)
  }, [])

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const t = setInterval(() => {
      const seen = (box.current?.getBoundingClientRect().bottom || 0) > 200
      if (!calm.matches && !held.current && !document.hidden && seen) setAt((i) => (i + 1) % n)
    }, EVERY)
    return () => clearInterval(t)
  }, [n, tick])

  return (
    <section
      ref={box}
      className="hs"
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={() => (held.current = true)}
      onMouseLeave={() => (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={() => (held.current = false)}
      onTouchStart={(e) => (from.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const s = from.current
        from.current = null
        if (!s) return
        const dx = e.changedTouches[0].clientX - s.x
        const dy = e.changedTouches[0].clientY - s.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1))
      }}
    >
      <div className="hs-track" style={{ transform: `translateX(-${at * 100}%)` }}>
        {slides.map((s, i) => {
          const show = i === 0 || i === at || warm
          return (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${s.label}`} inert={i !== at} className={`hs-slide hs-${s.look}`} style={{ '--fx': `${s.focus}%` } as CSSProperties}>
              {show ? (
                <picture className="hs-bg">
                  <source media="(max-width:860px)" srcSet={s.bgSmall} />
                  <img src={s.bg} alt="" decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} />
                </picture>
              ) : null}
              <div className="wrap hs-in">
                <div className="hs-t">
                  {s.look === 'ups' ? <img className="hs-logo" src="/assets/hero/canadiansme-logo.webp" alt="CanadianSME Small Business Magazine" width={780} height={136} loading="lazy" /> : null}
                  {s.over ? (
                    <p className="hs-k">
                      {s.over.map((o) => (
                        <span key={o}>{o}</span>
                      ))}
                    </p>
                  ) : null}
                  <h2>
                    {s.lines.map((l) => (
                      <span key={l.t + (l.gold || '')}>
                        {l.t}
                        {l.gold ? <em>{l.gold}</em> : null}
                        {l.end}
                      </span>
                    ))}
                  </h2>
                  {s.look === 'ups' ? <i className="hs-bar" aria-hidden="true" /> : null}
                  <p className="hs-s">{s.text}</p>
                  <div className="hs-b">
                    <a className="hs-1" href={s.main.href} {...out(s.main.href)}>
                      {s.main.t}
                      {s.look === 'ups' ? <span className="visually-hidden"> about the UPS offer</span> : null}
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                    <a className="hs-2" href={s.second.href} {...out(s.second.href)}>
                      {s.look === 'ups' ? (
                        <span className="hs-play" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="12" height="12">
                            <path d="M7 4v16l13-8z" fill="#fff" />
                          </svg>
                        </span>
                      ) : null}
                      {s.second.t}
                    </a>
                  </div>
                </div>
                {s.cover ? (
                  <a className="hs-c" href={s.main.href} aria-label={`${s.main.t}: ${s.label}`}>
                    {show ? <img src={s.cover.src} alt={s.cover.alt} width={800} height={1035} decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} /> : null}
                  </a>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
      <div className="wrap hs-ctrl">
        <div className="hs-dots">
          {slides.map((s, i) => (
            <button key={s.id} type="button" onClick={() => go(i)} aria-label={`Slide ${i + 1}: ${s.label}`} aria-current={i === at ? 'true' : undefined}>
              <i />
            </button>
          ))}
        </div>
        <div className="hs-arrows">
          <button type="button" onClick={() => go(at - 1)} aria-label="Previous slide">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" onClick={() => go(at + 1)} aria-label="Next slide">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
