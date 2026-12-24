import { getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { Band, PageBand, Signup } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('subscribe')).seo)

export default async function Subscribe() {
  const d = await getSimple('subscribe')
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={48}>
        <div className="box" style={{ maxWidth: 640 }}><Signup id="sub" full /></div>
      </Band>
    </>
  )
}
