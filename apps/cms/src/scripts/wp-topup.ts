/**
 * Adds what is new or changed on the WordPress site to the CMS. Never writes to WordPress.
 * --refresh-text also rebuilds the text of every article already in the CMS from WordPress. Only for before the team
 * starts editing in the CMS: it replaces their text changes.
 * Reads a folder with a copy of WordPress: posts.json, media.json, categories.json, tags.json (the REST API's
 * answers), files/ (library files, by their /wp-content/uploads/ path) and optionally users.json and private.json
 * (drafts and private articles, same shape as posts.json plus `status`).
 *
 *   pnpm --filter @indigenoussme/cms topup:wp --from=/path/to/copy
 *
 * An article is added when its WordPress id is not in the CMS, and updated only when WordPress has a newer version
 * than the CMS. Articles edited in the CMS since are left alone. Nothing is ever deleted. Safe to run again.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { getPayload } from 'payload'

import config from '../payload.config'
import { htmlToText } from '../utilities/text'
import { converter, fileNamer, MIME, norm, SITE, toronto, type Doc, type Id } from './convert'

/* eslint-disable @typescript-eslint/no-explicit-any */
const FROM = process.argv.find((a) => a.startsWith('--from='))?.slice(7)
if (!FROM || !existsSync(path.join(FROM, 'posts.json'))) throw new Error('Use --from=<folder with posts.json>')
const REFRESH = process.argv.includes('--refresh-text')
const read = (f: string): any[] => (existsSync(path.join(FROM, f)) ? JSON.parse(readFileSync(path.join(FROM, f), 'utf8')) : [])
const payload = await getPayload({ config })
const opts = () => ({ overrideAccess: true, depth: 0, context: { disableRevalidate: true, preserveSlug: true, fromImport: true } }) as const
const all = async (collection: any) => (await payload.find({ collection, limit: 100000, pagination: false, depth: 0, draft: true, overrideAccess: true })).docs as Doc[]
/** Text as it reads: WordPress sends &#8217; and tags in titles. */
const { JSDOM } = await import('jsdom')
const plain = (s: string) => new JSDOM(s || '').window.document.body.textContent!.replace(/\s+/g, ' ').trim()
const problems: string[] = []
const count: Record<string, number> = {}
const bump = (k: string) => (count[k] = (count[k] || 0) + 1)

// ---------- library ----------
const wpMedia = read('media.json')
const relOf = (u: string) => norm(new URL(u, SITE).pathname.split('/wp-content/uploads/')[1] || '')
const byRel = new Map(wpMedia.map((m) => [relOf(m.source_url), m]))
const have = await all('media')
const media = new Map<string, Id>(have.filter((m) => m.wpUrl?.includes('/wp-content/uploads/')).map((m) => [String(m.wpUrl).split('/wp-content/uploads/')[1], m.id]))
const nameFor = fileNamer(have.map((m) => m.filename))
const walk = (d: string): string[] => (existsSync(d) ? readdirSync(d).sort().flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)])) : [])
const files = walk(path.join(FROM, 'files'))
let next = 0
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (next < files.length) {
      const full = files[next++]
      const rel = path.relative(path.join(FROM, 'files'), full).split(path.sep).join('/').normalize('NFC')
      const mimetype = MIME[rel.split('.').pop()!.toLowerCase()]
      if (!mimetype) { bump('files of another type, skipped'); continue }
      if (media.has(rel)) continue
      const m = byRel.get(rel)
      const caption = plain(m?.caption?.rendered || '')
      const data = readFileSync(full)
      try {
        const doc = await payload.create({ collection: 'media', data: { alt: m?.alt_text || plain(m?.title?.rendered || ''), caption: caption || null, credit: /courtesy|credit/i.test(caption) ? caption : null, wpUrl: `${SITE}/wp-content/uploads/${rel}` } as any, file: { data, mimetype, name: nameFor(rel), size: data.length }, ...opts() })
        media.set(rel, doc.id)
        bump('library files added')
      } catch (e) {
        problems.push(`file ${rel}: ${(e as Error).message}`)
      }
    }
  }),
)
/** Also finds the original of a resized copy (photo-300x200.jpg). */
const pic = (u: string): Id | null => {
  if (!u.includes('/wp-content/uploads/')) return null
  const rel = relOf(u)
  return media.get(rel) ?? media.get(rel.replace(/-\d{2,5}x\d{2,5}(\.\w+)$/, '$1')) ?? null
}

// ---------- categories, tags, authors ----------
const posts = [...read('posts.json').map((p) => ({ ...p, status: 'publish' })), ...read('private.json')]
const lookup = async (collection: 'categories' | 'tags', file: string) => {
  const ours = new Map((await all(collection)).map((d) => [d.slug, d]))
  const out = new Map<number, Id>()
  const used = new Set(posts.flatMap((p) => p[collection] || []))
  for (const t of read(file)) {
    let d = ours.get(t.slug)
    if (!d && used.has(t.id)) {
      d = (await payload.create({ collection, data: { title: plain(t.name), slug: t.slug, generateSlug: false, description: plain(t.description) || null } as any, ...opts() })) as Doc
      bump(`${collection} added`)
    }
    if (d) out.set(t.id, d.id)
  }
  return out
}
const cats = await lookup('categories', 'categories.json')
const tags = await lookup('tags', 'tags.json')
// WordPress does not list its users publicly. Known articles tell who each author number is; users.json adds new ones.
const oursById = new Map((await all('posts')).filter((d) => d.wpId).map((d) => [Number(d.wpId), d]))
const votes = new Map<number, Map<Id, number>>()
for (const p of posts) {
  const a = oursById.get(p.id)?.authors?.[0]
  if (a) votes.set(p.author, (votes.get(p.author) || new Map()).set(a, (votes.get(p.author)?.get(a) || 0) + 1))
}
const authors = new Map<number, Id>([...votes].map(([k, v]) => [k, [...v].sort((x, y) => y[1] - x[1])[0][0]]))
const oursBySlug = new Map((await all('authors')).map((a) => [a.slug, a.id as Id]))
for (const u of read('users.json')) {
  let id = oursBySlug.get(u.slug)
  if (!id) {
    id = (await payload.create({ collection: 'authors', data: { name: u.name, slug: u.slug, generateSlug: false, bio: plain(u.description || '') || null, avatar: u.avatar ? pic(u.avatar) : null } as any, ...opts() })).id
    bump('authors added')
  }
  authors.set(u.id, id)
}

// ---------- articles ----------
const { toContent, realUrls, stats, notes } = converter(payload, (src) => pic(src))
/** WordPress wraps things in blocks of its own; the text is the same without them. */
const tidy = (html: string) => {
  const d = new JSDOM(`<body>${html}</body>`).window.document
  d.querySelectorAll('script,style,noscript').forEach((e) => e.remove())
  // Captions, galleries (side by side) and narrower pictures travel with the picture (see picture() in convert.ts).
  d.querySelectorAll('.wp-block-gallery').forEach((g) => {
    const pics = [...g.querySelectorAll('img')]
    const width = pics.length > 2 ? 33 : 50
    if (pics.length > 1) pics.forEach((i, k) => i.setAttribute('data-width', String(pics.length % 3 === 1 && pics.length > 3 && k >= pics.length - 4 ? 50 : width)))
  })
  d.querySelectorAll('img').forEach((i) => {
    const px = Number(/(?:^|;)\s*width:\s*(\d+)px/.exec(i.getAttribute('style') || '')?.[1])
    if (px && px < 700 && !i.hasAttribute('data-width')) i.setAttribute('data-width', String(Math.max(15, Math.round((px / 712) * 100))))
    if (i.closest('.alignleft')) i.setAttribute('data-align', 'left')
    if (i.closest('.alignright')) i.setAttribute('data-align', 'right')
  })
  d.querySelectorAll('figure').forEach((f) => {
    const cap = f.querySelector(':scope > figcaption')
    const pics = f.querySelectorAll('img')
    if (!cap || pics.length !== 1 || cap.querySelector('a')) return
    if (cap.textContent!.trim()) pics[0].setAttribute('data-credit', cap.textContent!.replace(/\s+/g, ' ').trim())
    cap.remove()
  })
  // Addresses typed without mailto:, and links to nowhere.
  d.querySelectorAll('a[href]').forEach((a) => {
    const h = a.getAttribute('href')!.trim()
    if (/^[^\s/:@]+@[^\s/:@]+\.[a-z]{2,}$/i.test(h)) a.setAttribute('href', `mailto:${h}`)
    else if (/^https?:\/\/[^./]*\/?$/i.test(h)) a.replaceWith(...a.childNodes)
  })
  // Empty bullets left behind in WordPress show as a dot with nothing beside it.
  d.querySelectorAll('li').forEach((li) => { if (!li.textContent!.trim() && !li.querySelector('img,iframe')) li.remove() })
  d.querySelectorAll('p').forEach((e) => { if (e.querySelector('br') && !e.textContent!.trim() && !e.querySelector('img,iframe')) e.remove() })
  d.querySelectorAll('ul,ol').forEach((l) => { if (!l.querySelector('li')) l.remove() })
  d.querySelectorAll('a[href]').forEach((a) => { if (/^https:\/\/indigenous-sme\.ca\/homep\/?$/.test(a.getAttribute('href')!)) a.setAttribute('href', '/') })
  for (let w; (w = d.querySelector('div,section,figure,article,center')); ) {
    const cap = w.tagName === 'FIGURE' ? w.querySelector('figcaption') : null
    if (cap) { const p = d.createElement('p'); p.innerHTML = cap.innerHTML; cap.replaceWith(p) }
    w.replaceWith(...w.childNodes)
  }
  // Loose text and pictures at the top level become paragraphs.
  let run: Node[] = []
  const flush = () => {
    if (run.some((n) => n.nodeType === 1 || n.textContent!.trim())) { const p = d.createElement('p'); (run[0] as ChildNode).before(p); p.append(...run) }
    run = []
  }
  for (const n of [...d.body.childNodes]) {
    if (n.nodeType === 1 && /^(P|H[1-6]|UL|OL|BLOCKQUOTE|HR|TABLE|PRE|DL|IFRAME)$/.test((n as Element).tagName)) flush()
    else if (n.nodeType === 8) n.remove()
    else run.push(n)
  }
  flush()
  d.querySelectorAll('img').forEach((i) => { const s = i.getAttribute('src') || ''; if (pic(s)) i.setAttribute('src', new URL(s, SITE).pathname) })
  d.querySelectorAll('a').forEach((a) => { if (a.querySelector('img') && pic(a.getAttribute('href') || '')) a.replaceWith(...a.childNodes) })
  return d.body.innerHTML
}
for (const p of posts.sort((a, b) => a.date.localeCompare(b.date))) {
  const old = oursById.get(p.id)
  const modified = toronto(p.modified)!
  if (old && new Date(old.contentUpdatedAt || old.publishedAt).getTime() >= new Date(modified).getTime()) {
    if (!REFRESH) continue
    try {
      const body = await realUrls({ legacyHtml: null, ...toContent(tidy(p.content.rendered), 'posts', p.slug) } as any)
      const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null).replace(/"id":"[0-9a-f]{24}"/g, '') === JSON.stringify(b ?? null).replace(/"id":"[0-9a-f]{24}"/g, '')
      if (same(body.content, old.content) && same(body.legacyHtml, old.legacyHtml)) { bump('texts already the same'); continue }
      await payload.update({ collection: 'posts', id: old.id, data: { ...body, contentUpdatedAt: old.contentUpdatedAt, _status: old._status } as any, ...opts() })
      bump('texts rebuilt')
    } catch (e) {
      problems.push(`text of ${p.id}: ${(e as Error).message} ${JSON.stringify((e as any).data?.errors || '').slice(0, 300)}`)
    }
    continue
  }
  const live = p.status === 'publish'
  const title = plain(p.title?.rendered ?? p.title) || '(no title)'
  const categories = (p.categories || []).map((c: number) => cats.get(c)).filter(Boolean)
  const fm = wpMedia.find((m) => m.id === p.featured_media)
  if (p.featured_media && !(fm && pic(fm.source_url))) problems.push(`article ${p.id}: featured picture ${p.featured_media} not found`)
  try {
    const data = await realUrls({
      title,
      ...(p.slug ? { slug: norm(p.slug) } : {}),
      generateSlug: !p.slug,
      excerpt: plain(p.excerpt?.rendered || '') || htmlToText(p.content.rendered).split(' ').slice(0, 30).join(' ') || null,
      featuredImage: fm ? pic(fm.source_url) : null,
      legacyHtml: null,
      ...toContent(tidy(p.content.rendered), 'posts', p.slug || String(p.id)),
      authors: [authors.get(p.author)].filter(Boolean),
      categories,
      primaryCategory: categories[0] ?? null,
      tags: (p.tags || []).map((t: number) => tags.get(t)).filter(Boolean),
      publishedAt: live ? toronto(p.date) : null,
      contentUpdatedAt: modified,
      wpId: p.id,
      _status: live ? 'published' : 'draft',
    } as any)
    if (old) await payload.update({ collection: 'posts', id: old.id, data, ...opts() })
    else await payload.create({ collection: 'posts', data, draft: !live, ...opts() } as any)
    bump(`${live ? 'articles' : 'drafts'} ${old ? 'updated' : 'added'}`)
    console.log(`  ${old ? 'updated' : 'added'} ${live ? '' : '(draft) '}${title}`)
  } catch (e) {
    problems.push(`article ${p.id}: ${(e as Error).message} ${JSON.stringify((e as any).data?.errors || '').slice(0, 300)}`)
  }
}
console.log(count, stats, notes)
if (problems.length) console.log(`Problems:\n${problems.join('\n')}`)
process.exit(problems.length ? 1 : 0)
