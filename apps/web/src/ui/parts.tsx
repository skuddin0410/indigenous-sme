import type { Card, ListData } from '@indigenoussme/shared'
import type { CSSProperties, ReactNode } from 'react'

import { getChrome } from '@/lib/cms'

import { Newsletter } from './Newsletter'

const FALLBACK = '/assets/share-default.jpg'

export const ArticleCard = ({ p }: { p: Card }) => (
  <article className="card">
    <a href={p.href} tabIndex={-1} aria-hidden="true">
      <img src={p.img?.src || FALLBACK} alt="" loading="lazy" width={600} height={400} />
    </a>
    {p.cat ? (
      <a className="kicker" href={p.cat.href}>
        {p.cat.name}
      </a>
    ) : null}
    <h3>
      <a href={p.href}>{p.title}</a>
    </h3>
    <span className="meta">
      {p.author} · {p.date}
    </span>
  </article>
)

/** The newsletter form with the settings from the CMS. */
export async function Signup({ id, full }: { id: string; full?: boolean }) {
  const { newsletter } = await getChrome()
  return <Newsletter id={id} full={full} confirm={newsletter.confirm} />
}

/** Grey band with the page's heading. */
export const PageBand = ({ title, intro, kicker }: { title: string; intro?: string; kicker?: ReactNode }) => (
  <section className="page-band">
    <div className="wrap">
      {kicker}
      <h1>{title}</h1>
      {intro ? <p>{intro}</p> : null}
    </div>
  </section>
)
export const Band = ({ children, className = '', top, style, inner = '' }: { children: ReactNode; className?: string; top?: number; style?: CSSProperties; inner?: string }) => (
  <section className={`band ${className}`.trim()} style={top === undefined ? undefined : { paddingTop: top }}>
    <div className={`wrap ${inner}`.trim()} style={style}>
      {children}
    </div>
  </section>
)

export function Pager({ g }: { g: ListData }) {
  const page = (n: number) => `${g.basePath}${n > 1 ? `page/${n}/` : ''}`
  return g.totalPages > 1 ? (
          <nav className="pager" aria-label="Pages">
            <span>
              {g.page > 1 ? (
                <a className="btn btn-maroon" href={page(g.page - 1)}>
                  Newer
                </a>
              ) : null}
            </span>
            <span className="meta" style={{ alignSelf: 'center' }}>
              Page {g.page} of {g.totalPages}
            </span>
            <span>
              {g.page < g.totalPages ? (
                <a className="btn btn-maroon" href={page(g.page + 1)}>
                  Older
                </a>
              ) : null}
            </span>
          </nav>
  ) : null
}

/** Tag and author pages. */
export function Listing({ g }: { g: ListData }) {
  return (
    <>
      <div className="wrap page-head">
        <span className="kicker">
          {g.total} article{g.total === 1 ? '' : 's'}
        </span>
        <h1>{g.title}</h1>
        {g.description ? <p>{g.description}</p> : null}
      </div>
      <Band top={24}>
        <h2 className="visually-hidden">Articles</h2>
        <div className="grid">
          {g.posts.map((p) => (
            <ArticleCard key={p.id} p={p} />
          ))}
        </div>
        <Pager g={g} />
      </Band>
    </>
  )
}
