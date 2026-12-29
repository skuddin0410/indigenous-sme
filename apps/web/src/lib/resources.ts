import type { Cat, Link } from '@indigenoussme/shared'

/**
 * Funding and support links beside articles and province guides. Official pages only: open each one before
 * adding it here, and check them again from time to time.
 */
export type Resource = { title: string; by: string; href: string }

const FINANCE: Resource = { title: 'Find an Indigenous Financial Institution', by: 'NACCA', href: 'https://nacca.ca/indigenous-financial-institutions/indigenous-financial-institutions-directory-map' }
const AEP: Resource = { title: 'Aboriginal Entrepreneurship Program: funding', by: 'Indigenous Services Canada', href: 'https://sac-isc.gc.ca/eng/1375201178602/1610797286236' }
const DIRECTORY: Resource = { title: 'Register in the Indigenous Business Directory', by: 'Indigenous Services Canada', href: 'https://sac-isc.gc.ca/eng/1756215160157/1756215188889' }
const TOOLS: Resource = { title: 'Tools for Indigenous Business', by: 'Canadian Council for Indigenous Business', href: 'https://www.ccib.ca/ccib-tib/' }
const GRANTS: Resource = { title: 'Grants for Indigenous businesses', by: 'Canadian Council for Indigenous Business', href: 'https://www.ccib.ca/ccib-tib-grants/' }
const BDC: Resource = { title: 'Financing for Indigenous entrepreneurs', by: 'BDC', href: 'https://www.bdc.ca/en/i-am/indigenous-entrepreneur' }
const WOMEN: Resource = { title: 'Indigenous Women’s Entrepreneurship Program', by: 'NACCA', href: 'https://nacca.ca/about-nacca/indigenous-women-entrepreneurs' }
const YOUTH: Resource = { title: 'Indigenous Youth Entrepreneurship Program', by: 'NACCA', href: 'https://nacca.ca/about-nacca/indigenous-youth-entrepreneurs' }
const TOURISM: Resource = { title: 'Indigenous tourism funding', by: 'NACCA', href: 'https://nacca.ca/about-nacca/tourism' }
const PRAIRIES: Resource = { title: 'Support for Indigenous-led businesses', by: 'Prairies Economic Development Canada', href: 'https://www.canada.ca/en/prairies-economic-development/services/indigenous.html' }
const BC: Resource = { title: 'Indigenous business resources in B.C.', by: 'Government of British Columbia', href: 'https://www2.gov.bc.ca/gov/content/employment-business/business/small-business/indigenous-business-resources' }

const LOCAL: Record<string, Resource> = { '/alberta/': PRAIRIES, '/saskatchewan/': PRAIRIES, '/manitoba/': PRAIRIES, '/british-columbia/': BC }

/** For a province guide: the local page if there is one, then support open across Canada. */
export const guideResources = (href: string): Resource[] => [...(LOCAL[href] ? [LOCAL[href]] : [BDC]), FINANCE, AEP, TOOLS, GRANTS, DIRECTORY]

/** For an article: chosen by its subject, and the guide of a province named in its headline or most often in its text. */
export function articleResources(a: { title: string; html: string; cats: Cat[]; tags: Cat[] }, provinces: Link[]): { guide: Link | null; items: Resource[] } {
  const subject = [a.title, ...a.cats.map((c) => c.name), ...a.tags.map((t) => t.name)].join(' ').toLowerCase()
  const items: Resource[] = []
  if (/\btourism|\btravel|hospitality/.test(subject)) items.push(TOURISM)
  if (/\bwom[ae]n|\biwd\b/.test(subject)) items.push(WOMEN)
  if (/\byouth|\byoung |next generation|\bstudents?\b/.test(subject)) items.push(YOUTH)
  if (/procure|supplier|supply|contracts?\b/.test(subject)) items.push(DIRECTORY)
  if (/financ|fund|grant|loan|bank|capital|invest/.test(subject)) items.push(BDC, GRANTS)

  const text = a.html.replace(/<[^>]+>/g, ' ').replace(/\b(North|South) Saskatchewan River/g, ' ')
  const times = (s: string, name: string) => s.split(new RegExp(`(?<![\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'iu')).length - 1
  const best = provinces.map((p) => ({ p, n: times(a.title, p.label) * 100 + times(text.slice(0, 700), p.label) + times(text, p.label) })).sort((x, y) => y.n - x.n)[0]
  const guide = best && best.n >= 2 ? best.p : null
  if (guide && LOCAL[guide.href]) items.push(LOCAL[guide.href])
  for (const r of [FINANCE, TOOLS, AEP]) if (items.length < 3) items.push(r)
  return { guide, items: items.slice(0, 3) }
}
