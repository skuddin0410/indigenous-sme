/**
 * GET /api/site/*  — the website's data, in the shapes of packages/shared/src/site.ts.
 *
 * Security: every query runs WITHOUT a user (`overrideAccess: false`, no `req`), so only what the
 * public may read comes back — published documents only, never drafts, users, submissions or
 * audit logs. Responses only contain the fields the mappers copy.
 */
import { sql } from '@payloadcms/db-postgres'
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'

import type { AboutData, Ad, AdvertiseData, Card, ChromeData, Contact, Episode, HomeData, Link, ListData, ListKind, PageData, PostData, Resolved, SimpleData, SimpleKey, SitemapEntry, Topic } from '@indigenoussme/shared'
import { lexicalToHtml } from '@indigenoussme/shared'
import { getServerURL, getSiteURL } from '../utilities/revalidate'
import { sanitizeHtml } from '../utilities/sanitizeHtml'
import { htmlToText } from '../utilities/text'
import { authorName, card, catLink, categoryOf, img, obj, postHref, rows, seoFor, str, type Doc } from './common'
import { homePicks, type BoxKey } from './homePicks'
import { optimizeArticleImages } from './postImages'

const PUBLIC = { overrideAccess: false as const, draft: false as const }
const PER_PAGE = 12
/** Fresh for a minute; the CDN keeps serving (and refreshes in the background) for up to a day. */
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const POST_CACHE = 'public, s-maxage=20, stale-while-revalidate=20'

const CARD_SELECT = { title: true, slug: true, excerpt: true, featuredImage: true, publishedAt: true, primaryCategory: true, categories: true, authors: true, readingTime: true } as const

const published: Where = { _status: { equals: 'published' } }
const and = (...w: (Where | undefined)[]): Where => ({ and: w.filter(Boolean) as Where[] })

const json = (data: unknown, status = 200, cache = CACHE) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? cache : 'public, s-maxage=30', 'Access-Control-Allow-Origin': '*' } })
const notFound = (what: string) => json({ error: `${what} not found` }, 404)

const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()
const slugParam = (req: PayloadRequest) => {
  // One WordPress address has letters outside a-z (…nchḵay̓…), so any letter, mark or digit is allowed.
  const s = param(req, 'slug').toLowerCase()
  return /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_.-]{0,250}$/u.test(s) ? s : ''
}
const pageParam = (req: PayloadRequest) => Math.min(1000, Math.max(1, Number(param(req, 'page')) || 1))
const ctx = () => ({ base: getServerURL(), site: getSiteURL() })

async function findOne(payload: Payload, collection: any, where: Where, depth = 1): Promise<Doc | null> {
  const r = await payload.find({ collection, where, limit: 1, depth, pagination: false, ...PUBLIC })
  return (r.docs[0] as Doc) ?? null
}
const all = async (payload: Payload, collection: any, sort: string, depth = 1, where?: Where) =>
  (await payload.find({ collection, sort, depth, where, limit: 1000, pagination: false, ...PUBLIC })).docs as Doc[]
const global = (payload: Payload, slug: any, depth = 1) => payload.findGlobal({ slug, depth, ...PUBLIC }) as Promise<Doc>

const postsPage = (payload: Payload, where: Where | undefined, limit: number, page = 1) =>
  payload.find({ collection: 'posts', where: and(published, where), sort: ['-publishedAt', 'id'], limit, page, depth: 1, select: CARD_SELECT, ...PUBLIC })
const idOf = (x: unknown) => (obj(x) ? obj(x)!.id : x) as number | string
const idsOf = (v: unknown) => rows(v).map(idOf).filter((x) => x !== null && x !== undefined && x !== '')
const paras = (v: unknown) =>
  str(v)
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
const lines = (v: unknown) =>
  str(v)
    .split(/\n+/)
    .map((t) => t.trim())
    .filter(Boolean)
const items = (v: unknown) => rows<Doc>(v).map((i) => ({ title: str(i.title), text: str(i.text) }))

const handler =
  (fn: (req: PayloadRequest) => Promise<Response>) =>
  async (req: PayloadRequest): Promise<Response> => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`site api ${req.url}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500 })
    }
  }
const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({ path: `/site/${name}`, method: 'get', handler: handler(fn) })

const linkOf = (l: Doc): Link => ({ label: str(l.label), href: str(l.href) })

/** The first real paragraph, cut at a word: the Google description of a page nobody wrote one for. */
const firstWords = (html: string) => {
  const text = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => htmlToText(m[1])).find((t) => t.length > 60) || ''
  return text.length > 158 ? `${text.slice(0, 157).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, '')}…` : text
}

/** Body text as HTML: the editor content, or the original HTML of an imported article that is shown as it was. */
async function bodyHtml(payload: Payload, d: Doc, base: string) {
  const html = d.useLegacyHtml && d.legacyHtml ? str(d.legacyHtml) : lexicalToHtml(d.content) || str(d.legacyHtml)
  const abs = (u: string) => (u.startsWith('/') ? `${base}${u}` : u)
  // Files kept on this server (local copies without Supabase Storage) need the CMS address in front.
  const local = html.replace(/(\ssrc=")(\/api\/media\/)/g, (_, a, b) => `${a}${base}${b}`)
  return optimizeArticleImages(sanitizeHtml(local), payload, abs)
}

const adOf = (a: Doc | null, base: string): Ad | null => {
  const i = img(a?.image, base)
  return i ? { img: i, alt: str(a?.alt), link: str(a?.link) } : null
}
const episodeOf = (base: string) => (e: Doc): Episode => ({ title: str(e.title), summary: str(e.summary), url: str(e.url), img: img(e.image, base, 'large') })

const provinces = async (payload: Payload): Promise<Link[]> =>
  (await payload.find({ collection: 'pages', where: and(published, { provinceGuide: { equals: true } }), sort: 'title', limit: 50, depth: 0, pagination: false, select: { title: true, slug: true }, ...PUBLIC })).docs.map((d: Doc) => ({ label: str(d.title), href: `/${str(d.slug)}/` }))

/** Every published article with just its categories and whether it has a picture, newest first. */
async function light(payload: Payload) {
  const r = await payload.find({ collection: 'posts', where: published, sort: ['-publishedAt', 'id'], limit: 20000, depth: 0, pagination: false, select: { categories: true, featuredImage: true }, ...PUBLIC })
  return (r.docs as Doc[]).map((d) => ({ id: d.id as number | string, cats: idsOf(d.categories), image: Boolean(d.featuredImage) }))
}

/** Every category that has articles, most articles first. */
async function topicList(payload: Payload): Promise<Topic[]> {
  const [posts, cats] = await Promise.all([light(payload), all(payload, 'categories', 'title', 0)])
  const n = new Map<string, number>()
  for (const p of posts) for (const c of new Set(p.cats)) n.set(String(c), (n.get(String(c)) || 0) + 1)
  return cats
    .map((c) => ({ ...catLink(c)!, count: n.get(String(c.id)) || 0 }))
    .filter((t) => t.href && t.count)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/**
 * Search inside articles (title, summary and full text). Words match by stem and as prefixes.
 * Returns post ids, best first.
 */
async function search(payload: Payload, q: string): Promise<number[]> {
  const terms = q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((t) => t.length > 1)
    .slice(0, 8)
  if (!terms.length) return []
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }).drizzle
  const tsq = terms.map((t) => (t.length <= 2 ? t : `${t}:*`)).join(' & ')
  const r = await db.execute(sql`
    select p.id
    from posts p, to_tsquery('english', ${tsq}) x(q)
    where p._status = 'published' and isme_post_tsv(p.title::text, p.excerpt::text, p.legacy_html::text, p.content) @@ x.q
    order by ts_rank(setweight(to_tsvector('english', coalesce(p.title, '')), 'A') || setweight(to_tsvector('english', coalesce(p.excerpt, '')), 'B'), x.q) desc, p.published_at desc nulls last
    limit 200`)
  return r.rows.map((x) => Number(x.id))
}

/** "Advertising: ads@example.ca", or just the address, one per line. */
const contacts = (v: unknown): Contact[] =>
  str(v)
    .split('\n')
    .map((l) => /^(?:(.+?)\s*:\s*)?([^\s:]+@[^\s:]+)$/.exec(l.trim()))
    .filter((m): m is RegExpExecArray => Boolean(m))
    .map((m) => ({ label: m[1] || '', email: m[2] }))

const BOXES: BoxKey[] = ['latest', 'popular', 'womanOfMonth', 'colA', 'colB', 'colC', 'interviews', 'women', 'culture', 'editors', 'more']

export const siteEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const p = req.payload
    const { base } = ctx()
    const [nav, s, h, prov, recent] = await Promise.all([
      global(p, 'navigation', 0),
      global(p, 'site-settings', 1),
      global(p, 'homepage', 1),
      provinces(p),
      p.find({ collection: 'posts', where: published, sort: ['-publishedAt', 'id'], limit: 16, depth: 0, select: { title: true, slug: true }, ...PUBLIC }),
    ])
    const social = obj(s.social) || {}
    const ha = obj(h.headerAd) || {}
    const data: ChromeData = {
      site: {
        name: str(s.name) || 'Indigenous-SME',
        title: str(s.title) || 'Indigenous-SME Business Magazine',
        tagline: str(s.tagline),
        description: str(s.description),
        group: str(s.group),
        email: str(s.email),
        mediaKit: str(s.mediaKitUrl) || '/contact-us/',
        social: { linkedin: str(social.linkedin), instagram: str(social.instagram), x: str(social.x), facebook: str(social.facebook) },
        logo: img(s.logo, base)?.src || '',
        logoLight: img(s.logoLight, base)?.src || '',
        shareImage: img(s.shareImage, base, 'og')?.src || '',
        gaId: str(s.googleAnalyticsId),
      },
      menu: rows<Doc>(nav.items).map(linkOf),
      family: rows<Doc>(nav.family).map(linkOf),
      provinces: prov,
      // The newest eleven are on the homepage already (Latest stories, Top stories).
      trending: (recent.docs as Doc[]).slice(11, 16).map((d) => ({ label: str(d.title), href: postHref(d) })),
      headerAd: { ad: adOf(ha, base), title: str(ha.title), button: str(ha.button), link: str(ha.link) || '/advertise-with-us/' },
      // action and direct: only for a website build from before 30 Dec 2026.
      newsletter: { confirm: Boolean(process.env.MAILCHIMP_API_KEY && process.env.MAILCHIMP_AUDIENCE_ID), action: '', direct: false },
    }
    return json(data)
  }),

  ep('home', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const [h, s, posts, episodes] = await Promise.all([
      global(p, 'homepage', 1),
      global(p, 'site-settings', 0),
      light(p),
      p.find({ collection: 'podcast-episodes', sort: '-number', limit: 4, depth: 1, ...PUBLIC }),
    ])
    const box = (k: BoxKey) => obj(h[k]) || {}
    const picks = homePicks(posts, idsOf(h.heroPosts), Object.fromEntries(BOXES.map((k) => [k, idsOf(box(k).categories)])), idsOf(h.skipCategories))
    const wanted = [...picks.hero, ...picks.trending, ...Object.values(picks.boxes).flat()]
    const found = wanted.length ? await postsPage(p, { id: { in: wanted } }, wanted.length) : { docs: [] }
    const byId = new Map((found.docs as Doc[]).map((d) => [String(d.id), card(d, base)]))
    const get = (ids: (number | string)[]) => ids.map((id) => byId.get(String(id))).filter((c): c is Card => Boolean(c))
    const m = obj(h.magazine) || {}
    const a = obj(h.advertise) || {}
    const n = obj(h.newsletter) || {}
    const data: HomeData = {
      seo: seoFor({ title: [str(s.title), str(s.tagline)].filter(Boolean).join(' – '), description: str(s.description), path: '/', site }),
      hero: get(picks.hero),
      trending: get(picks.trending),
      boxes: Object.fromEntries(
        BOXES.map((k) => [k, { title: str(box(k).title), href: catLink(rows(box(k).categories).map(obj).find(Boolean) ?? null)?.href || '', posts: get(picks.boxes[k]) }]),
      ) as HomeData['boxes'],
      topics: rows<Doc>(h.topics)
        .map((t) => {
          const c = catLink(obj(t.category))
          const ids = [idOf(t.category), ...idsOf(t.alsoCount)]
          return c ? { ...c, count: posts.filter((x) => x.cats.some((y) => ids.includes(y))).length } : null
        })
        .filter((t): t is Topic => Boolean(t)),
      podcasts: (episodes.docs as Doc[]).map(episodeOf(base)),
      leaderboard: adOf(obj(h.leaderboard), base),
      sidebar: adOf(obj(h.sidebar), base),
      magazine: { title: str(m.title), text: str(m.text), url: str(m.url), cover: img(m.cover, base, 'card') },
      advertise: { title: str(a.title), text: str(a.text), items: items(a.items) },
      newsletter: { boxTitle: str(n.boxTitle), boxText: str(n.boxText), bandTitle: str(n.bandTitle), bandText: str(n.bandText) },
    }
    return json(data)
  }),

  ep('post', async (req) => {
    const slug = slugParam(req)
    if (!slug) return notFound('Post')
    const p = req.payload
    const { base, site } = ctx()
    const d = await findOne(p, 'posts', and(published, { slug: { equals: slug } }), 2)
    if (!d) return notFound('Post')
    const cats = idsOf(d.categories)
    const picked = idsOf(d.relatedPosts)
    const related = await postsPage(p, picked.length ? { id: { in: picked } } : and({ id: { not_equals: d.id } }, { categories: { in: cats.length ? cats : [0] } }), 3)
    // Small categories: make up three with the newest stories.
    const found = related.docs as Doc[]
    const fill = found.length < 3 ? ((await postsPage(p, { id: { not_in: [d.id, ...found.map((x) => x.id)] } }, 3 - found.length)).docs as Doc[]) : []
    const media = obj(d.featuredImage)
    const author = rows<Doc>(d.authors).map(obj).find(Boolean) ?? null
    const data: PostData = {
      seo: seoFor({ title: str(d.title), description: str(d.excerpt), path: `/${slug}/`, site, meta: obj(d.meta), image: img(obj(d.meta)?.image, base, 'og')?.src || img(media, base, 'og')?.src }),
      post: {
        ...card(d, base),
        slug,
        html: await bodyHtml(p, d, base),
        modifiedIso: str(d.contentUpdatedAt || d.publishedAt),
        big: img(media, base, 'xlarge'),
        cats: rows(d.categories).map((c) => catLink(obj(c))).filter((c): c is { name: string; href: string } => Boolean(c)),
        tags: rows(d.tags).map(obj).filter((t): t is Doc => Boolean(t?.slug)).map((t) => ({ name: str(t.title), href: `/tag/${str(t.slug)}/` })),
        author: authorName(d),
        authorHref: author ? `/author/${str(author.slug)}/` : '',
        imgCaption: str(media?.credit || media?.caption),
        cat: catLink(categoryOf(d)),
      },
      related: [...found, ...fill].map((x) => card(x, base)),
      ...(fill.length ? { relatedMixed: true } : {}),
    }
    return json(data, 200, POST_CACHE)
  }),

  /** ?kind=category|tag|author|latest|search &slug= &s= &page= */
  ep('list', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const kind = param(req, 'kind') as ListKind
    const page = pageParam(req)
    const slug = slugParam(req)
    const out = (x: Partial<ListData> & Pick<ListData, 'title' | 'basePath'>, docs: Doc[], total: number, totalPages: number, meta: Doc | null = null): ListData => ({
      seo: seoFor({ title: page > 1 ? `${x.title} (page ${page})` : x.title, description: x.description, path: `${x.basePath}${page > 1 ? `page/${page}/` : ''}`, site, meta }),
      kind,
      description: '',
      posts: docs.map((d) => card(d, base)),
      page,
      totalPages,
      total,
      ...x,
    })
    if (kind === 'search') {
      const q = param(req, 's').slice(0, 120)
      const ids = q ? await search(p, q) : []
      const slice = ids.slice((page - 1) * PER_PAGE, page * PER_PAGE)
      const r = slice.length ? await postsPage(p, { id: { in: slice } }, slice.length) : { docs: [] }
      const byId = new Map((r.docs as Doc[]).map((d) => [Number(d.id), d]))
      return json(out({ title: q, basePath: '/search/' }, slice.map((id) => byId.get(id)).filter((d): d is Doc => Boolean(d)), ids.length, Math.max(1, Math.ceil(ids.length / PER_PAGE))), 200, 'public, s-maxage=60')
    }
    let where: Where | undefined
    let head: Pick<ListData, 'title' | 'basePath' | 'description'> = { title: 'Latest', basePath: '/', description: '' }
    let meta: Doc | null = null
    if (kind === 'category' || kind === 'tag') {
      const t = slug ? await findOne(p, kind === 'category' ? 'categories' : 'tags', { slug: { equals: slug } }, 0) : null
      if (!t) return notFound(kind)
      where = { [kind === 'category' ? 'categories' : 'tags']: { in: [t.id] } }
      head = { title: str(t.title), basePath: `/${kind}/${slug}/`, description: str(t.description) }
      meta = obj(t.meta)
    } else if (kind === 'author') {
      const a = slug ? await findOne(p, 'authors', { slug: { equals: slug } }, 0) : null
      if (!a) return notFound('Author')
      where = { authors: { in: [a.id] } }
      head = { title: str(a.name), basePath: `/author/${slug}/`, description: str(a.bio) }
    } else if (kind === 'all') head = { title: 'Topics', basePath: '/topics/', description: '' }
    else if (kind !== 'latest') return notFound('List')
    const r = await postsPage(p, where, kind === 'latest' ? 20 : PER_PAGE, page)
    if (!r.docs.length && kind !== 'latest') return notFound('Page')
    return json(out(head, r.docs as Doc[], r.totalDocs || 0, r.totalPages || 1, meta))
  }),

  ep('page', async (req) => {
    const slug = slugParam(req)
    const d = slug ? await findOne(req.payload, 'pages', and(published, { slug: { equals: slug } }), 2) : null
    if (!d) return notFound('Page')
    const { base, site } = ctx()
    const html = await bodyHtml(req.payload, d, base)
    const data: PageData = {
      seo: seoFor({ title: str(d.title), description: str(d.intro) || firstWords(html), path: `/${slug}/`, site, meta: obj(d.meta), image: img(d.featuredImage, base, 'og')?.src }),
      page: { slug, title: str(d.title), intro: str(d.intro), html, provinceGuide: Boolean(d.provinceGuide) },
    }
    return json(data)
  }),

  ep('about', async (req) => {
    const { base, site } = ctx()
    const [g, settings] = await Promise.all([global(req.payload, 'about-page', 1), global(req.payload, 'site-settings', 0)])
    const [hero, mission, team, goal, why, cta] = ['hero', 'mission', 'team', 'goal', 'why', 'cta'].map((k) => obj(g[k]) || {})
    const data: AboutData = {
      seo: seoFor({ title: 'About Us', description: str(g.description), path: '/about-us/', site }),
      hero: { kicker: str(hero.kicker), title: str(hero.title), text: paras(hero.text), img: img(hero.image, base, 'large') },
      mission: { kicker: str(mission.kicker), title: str(mission.title), text: paras(mission.text), stats: rows<Doc>(mission.stats).map((x) => ({ value: str(x.value), label: str(x.label) })), boxTitle: str(mission.boxTitle), boxText: paras(mission.boxText) },
      team: { title: str(team.title), people: rows<Doc>(team.people).map((x) => ({ name: str(x.name), role: str(x.role), img: img(x.photo, base, 'card') })) },
      goal: { kicker: str(goal.kicker), title: str(goal.title), text: paras(goal.text), quote: str(goal.quote) },
      why: { title: str(why.title), items: items(why.items) },
      cta: { title: str(cta.title), text: str(cta.text) },
      contacts: contacts(settings.emails),
    }
    return json(data)
  }),

  ep('advertise', async (req) => {
    const { site } = ctx()
    const g = await global(req.payload, 'advertise-page', 0)
    const [hero, options, roles, why, how, cta] = ['hero', 'options', 'roles', 'why', 'how', 'cta'].map((k) => obj(g[k]) || {})
    const data: AdvertiseData = {
      seo: seoFor({ title: 'Advertise With Us', description: str(g.description), path: '/advertise-with-us/', site }),
      hero: { kicker: str(hero.kicker), title: str(hero.title), text: paras(hero.text) },
      options: { title: str(options.title), items: rows<Doc>(options.items).map((i) => ({ title: str(i.title), text: str(i.text), bestFor: str(i.bestFor), icon: str(i.icon) || 'page' })), combineTitle: str(options.combineTitle), combineText: str(options.combineText), combineButton: str(options.combineButton) },
      roles: { title: str(roles.title), items: items(roles.items) },
      why: { kicker: str(why.kicker), title: str(why.title), items: items(why.items) },
      how: { kicker: str(how.kicker), title: str(how.title), items: items(how.items) },
      cta: { title: str(cta.title), text: str(cta.text) },
    }
    return json(data)
  }),

  /** ?key=podcast|contact|contributors|partners|provinces|topics|subscribe */
  ep('simple', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const PATHS: Record<SimpleKey, string> = { podcast: '/podcast/', contact: '/contact-us/', contributors: '/contributors/', partners: '/business-partners/', provinces: '/provinces/', topics: '/topics/', subscribe: '/subscribe-now/' }
    /** Titles in Google (shorter than some headings). */
    const TITLES: Record<SimpleKey, string> = { podcast: 'Podcast', contact: 'Contact Us', contributors: 'Contributors', partners: 'Business Partners', provinces: 'Provinces and territories', topics: 'Topics', subscribe: 'Subscribe Now' }
    const key = param(req, 'key') as SimpleKey
    if (!Object.hasOwn(PATHS, key)) return notFound('Page')
    const t = obj((await global(p, 'page-texts', 0))[key]) || {}
    const data: SimpleData = { seo: seoFor({ title: TITLES[key], description: str(t.description), path: PATHS[key], site }), title: str(t.title), intro: str(t.intro) }
    if (key === 'podcast') data.episodes = (await all(p, 'podcast-episodes', '-number')).map(episodeOf(base))
    if (key === 'contributors') data.contributors = (await all(p, 'contributors', 'order')).map((c) => ({ name: str(c.name), img: img(c.image, base, 'card'), linkedin: str(c.linkedin), x: str(c.x) }))
    if (key === 'partners') {
      data.partners = (await all(p, 'partners', 'order')).map((c) => ({ name: str(c.name), kicker: str(c.kicker), text: str(c.text), logo: img(c.logo, base, 'card'), logoUrl: str(c.logoUrl), url: str(c.url) }))
      data.box = { title: str(t.boxTitle), text: str(t.boxText), button: str(t.boxButton) }
    }
    if (key === 'topics') {
      const [topics, n] = await Promise.all([topicList(p), p.count({ collection: 'posts', where: published, ...PUBLIC })])
      data.topics = topics
      data.total = n.totalDocs
    }
    if (key === 'contact') {
      const s = await global(p, 'site-settings', 0)
      data.contact = { formUrl: str(s.contactFormUrl), company: str(s.company), address: str(s.address), phones: lines(s.phones), emails: contacts(s.emails).map((c) => c.email), contacts: contacts(s.emails) }
    }
    return json(data)
  }),

  /** Tags named after a magazine issue ("November-December 2026"), with their number of articles. */
  ep('issue-tags', async (req) => {
    const db = (req.payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }).drizzle
    const r = await db.execute(sql`
      select t.slug, count(distinct p.id)::int as n
      from tags t join posts_rels r on r.tags_id = t.id and r.path = 'tags' join posts p on p.id = r.parent_id
      where p._status = 'published' and t.slug ~ '^[a-z-]+-20[0-9][0-9]$' group by t.slug`)
    return json(Object.fromEntries(r.rows.map((x) => [String(x.slug), Number(x.n)])))
  }),

  /** What lives at an address: an article or page (?slug=), else a redirect (?path=). */
  ep('resolve', async (req) => {
    const slug = slugParam(req)
    const p = req.payload
    let out: Resolved = { type: 'none' }
    if (slug) {
      const [post, page] = await Promise.all([findOne(p, 'posts', and(published, { slug: { equals: slug } }), 0), findOne(p, 'pages', and(published, { slug: { equals: slug } }), 0)])
      if (post) out = { type: 'post', slug }
      else if (page) out = { type: 'page', slug }
    }
    if (out.type === 'none') {
      const path = `/${param(req, 'path').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
      const r = await p.find({ collection: 'redirects', where: { from: { in: [path, path.replace(/\/$/, '')] } }, limit: 1, depth: 1, overrideAccess: true })
      const d = obj(r.docs[0])
      if (d) {
        const to = obj(d.to)
        const ref = obj(obj(to?.reference)?.value)
        const target = to?.type === 'custom' ? str(to.url) : ref?.slug ? `/${str(ref.slug)}/` : ''
        if (target) out = { type: 'redirect', to: target, permanent: str(d.type) !== '302' }
      }
    }
    return json(out)
  }),

  /** Old picture addresses (/wp-content/uploads/2024/05/photo.jpg, resized copies too) → today's file. */
  ep('file', async (req) => {
    const path = param(req, 'path').replace(/^\/+/, '').slice(0, 400)
    if (!path) return notFound('File')
    const full = `${getSiteURL()}/wp-content/uploads/${path}`
    const original = full.replace(/-\d{2,5}x\d{2,5}(\.[a-z0-9]+)$/i, '$1')
    const r = await req.payload.find({ collection: 'media', where: { wpUrl: { in: [full, original] } }, limit: 1, depth: 0, ...PUBLIC })
    const m = img(r.docs[0], ctx().base, 'xlarge')
    return m ? json({ url: m.src }) : notFound('File')
  }),

  ep('sitemap', async (req) => {
    const p = req.payload
    const { site } = ctx()
    const out: SitemapEntry[] = ['/', '/about-us/', '/advertise-with-us/', '/business-partners/', '/contact-us/', '/contributors/', '/magazine/', '/podcast/', '/provinces/', '/subscribe-now/', '/topics/'].map((x) => ({ loc: `${site}${x}` }))
    const [posts, pages, tags, topics] = await Promise.all([
      p.find({ collection: 'posts', where: published, limit: 20000, depth: 0, pagination: false, select: { slug: true, contentUpdatedAt: true, publishedAt: true, meta: true, tags: true }, sort: '-publishedAt', ...PUBLIC }),
      p.find({ collection: 'pages', where: published, limit: 500, depth: 0, pagination: false, select: { slug: true, updatedAt: true, meta: true }, sort: 'slug', ...PUBLIC }),
      all(p, 'tags', 'slug', 0),
      topicList(p),
    ])
    const used = new Set((posts.docs as Doc[]).flatMap((d) => idsOf(d.tags).map(String)))
    for (const d of posts.docs as Doc[]) if (!obj(d.meta)?.noIndex) out.push({ loc: `${site}/${encodeURIComponent(str(d.slug))}/`, lastmod: str(d.contentUpdatedAt || d.publishedAt) })
    for (const d of pages.docs as Doc[]) if (!obj(d.meta)?.noIndex) out.push({ loc: `${site}/${str(d.slug)}/`, lastmod: str(d.updatedAt) })
    for (const t of topics) out.push({ loc: site + t.href })
    for (const t of tags) if (used.has(String(t.id))) out.push({ loc: `${site}/tag/${str(t.slug)}/` })
    return json({ entries: out }, 200, 'public, s-maxage=3600, stale-while-revalidate=86400')
  }),
]
