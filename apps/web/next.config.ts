import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** The CMS and Supabase Storage (audio and video in articles). */
const mediaHosts = [process.env.SUPABASE_URL, process.env.CMS_URL].filter((u): u is string => Boolean(u)).map((u) => new URL(u).origin)
const dev = process.env.NODE_ENV === 'development'
/** A copy run without https (local checks): the browser must not upgrade its requests. */
const local = dev || /^http:/.test(process.env.SITE_URL || '')

/**
 * Content-Security-Policy. Scripts: this site and the Google tag. Frames: videos, podcasts and the contact form.
 * Form posts: this site and Mailchimp (newsletter sign-up).
 */
const csp = [
  "default-src 'self'",
  // Images: any https host. Older articles show pictures from Newswire, canadiansme.ca and others.
  `img-src 'self' data: blob: https:${local ? ' http:' : ''}`,
  `media-src 'self' ${mediaHosts.join(' ')} https://*.supabase.co`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com`,
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com",
  'frame-src https://forms.fillout.com https://*.fillout.com https://forms.canadiansme.ca https://read.canadiansme.ca https://e.issuu.com https://issuu.com https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://open.spotify.com https://www.podbean.com https://podbean.com https://w.soundcloud.com https://embed.podcasts.apple.com https://player.simplecast.com https://www.buzzsprout.com https://anchor.fm https://podcasters.spotify.com https://www.google.com https://maps.google.com https://docs.google.com https://www.linkedin.com https://platform.twitter.com https://www.instagram.com https://www.facebook.com',
  "frame-ancestors 'self'",
  "form-action 'self' https://*.list-manage.com",
  "base-uri 'self'",
  "object-src 'none'",
  ...(local ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
]

/** CDN cache: pages 30 s, then the kept copy is shown while a new one is fetched, and for a day if the CMS is down. */
const PAGE_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=300, stale-if-error=86400'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // WordPress URLs end with a slash (/my-article/); keep exactly the same URLs.
  trailingSlash: true,
  transpilePackages: ['@indigenoussme/shared'],
  turbopack: { root: path.resolve(dirname, '../..') },
  images: { unoptimized: true },
  async headers() {
    const staging = process.env.SITE_NOINDEX === 'true'
    return [
      { source: '/:path*', headers: staging ? [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : securityHeaders },
      { source: '/:path((?!api/|_next/|assets/).*)', headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    ]
  },
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'www.indigenous-sme.ca' }], destination: 'https://indigenous-sme.ca/:path*', permanent: true },
      // WordPress address shapes Google may still have.
      { source: '/feed/', destination: '/feed.xml', permanent: true },
      { source: '/feed/:rest*', destination: '/feed.xml', permanent: true },
      { source: '/comments/feed/', destination: '/feed.xml', permanent: true },
      { source: '/category/:slug/feed/', destination: '/feed.xml', permanent: true },
      { source: '/tag/:slug/feed/', destination: '/feed.xml', permanent: true },
      { source: '/author/:slug/feed/', destination: '/feed.xml', permanent: true },
      { source: '/:slug/amp/', destination: '/:slug/', permanent: true },
      { source: '/:slug/feed/', destination: '/:slug/', permanent: true },
      { source: '/:slug/embed/', destination: '/:slug/', permanent: true },
      { source: '/page/:n(\\d+)/', destination: '/category/latest-news/', permanent: false },
      { source: '/images/:path*', destination: '/wp-content/uploads/:path*', permanent: true },
      { source: '/wp-admin/:path*', destination: '/', permanent: false },
      { source: '/wp-login.php', destination: '/', permanent: false },
      // WordPress search: /?s=words
      { source: '/', has: [{ type: 'query', key: 's', value: '(?<q>.+)' }], destination: '/search/?q=:q', permanent: false },
    ]
  },
}

export default nextConfig
