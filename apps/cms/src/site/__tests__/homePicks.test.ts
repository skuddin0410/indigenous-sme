import assert from 'node:assert/strict'
import { test } from 'node:test'

import { homePicks, type Light } from '../homePicks'

const posts: Light[] = Array.from({ length: 80 }, (_, i) => ({ id: i + 1, cats: [i % 4], image: i !== 0 }))

test('no article is shown twice, and articles without a picture are left out', () => {
  const r = homePicks(posts, [], { popular: [1], colA: [2], women: [3] }, [])
  const all = [...r.hero, ...r.trending, ...Object.values(r.boxes).flat()]
  assert.equal(new Set(all).size, all.length)
  assert.ok(!all.includes(1))
  assert.deepEqual(r.boxes.latest, [2, 3, 4, 5, 6, 7])
  assert.deepEqual(r.hero, [8, 9, 10, 11, 12])
  assert.deepEqual(r.trending, [18, 19, 20, 21])
})

test('pinned top stories come first; skipped categories only show in their own box', () => {
  const r = homePicks(posts, [40, 999], { popular: [1] }, [1])
  assert.equal(r.hero[0], 40)
  assert.equal(r.hero.length, 5)
  assert.ok(r.boxes.latest.every((id) => (Number(id) - 1) % 4 !== 1))
  assert.ok(r.boxes.popular.every((id) => (Number(id) - 1) % 4 === 1))
})
