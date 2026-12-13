import test from 'node:test'
import assert from 'node:assert/strict'
import { start, apply } from '../src/systems/farm'
import { walker } from '../src/engine/wander'
test('limite do silo, expansão e coleta sem perda', () => {
  const f = start(0)
  f.stock[0] = 78
  assert.ok(apply(f, { op: 'harvest', index: 0 }, 0))
  assert.ok(f.plots[0])
  assert.equal(apply(f, { op: 'upgrade', id: 1 }, 0), undefined)
  assert.ok(apply(f, { op: 'upgrade', id: 1 }, 0))
  assert.equal(f.coins, 900)
  assert.equal(apply(f, { op: 'harvest', index: 0 }, 0), undefined)
  assert.equal(f.stock[0], 81)
  f.coins = 9000
  for (let id = 2; id <= 4; id++)
    assert.equal(apply(f, { op: 'upgrade', id }, 0), undefined)
  assert.ok(apply(f, { op: 'upgrade', id: 5 }, 0))
  assert.equal(f.silo, 5)
})
test('animais caminham, param e respeitam o espaço dos vizinhos', () => {
  for (let kind = 0; kind < 3; kind++) {
    const pair = [walker(kind, 0), walker(kind, 1)]
    const distance = [0, 0],
      rests = [0, 0]
    for (let i = 0; i < 3600; i++)
      pair.forEach((a, j) => {
        const b = pair[1 - j].position(),
          v = a.step(1 / 30, b, true)
        assert.ok(Math.hypot(b.x - v.x, b.z - v.z) >= 1.62)
        assert.ok(Math.abs(v.x) <= 1.67 && v.z >= -0.9 && v.z <= 1.46)
        distance[j] += v.speed / 30
        if (!v.speed) rests[j]++
      })
    assert.ok(distance.every((n) => n > 4) && rests.every((n) => n > 300))
  }
})
