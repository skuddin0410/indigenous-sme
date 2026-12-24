// READ-ONLY copy of what is public on the WordPress site (GET requests only): the full lists, and every
// library file that static-site/src/images does not have yet. Result: out/
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
const WP = 'https://indigenous-sme.ca'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const get = async (u) => {
  for (let i = 1; ; i++) {
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (indigenous-sme migration)' } }).catch((e) => ({ ok: false, status: String(e) }))
    if (r.ok || r.status === 404 || r.status === 401 || r.status === 403) return r
    if (i === 5) throw new Error(`${r.status} ${u}`)
    await sleep(2000 * i)
  }
}
const list = async (route, q = '') => {
  const out = []
  for (let p = 1, n = 1; p <= n; p++) {
    const r = await get(`${WP}/wp-json/wp/v2/${route}?per_page=100&page=${p}${q}`)
    if (!r.ok) return { error: r.status, items: out }
    n = Number(r.headers.get('x-wp-totalpages') || 1)
    out.push(...(await r.json()))
  }
  return { items: out }
}
mkdirSync('out/files', { recursive: true })
const data = {}
for (const [k, q] of [['posts', '&_fields=id,date,date_gmt,modified,slug,link,title,excerpt,content,author,featured_media,categories,tags'], ['pages', '&_fields=id,date,modified,slug,link,title,content,status'], ['categories', ''], ['tags', ''], ['users', '&_fields=id,name,slug,description'], ['media', '&_fields=id,date,modified,slug,alt_text,caption,title,mime_type,source_url,post']]) {
  data[k] = await list(k, q)
  console.log(k, data[k].items.length, data[k].error || '')
  writeFileSync(`out/${k}.json`, JSON.stringify(data[k].items))
}
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]))
const have = new Set(walk('static-site/src/images').map((f) => path.relative('static-site/src/images', f).normalize('NFC')))
const need = data.media.items.filter((m) => m.source_url?.includes('/wp-content/uploads/')).map((m) => ({ ...m, rel: decodeURIComponent(m.source_url.split('/wp-content/uploads/')[1]).normalize('NFC') })).filter((m) => !have.has(m.rel))
console.log('library files missing here', need.length)
const log = []
let bytes = 0, i = 0
await Promise.all(Array.from({ length: 4 }, async () => {
  while (i < need.length) {
    const m = need[i++]
    try {
      const r = await get(m.source_url)
      if (!r.ok) { log.push({ rel: m.rel, error: r.status }); continue }
      const b = Buffer.from(await r.arrayBuffer())
      if (b.length > 50 * 1024 * 1024) { log.push({ rel: m.rel, error: 'over 50 MB' }); continue }
      const f = path.join('out/files', m.rel)
      mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, b); bytes += b.length
      log.push({ rel: m.rel, size: b.length })
    } catch (e) { log.push({ rel: m.rel, error: e.message }) }
  }
}))
writeFileSync('out/files.json', JSON.stringify(log))
console.log('downloaded', log.filter((x) => x.size).length, (bytes / 1e6).toFixed(0) + ' MB', 'failed', log.filter((x) => x.error).length)
