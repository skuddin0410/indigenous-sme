import { getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('topics')).seo)

export default async function Topics() {
  const d = await getSimple('topics')
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={48} inner="topics-grid">
        {d.topics!.map((t) => <a key={t.href} href={t.href}>{t.name} <span>{t.count}</span></a>)}
      </Band>
    </>
  )
}
