import { getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('partners')).seo)

export default async function Partners() {
  const d = await getSimple('partners')
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band>
        {d.partners!.map((p) => (
          <div key={p.name} className="partner">
            <a href={p.logoUrl || p.url}>{p.logo ? <img src={p.logo.src} alt={p.name} /> : p.name}</a>
            <div>
              <span className="kicker">{p.kicker}</span>
              <h2>{p.name}</h2>
              <p>{p.text}</p>
              {p.url ? <a className="btn btn-maroon" href={p.url}>Learn more</a> : null}
            </div>
          </div>
        ))}
        <div className="box" style={{ marginTop: 40 }}>
          <h2>{d.box!.title}</h2>
          <p style={{ margin: '8px 0 16px' }}>{d.box!.text}</p>
          <a className="btn btn-maroon" href="/advertise-with-us/">{d.box!.button}</a>
        </div>
      </Band>
    </>
  )
}
