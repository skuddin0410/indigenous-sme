/**
 * Fills an empty CMS with everything from the first version of the site (static-site/src): every picture,
 * the 703 articles, the province guides, podcast episodes, contributors, partners, menus, homepage and
 * settings. Reads local files only. Safe to run again: what already exists is left alone, so it never
 * overwrites an editor's work.
 *
 *   pnpm seed                 everything
 *   pnpm seed --limit=20      only the newest 20 articles (quick test)
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import MarkdownIt from 'markdown-it'
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'
import * as C from './content'
import { converter, fileNamer, MIME, norm, SITE, toronto, type Doc, type Id } from './convert'

/* eslint-disable @typescript-eslint/no-explicit-any */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../static-site/src')
const LIMIT = Number(process.argv.find((a) => a.startsWith('--limit='))?.split('=')[1] || Infinity)
// A fresh object for every save: hooks write flags into it.
const CTX = () => ({ disableRevalidate: true, preserveSlug: true, fromImport: true })
const opts = () => ({ overrideAccess: true, context: CTX(), depth: 0 }) as const

const data = (name: string) => JSON.parse(readFileSync(path.join(SRC, '_data', name), 'utf8'))
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** The front matter used by the articles and pages: one `key: value` per line, values are JSON or plain. */
function readMd(file: string): { fm: Doc; body: string } {
  const raw = readFileSync(file, 'utf8')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`No front matter in ${file}`)
  const fm: Doc = {}
  for (const line of m[1].split('\n')) {
    const k = line.match(/^(\w+):\s*(.*)$/)
    if (!k) throw new Error(`Unexpected front matter line in ${file}: ${line}`)
    try {
      fm[k[1]] = JSON.parse(k[2])
    } catch {
      fm[k[1]] = k[2]
    }
  }
  return { fm, body: m[2] }
}

const pool = async <T>(list: T[], size: number, fn: (x: T) => Promise<void>) => {
  let i = 0
  await Promise.all(Array.from({ length: Math.min(size, list.length) }, async () => {
    while (i < list.length) await fn(list[i++])
  }))
}

const payload: Payload = await getPayload({ config })
const problems: string[] = []

// ---------- pictures ----------
const media = new Map<string, Id>() // "/images/2024/05/x.jpg" → media id

async function seedMedia(alts: Map<string, string>) {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const f of readdirSync(dir).sort()) {
      const full = path.join(dir, f)
      if (statSync(full).isDirectory()) walk(full)
      else if (MIME[f.split('.').pop()!.toLowerCase()]) files.push(full)
    }
  }
  walk(path.join(SRC, 'images'))
  const have = new Map((await payload.find({ collection: 'media', limit: 100000, pagination: false, depth: 0, overrideAccess: true, select: { wpUrl: true, filename: true } as any })).docs.map((d: any) => [d.wpUrl, d.id as Id]))
  const nameFor = fileNamer()
  const jobs = files.map((full) => {
    const rel = `/images/${path.relative(path.join(SRC, 'images'), full).split(path.sep).join('/')}`.normalize('NFC')
    const url = rel.startsWith('/images/ads/') ? SITE + rel : `${SITE}/wp-content/uploads/${rel.slice('/images/'.length)}`
    return { full, rel, name: nameFor(rel), ext: rel.split('.').pop()!.toLowerCase(), url }
  })
  let n = 0
  await pool(jobs, 4, async (j) => {
    const old = have.get(j.url)
    if (old) return void media.set(j.rel, old)
    const buf = readFileSync(j.full)
    try {
      const doc = await payload.create({ collection: 'media', data: { alt: alts.get(j.rel) || '', wpUrl: j.url } as any, file: { data: buf, mimetype: MIME[j.ext], name: j.name, size: buf.length }, ...opts() })
      media.set(j.rel, doc.id)
      if (++n % 200 === 0) console.log(`  pictures: ${n}`)
    } catch (e) {
      problems.push(`picture ${j.rel}: ${(e as Error).message}`)
    }
  })
  console.log(`  pictures: ${media.size} of ${files.length}`)
}
const pic = (p?: string): any => {
  if (!p) return null
  const id = media.get(norm(p))
  if (!id) problems.push(`missing picture ${p}`)
  return id ?? null
}

// ---------- text ----------
const md = new MarkdownIt({ html: true }).disable('code') // same settings as the first version (Eleventy)
const { toContent: fromHtml, realUrls, stats, notes } = converter(payload, pic)
const toContent = (body: string, collection: 'posts' | 'pages', where: string) => fromHtml(md.render(body), collection, where)

// ---------- run ----------
const existing = async (collection: any, field: string) =>
  new Map((await payload.find({ collection, limit: 100000, pagination: false, depth: 0, overrideAccess: true, draft: true })).docs.map((d: any) => [String(d[field]), d.id as Id]))
const byName = async (collection: any, field: string, list: { name: string; slug: string; description?: string }[]) => {
  const have = await existing(collection, 'slug')
  const map = new Map<string, any>()
  for (const x of list) {
    const id = have.get(x.slug) ?? (await payload.create({ collection, data: { [field]: x.name, slug: x.slug, generateSlug: false, ...(x.description ? { [collection === 'authors' ? 'bio' : 'description']: x.description } : {}) } as any, ...opts() })).id
    map.set(x.name, id)
  }
  console.log(`  ${collection}: ${map.size}`)
  return map
}

const posts = readdirSync(path.join(SRC, 'posts')).filter((f) => f.endsWith('.md')).map((f) => ({ file: f, ...readMd(path.join(SRC, 'posts', f)) }))
posts.sort((a, b) => String(b.fm.date).localeCompare(String(a.fm.date)))
const pages = readdirSync(path.join(SRC, 'pages')).filter((f) => f.endsWith('.md')).map((f) => ({ file: f, ...readMd(path.join(SRC, 'pages', f)) }))
const site = data('site.json')
const nav = data('nav.json')

console.log('Pictures')
const alts = new Map<string, string>()
for (const p of posts) if (p.fm.image) alts.set(norm(p.fm.image), p.fm.image_alt || p.fm.title)
for (const p of [...posts, ...pages]) for (const m of p.body.matchAll(/!\[([^\]]+)\]\((\/images\/[^)\s]+)/g)) if (!alts.has(norm(m[2]))) alts.set(norm(m[2]), m[1])
alts.set('/images/ads/ups-leaderboard.jpg', site.ad.leaderboard.alt).set('/images/ads/ups-skyscraper.jpg', site.ad.sidebar.alt)
await seedMedia(alts)

console.log('Categories, tags, authors')
const withExtra = (list: any[], key: string) => {
  const known = new Set(list.map((x) => x.name))
  const extra = new Set(posts.flatMap((p) => ([] as string[]).concat(p.fm[key] || [])).filter((n) => !known.has(n)))
  return [...list, ...[...extra].map((name) => ({ name, slug: slugify(name) }))]
}
const cats = await byName('categories', 'title', withExtra(data('catList.json'), 'categories'))
const tags = await byName('tags', 'title', withExtra(data('tagList.json'), 'tags'))
const authors = await byName('authors', 'name', withExtra(data('authorList.json'), 'author'))

console.log('Articles')
const havePosts = await existing('posts', 'slug')
let done = 0
for (const p of posts.slice(0, LIMIT).reverse()) {
  const slug = String(p.fm.permalink).replace(/^\/|\/$/g, '').normalize('NFC')
  if (havePosts.has(slug)) continue
  try {
    const categories = (p.fm.categories || []).map((n: string) => cats.get(n)).filter(Boolean)
    await payload.create({
      collection: 'posts',
      data: await realUrls({
        title: p.fm.title,
        slug,
        generateSlug: false,
        excerpt: p.fm.description || null,
        featuredImage: pic(p.fm.image),
        ...toContent(p.body, 'posts', slug),
        authors: [authors.get(p.fm.author)].filter(Boolean),
        categories,
        primaryCategory: categories[0] ?? null,
        tags: (p.fm.tags || []).map((n: string) => tags.get(n)).filter(Boolean),
        publishedAt: toronto(p.fm.date),
        contentUpdatedAt: toronto(p.fm.updated || p.fm.date),
        wpId: Number(p.fm.legacy_id) || null,
        _status: 'published',
      } as any),
      ...opts(),
    })
    if (++done % 100 === 0) console.log(`  articles: ${done}`)
  } catch (e) {
    problems.push(`article ${slug}: ${(e as Error).message} ${JSON.stringify((e as any).data?.errors || '').slice(0, 300)}`)
  }
}
console.log(`  articles: ${done} added`)

console.log('Pages')
const havePages = await existing('pages', 'slug')
const guides = new Set(nav.provinces.map((x: any) => x.url.replace(/\//g, '')))
for (const p of pages) {
  const slug = String(p.fm.permalink || `/${p.file.replace('.md', '')}/`).replace(/^\/|\/$/g, '')
  if (havePages.has(slug)) continue
  const meta = p.fm.description ? { meta: { description: p.fm.description } } : {}
  await payload.create({ collection: 'pages', data: await realUrls({ title: p.fm.title, slug, generateSlug: false, intro: p.fm.intro || null, provinceGuide: guides.has(slug), ...toContent(p.body, 'pages', slug), ...meta, _status: 'published' } as any), ...opts() })
}
console.log(`  pages: ${pages.length}`)

const fill = async (collection: any, rows: Doc[]) => {
  if ((await payload.count({ collection, overrideAccess: true })).totalDocs) return
  for (const r of rows) await payload.create({ collection, data: r as any, ...opts() })
  console.log(`  ${collection}: ${rows.length}`)
}
const episodes = data('podcasts.json') as Doc[]
await fill('podcast-episodes', episodes.map((e, i) => ({ title: e.title, summary: e.summary, url: e.url, image: pic(e.image), number: episodes.length - i })))
const nameOf = (u = '') => u.replace(/\/+$/, '').split('/').pop()!.replace(/-[a-z]*\d[\w]*$/i, '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
await fill('contributors', (data('contributors.json') as Doc[]).map((c, i) => ({ name: nameOf(c.linkedin || c.twitter) || `Contributor ${i + 1}`, image: pic(c.image), linkedin: c.linkedin || null, x: c.twitter || null, order: i + 1 })))
await fill('partners', C.partners.map((x, i) => ({ ...x, logo: pic(x.logo), order: i + 1 })))
await fill('redirects', (data('redirects.json') as Doc[]).map((r) => ({ from: r.from, to: { type: 'custom', url: r.to }, type: '301' })))

console.log('Homepage, pages and settings')
if (!((await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })) as Doc).email) {
  const set = (slug: any, d: Doc) => payload.updateGlobal({ slug, data: d as any, ...opts() })
  const link = (x: any) => ({ label: x.label, href: x.url })
  const cat = (n: string) => {
    const id = cats.get(n)
    if (!id) problems.push(`homepage category not found: ${n}`)
    return id
  }
  await set('navigation', { items: nav.main.map(link), family: nav.family.map(link) })
  await set('homepage', {
    skipCategories: C.skipCategories.map(cat),
    ...Object.fromEntries(Object.entries(C.homeBoxes).map(([k, [title, names]]) => [k, { title, categories: names.map(cat).filter(Boolean) }])),
    topics: C.homeTopics.map((n) => ({ category: cat(n), alsoCount: n === 'Interviews' ? ['Email Interview', 'Exclusive Interview'].map(cat) : [] })),
    magazine: { title: site.magazine.title, text: site.magazine.text, url: site.magazine.url, cover: pic(site.magazine.cover) },
    leaderboard: { ...site.ad.leaderboard, image: pic(site.ad.leaderboard.image) },
    sidebar: { ...site.ad.sidebar, image: pic(site.ad.sidebar.image) },
    advertise: C.homeAdvertise,
    newsletter: C.homeNewsletter,
  })
  await set('about-page', { ...C.about, hero: { ...C.about.hero, image: pic(C.about.hero.image) }, team: { ...C.about.team, people: C.about.team.people.map((x) => ({ ...x, photo: pic(x.photo) })) } })
  await set('advertise-page', C.advertise)
  await set('page-texts', C.pageTexts)
  await set('site-settings', {
    name: site.name, title: site.title, tagline: site.tagline, description: site.description, group: site.group, social: site.social,
    email: site.email, company: site.contact.company, address: site.contact.address, phones: site.contact.phones.join('\n'), emails: site.contact.emails.join('\n'),
    contactFormUrl: site.contactForm, mediaKitUrl: site.mediaKit, mailchimpAction: site.mailchimpAction, googleAnalyticsId: site.googleAnalyticsId || null,
  })
}

console.log(`Done. In the editor: ${stats.editor}; kept as original HTML: ${stats.original}; pictures inside text: ${stats.pictures}; problems: ${problems.length}`)
if (notes.length) console.log(`Original HTML kept for:\n  ${notes.join('\n  ')}`)
if (problems.length) console.log(problems.slice(0, 60).join('\n'))
if (process.env.SEED_REPORT) writeFileSync(process.env.SEED_REPORT, JSON.stringify({ stats, notes, problems }, null, 1))
process.exit(problems.length ? 1 : 0)
