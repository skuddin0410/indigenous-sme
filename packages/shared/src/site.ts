/**
 * The data contract between the CMS (/api/site/*) and the website. Both apps import these types, so a
 * change on one side that breaks the other fails type-checking.
 */

export type Seo = { title: string; description: string; canonical: string; noIndex: boolean; image: string }
export type Img = { src: string; alt: string; w?: number; h?: number }
export type Link = { label: string; href: string }
export type Cat = { name: string; href: string }

/** An article as it appears in lists, grids and boxes. */
export type Card = {
  id: number | string
  href: string
  title: string
  excerpt: string
  /** "December 8, 2026" */ date: string
  iso: string
  author: string
  mins: number
  /** First category (listing pages, article page). */ cat: Cat | null
  /** First category that says something: not "Latest News" or "Indigenous" (homepage). */ mainCat: Cat | null
  img: Img | null
  big: Img | null
}

export type Social = { linkedin: string; instagram: string; x: string; facebook: string }
export type Ad = { img: Img; alt: string; link: string }

/** Header, footer and site-wide settings, on every page. */
export type ChromeData = {
  site: {
    name: string
    title: string
    tagline: string
    description: string
    group: string
    email: string
    mediaKit: string
    social: Social
    logo: string
    logoLight: string
    shareImage: string
    gaId: string
  }
  menu: Link[]
  family: Link[]
  provinces: Link[]
  /** Stories 6-10, scrolling in the top bar. */ trending: Link[]
  headerAd: { ad: Ad | null; title: string; button: string; link: string }
  /** confirm: the CMS passes sign-ups on to Mailchimp, which emails new people to confirm. */
  newsletter: { confirm: boolean; action?: string; direct?: boolean }
}

export type HomeBox = { title: string; href: string; posts: Card[] }
export type Topic = { name: string; href: string; count: number }
export type Episode = { title: string; summary: string; url: string; img: Img | null }

export type HomeData = {
  seo: Seo
  hero: Card[]
  trending: Card[]
  boxes: Record<'latest' | 'popular' | 'womanOfMonth' | 'colA' | 'colB' | 'colC' | 'interviews' | 'women' | 'culture' | 'editors' | 'more', HomeBox>
  topics: Topic[]
  podcasts: Episode[]
  leaderboard: Ad | null
  sidebar: Ad | null
  magazine: { title: string; text: string; url: string; cover: Img | null }
  advertise: { title: string; text: string; items: { title: string; text: string }[] }
  newsletter: { boxTitle: string; boxText: string; bandTitle: string; bandText: string }
}

export type PostData = {
  seo: Seo
  post: Card & {
    slug: string
    html: string
    modifiedIso: string
    tags: Cat[]
    cats: Cat[]
    authorHref: string
    imgCaption: string
  }
  related: Card[]
  /** Some of them are simply the newest stories, because the category is small. */
  relatedMixed?: boolean
}

export type ListKind = 'category' | 'tag' | 'author' | 'search' | 'latest' | 'all'
export type ListData = {
  seo: Seo
  kind: ListKind
  title: string
  description: string
  posts: Card[]
  page: number
  totalPages: number
  total: number
  basePath: string
}

export type PageData = { seo: Seo; page: { slug: string; title: string; intro: string; html: string; provinceGuide: boolean } }

type Item = { title: string; text: string }
export type AboutData = {
  seo: Seo
  hero: { kicker: string; title: string; text: string[]; img: Img | null }
  mission: { kicker: string; title: string; text: string[]; stats: { value: string; label: string }[]; boxTitle: string; boxText: string[] }
  team: { title: string; people: { name: string; role: string; img: Img | null }[] }
  goal: { kicker: string; title: string; text: string[]; quote: string }
  why: { title: string; items: Item[] }
  cta: { title: string; text: string }
  contacts: Contact[]
}
/** An address from Site settings; label is what is written before it ("Advertising: name@…"). */
export type Contact = { label: string; email: string }
export type AdvertiseData = {
  seo: Seo
  hero: { kicker: string; title: string; text: string[] }
  options: { title: string; items: (Item & { bestFor: string; icon: string })[]; combineTitle: string; combineText: string; combineButton: string }
  roles: { title: string; items: Item[] }
  why: { kicker: string; title: string; items: Item[] }
  how: { kicker: string; title: string; items: Item[] }
  cta: { title: string; text: string }
}

/** Podcast, Contact, Contributors, Partners, Provinces, Topics, Subscribe: heading + what the page lists. */
export type SimpleKey = 'podcast' | 'contact' | 'contributors' | 'partners' | 'provinces' | 'topics' | 'subscribe'
export type SimpleData = {
  seo: Seo
  title: string
  intro: string
  episodes?: Episode[]
  contributors?: { name: string; img: Img | null; linkedin: string; x: string }[]
  partners?: { name: string; kicker: string; text: string; logo: Img | null; logoUrl: string; url: string }[]
  box?: { title: string; text: string; button: string }
  topics?: Topic[]
  /** Topics: all published articles. */ total?: number
  contact?: { formUrl: string; company: string; address: string; phones: string[]; emails: string[]; contacts: Contact[] }
}

export type SitemapEntry = { loc: string; lastmod?: string }

/** Answer of /api/site/resolve: what a top-level /<slug>/ address is. */
export type Resolved = { type: 'post' | 'page'; slug: string } | { type: 'redirect'; to: string; permanent: boolean } | { type: 'none' }

/** Forms the website sends to the CMS. */
export const FORM_TYPES = ['newsletter', 'contact', 'advertise'] as const
export type FormType = (typeof FORM_TYPES)[number]
