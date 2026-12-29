import type { PageData, PostData } from '@indigenoussme/shared'
import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { getChrome, getList, getPage, getPost, resolve } from '@/lib/cms'
import { guideParts } from '@/lib/guide'
import { articleResources, guideResources } from '@/lib/resources'
import { absolute, meta, SITE_URL } from '@/lib/seo'
import { Aside } from '@/ui/Aside'
import { Band, PageBand } from '@/ui/parts'
import { Province } from '@/ui/Province'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }
const read = async ({ params }: Props) => decodeURIComponent((await params).slug).toLowerCase().normalize('NFC')

/** Every top-level address, as on WordPress: articles, province guides, other pages, then redirects. */
async function find(slug: string) {
  const r = await resolve(`/${slug}/`)
  if (r.type === 'post') return { post: await getPost(slug) }
  if (r.type === 'page') return { page: await getPage(slug) }
  return { redirect: r.type === 'redirect' ? r : null }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { post, page } = await find(await read(props))
  if (post) return meta(post.seo, { published: post.post.iso, modified: post.post.modifiedIso })
  return page ? meta(page.seo) : {}
}

export default async function SlugPage(props: Props) {
  const slug = await read(props)
  const f = await find(slug)
  if (f.redirect) (f.redirect.permanent ? permanentRedirect : redirect)(f.redirect.to)
  if (f.post) return <Article d={f.post} />
  if (f.page) return <Guide d={f.page} />
  notFound()
}

async function Article({ d }: { d: PostData }) {
  const p = d.post
  const { site, provinces } = await getChrome()
  const { guide, items } = articleResources(p, provinces)
  const url = `${SITE_URL}/${encodeURIComponent(p.slug)}/`
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: p.title,
    datePublished: p.iso,
    dateModified: p.modifiedIso || p.iso,
    author: { '@type': 'Person', name: p.author, ...(p.authorHref ? { url: SITE_URL + p.authorHref } : {}) },
    image: [p.big?.src || absolute('/assets/share-default.jpg')],
    publisher: { '@type': 'Organization', name: site.title, logo: { '@type': 'ImageObject', url: absolute(site.logo || '/assets/logo-dark.png') } },
    mainEntityOfPage: url,
  }
  const share = encodeURIComponent(url)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="wrap with-side">
      <article>
        <header className="article-head">
          {p.cat ? <a className="kicker" href={p.cat.href}>{p.cat.name}</a> : null}
          <h1>{p.title}</h1>
          <div className="byline">
            <span>By {p.authorHref ? <a href={p.authorHref}>{p.author}</a> : p.author}</span>
            <time dateTime={p.iso}>{p.date}</time>
          </div>
        </header>
        {p.big ? (
          <figure className={(p.big.w || 0) < 1000 ? 'article-hero fit' : 'article-hero'}>
            <img src={p.big.src} alt={p.big.alt || p.title} width={p.big.w} height={p.big.h} fetchPriority="high" />
            {p.imgCaption ? <figcaption>{p.imgCaption}</figcaption> : null}
          </figure>
        ) : null}
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        {p.tags.length ? (
          <div className="tags" aria-label="Tags">
            {p.tags.map((t) => <a key={t.href} href={t.href}>{t.name}</a>)}
          </div>
        ) : null}
        <div className="share">
          <span>Share:</span>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`}>LinkedIn</a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${share}`}>Facebook</a>
          <a href={`https://x.com/intent/post?url=${share}&text=${encodeURIComponent(p.title)}`}>X</a>
        </div>
      </article>
      <Aside
        id="nl-post"
        related={d.related}
        mixed={d.relatedMixed}
        guides={[guide ? { label: `${guide.label} small business guide`, href: guide.href } : { label: 'Small business guides by province', href: '/provinces/' }]}
        resources={items}
      />
      </div>
    </>
  )
}

async function Guide({ d }: { d: PageData }) {
  const { provinces } = await getChrome()
  const p = d.page
  const g = p.provinceGuide ? guideParts(p.html) : null
  if (g) {
    const found = await getList('search', '', 1, p.title).catch(() => null)
    return <Province page={p} g={g} provinces={provinces} support={guideResources(`/${p.slug}/`)} stories={found?.posts || []} />
  }
  return (
    <>
      <PageBand title={p.title} intro={p.intro} kicker={p.provinceGuide ? <a className="kicker" href="/provinces/">Small business guide</a> : null} />
      <div className={p.provinceGuide ? 'wrap with-side guide' : 'wrap'}>
        <div>
          {p.provinceGuide ? (
            <p className="guide-note">
              This is a general CanadianSME guide for every small business owner in {p.title}. For programs made for First Nations, Inuit and Métis entrepreneurs, see{' '}
              <a href="#resources">Indigenous business support</a>.
            </p>
          ) : null}
          <div className="prose page-body" dangerouslySetInnerHTML={{ __html: p.html }} />
        </div>
        {p.provinceGuide ? <Aside id="nl-guide" resources={guideResources(`/${p.slug}/`)} /> : null}
      </div>
      {p.provinceGuide ? (
        <Band className="band-soft">
          <div className="sec-head"><h2>Guides for other provinces and territories</h2></div>
          <div className="topics-grid">{provinces.filter((x) => x.href !== `/${p.slug}/`).map((x) => <a key={x.href} href={x.href}>{x.label}</a>)}</div>
        </Band>
      ) : null}
    </>
  )
}
