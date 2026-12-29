import type { ListKind } from '@indigenoussme/shared'
import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { getList, getSimple, resolve } from '@/lib/cms'
import { meta } from '@/lib/seo'

import { Listing } from './parts'
import { TopicPage } from './Topics'

type Props = { params: Promise<{ path: string[] }> }

/** /category/<slug>/, /tag/<slug>/ and /author/<slug>/, with /page/<n>/ behind them. */
export function listPage(kind: Extract<ListKind, 'category' | 'tag' | 'author'>, describe: (name: string) => string) {
  const read = async (props: Props) => {
    const path = (await props.params).path.map((x) => decodeURIComponent(x))
    const paged = path.length === 3 && path[1] === 'page' && /^[1-9]\d{0,3}$/.test(path[2])
    return { slug: path[0], page: paged ? Number(path[2]) : 1, ok: path.length === 1 || paged, first: paged && path[2] === '1', full: `/${kind}/${path.join('/')}/` }
  }
  return {
    async generateMetadata(props: Props): Promise<Metadata> {
      const { slug, page, ok } = await read(props)
      const g = ok ? await getList(kind, slug, page) : null
      return g ? meta({ ...g.seo, description: g.seo.description || describe(g.title) }) : {}
    },
    async Page(props: Props) {
      const { slug, page, ok, first, full } = await read(props)
      if (first) permanentRedirect(`/${kind}/${slug}/`)
      const g = ok ? await getList(kind, slug, page) : null
      if (g && kind === 'category') {
        const { topics = [], total = 0 } = await getSimple('topics')
        return <TopicPage g={g} topics={topics} total={total} title={g.title} intro={g.description} />
      }
      if (g) return <Listing g={g} />
      const r = await resolve(full)
      if (r.type === 'redirect') (r.permanent ? permanentRedirect : redirect)(r.to)
      notFound()
    },
  }
}
