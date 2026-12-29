import { getSimple } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { FormFrame } from '@/ui/FormFrame'
import { Band, PageBand } from '@/ui/parts'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getSimple('contact')).seo)

export default async function Contact() {
  const d = await getSimple('contact')
  const c = d.contact!
  const maroon = { color: 'var(--maroon-t)' }
  return (
    <>
      <PageBand title={d.title} intro={d.intro} />
      <Band top={48} inner="split">
        {c.formUrl ? (
          <div className="main">
            <FormFrame src={c.formUrl} title="Contact form" />
            <p className="meta">If the form does not load, <a href={c.formUrl} style={maroon}>open it in a new page</a>.</p>
          </div>
        ) : null}
        <aside>
          <div className="box">
            <h2>{c.company}</h2>
            <p>{c.address}</p>
            <p><b>Phone</b><br />{c.phones.map((x) => <span key={x}><a href={`tel:${x.replace(/ /g, '')}`}>{x}</a><br /></span>)}</p>
            <p><b>Email</b><br />{(c.contacts || c.emails.map((email) => ({ label: '', email }))).map((x) => <span key={x.email}>{x.label ? <>{x.label}<br /></> : null}<a href={`mailto:${x.email}`}>{x.email}</a><br /></span>)}</p>
            <p><b>Advertising</b><br /><a href="/advertise-with-us/" style={maroon}>See advertising options</a></p>
          </div>
        </aside>
      </Band>
    </>
  )
}
