import { notFound, permanentRedirect } from 'next/navigation'

import { getList, getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { TopicPage } from '@/ui/Topics'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ n: string }> }
const read = async ({ params }: Props) => {
  const { n } = await params
  return /^[1-9]\d{0,3}$/.test(n) ? Number(n) : 0
}
export async function generateMetadata(props: Props) {
  const n = await read(props)
  const g = n > 1 ? await getList('all', '', n) : null
  return g ? meta(g.seo) : {}
}
export default async function TopicsPaged(props: Props) {
  const n = await read(props)
  if (n === 1) permanentRedirect('/topics/')
  const [d, g] = await Promise.all([getSimple('topics'), n ? getList('all', '', n) : null])
  if (!g) notFound()
  return <TopicPage g={g} topics={d.topics || []} total={g.total} title={d.title} />
}
