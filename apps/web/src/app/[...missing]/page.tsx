import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { resolve } from '@/lib/cms'

export const dynamic = 'force-dynamic'

/** Any deeper address that is not a page: a redirect set in the CMS, or the "not found" page. */
export default async function Missing({ params }: { params: Promise<{ missing: string[] }> }) {
  const r = await resolve(`/${(await params).missing.map((x) => decodeURIComponent(x)).join('/')}/`)
  if (r.type === 'redirect') (r.permanent ? permanentRedirect : redirect)(r.to)
  notFound()
}
