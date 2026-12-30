import type { ReactNode } from 'react'

import type { Issue } from '@/lib/reader'

/** Homepage magazine section and subscribe card, laid out like CanadianSME.ca's (src/app/magazine.css). Issues: newest first. */
const Line = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>
)
const Point = ({ d, children }: { d: string; children: ReactNode }) => <li><Line d={d} /><span>{children}</span></li>

export function Magazine({ issues: [issue, ...past] }: { issues: Issue[] }) {
  return (
    <section className="mz" aria-labelledby="mz">
      <div className="wrap">
        <div className="mz-top">
          <a className="mz-cover" href={issue.href} aria-label={`Read the ${issue.name} issue`}><img src={issue.cover} alt="" loading="lazy" width={800} height={1035} /></a>
          <div>
            <span className="mz-pill">{issue.name}{issue.no ? <b>Issue {issue.no}</b> : null}</span>
            <h2 id="mz">The magazine</h2>
            <p>Indigenous-SME Business Magazine is free to read: interviews, resources and practical advice for Indigenous businesses across Canada.</p>
            <ul className="mz-points">
              <Point d="M4 5h16v11H8l-4 4z M8 9h8 M8 12h5"><strong>Interviews</strong> with Indigenous founders, leaders and creators</Point>
              <Point d="M4 19V5 M4 19h16 M8 15v-4 M12 15V8 M16 15v-6"><strong>Practical advice</strong> on funding, skills, technology and growth</Point>
              <Point d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"><strong>Free every two months</strong>, to read online on any device</Point>
            </ul>
            <div className="mz-btns">
              <a className="btn btn-gold" href={issue.href}><Line d="M3 5.5C5.5 4.3 8.5 4.3 12 6c3.5-1.7 6.5-1.7 9-.5V19c-2.5-1.2-5.5-1.2-9 .5-3.5-1.7-6.5-1.7-9-.5z M12 6v13.5" />Read the latest issue</a>
              <a className="btn mz-ghost" href="/subscribe-now/">Subscribe free</a>
            </div>
          </div>
        </div>
        {past.length ? (
          <div className="mz-past">
            <h3>Past issues</h3>
            <ul className="mz-row">
              {past.slice(0, 5).map((i) => (
                <li key={i.href}>
                  <a href={i.href}><span><img src={i.cover} alt="" loading="lazy" width={800} height={1035} /></span><b>{i.name}</b>{i.no ? <small>Issue {i.no}</small> : null}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mz-end"><p>Read <b>any past issue</b> of Indigenous-SME Business Magazine online.</p><a className="btn btn-gold" href="/magazine/">Browse all issues →</a></div>
      </div>
    </section>
  )
}

export function SubscribeCard({ issues, logo }: { issues: Issue[]; logo: string }) {
  return (
    <section className="wrap" aria-labelledby="sc">
      <div className="sc">
        <div>
          <img className="sc-logo" src={logo} alt="Indigenous-SME Business Magazine" loading="lazy" width={240} height={40} />
          <h2 id="sc">Indigenous business. A stronger tomorrow.</h2>
          <p>Subscribe to Indigenous-SME Business Magazine. Entrepreneur stories and practical advice, delivered with every new issue.</p>
          <div className="sc-acts"><a className="btn btn-gold" href="/subscribe-now/">Subscribe free →</a><a className="sc-link" href={issues[0].href}>Read the latest issue</a></div>
        </div>
        <div className="sc-covers" aria-hidden="true">
          {issues.slice(0, 3).map((i) => <img key={i.href} src={i.cover} alt="" loading="lazy" width={800} height={1035} />)}
          <span>New issue every two months</span>
        </div>
      </div>
    </section>
  )
}
