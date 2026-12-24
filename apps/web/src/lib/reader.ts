import 'server-only'

/**
 * The magazine issue on the homepage. CMS › Homepage › Magazine edition holds its link, from Issuu or read.canadiansme.ca;
 * title and cover are fetched from there. With no link: the newest Indigenous-SME issue on read.canadiansme.ca.
 */
export type Issue = { title: string; cover: string; href: string; embed: string }

const DB = 'https://sjxxehyzetahrlocnwet.supabase.co'
/** The reader's public key: it can only read published issues. */
const KEY = 'sb_publishable_8hf5_TYvgn-_BTLqXUMC1A_U9RxBeB8'

const issuu = (user: string, doc: string) => ({ href: `https://issuu.com/${user}/docs/${doc}`, embed: `https://e.issuu.com/embed.html?u=${user}&d=${doc}` })
/** Shown when neither service answers. */
const KNOWN: Issue = {
  title: 'Indigenous-SME Business Magazine Nov - Dec 2026 Edition',
  cover: '/assets/hero/cover-nov-dec-2026.webp',
  ...issuu('canadiansme', 'indigenous-sme_business_magazine_nov_-_dec_2026_ed'),
}

const get = async (url: string, headers: Record<string, string> = {}) => {
  const r = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(3_000) })
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`)
  return r.json()
}

async function fromIssuu(user: string, doc: string): Promise<Issue | null> {
  const at = issuu(user, doc)
  if (at.href === KNOWN.href) return KNOWN
  const o = (await get(`https://issuu.com/oembed?format=json&url=${encodeURIComponent(at.href)}`)) as { title?: string; thumbnail_url?: string }
  const id = /^https:\/\/image\.isu\.pub\/([\w-]+)\//.exec(o.thumbnail_url || '')?.[1]
  return id ? { title: o.title?.trim() || 'Latest issue', cover: `https://image.isu.pub/${id}/jpg/page_1_social_preview.jpg`, ...at } : null
}

async function fromReader(slug: string): Promise<Issue | null> {
  const filter = slug ? `slug=eq.${slug}` : 'unlisted=eq.false&publications.slug=eq.indigenous-sme&order=issue_date.desc.nullslast'
  const [i] = (await get(`${DB}/rest/v1/issues?select=slug,title,cover_url,publications!inner(slug)&published=eq.true&${filter}&limit=1`, { apikey: KEY })) as { slug: string; title: string; cover_url: string | null }[]
  if (!i?.cover_url) return null
  const href = `https://read.canadiansme.ca/read?issue=${encodeURIComponent(i.slug)}`
  return { title: i.title.trim(), cover: i.cover_url, href, embed: `${href}&embed=1` }
}

const kept = new Map<string, { at: number; issue: Issue }>()
export async function currentIssue(link = ''): Promise<Issue> {
  const k = kept.get(link)
  if (k && Date.now() - k.at < 300_000) return k.issue
  const doc = /^https:\/\/(?:www\.)?issuu\.com\/([\w.-]+)\/docs\/([\w.-]+)/.exec(link)
  let issue: Issue | null = null
  try {
    issue = doc ? await fromIssuu(doc[1], doc[2]) : await fromReader(/^https:\/\/read\.canadiansme\.ca\/read\/?\?(?:.*&)?issue=([\w-]+)/.exec(link)?.[1] || '')
  } catch (e) {
    console.error('Magazine issue:', e)
  }
  // On a failure keep the last answer, and ask again in 30 seconds.
  const out = issue || k?.issue || KNOWN
  kept.set(link, { at: issue ? Date.now() : Date.now() - 270_000, issue: out })
  return out
}
