import { getChrome, getSimple } from '@/lib/cms'
import { byRegion } from '@/lib/guide'
import { meta } from '@/lib/seo'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('provinces')).seo)

export default async function Provinces() {
  const [d, { provinces }] = await Promise.all([getSimple('provinces'), getChrome()])
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={40}>
        <div className="pv-regions">
          {byRegion(provinces).map((g) => (
            <section key={g.name}>
              <h2>{g.name}</h2>
              <div>{g.items.map((p) => <a key={p.href} href={p.href}><b aria-hidden="true">{p.code}</b>{p.label}<span aria-hidden="true">→</span></a>)}</div>
            </section>
          ))}
        </div>
      </Band>
    </>
  )
}
