import { getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('podcast')).seo)

export default async function Podcast() {
  const d = await getSimple('podcast')
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={24} style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        {d.episodes!.map((e) => (
          <article key={e.url} className="feature" style={{ gap: 32 }}>
            <a href={e.url} tabIndex={-1} aria-hidden="true"><img src={e.img?.src || '/assets/share-default.jpg'} alt="" loading="lazy" /></a>
            <div>
              <h2 style={{ fontSize: 26, margin: '0 0 12px' }}><a href={e.url}>{e.title}</a></h2>
              <p>{e.summary}</p>
              <a className="btn btn-maroon" href={e.url}>Listen to the episode</a>
            </div>
          </article>
        ))}
      </Band>
    </>
  )
}
