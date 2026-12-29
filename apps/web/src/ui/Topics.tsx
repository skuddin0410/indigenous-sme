import type { ListData, Topic } from '@indigenoussme/shared'

import { ArticleCard, Pager } from './parts'

const Row = ({ t, current }: { t: Topic; current: string }) => (
  <a href={t.href} aria-current={t.href === current ? 'page' : undefined}>
    {t.name} <span>{t.count}</span>
  </a>
)
const FIRST = 14

function List({ topics, current, total }: { topics: Topic[]; current: string; total: number }) {
  const rest = topics.slice(FIRST)
  return (
    <>
      <Row t={{ name: 'All articles', href: '/topics/', count: total }} current={current} />
      {topics.slice(0, FIRST).map((t) => <Row key={t.href} t={t} current={current} />)}
      {rest.length ? (
        <details open={rest.some((t) => t.href === current)}>
          <summary>{rest.length} more topics</summary>
          {rest.map((t) => <Row key={t.href} t={t} current={current} />)}
        </details>
      ) : null}
    </>
  )
}

/** Topics and category pages, like CanadianSME's article pages: topics on the left, picture cards on the right. */
export function TopicPage({ g, topics, total, title, intro }: { g: ListData; topics: Topic[]; total: number; title: string; intro?: string }) {
  const all = g.basePath === '/topics/'
  return (
    <div className="wrap tp">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a> <i>/</i> {all ? <span aria-current="page">Topics</span> : <><a href="/topics/">Topics</a> <i>/</i> <span aria-current="page">{title}</span></>}
      </nav>
      <header className="tp-head">
        <div>
          <span className="kicker">{g.total.toLocaleString('en-CA')} article{g.total === 1 ? '' : 's'}</span>
          <h1>{title}</h1>
          {intro ? <p>{intro}</p> : null}
        </div>
        <form className="tp-s" action="/search/" role="search">
          <label className="visually-hidden" htmlFor="tp-q">Search all articles</label>
          <input id="tp-q" type="search" name="q" placeholder="Search all articles" required />
          <button className="btn btn-maroon" type="submit">Search</button>
        </form>
      </header>
      <nav className="tp-nav" aria-label="Topics">
        <h2>Topics</h2>
        <List topics={topics} current={g.basePath} total={total} />
      </nav>
      <details className="tp-pick">
        <summary>{all ? 'Choose a topic' : `Topic: ${title}`}</summary>
        <List topics={topics} current={g.basePath} total={total} />
      </details>
      <div className="tp-main">
        <h2 className="visually-hidden">Articles</h2>
        <div className="grid">{g.posts.map((p) => <ArticleCard key={p.id} p={p} />)}</div>
        <Pager g={g} />
      </div>
    </div>
  )
}
