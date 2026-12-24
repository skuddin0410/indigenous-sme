import type { MetadataRoute } from 'next'

import { NOINDEX, SITE_URL } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  return NOINDEX ? { rules: { userAgent: '*', disallow: '/' } } : { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/search/'] }, sitemap: `${SITE_URL}/sitemap.xml` }
}
