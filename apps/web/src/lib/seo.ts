import type { Seo } from '@indigenoussme/shared'
import type { Metadata } from 'next'

import { getChrome } from './cms'

export const SITE_URL = (process.env.SITE_URL || 'https://indigenous-sme.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

/** The CMS builds canonicals with its own idea of the site address; always use this site's address. */
const canonicalOf = (seo: Seo) => {
  try {
    const u = new URL(seo.canonical)
    return /^(www\.)?indigenous-sme\.ca$/.test(u.hostname) || u.hostname === 'localhost' ? absolute(u.pathname) : seo.canonical
  } catch {
    return SITE_URL
  }
}

/** Page metadata. Titles: "<Title> – Indigenous-SME Business Magazine"; the homepage keeps its own. */
export async function meta(seo: Seo, opts: { published?: string; modified?: string; plainTitle?: boolean } = {}): Promise<Metadata> {
  const { site } = await getChrome()
  const url = canonicalOf(seo)
  const image = seo.image || site.shareImage || absolute('/assets/share-default.jpg')
  const description = seo.description || site.description
  const handle = site.social.x.split('/').filter(Boolean).pop()
  return {
    title: { absolute: opts.plainTitle ? seo.title : `${seo.title} – ${site.title}` },
    description,
    alternates: { canonical: url, types: { 'application/rss+xml': `${SITE_URL}/feed.xml` } },
    robots: NOINDEX || seo.noIndex ? { index: false, follow: !NOINDEX } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      url,
      title: opts.plainTitle ? site.title : seo.title,
      description,
      siteName: site.title,
      locale: 'en_CA',
      images: [{ url: image }],
      ...(opts.published ? { type: 'article' as const, publishedTime: opts.published, modifiedTime: opts.modified || opts.published } : { type: 'website' as const }),
    },
    twitter: { card: 'summary_large_image', title: opts.plainTitle ? site.title : seo.title, description, images: [image], ...(handle ? { site: `@${handle}` } : {}) },
  }
}
