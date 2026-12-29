import type { Card, Link, PageData } from '@indigenoussme/shared'

import { byRegion, type GuideParts } from '@/lib/guide'
import type { Resource } from '@/lib/resources'

import { ArticleCard, Signup } from './parts'

const List = ({ provinces, current }: { provinces: Link[]; current: string }) => (
  <>
    {byRegion(provinces).map((g) => (
      <div key={g.name}>
        <b>{g.name}</b>
        {g.items.map((p) => (
          <a key={p.href} href={p.href} aria-current={p.href === current ? 'page' : undefined}>
            {p.label} <small aria-hidden="true">{p.code}</small>
          </a>
        ))}
      </div>
    ))}
  </>
)
const Html = ({ html, className }: { html: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />

/** A province guide in parts: the list of provinces on the left, everything else on one shared left edge. */
export function Province({ page, g, provinces, support, stories }: { page: PageData['page']; g: GuideParts; provinces: Link[]; support: Resource[]; stories: Card[] }) {
  const here = `/${page.slug}/`
  return (
    <div className="wrap pv">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a> <i>/</i> <a href="/provinces/">Provinces</a> <i>/</i> <span aria-current="page">{page.title}</span>
      </nav>
      <nav className="pv-nav" aria-label="Provinces and territories">
        <h2>Provinces and territories</h2>
        <List provinces={provinces} current={here} />
      </nav>
      <details className="pv-pick">
        <summary>Choose another province or territory</summary>
        <List provinces={provinces} current={here} />
      </details>
      <div className="pv-main">
        <header className="pv-hero">
          <div>
            <a className="kicker" href="/provinces/">Province guide</a>
            <h1><span>Doing business in</span> {page.title}</h1>
            <p>{g.subtitle}</p>
            <div className="pv-btns">
              <a className="btn btn-gold" href="#support">Indigenous support</a>
              <a className="btn pv-line" href="#organizations">{g.orgs.length} organizations</a>
              <a className="btn pv-line" href="#why">Why {page.title}</a>
            </div>
          </div>
          {g.photo ? <img src={g.photo} alt="" fetchPriority="high" width={700} height={500} /> : null}
        </header>

        <section id="support">
          <h2>Indigenous business support</h2>
          <p className="pv-sub">Programs made for First Nations, Inuit and Métis entrepreneurs.</p>
          <div className="pv-sup">
            {support.map((r) => (
              <a key={r.href} href={r.href}>
                <b>{r.title}</b>
                <small>{r.by}</small>
                <span aria-hidden="true">→</span>
              </a>
            ))}
          </div>
        </section>

        <section id="why">
          <h2>Why {page.title}</h2>
          <Html className="pv-lead" html={g.lead} />
          <p className="pv-gen">This is a general CanadianSME guide, written for every small business owner in {page.title}.</p>
          <div className="pv-why">
            {g.why.map((w) => (
              <div key={w.title}>
                <h3>{w.title}</h3>
                <Html html={w.html} />
              </div>
            ))}
          </div>
        </section>

        <section id="organizations">
          <h2>Organizations that can help</h2>
          <p className="pv-sub">Chambers of commerce, funding and advice for businesses in {page.title}.</p>
          <div className="pv-orgs">
            {g.orgs.map((o) => (
              <article key={o.name}>
                <div className="pv-logo">{o.logo ? <img src={o.logo} alt="" loading="lazy" /> : null}</div>
                <h3>{o.name}</h3>
                <Html html={o.first} />
                {o.more ? <details><summary>Read more</summary><Html html={o.more} /></details> : null}
                {o.href ? <a className="pv-go" href={o.href}>Visit website <span aria-hidden="true">→</span><span className="visually-hidden"> of {o.name}</span></a> : null}
              </article>
            ))}
          </div>
        </section>

        {stories.length >= 3 ? (
          <section>
            <div className="pv-h"><h2>Our stories that mention {page.title}</h2><a href={`/search/?q=${encodeURIComponent(page.title)}`}>All stories →</a></div>
            <div className="grid">{stories.slice(0, 3).map((p) => <ArticleCard key={p.id} p={p} />)}</div>
          </section>
        ) : null}

        <section className="pv-nl">
          <div><h2>Get the newsletter</h2><p>Stories, interviews and opportunities for Indigenous business, free in your inbox.</p></div>
          <Signup id="nl-guide" />
        </section>
      </div>
    </div>
  )
}
