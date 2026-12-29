import { notFound } from 'next/navigation'

import { getList, getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { TopicPage } from '@/ui/Topics'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('topics')).seo)

export default async function Topics() {
  const [d, g] = await Promise.all([getSimple('topics'), getList('all', '', 1).then((g) => g || getList('latest', '', 1))])
  if (!g) notFound()
  return <TopicPage g={g} topics={d.topics || []} total={g.total} title={d.title} intro={d.intro} />
}
