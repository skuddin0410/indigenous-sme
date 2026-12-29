import type { Link } from '@indigenoussme/shared'

/** Provinces and territories by region, as on CanadianSME.ca. */
export const REGIONS: { name: string; codes: Record<string, string> }[] = [
  { name: 'West', codes: { '/british-columbia/': 'BC' } },
  { name: 'Prairies', codes: { '/alberta/': 'AB', '/saskatchewan/': 'SK', '/manitoba/': 'MB' } },
  { name: 'Central', codes: { '/ontario/': 'ON', '/quebec/': 'QC' } },
  { name: 'Atlantic', codes: { '/new-brunswick/': 'NB', '/nova-scotia/': 'NS', '/prince-edward-island/': 'PE', '/newfoundland-and-labrador/': 'NL' } },
  { name: 'North', codes: { '/yukon/': 'YT', '/northwest-territories/': 'NT', '/nunavut/': 'NU' } },
]
export function byRegion(provinces: Link[]) {
  const groups = REGIONS.map((r) => ({ name: r.name, items: Object.entries(r.codes).flatMap(([href, code]) => provinces.filter((p) => p.href === href).map((p) => ({ ...p, code }))) }))
  const known = groups.flatMap((g) => g.items.map((i) => i.href))
  const other = provinces.filter((p) => !known.includes(p.href)).map((p) => ({ ...p, code: '' }))
  return [...groups, { name: 'Other', items: other }].filter((g) => g.items.length)
}

export type GuideParts = {
  subtitle: string
  photo: string
  lead: string
  why: { title: string; html: string }[]
  orgs: { name: string; logo: string; first: string; more: string; href: string }[]
}
const text = (h: string) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const src = (h: string) => /<img[^>]*\ssrc="([^"]+)"/.exec(h)?.[1] || ''

/**
 * A province guide is one long text in the CMS, always built the same way: heading, introduction, photo, reasons,
 * then organizations (logo, name, text, "Learn More"). This splits it up for the page. A guide that is written
 * differently gives null, and the page then shows it as plain text, so nothing is ever lost.
 */
export function guideParts(html: string): GuideParts | null {
  const blocks = [...html.matchAll(/<(h[1-6]|p|figure|ul|ol|blockquote|table)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], html: m[0], inner: m[2], text: text(m[2]) }))
  if (blocks.map((b) => b.text).join('').replace(/\s/g, '') !== text(html).replace(/\s/g, '')) return null
  const cut = blocks.findIndex((b) => b.tag[0] === 'h' && /^Explore the Best/i.test(b.text))
  if (cut < 0) return null
  const out: GuideParts = { subtitle: '', photo: '', lead: '', why: [], orgs: [] }
  for (const b of blocks.slice(0, cut)) {
    if (b.tag === 'figure') out.photo ||= src(b.html)
    else if (b.tag === 'h2') continue // "The Alberta Small Business Guide": the page has its own heading
    else if (b.tag === 'h3' && !out.subtitle) out.subtitle = b.text
    else if (b.tag[0] === 'h') out.why.push({ title: b.text, html: '' })
    else if (out.why.length) out.why[out.why.length - 1].html += b.html
    else out.lead += b.html
  }
  let logo = ''
  let org: GuideParts['orgs'][number] | null = null
  for (const b of blocks.slice(cut + 1)) {
    if (/^SMBs and Start-?Ups in/i.test(b.text)) continue
    if (b.tag === 'figure') logo = src(b.html)
    else if (b.tag[0] === 'h') {
      out.orgs.push((org = { name: b.text, logo, first: '', more: '', href: '' }))
      logo = ''
    } else if (!org) return null
    else if (/^Learn more$/i.test(b.text)) org.href = (/href="([^"]+)"/.exec(b.html)?.[1] || '').replace(/&amp;/g, '&')
    else if (!b.text) continue
    else if (org.first) org.more += b.html
    else org.first = b.html
  }
  return out.why.length >= 3 && out.orgs.length >= 3 && out.why.every((w) => w.html) ? out : null
}
