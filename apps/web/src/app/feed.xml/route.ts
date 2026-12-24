import { getChrome, getList } from '@/lib/cms'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** RSS feed of the 20 newest articles. */
export async function GET() {
  const [d, { site }] = await Promise.all([getList('latest', '', 1), getChrome()])
  const items = (d?.posts || [])
    .map((p) => `<item><title>${esc(p.title)}</title><link>${SITE_URL}${encodeURI(p.href)}</link><guid>${SITE_URL}${encodeURI(p.href)}</guid><pubDate>${new Date(p.iso).toUTCString()}</pubDate><dc:creator>${esc(p.author)}</dc:creator>${p.cat ? `<category>${esc(p.cat.name)}</category>` : ''}<description>${esc(p.excerpt)}</description></item>`)
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>${esc(site.title)}</title><link>${SITE_URL}/</link><description>${esc(site.description)}</description><language>en-CA</language>
<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=600' } })
}
