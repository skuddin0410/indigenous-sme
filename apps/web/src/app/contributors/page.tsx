import { getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('contributors')).seo)

export default async function Contributors() {
  const d = await getSimple('contributors')
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band inner="contrib">
        {d.contributors!.map((c, i) => (
          <figure key={i}>
            {c.img ? <img src={c.img.src} alt={`${c.name}, contributor`} loading="lazy" /> : null}
            <div className="links">
              {c.linkedin ? <a href={c.linkedin}>LinkedIn</a> : null}
              {c.x ? <a href={c.x}>X (Twitter)</a> : null}
            </div>
          </figure>
        ))}
      </Band>
    </>
  )
}
