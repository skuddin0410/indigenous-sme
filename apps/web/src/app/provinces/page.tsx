import { getChrome, getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('provinces')).seo)

export default async function Provinces() {
  const [d, { provinces }] = await Promise.all([getSimple('provinces'), getChrome()])
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={48} inner="topics-grid">{provinces.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}</Band>
    </>
  )
}
