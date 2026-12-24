import 'server-only'

/** The newest Indigenous-SME issue on the magazine reader (read.canadiansme.ca, repo csme-magazines). */
export type Issue = { slug: string; title: string; cover: string; href: string }

const READER = 'https://read.canadiansme.ca'
const DB = 'https://sjxxehyzetahrlocnwet.supabase.co'
/** The reader's public key: it can only read published issues. */
const KEY = 'sb_publishable_8hf5_TYvgn-_BTLqXUMC1A_U9RxBeB8'
const href = (slug: string) => `${READER}/read?issue=${encodeURIComponent(slug)}`

/** Shown when the reader cannot be asked. */
const KNOWN: Issue = {
  slug: 'indigenous-sme-indigenous-sme-business-magazine-nov-dec-2026-289a',
  title: 'Indigenous-SME Business Magazine Nov - Dec 2026',
  cover: `${DB}/storage/v1/object/public/covers/289a5e2d-9cdb-41d2-9fa1-d3965959954f.jpg`,
  href: href('indigenous-sme-indigenous-sme-business-magazine-nov-dec-2026-289a'),
}

type Row = { slug: string; title: string; cover_url: string | null }
const ask = async (filter: string): Promise<Issue | null> => {
  const r = await fetch(`${DB}/rest/v1/issues?select=slug,title,cover_url,publications!inner(slug)&published=eq.true&${filter}&limit=1`, {
    headers: { apikey: KEY },
    cache: 'no-store',
    signal: AbortSignal.timeout(3_000),
  })
  if (!r.ok) throw new Error(`Reader ${r.status}`)
  const [i] = (await r.json()) as Row[]
  return i?.cover_url ? { slug: i.slug, title: i.title.trim(), cover: i.cover_url, href: href(i.slug) } : null
}

const kept = new Map<string, { at: number; issue: Issue }>()
/** `pinned`: a read.canadiansme.ca link from the CMS. Any other link (the old Issuu ones) is passed over. */
export async function latestIssue(pinned = ''): Promise<Issue> {
  const pin = /^https:\/\/read\.canadiansme\.ca\/read\/?\?(?:.*&)?issue=([\w-]+)/.exec(pinned)?.[1] || ''
  const k = kept.get(pin)
  if (k && Date.now() - k.at < 300_000) return k.issue
  let issue: Issue | null = null
  try {
    issue = await ask(pin ? `slug=eq.${pin}` : 'unlisted=eq.false&publications.slug=eq.indigenous-sme&order=issue_date.desc.nullslast')
  } catch (e) {
    console.error('Magazine reader:', e)
  }
  // On a failure keep the last answer, and ask again in 30 seconds.
  const out = issue || k?.issue || KNOWN
  kept.set(pin, { at: issue ? Date.now() : Date.now() - 270_000, issue: out })
  return out
}
