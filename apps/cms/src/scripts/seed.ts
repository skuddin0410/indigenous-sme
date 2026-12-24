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

import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { lexicalToHtml } from '@indigenoussme/shared'
import { JSDOM } from 'jsdom'
import MarkdownIt from 'markdown-it'
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'
import { htmlToText } from '../utilities/text'
import * as C from './content'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Id = number | string
type Doc = Record<string, any>
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../static-site/src')
const SITE = 'https://indigenous-sme.ca'
const LIMIT = Number(process.argv.find((a) => a.startsWith('--limit='))?.split('=')[1] || Infinity)
const TZ = 'America/Toronto'
// A fresh object for every save: hooks write flags into it.
const CTX = () => ({ disableRevalidate: true, preserveSlug: true, fromImport: true })
const opts = () => ({ overrideAccess: true, context: CTX(), depth: 0 }) as const

const data = (name: string) => JSON.parse(readFileSync(path.join(SRC, '_data', name), 'utf8'))
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** "2026-12-08T12:42:23" (Toronto clock time) → the exact moment. */
const toronto = (local: unknown): string | undefined => {
  const m = String(local || '').match(/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d):(\d\d))?/)
  if (!m) return undefined
  const want = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0), +(m[6] || 0))
  const clock = (t: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map((x) => [x.type, x.value])) as Record<string, string>
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  }
  let t = want + (want - clock(want))
  t += want - clock(t)
  return new Date(t).toISOString()
}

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
const norm = (p: string) => decodeURIComponent(p).normalize('NFC')
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }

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
  // Every file gets a name of its own (whatever its folder or extension), so no picture or resized copy
  // can overwrite another in the bucket. Plain ASCII only: Supabase refuses anything else.
  const names = new Set<string>()
  const jobs = files.map((full) => {
    const rel = `/images/${path.relative(path.join(SRC, 'images'), full).split(path.sep).join('/')}`.normalize('NFC')
    const ext = rel.split('.').pop()!.toLowerCase()
    let stem = path.basename(rel).slice(0, -(ext.length + 1)).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'image'
    if (/-\d+x\d+$/.test(stem)) stem += '-full'
    let name = stem
    for (let n = 2; names.has(name.toLowerCase()); n++) name = `${stem}-v${n}`
    names.add(name.toLowerCase())
    const url = rel.startsWith('/images/ads/') ? SITE + rel : `${SITE}/wp-content/uploads/${rel.slice('/images/'.length)}`
    return { full, rel, name: `${name}.${ext}`, ext, url }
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
const editors: Doc = {}
const editorConfig = (collection: 'posts' | 'pages') =>
  (editors[collection] ||= editorConfigFactory.fromField({ field: (payload.collections[collection].config.flattenedFields as any[]).find((f) => f.name === 'content') }))

const para = (children: any[]) => ({ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, textFormat: 0, textStyle: '', children })
const uploadNode = (value: Id, alt: string) => ({ type: 'upload', version: 3, format: '', id: hexId(), fields: { ...(alt ? { alt } : {}), align: 'center' }, relationTo: 'media', value })
const htmlNode = (html: string) => ({ type: 'block', version: 2, format: '', fields: { id: hexId(), blockName: '', blockType: 'html', html } })
let seq = 0
const hexId = () => (0x65a000000000 + ++seq).toString(16).padStart(24, '0')

/** Links keep only http(s), mail, phone and site addresses; anything else becomes plain text. */
const cleanLinks = (nodes: any[]): any[] =>
  (nodes || []).flatMap((n) => {
    if (n.type === 'link' || n.type === 'autolink') {
      const url = String(n.fields?.url || '').trim()
      const kids = cleanLinks(n.children)
      if (!/^(https?:\/\/[^\s]+|mailto:|tel:|\/|#)/i.test(url)) return kids
      return [{ ...n, fields: { ...n.fields, url, linkType: 'custom' }, children: kids }]
    }
    return [n.children ? { ...n, children: cleanLinks(n.children) } : n]
  })

const words = (html: string) => htmlToText(html.replace(/<img\b[^>]*>/g, ' ')).replace(/[\s\u00a0]+/g, '').toLowerCase()
const count = (html: string, re: RegExp) => (html.match(re) || []).length
const stats = { editor: 0, original: 0, pictures: 0 }

/**
 * Markdown → the CMS editor. Pictures become real picture blocks an editor can replace. The result is turned
 * back into HTML and compared with the original: same words, pictures and links, or else the original HTML is
 * kept and shown exactly as it was.
 */
function toContent(body: string, collection: 'posts' | 'pages', where: string) {
  const original = md.render(body)
  const dom = new JSDOM(`<body>${original}</body>`).window.document
  let nodes: any[] | null = []
  let buffer = ''
  const flush = () => {
    if (!buffer.trim() || !nodes) return void (buffer = '')
    const state: any = convertHTMLToLexical({ editorConfig: editorConfig(collection), html: buffer, JSDOM: JSDOM as any })
    nodes.push(...cleanLinks(state.root.children).map((n) => (['text', 'link', 'autolink', 'linebreak'].includes(n.type) ? para([n]) : n)))
    buffer = ''
  }
  const picture = (img: Element) => {
    const src = img.getAttribute('src') || ''
    const alt = (img.getAttribute('alt') || '').trim()
    const link = img.closest('a')?.getAttribute('href')
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
    const id = src.startsWith('/images/') ? pic(src) : null
    if (src.startsWith('/images/') && !id) return
    if (id && !link) nodes!.push(uploadNode(id, alt))
    else {
      const tag = `<img src="${esc(id ? `media:${id}` : src)}" alt="${esc(alt)}" />`
      nodes!.push(htmlNode(`<figure class="wp-block-image">${link ? `<a href="${esc(link)}">${tag}</a>` : tag}</figure>`))
    }
    stats.pictures++
  }
  for (const el of [...dom.body.children]) {
    if (el.querySelector('table') || el.tagName === 'TABLE') nodes = null
    if (!nodes) break
    if (!el.querySelector('img')) {
      buffer += el.outerHTML
      continue
    }
    if (!/^(P|H[1-6])$/.test(el.tagName)) {
      // A picture inside a list or quote: the text first, then its pictures.
      const pics = [...el.querySelectorAll('img')]
      const copy = el.cloneNode(true) as Element
      copy.querySelectorAll('img').forEach((i) => i.remove())
      buffer += copy.outerHTML
      flush()
      pics.forEach(picture)
      continue
    }
    // Split the paragraph at each picture.
    let rest: Element = el
    for (;;) {
      const im = rest.querySelector('img')
      if (!im) break
      const range = dom.createRange()
      range.setStartBefore(rest.firstChild!)
      range.setEndBefore(im)
      const before = rest.cloneNode(false) as Element
      before.append(range.cloneContents())
      if (before.textContent!.trim()) buffer += before.outerHTML
      flush()
      picture(im)
      const after = dom.createRange()
      after.setStartAfter(im)
      after.setEndAfter(rest.lastChild!)
      const next = rest.cloneNode(false) as Element
      next.append(after.cloneContents())
      rest = next
    }
    if (rest.textContent!.trim()) buffer += rest.outerHTML
  }
  if (nodes) flush()
  if (nodes) {
    const content = { root: { type: 'root', version: 1, direction: null, format: '' as const, indent: 0, children: nodes } }
    const back = lexicalToHtml({ root: { ...content.root, children: nodes.map((n) => (n.type === 'upload' ? { ...n, value: { id: n.value, url: `/x/${n.value}` } } : n)) } })
    const links = (h: string) => new JSDOM(h).window.document.querySelectorAll('a[href]').length
    const same = words(back) === words(original) && count(back, /<img\b/g) === count(original, /<img\b/g) && links(back) >= links(original.replace(/<a\b[^>]*>\s*<\/a>/g, ''))
    if (same) {
      stats.editor++
      return { content, useLegacyHtml: false }
    }
  }
  stats.original++
  notes.push(where)
  const legacyHtml = original.replace(/src="(\/images\/[^"]+)"/g, (all, s) => (pic(s) ? `src="media:${pic(s)}"` : all))
  return { content: null, legacyHtml, useLegacyHtml: true }
}
const notes: string[] = []

/** "media:123" inside HTML → the picture's real address. */
async function realUrls<T>(value: T): Promise<T> {
  let s = JSON.stringify(value)
  for (const id of new Set([...s.matchAll(/media:(\d+)/g)].map((m) => m[1]))) {
    const d: any = await payload.findByID({ collection: 'media', id, depth: 0, overrideAccess: true })
    s = s.replaceAll(`media:${id}`, d.sizes?.large?.url || d.url)
  }
  return JSON.parse(s)
}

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
