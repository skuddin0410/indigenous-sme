import { getSimple } from '@/lib/cms'
import { allIssues } from '@/lib/reader'
import { meta } from '@/lib/seo'
import { Band, PageBand, Signup } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('subscribe')).seo)

export default async function Subscribe() {
  const [d, [issue]] = await Promise.all([getSimple('subscribe'), allIssues()])
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={48}>
        <div className="sb">
          <div className="box"><Signup id="sub" full /></div>
          <div className="sb-m">
            <a href={issue.href} aria-label={`Read the ${issue.name} issue`}><img src={issue.cover} alt="" width={800} height={1035} /></a>
            <div>
              <h2>What you will get</h2>
              <ul>
                <li>Stories and interviews with Indigenous entrepreneurs</li>
                <li>Business resources and opportunities</li>
                <li>Every new issue of the magazine</li>
              </ul>
              <p><a href={issue.href}>Read the {issue.name} issue</a></p>
            </div>
          </div>
        </div>
      </Band>
    </>
  )
}
