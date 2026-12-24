/** Shared by the first import (seed.ts) and the WordPress top-up (wp-topup.ts): dates, file names, and text → CMS editor. */
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { lexicalToHtml } from '@indigenoussme/shared'
import { JSDOM } from 'jsdom'
import type { Payload } from 'payload'

import { htmlToText } from '../utilities/text'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Id = number | string
export type Doc = Record<string, any>
export const TZ = 'America/Toronto'
export const SITE = 'https://indigenous-sme.ca'
export const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', pdf: 'application/pdf', mp4: 'video/mp4', mp3: 'audio/mpeg' }
export const norm = (p: string) => decodeURIComponent(p).normalize('NFC')

/** "2026-12-08T12:42:23" (Toronto clock time) → the exact moment. */
export const toronto = (local: unknown): string | undefined => {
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

/**
 * A name of its own for every file (whatever its folder or extension), so no picture or resized copy can
 * overwrite another in the bucket. Plain ASCII only: Supabase refuses anything else.
 */
export const fileNamer = (taken: Iterable<string> = []) => {
  const names = new Set([...taken].map((n) => n.replace(/\.[^.]+$/, '').toLowerCase()))
  return (rel: string) => {
    const ext = rel.split('.').pop()!.toLowerCase()
    let stem = rel.split('/').pop()!.slice(0, -(ext.length + 1)).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'image'
    if (/-\d+x\d+$/.test(stem)) stem += '-full'
    let name = stem
    for (let n = 2; names.has(name.toLowerCase()); n++) name = `${stem}-v${n}`
    names.add(name.toLowerCase())
    return `${name}.${ext}`
  }
}

/** Addresses of our own pictures: the first version's /images/ and WordPress's folder. */
const OWN = /^\/(images|wp-content\/uploads)\//

/** pic: the media id of a picture on our own site, or null. */
export const converter = (payload: Payload, pic: (p: string) => Id | null) => {
  const editors: Doc = {}
  const editorConfig = (collection: 'posts' | 'pages') =>
    (editors[collection] ||= editorConfigFactory.fromField({ field: (payload.collections[collection].config.flattenedFields as any[]).find((f) => f.name === 'content') }))

  const para = (children: any[]) => ({ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, textFormat: 0, textStyle: '', children })
  const uploadNode = (value: Id, alt: string, more: Doc = { align: 'center' }) => ({ type: 'upload', version: 3, format: '', id: hexId(), fields: { ...(alt ? { alt } : {}), ...more }, relationTo: 'media', value })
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

  const words = (html: string) => htmlToText(html.replace(/<img\b[^>]*?data-credit="([^"]*)"[^>]*>/g, ' $1 ').replace(/<img\b[^>]*>/g, ' ')).replace(/[\s\u00a0]+/g, '').toLowerCase()
  const count = (html: string, re: RegExp) => (html.match(re) || []).length
  const stats = { editor: 0, original: 0, pictures: 0 }

  /**
   * HTML → the CMS editor. Pictures become real picture blocks an editor can replace. The result is turned
   * back into HTML and compared with the original: same words, pictures and links, or else the original HTML is
   * kept and shown exactly as it was.
   */
  function toContent(original: string, collection: 'posts' | 'pages', where: string) {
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
      const id = OWN.test(src) ? pic(src) : null
      if (OWN.test(src) && !id) return
      const credit = img.getAttribute('data-credit') || ''
      const width = Number(img.getAttribute('data-width')) || 0
      const align = img.getAttribute('data-align') || 'center'
      if (id && !link) nodes!.push(uploadNode(id, alt, { ...(credit ? { credit } : {}), ...(width && width < 100 ? { width } : {}), align }))
      else {
        const tag = `<img src="${esc(id ? `media:${id}` : src)}" alt="${esc(alt)}" />`
        nodes!.push(htmlNode(`<figure class="wp-block-image">${link ? `<a href="${esc(link)}">${tag}</a>` : tag}${credit ? `<figcaption>${esc(credit)}</figcaption>` : ''}</figure>`))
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
    const legacyHtml = original.replace(/src="(\/(?:images|wp-content\/uploads)\/[^"]+)"/g, (all, s) => (pic(s) ? `src="media:${pic(s)}"` : all))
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
  return { toContent, realUrls, stats, notes }
}
