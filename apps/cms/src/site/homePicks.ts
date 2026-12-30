/**
 * Which articles go in which homepage box. Same rules as the design's first version: boxes are filled in
 * a fixed order with the newest articles of their categories, only articles with a picture are used, and
 * no article appears twice. Pure function, unit-tested.
 */
export type Light = { id: number | string; cats: (number | string)[]; image: boolean }
export type BoxKey = 'latest' | 'popular' | 'womanOfMonth' | 'colA' | 'colB' | 'colC' | 'interviews' | 'women' | 'culture' | 'editors' | 'more'
type Id = Light['id']

/** posts: newest first. cats: the categories of each box. skip: categories kept out of the general boxes. */
export function homePicks(posts: Light[], pinned: Id[], cats: Partial<Record<BoxKey, Id[]>>, skip: Id[]) {
  const used = new Set<Id>()
  const byId = new Map(posts.map((p) => [String(p.id), p]))
  const take = (n: number, only?: Id[]): Id[] => {
    const out: Id[] = []
    for (const p of posts) {
      if (out.length === n) break
      if (used.has(p.id) || !p.image) continue
      if (only ? !p.cats.some((c) => only.includes(c)) : p.cats.some((c) => skip.includes(c))) continue
      used.add(p.id)
      out.push(p.id)
    }
    return out
  }
  const lead = pinned.map((id) => byId.get(String(id))).filter((p): p is Light => Boolean(p)).slice(0, 5)
  lead.forEach((p) => used.add(p.id))
  const latest = take(6) // the first section under the banner: always the newest
  const hero = [...lead.map((p) => p.id), ...take(5 - lead.length)]
  take(5) // these scroll in the top bar, so they are not repeated below
  const trending = take(4)
  const boxes: Record<BoxKey, Id[]> = {
    latest,
    popular: take(5, cats.popular || []),
    womanOfMonth: take(4, cats.womanOfMonth || []),
    colA: take(3, cats.colA || []),
    colB: take(3, cats.colB || []),
    colC: take(3, cats.colC || []),
    interviews: take(4, cats.interviews || []),
    women: take(4, cats.women || []),
    culture: take(3, cats.culture || []),
    editors: take(4, cats.editors || []),
    more: take(4),
  }
  return { hero, trending, boxes }
}
