import type { Metadata } from 'next'

import { getIssueTags, getList } from '@/lib/cms'
import { allIssues, firstSentences, SHELF, type Issue } from '@/lib/reader'
import { SITE_URL } from '@/lib/seo'
import { ArticleCard, Signup } from '@/ui/parts'

export const dynamic = 'force-dynamic'
const title = 'Magazine: every issue of Indigenous-SME'
const description = 'Read the current issue of Indigenous-SME Business Magazine online, browse past issues, and find the stories printed in each one.'
export const metadata: Metadata = { title, description, alternates: { canonical: `${SITE_URL}/magazine/` }, openGraph: { title, description, url: `${SITE_URL}/magazine/` } }

export default async function Magazine() {
  const [issues, tags] = await Promise.all([allIssues(), getIssueTags().catch(() => ({}) as Record<string, number>)])
  const tagOf = (i: Issue) => i.tags.find((t) => tags[t]) || ''
  const [now, ...past] = issues
  const tag = tagOf(now)
  const stories = tag ? ((await getList('tag', tag, 1))?.posts || []).slice(0, 6) : []
  return (
    <>
      <section className="mg-now">
        <div className="wrap">
          <a href={now.href} className="mg-cover" tabIndex={-1} aria-hidden="true"><img src={now.cover} alt="" width={800} height={1035} fetchPriority="high" /></a>
          <div>
            <span className="kicker">Current issue</span>
            <h1><span className="visually-hidden">Indigenous-SME Business Magazine: </span>{now.name}</h1>
            {now.text ? <p>{firstSentences(now.text, 420)}</p> : null}
            <div className="pv-btns">
              <a className="btn btn-gold" href={now.href}>Read the issue</a>
              <a className="btn pv-line" href={SHELF}>All issues on the reading site</a>
            </div>
            <small>{now.pages ? `${now.pages} pages · ` : ''}Opens on read.canadiansme.ca</small>
          </div>
        </div>
      </section>
      {stories.length ? (
        <section className="wrap mg-sec">
          <div className="pv-h"><h2>Stories from this issue</h2><a href={`/tag/${tag}/`}>All {tags[tag]} stories →</a></div>
          <div className="grid">{stories.map((p) => <ArticleCard key={p.id} p={p} />)}</div>
        </section>
      ) : null}
      {past.length ? (
        <section className="wrap mg-sec">
          <div className="pv-h"><h2>Past issues</h2></div>
          <ul className="mg-grid mg-all">
            {past.map((i) => (
              <li key={i.href}>
                <a href={i.href}><img src={i.cover} alt="" loading="lazy" width={800} height={1035} /><b>{i.name}</b></a>
                {tagOf(i) ? <a className="mg-st" href={`/tag/${tagOf(i)}/`}>{tags[tagOf(i)]} stories<span className="visually-hidden"> from {i.name}</span></a> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="wrap mg-sec"><div className="pv-nl"><div><h2>Never miss an issue</h2><p>We email you when the next issue is out. It is free.</p></div><Signup id="nl-mag" /></div></section>
    </>
  )
}
