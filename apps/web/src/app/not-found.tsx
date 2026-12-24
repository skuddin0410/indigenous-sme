import type { Metadata } from 'next'

export const metadata: Metadata = { title: { absolute: 'Page not found – Indigenous-SME Business Magazine' }, robots: { index: false } }

export default function NotFound() {
  const c = { color: 'var(--maroon-t)' }
  return (
    <div className="wrap page-head" style={{ paddingBottom: 80 }}>
      <h1>We couldn&apos;t find that page</h1>
      <p>It may have moved. Try a <a href="/search/" style={c}>search</a>, browse <a href="/topics/" style={c}>all topics</a>, or go back to the <a href="/" style={c}>homepage</a>.</p>
    </div>
  )
}
