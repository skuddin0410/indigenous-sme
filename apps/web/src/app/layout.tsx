// latin-ext before latin, like Google Fonts: the last one sets the letter widths used in the layout.
import '@fontsource/montserrat/latin-ext-400.css'
import '@fontsource/montserrat/latin-ext-600.css'
import '@fontsource/red-hat-display/latin-ext-700.css'
import '@fontsource/red-hat-display/latin-ext-800.css'
import '@fontsource/montserrat/latin-400.css'
import '@fontsource/montserrat/latin-500.css'
import '@fontsource/montserrat/latin-600.css'
import '@fontsource/red-hat-display/latin-500.css'
import '@fontsource/red-hat-display/latin-700.css'
import '@fontsource/red-hat-display/latin-800.css'
import './site.css'
import './home.css'
import './extra.css'
import './hero.css'
import './magazine.css'
import './gradients.css'

import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { getChrome } from '@/lib/cms'
import { NOINDEX, SITE_URL } from '@/lib/seo'
import { Nav, ThemeSwitch, Today } from '@/ui/Header'
import { Icon } from '@/ui/icons'

export const dynamic = 'force-dynamic'
export const viewport: Viewport = { width: 'device-width', initialScale: 1 }
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: '/favicon.ico', apple: '/assets/icon.png' },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
}

/** Before anything is painted: the visitor's own choice of light or dark, else their device's. */
const THEME = `{let t=null;try{t=localStorage.getItem("isme-theme")}catch(e){}if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}`

/** Old articles show some pictures from other websites. When one is gone, leave no broken frame behind. */
const GONE = `addEventListener("error",e=>{const i=e.target;if(i.tagName==="IMG"&&i.closest(".prose"))(i.closest("figure")||i).style.display="none"},true)`

export default async function RootLayout({ children }: { children: ReactNode }) {
  const c = await getChrome()
  const s = c.site
  const social = ([['Facebook', s.social.facebook], ['LinkedIn', s.social.linkedin], ['Instagram', s.social.instagram], ['X', s.social.x]] as const).filter(([, u]) => u)
  const logo = s.logo || '/assets/logo-dark.png'
  const logoLight = s.logoLight || '/assets/logo-light.png'
  const ga = (process.env.GA_ID || s.gaId).trim()
  const org = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: s.title, url: `${SITE_URL}/`, logo: logo.startsWith('/') ? SITE_URL + logo : logo, sameAs: social.map(([, u]) => u) },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: s.title, inLanguage: 'en-CA', publisher: { '@id': `${SITE_URL}/#organization` }, potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search/?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    ],
  }
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <script dangerouslySetInnerHTML={{ __html: GONE }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, '\\u003c') }} />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="topbar" role="region" aria-label="Trending stories and social media">
          <div className="wrap topin">
            <Today />
            <div className="tick">
              <b>Trending</b>
              <div className="tr">
                <div className="trin">
                  {[1, 2].flatMap((r) =>
                    c.trending.map((p) => (
                      <a key={r + p.href} href={p.href} {...(r === 2 ? { 'aria-hidden': true, tabIndex: -1 } : {})}>
                        {p.label}
                      </a>
                    )),
                  )}
                </div>
              </div>
            </div>
            <div className="tsoc">
              {social.map(([n, u]) => (
                <a key={n} href={u} aria-label={n}>
                  <Icon name={n} size={15} />
                </a>
              ))}
            </div>
            <ThemeSwitch />
          </div>
        </div>
        <header className="site-header">
          <div className="wrap hdr">
            <a className="logo" href="/">
              <img src={logoLight} alt={s.name} width={240} height={40} />
            </a>
            <Nav items={c.menu} />
            <div className="hdr-tools">
              <a className="btn hdr-adv" href="/advertise-with-us/">
                Advertise
              </a>
              <a className="btn hdr-sub" href="/subscribe-now/">
                Subscribe
              </a>
              <a className="icon-btn" href="/search/" aria-label="Search">
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </a>
            </div>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap ft">
            <div>
              <img src={logoLight} alt={s.name} width={220} height={37} />
              <p>{s.description}</p>
              <div className="social">
                {([['LinkedIn', s.social.linkedin], ['Instagram', s.social.instagram], ['X', s.social.x], ['Facebook', s.social.facebook]] as const).map(([n, u]) => (u ? <a key={n} href={u}>{n}</a> : null))}
              </div>
            </div>
            <div>
              <h3>Magazine</h3>
              <a href="/magazine/">All issues</a>
              <a href="/category/latest-news/">Latest news</a>
              <a href="/topics/">Topics</a>
              <a href="/podcast/">Podcast</a>
              <a href="/contributors/">Contributors</a>
              <a href="/provinces/">Provinces</a>
            </div>
            <div>
              <h3>Company</h3>
              <a href="/about-us/">About us</a>
              <a href="/advertise-with-us/">Advertise with us</a>
              <a href={s.mediaKit}>Media kit</a>
              <a href="/business-partners/">Business partners</a>
              <a href="/contact-us/">Contact us</a>
              <a href="/privacy-policy/">Privacy policy</a>
            </div>
            <div>
              <h3>CanadianSME family</h3>
              {c.family.map((f) => (
                <a key={f.href} href={f.href}>
                  {f.label}
                </a>
              ))}
            </div>
          </div>
          <div className="wrap ft-bottom">
            <span>
              © {new Date().getFullYear()} {s.group}. All rights reserved.
            </span>
            <a href="/feed.xml">RSS feed</a>
          </div>
        </footer>
        {!NOINDEX && /^[A-Z]+-[A-Z0-9]+$/i.test(ga) ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script>
          </>
        ) : null}
      </body>
    </html>
  )
}
