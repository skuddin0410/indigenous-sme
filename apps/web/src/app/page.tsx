import type { Card, HomeBox } from '@indigenoussme/shared'

import { getChrome, getHome, getIssueTags, getList } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { allIssues, firstSentences } from '@/lib/reader'
import { Icon } from '@/ui/icons'
import { Signup } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getHome()).seo, { plainTitle: true })

const Tag = ({ p }: { p: Card }) => (p.mainCat ? <a className="h-tag" href={p.mainCat.href}>{p.mainCat.name}</a> : null)
const Meta = ({ p, author = true }: { p: Card; author?: boolean }) => (
  <div className="h-meta">
    {author ? <span>{p.author}</span> : null}
    <span>{p.date}</span>
    <span>{p.mins} min read</span>
  </div>
)
const Title = ({ p }: { p: Card }) => <a href={p.href} title={p.title}>{p.title}</a>
const src = (p: Card, big = false) => (big ? p.big?.src : p.img?.src) || '/assets/share-default.jpg'

const Overlay = ({ p, big = false }: { p: Card; big?: boolean }) => (
  <article className={`h-ov${big ? ' big' : ''}`}>
    <img src={src(p, big)} alt="" {...(big ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />
    <div className="h-ovt">
      <Tag p={p} />
      <h3><Title p={p} /></h3>
      <Meta p={p} author={big} />
    </div>
  </article>
)
/** Top stories: the whole picture, then the words under it. */
const Top = ({ p, big = false }: { p: Card; big?: boolean }) => (
  <article className={`h-tp${big ? ' big' : ''}`}>
    <img src={src(p, big)} alt="" {...(big ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} width={700} height={500} />
    <div>
      <Tag p={p} />
      <h3><Title p={p} /></h3>
      {big && p.excerpt ? <p>{p.excerpt}</p> : null}
      <Meta p={p} author={big} />
    </div>
  </article>
)
const Photo = ({ p }: { p: Card }) => (
  <a href={p.href} className="ph" tabIndex={-1} aria-hidden="true">
    <img src={src(p)} alt="" loading="lazy" width={700} height={500} />
  </a>
)
const CardBox = ({ p, ex = false }: { p: Card; ex?: boolean }) => (
  <article className="h-card">
    <Photo p={p} />
    <Tag p={p} />
    <h3><Title p={p} /></h3>
    {ex ? <p className="ex">{p.excerpt}</p> : null}
    <Meta p={p} />
  </article>
)
const Row = ({ p, small = false }: { p: Card; small?: boolean }) => (
  <article className={`h-row${small ? ' sm' : ''}`}>
    <Photo p={p} />
    <div>
      {small ? null : <Tag p={p} />}
      <h3><Title p={p} /></h3>
      <Meta p={p} author={!small} />
    </div>
  </article>
)
const Head = ({ t, url, more = 'See all' }: { t: string; url?: string; more?: string }) => (
  <div className="h-sh">
    <h2>{t}</h2>
    {url ? <a href={url} className="more">{more} →</a> : null}
  </div>
)
const Column = ({ b }: { b: HomeBox }) =>
  b.posts.length ? (
    <div className="h-ccol">
      <Head t={b.title} url={b.href} />
      <CardBox p={b.posts[0]} />
      <div className="h-list">{b.posts.slice(1).map((p) => <Row key={p.id} p={p} small />)}</div>
    </div>
  ) : null

/** The homepage: the first version's src/index.njk, box for box. */
export default async function Home() {
  const [h, { site, provinces }, issues, tags] = await Promise.all([getHome(), getChrome(), allIssues(), getIssueTags().catch(() => ({}) as Record<string, number>)])
  const b = h.boxes
  const bw = b.womanOfMonth.posts[0]
  const [pod, ...pods] = h.podcasts
  const m = h.magazine
  const [issue, ...past] = issues
  const tag = issue.tags.find((t) => tags[t]) || ''
  const printed = tag ? ((await getList('tag', tag, 1).catch(() => null))?.posts || []).filter((p) => p.img) : []
  const cover = m.cover?.src || issue.cover
  const follow = ([['fb', 'Facebook', site.social.facebook], ['li', 'LinkedIn', site.social.linkedin], ['ig', 'Instagram', site.social.instagram], ['x', 'X', site.social.x]] as const).filter((f) => f[2])
  return (
    <>
    <h1 className="visually-hidden">{site.title}</h1>
    {/* The same opening as CanadianSME.ca's Indigenous slide. The issue: CMS › Homepage › Magazine edition. */}
    <section className="hx" aria-label="Latest magazine issue">
      <picture className="hx-bg">
        <source media="(max-width:860px)" srcSet="/assets/hero/indigenous-960.webp" />
        <img src="/assets/hero/indigenous.webp" alt="" width={1774} height={887} fetchPriority="high" />
      </picture>
      <div className="wrap hx-in">
        <div className="hx-t">
          <img className="hx-logo" src="/assets/logo-light.png" alt="Indigenous-SME" width={900} height={150} />
          <p className="hx-k">People <i /> Business <i /> Opportunity</p>
          <h2>Celebrating <em>Indigenous</em> Entrepreneurs</h2>
          <p className="hx-s">Stories, insights, and opportunities to support Indigenous businesses across Canada.</p>
          <div className="hx-b">
            <a className="hx-1" href={issue.href}>Read latest issue <span aria-hidden="true">→</span></a>
            <a className="hx-2" href="/subscribe-now/">Subscribe free</a>
          </div>
        </div>
        <a className="hx-c" href={issue.href} aria-label={`Read the ${issue.name} issue`}>
          <img src={cover} alt="" width={800} height={1035} fetchPriority="high" />
        </a>
      </div>
    </section>
    <div className="home">
      {h.hero.length ? (
        <section className="wrap">
          <Head t="Top stories" url="/topics/" more="All stories" />
          <div className="h-top">
            <Top p={h.hero[0]} big />
            {h.hero.slice(1, 5).map((p) => <Top key={p.id} p={p} />)}
          </div>
        </section>
      ) : null}

      <section className="wrap">
        <div className="h-trend">
          {h.trending.map((p, i) => (
            <article key={p.id} className="h-tc">
              <span className="num">0{i + 1}</span>
              <div>
                <Tag p={p} />
                <h3><Title p={p} /></h3>
                <small>{p.date}</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      {h.leaderboard ? (
        <section className="wrap h-lb">
          <div className="ad-label">Advertisement</div>
          <a className="ad" href={h.leaderboard.link} rel="sponsored noopener"><img src={h.leaderboard.img.src} alt={h.leaderboard.alt} loading="lazy" width={h.leaderboard.img.w} height={h.leaderboard.img.h} /></a>
        </section>
      ) : null}

      <section className="wrap h-split">
        <div>
          <Head t={b.latest.title} url={b.latest.href} />
          <div className="h-latest">{b.latest.posts.map((p) => <Row key={p.id} p={p} />)}</div>
          {b.latest.href ? <a href={b.latest.href} className="btn h-ghost">More stories</a> : null}
        </div>
        <aside className="h-side">
          <div>
            <Head t="Follow us" />
            <div className="h-follow">
              {follow.map(([cls, name, url]) => (
                <a key={cls} href={url} className={cls}><Icon name={name} size={20} />{name}</a>
              ))}
            </div>
          </div>
          <div>
            <Head t={b.popular.title} />
            <ol className="h-ml">
              {b.popular.posts.map((p, i) => (
                <li key={p.id}>
                  <span className="n">{i + 1}</span>
                  <div><Title p={p} /><small>{p.date}</small></div>
                </li>
              ))}
            </ol>
          </div>
          {h.sidebar ? (
            <div>
              <div className="ad-label">Advertisement</div>
              <a className="ad" href={h.sidebar.link} rel="sponsored noopener"><img src={h.sidebar.img.src} alt={h.sidebar.alt} loading="lazy" width={h.sidebar.img.w} height={h.sidebar.img.h} /></a>
            </div>
          ) : (
            <a href="/advertise-with-us/" className="h-adslot"><small>Advertisement</small><b>Your ad here</b><span>Advertise with us →</span></a>
          )}
        </aside>
      </section>

      <section className="h-mz" aria-labelledby="mz">
        <div className="wrap">
          <div className="h-sh dark"><h2 id="mz">The magazine</h2><a href="/magazine/" className="more">All {issues.length > 1 ? `${issues.length} issues` : 'issues'} →</a></div>
          <div className="h-mz1">
            <a href={issue.href} tabIndex={-1} aria-hidden="true"><img src={cover} alt="" loading="lazy" width={800} height={1035} /></a>
            <div>
              <span className="h-kick">Current issue</span>
              <h3>{issue.name}</h3>
              <p>{firstSentences(issue.text, 300) || m.text}</p>
              <a className="btn btn-gold" href={issue.href}>Read the issue</a>
            </div>
            {printed.length ? (
              <div className="h-mzs">
                <h3>Stories from this issue</h3>
                {printed.slice(0, 4).map((p) => <a key={p.id} href={p.href}><img src={src(p)} alt="" loading="lazy" width={700} height={500} /><span>{p.title}</span></a>)}
                <a className="more" href={`/tag/${tag}/`}>All {tags[tag]} stories →</a>
              </div>
            ) : null}
          </div>
          {past.length ? (
            <>
              <h3 className="h-mzp">Past issues</h3>
              <ul className="mg-grid">{past.slice(0, 7).map((i) => <li key={i.href}><a href={i.href}><img src={i.cover} alt="" loading="lazy" width={800} height={1035} /><b>{i.name}</b></a></li>)}</ul>
            </>
          ) : null}
        </div>
      </section>

      {bw ? (
        <section className="h-bw">
          <div className="wrap h-bwin">
            <a href={bw.href} tabIndex={-1} aria-hidden="true"><img src={src(bw, true)} alt="" loading="lazy" width={bw.big?.w} height={bw.big?.h} /></a>
            <div>
              <span className="h-kick">{b.womanOfMonth.title}</span>
              <h2><Title p={bw} /></h2>
              <p>{bw.excerpt}</p>
              <a href={bw.href} className="btn btn-gold">Read her story</a>
              <div className="h-bwm">
                {b.womanOfMonth.posts.slice(1).map((p) => (
                  <a key={p.id} href={p.href} title={p.title}><img src={src(p)} alt="" loading="lazy" width={700} height={500} /><span>{p.title}</span></a>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="wrap h-cols3"><Column b={b.colA} /><Column b={b.colB} /><Column b={b.colC} /></section>

      {pod ? (
        <section className="h-pod">
          <div className="wrap">
            <div className="h-sh dark">
              <h2><Icon name="podcast" size={26} /> Indigenous SME Podcast</h2>
              <a href="/podcast/" className="more">All episodes →</a>
            </div>
            <div className="h-podg">
              <article className="h-pf">
                <img src={pod.img?.src || '/assets/share-default.jpg'} alt="" loading="lazy" width={pod.img?.w} height={pod.img?.h} />
                <div>
                  <span className="h-kick">Latest episode</span>
                  <h3><a href={pod.url} title={pod.title}>{pod.title}</a></h3>
                  <p>{pod.summary.length > 230 ? `${pod.summary.slice(0, 230).replace(/\s+\S*$/, '')}...` : pod.summary}</p>
                  <a href={pod.url} className="btn btn-gold"><Icon name="play" size={16} />&nbsp;Listen now</a>
                </div>
              </article>
              <div className="h-pl">
                {pods.map((p) => (
                  <a key={p.url} href={p.url} className="h-pe" title={p.title}>
                    <img src={p.img?.src || '/assets/share-default.jpg'} alt="" loading="lazy" width={100} height={76} />
                    <span className="cl">{p.title}</span>
                    <i><Icon name="play" size={14} /></i>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="wrap">
        <Head t={b.interviews.title} url={b.interviews.href} />
        <div className="h-g4">{b.interviews.posts.map((p) => <CardBox key={p.id} p={p} />)}</div>
      </section>

      <section className="wrap h-split">
        <div>
          <Head t={b.women.title} url={b.women.href} />
          <div className="h-g2">{b.women.posts.slice(0, 2).map((p) => <CardBox key={p.id} p={p} ex />)}</div>
          <div className="h-list two">{b.women.posts.slice(2).map((p) => <Row key={p.id} p={p} small />)}</div>
          <Head t={b.culture.title} url={b.culture.href} />
          <div className="h-mos">{b.culture.posts.map((p) => <Overlay key={p.id} p={p} />)}</div>
        </div>
        <aside className="h-side">
          <div className="h-nlbox">
            <h3>{h.newsletter.boxTitle}</h3>
            <p>{h.newsletter.boxText}</p>
            <Signup id="nl-home" />
          </div>
          <div>
            <Head t={b.editors.title} />
            <div className="h-list">{b.editors.posts.map((p) => <Row key={p.id} p={p} small />)}</div>
          </div>
          <div>
            <Head t="Popular topics" url="/topics/" more="All" />
            <div className="h-chips">{h.topics.slice(0, 10).map((t) => <a key={t.href} href={t.href}>{t.name}</a>)}</div>
          </div>
        </aside>
      </section>

      <section className="h-adv">
        <div className="wrap h-advin">
          <div>
            <span className="h-kick">Advertise with us</span>
            <h2>{h.advertise.title}</h2>
            <p>{h.advertise.text}</p>
            <div className="h-btns"><a href="/advertise-with-us/" className="btn btn-gold">See advertising options</a><a href={site.mediaKit} className="btn h-line">Get the media kit</a></div>
          </div>
          <ul>{h.advertise.items.map((i) => <li key={i.title}><b>{i.title}</b><span>{i.text}</span></li>)}</ul>
        </div>
      </section>

      <section className="wrap">
        <Head t="Explore by topic" url="/topics/" more="All topics" />
        <div className="h-topics">{h.topics.map((t) => <a key={t.href} href={t.href}><b>{t.name}</b><span>{t.count} articles</span></a>)}</div>
      </section>

      <section className="wrap">
        <Head t="Stories from every province and territory" url="/provinces/" more="All provinces" />
        <div className="h-chips big">{provinces.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}</div>
      </section>

      <section className="wrap">
        <Head t={b.more.title} url={b.more.href} />
        <div className="h-g4">{b.more.posts.map((p) => <CardBox key={p.id} p={p} />)}</div>
      </section>

      <section className="h-nlband">
        <div className="wrap h-nlin">
          <div><h2>{h.newsletter.bandTitle}</h2><p>{h.newsletter.bandText}</p></div>
          <Signup id="nl-band" />
        </div>
      </section>
    </div>
    </>
  )
}
