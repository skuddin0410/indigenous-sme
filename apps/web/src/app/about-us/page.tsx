import { getAbout } from '@/lib/cms'
import { meta } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const generateMetadata = async () => meta((await getAbout()).seo)

export default async function About() {
  const { hero, mission, team, goal, why, cta, contacts = [] } = await getAbout()
  const gap = { margin: '10px 0 18px' }
  return (
    <>
      <section className="band band-maroon">
        <div className="wrap feature">
          <div>
            <span className="kicker">{hero.kicker}</span>
            <h1 style={{ fontSize: 'clamp(34px,4.6vw,52px)', lineHeight: 1.06, margin: '14px 0' }}>{hero.title}</h1>
            {hero.text.map((t) => <p key={t}>{t}</p>)}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}><a className="btn btn-gold" href="/subscribe-now/">Subscribe free</a><a className="btn btn-white" href="/contact-us/">Contact us</a></div>
          </div>
          {hero.img ? <img src={hero.img.src} alt={hero.img.alt || 'Cover of Indigenous-SME Business Magazine'} width={hero.img.w} height={hero.img.h} style={{ maxWidth: 380, aspectRatio: 'auto', justifySelf: 'center', boxShadow: '0 20px 40px rgba(0,0,0,.35)' }} /> : null}
        </div>
      </section>
      <section className="band">
        <div className="wrap feature" style={{ alignItems: 'start' }}>
          <div>
            <span className="kicker">{mission.kicker}</span>
            <h2 style={gap}>{mission.title}</h2>
            <div className="text-cols">{mission.text.map((t) => <p key={t}>{t}</p>)}</div>
            <div className="stats">{mission.stats.map((s) => <div key={s.value} className="stat"><b>{s.value}</b>{s.label}</div>)}</div>
          </div>
          <div className="box" style={{ padding: 32 }}>
            <h2 style={{ fontSize: 26, marginBottom: 12 }}>{mission.boxTitle}</h2>
            {mission.boxText.map((t, i) => (i === mission.boxText.length - 1 ? <p key={t} style={{ margin: 0 }}><b>{t}</b></p> : <p key={t}>{t}</p>))}
          </div>
        </div>
      </section>
      <section className="band band-soft">
        <div className="wrap">
          <div className="sec-head"><h2>{team.title}</h2></div>
          <div className="team">
            {team.people.map((p) => <figure key={p.name}>{p.img ? <img src={p.img.src} alt={p.name} width={180} height={180} loading="lazy" /> : null}<b>{p.name}</b><span>{p.role}</span></figure>)}
          </div>
          <p style={{ textAlign: 'center', margin: '32px 0 0' }}><a className="btn btn-maroon" href="/contributors/">Meet our contributors</a></p>
        </div>
      </section>
      <section className="band">
        <div className="wrap feature" style={{ alignItems: 'start' }}>
          <div><span className="kicker">{goal.kicker}</span><h2 style={gap}>{goal.title}</h2>{goal.text.map((t) => <p key={t}>{t}</p>)}</div>
          <div><p style={{ font: "600 22px/1.45 'Red Hat Display',Arial,sans-serif", borderLeft: '4px solid var(--gold)', paddingLeft: 20, margin: '48px 0 0' }}>{goal.quote}</p></div>
        </div>
      </section>
      <section className="band band-soft">
        <div className="wrap">
          <div className="sec-head"><h2>{why.title}</h2></div>
          <div className="cards4">{why.items.map((i) => <div key={i.title} className="c"><h3>{i.title}</h3><p>{i.text}</p></div>)}</div>
        </div>
      </section>
      {contacts.length ? (
        <section className="band" id="email">
          <div className="wrap">
            <div className="sec-head"><h2>Email us</h2><a href="/contact-us/">Contact form →</a></div>
            <ul className="mails">
              {contacts.map((c) => (
                <li key={c.email}>
                  <b>{c.label || 'Contact'}</b>
                  <a href={`mailto:${c.email}`}>{c.email}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <section className="band band-gold">
        <div className="wrap feature">
          <div><h2 style={{ color: '#000' }}>{cta.title}</h2><p>{cta.text}</p></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}><a className="btn btn-black" href="/advertise-with-us/">Advertise with us</a><a className="btn btn-black" href="/contact-us/">Contact us</a><a className="btn btn-black" href="/business-partners/">Our partners</a></div>
        </div>
      </section>
    </>
  )
}
