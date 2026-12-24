import type { Metadata } from 'next'

import { getList } from '@/lib/cms'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: { absolute: 'Search – Indigenous-SME Business Magazine' }, robots: { index: false, follow: true } }

/** Searches headlines, summaries and the full text of every article (in the CMS database). */
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> }) {
  const sp = await searchParams
  const q = String([sp.q].flat()[0] || '').trim().slice(0, 120)
  const page = Math.max(1, Number([sp.page].flat()[0]) || 1)
  const r = q ? await getList('search', '', page, q) : null
  const link = (n: number) => `/search/?q=${encodeURIComponent(q)}${n > 1 ? `&page=${n}` : ''}`
  return (
    <>
      <PageBand title="Search" />
      <Band top={48}>
        <form className="s-form" action="/search/" role="search">
          <label className="visually-hidden" htmlFor="q">Search the magazine</label>
          <input id="q" type="search" name="q" defaultValue={q} placeholder="Search articles" autoFocus={!q} />
          <button className="btn btn-maroon">Search</button>
        </form>
        {r ? (
          <>
            <p className="s-count" role="status">{r.total ? `${r.total} result${r.total === 1 ? '' : 's'} for “${q}”` : `Nothing found for “${q}”. Try other words, or browse all topics.`}</p>
            {r.posts.map((p) => (
              <article key={p.id} className="s-hit">
                <a href={p.href} tabIndex={-1} aria-hidden="true"><img src={p.img?.src || '/assets/share-default.jpg'} alt="" loading="lazy" /></a>
                <div>
                  <h2><a href={p.href}>{p.title}</a></h2>
                  <p>{p.excerpt}</p>
                  <span className="meta">{p.author} · {p.date}</span>
                </div>
              </article>
            ))}
            {r.totalPages > 1 ? (
              <nav className="pager" aria-label="Pages">
                <span>{r.page > 1 ? <a className="btn btn-maroon" href={link(r.page - 1)}>Previous</a> : null}</span>
                <span className="meta" style={{ alignSelf: 'center' }}>Page {r.page} of {r.totalPages}</span>
                <span>{r.page < r.totalPages ? <a className="btn btn-maroon" href={link(r.page + 1)}>Next</a> : null}</span>
              </nav>
            ) : null}
          </>
        ) : null}
        {!r || !r.total ? <p style={{ marginTop: 28 }}><a href="/topics/" style={{ color: 'var(--maroon-t)', fontWeight: 600 }}>Browse all topics</a></p> : null}
      </Band>
    </>
  )
}
