import 'server-only'

import type { AboutData, AdvertiseData, ChromeData, HomeData, ListData, ListKind, PageData, PostData, Resolved, SimpleData, SimpleKey, SitemapEntry } from '@indigenoussme/shared'
import { cache } from 'react'

/**
 * Everything the website shows comes from the CMS's /api/site/* endpoints (apps/cms/src/site).
 * Pages are rendered on request and kept by the CDN for ~30 s (next.config.ts), so a publish in the
 * CMS shows on the site within about a minute.
 */
export const cmsUrl = () => (process.env.CMS_URL || 'http://localhost:3000').replace(/\/$/, '')

export class CmsNotFound extends Error {}

async function site<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(`${cmsUrl()}/api/site/${path}`)
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  const ask = () => fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(process.env.NODE_ENV === 'production' ? 8_000 : 120_000) })
  // A busy or just-started CMS can fail for a moment: ask again (twice at most) before showing a visitor an error.
  let res = await ask().catch(() => null)
  for (const wait of [300, 1200]) {
    if (res && res.status < 500) break
    await new Promise((r) => setTimeout(r, wait))
    res = await ask().catch(() => null)
  }
  if (!res) throw new Error(`CMS did not answer for ${url.pathname}`)
  if (res.status === 404) throw new CmsNotFound(url.pathname)
  if (!res.ok) throw new Error(`CMS ${res.status} for ${url.pathname}`)
  return (await res.json()) as T
}
const maybe = <T,>(p: Promise<T>): Promise<T | null> =>
  p.catch((e) => {
    if (e instanceof CmsNotFound) return null
    throw e
  })

/** Header and footer data, on every page: kept in memory for 30 s so it is not fetched for each visit. */
let chrome: { at: number; p: Promise<ChromeData> } | null = null
export const getChrome = (): Promise<ChromeData> => {
  if (chrome && Date.now() - chrome.at < 30_000) return chrome.p
  const p = site<ChromeData>('chrome')
  chrome = { at: Date.now(), p }
  p.catch(() => {
    if (chrome?.p === p) chrome = null
  })
  return p
}
export const getHome = cache(() => site<HomeData>('home'))
export const getPost = cache((slug: string) => maybe(site<PostData>('post', { slug })))
export const getPage = cache((slug: string) => maybe(site<PageData>('page', { slug })))
export const getList = cache((kind: ListKind, slug: string, page: number, s?: string) => maybe(site<ListData>('list', { kind, slug, page, s })))
export const getAbout = cache(() => site<AboutData>('about'))
export const getAdvertise = cache(() => site<AdvertiseData>('advertise'))
export const getSimple = cache((key: SimpleKey) => site<SimpleData>('simple', { key }))
export const resolve = cache((path: string) => site<Resolved>('resolve', { slug: path.replace(/^\/|\/$/g, '').includes('/') ? '' : path.replace(/\//g, ''), path }))
/** Article tags with the name of a magazine issue (november-december-2026) and how many articles carry them. */
export const getIssueTags = cache(() => site<Record<string, number>>('issue-tags'))
export const getFile = (path: string) => maybe(site<{ url: string }>('file', { path }))
export const getSitemap = () => site<{ entries: SitemapEntry[] }>('sitemap')
