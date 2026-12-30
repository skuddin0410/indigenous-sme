import 'server-only'

/**
 * Magazine issues, from the reading site read.canadiansme.ca (its "Indigenous SME" shelf). A new issue published
 * there shows here by itself within five minutes. Readers always go to the reading site.
 */
export type Issue = { name: string; /** The number printed on the cover; empty when not known. */ no: string; date: string; cover: string; href: string; pages: number; text: string; /** Tags on articles printed in this issue. */ tags: string[] }

export const SHELF = 'https://read.canadiansme.ca/?mag=indigenous-sme'
const DB = 'https://sjxxehyzetahrlocnwet.supabase.co'
/** The reader's public key: it can only read published issues. */
const KEY = 'sb_publishable_8hf5_TYvgn-_BTLqXUMC1A_U9RxBeB8'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** "INDIGENOUSSME -SEP–OCT 2026" → September–October 2026, whatever the title looks like. */
function nameOf(title: string, date: string) {
  const found = [...title.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/gi)].map((m) => MONTHS.findIndex((x) => x.toLowerCase().startsWith(m[1].toLowerCase())))
  const months = [...new Set(found)].slice(0, 2)
  const year = /\b(20\d\d)\b/.exec(title)?.[1] || date.slice(0, 4)
  if (!months.length && date) months.push(Number(date.slice(5, 7)) - 1)
  const slug = (short: boolean) => [...months.map((m) => (short ? MONTHS[m].slice(0, 3) : MONTHS[m]).toLowerCase()), year].join('-')
  return { name: `${months.map((m) => MONTHS[m]).join('–')} ${year}`.trim(), tags: [slug(false), slug(true)] }
}

type Row = { slug: string; title: string; issue_date: string | null; cover_url: string | null; page_count: number | null; description: string | null }
/** Corrected covers. Nov–Dec 2026 went out with the words of the issue before it; its cover story is Tobi Mitchell's (page 7). */
const COVERS: Record<string, string> = {
  'indigenous-sme-indigenous-sme-business-magazine-nov-dec-2026-289a': '/assets/hero/cover-nov-dec-2026-tobi-mitchell.webp',
}
/** Issue numbers as printed on the covers. A newer issue shows its number when its title or text says "Issue No. 25"; else add it here. */
const NUMBERS: Record<string, string> = {
  'november-december-2026': '24', 'september-october-2026': '23', 'july-august-2026': '22', 'may-june-2026': '21', 'november-december-2025': '18',
  'july-august-2025': '16', 'april-may-2025': '15', 'november-december-2024': '13', 'september-october-2024': '12', 'march-april-2024': '9',
  'november-december-2023': '7', 'november-2022': '3', 'august-september-2022': '2',
}
const numberOf = (r: Row, tag: string) => NUMBERS[tag] || /\bissue\s*(?:no\.?|number|#)\s*(\d{1,3})\b/i.exec(`${r.title} ${r.description || ''}`)?.[1] || ''
const issueOf = (r: Row): Issue => ({
  ...nameOf(r.title, r.issue_date || ''),
  no: numberOf(r, nameOf(r.title, r.issue_date || '').tags[0]),
  date: r.issue_date || '',
  cover: COVERS[r.slug] || r.cover_url || '/assets/share-default.jpg',
  href: `https://read.canadiansme.ca/read?issue=${encodeURIComponent(r.slug)}`,
  pages: r.page_count || 0,
  text: (r.description || '').replace(/\s+/g, ' ').trim(),
})
/** Shown when the reading site does not answer. */
const KNOWN: Issue[] = [
  issueOf({ slug: 'indigenous-sme-indigenous-sme-business-magazine-nov-dec-2026-289a', title: 'Nov - Dec 2026', issue_date: '2026-11-27', cover_url: '/assets/hero/cover-nov-dec-2026-tobi-mitchell.webp', page_count: 79, description: '' }),
]

let kept: { at: number; issues: Issue[] } | null = null
/** Every issue, newest first. Never empty and never fails. */
export async function allIssues(): Promise<Issue[]> {
  if (kept && Date.now() - kept.at < 300_000) return kept.issues
  let issues: Issue[] = []
  try {
    const q = 'select=slug,title,issue_date,cover_url,page_count,description,publications!inner(slug)&published=eq.true&unlisted=eq.false&publications.slug=eq.indigenous-sme&order=issue_date.desc.nullslast&limit=100'
    const r = await fetch(`${DB}/rest/v1/issues?${q}`, { headers: { apikey: KEY }, cache: 'no-store', signal: AbortSignal.timeout(3_000) })
    if (!r.ok) throw new Error(`${r.status} from the reading site`)
    issues = ((await r.json()) as Row[]).filter((x) => x.slug && x.title).map(issueOf)
  } catch (e) {
    console.error('Magazine issues:', e)
  }
  // On a failure keep the last answer, and ask again in 30 seconds.
  const out = issues.length ? issues : kept?.issues || KNOWN
  kept = { at: issues.length ? Date.now() : Date.now() - 270_000, issues: out }
  return out
}
/** The first sentences of a text, up to about n letters. */
export const firstSentences = (t: string, n: number) => {
  let out = ''
  for (const s of t.match(/[^.!?]+[.!?]+(\s|$)/g) || [t]) {
    if (out && out.length + s.length > n) break
    out += s
  }
  return out.trim()
}
