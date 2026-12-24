import { getFile } from '@/lib/cms'

export const dynamic = 'force-dynamic'

/** Old WordPress picture addresses (in Google Images, emails, other sites) → the picture's address today. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.map((x) => decodeURIComponent(x)).join('/').normalize('NFC')
  const f = await getFile(path)
  if (!f) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, s-maxage=60' } })
  return new Response(null, { status: 301, headers: { Location: f.url, 'Cache-Control': 'public, s-maxage=86400' } })
}
