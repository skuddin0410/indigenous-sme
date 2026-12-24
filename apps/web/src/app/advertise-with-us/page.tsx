import type { ReactNode } from 'react'

import { getAdvertise, getChrome } from '@/lib/cms'
import { meta } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getAdvertise()).seo)

const ICONS: Record<string, ReactNode> = {
  page: <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></>,
  banner: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M7 13h6" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  article: <><path d="M5 4h14v16H5z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
}
const Svg = ({ n }: { n: string }) => <svg aria-hidden="true" viewBox="0 0 24 24">{ICONS[n] || ICONS.page}</svg>

export default async function Advertise() {
  const [{ hero, options, roles, why, how, cta }, { site }] = await Promise.all([getAdvertise(), getChrome()])
  return (
    <>
      <section className="adv-hero">
        <div className="wrap">
          <div>
            <span className="kicker">{hero.kicker}</span>
            <h1>{hero.title}</h1>
            {hero.text.map((t) => <p key={t}>{t}</p>)}
            <div className="adv-ctas"><a className="btn btn-gold" href={site.mediaKit}>Get the media kit</a><a className="btn btn-white" href="/contact-us/">Talk to our team</a></div>
          </div>
          <ul className="adv-chips" aria-label="Advertising options">{options.items.map((p) => <li key={p.title}><Svg n={p.icon} />{p.title}</li>)}</ul>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <div className="sec-head"><h2>{options.title}</h2></div>
          <div className="adv-grid">
            {options.items.map((p) => (
              <article key={p.title} className="adv-card">
                <span className="adv-icon"><Svg n={p.icon} /></span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                {p.bestFor ? <p className="adv-best"><b>Best for:</b> {p.bestFor}</p> : null}
              </article>
            ))}
            <article className="adv-card adv-card-dark"><h3>{options.combineTitle}</h3><p>{options.combineText}</p><a className="btn btn-gold" href="/contact-us/">{options.combineButton}</a></article>
          </div>
        </div>
      </section>
      <section className="band band-soft">
        <div className="wrap">
          <div className="sec-head"><h2>{roles.title}</h2></div>
          <div className="adv-roles">{roles.items.map((i) => <div key={i.title}><h3>{i.title}</h3><p>{i.text}</p></div>)}</div>
        </div>
      </section>
      <section className="band">
        <div className="wrap feature" style={{ alignItems: 'start' }}>
          <div><span className="kicker">{why.kicker}</span><h2>{why.title}</h2><ul className="adv-why">{why.items.map((i) => <li key={i.title}><b>{i.title}</b> {i.text}</li>)}</ul></div>
          <div><span className="kicker">{how.kicker}</span><h2>{how.title}</h2><ol className="adv-steps">{how.items.map((i) => <li key={i.title}><b>{i.title}</b>{i.text}</li>)}</ol></div>
        </div>
      </section>
      <section className="band band-maroon">
        <div className="wrap feature">
          <div><h2>{cta.title}</h2><p>{cta.text}</p></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <a className="btn btn-gold" href={site.mediaKit}>Download the media kit</a>
            <a className="btn btn-white" href="/contact-us/">Contact our advertising team</a>
            <p style={{ flexBasis: '100%', margin: '8px 0 0' }}>Prefer email? Write to <a href={`mailto:${site.email}`} style={{ color: '#fff', textDecoration: 'underline' }}>{site.email}</a> with &quot;Advertising&quot; in the subject line.</p>
          </div>
        </div>
      </section>
    </>
  )
}
