import type { Card, Link } from '@indigenoussme/shared'

import type { Resource } from '@/lib/resources'

import { Signup } from './parts'

/** The column beside an article or a province guide. Under it on phones and small tablets. */
export function Aside({ id, related, mixed, guides, resources }: { id: string; related?: Card[]; mixed?: boolean; guides?: Link[]; resources: Resource[] }) {
  return (
    <aside className="side" aria-label="More from Indigenous-SME">
      {related?.length ? (
        <section>
          <h2>{mixed ? 'More stories' : 'Related stories'}</h2>
          <ul className="side-rel">
            {related.slice(0, 3).map((r) => (
              <li key={r.id}>
                <a href={r.href}>
                  <img src={r.img?.src || '/assets/share-default.jpg'} alt="" loading="lazy" width={112} height={80} />
                  <span>{r.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section id="resources">
        <h2>{related ? 'Business resources' : 'Indigenous business support'}</h2>
        <ul className="side-res">
          {guides?.map((g) => (
            <li key={g.href}>
              <a href={g.href}>
                {g.label}
                <small>Indigenous-SME province guides</small>
              </a>
            </li>
          ))}
          {resources.map((r) => (
            <li key={r.href}>
              <a href={r.href}>
                {r.title}
                <small>{r.by}</small>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="side-nl">
        <h2>Get the newsletter</h2>
        <p>Stories, interviews and opportunities for Indigenous business, free in your inbox.</p>
        <Signup id={id} />
      </section>
    </aside>
  )
}
