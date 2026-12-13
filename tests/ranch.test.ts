import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, start } from '../src/systems/farm'
import { migrate, recipes } from '../src/systems/ranch'
import { value } from '../src/systems/crops'
test('recupera fazendas antigas sem repetir as rações iniciais', () => {
  const f = start(1000)
  Reflect.deleteProperty(f, 'ranch')
  f.stock.length = 31
  f.stock[0] = 8
  migrate(f)
  migrate(f)
  assert.equal(f.stock.length, 44)
  assert.equal(f.stock[0], 8)
  assert.deepEqual(f.stock.slice(31, 34), [1, 1, 1])
})
test('testa as dez receitas, estoque, prazo, venda e coleta duplicada', () => {
  recipes.forEach(({ time, qty, inputs }, id) => {
    const f = start(0)
    f.stock.fill(0)
    assert.ok(apply(f, { op: 'work', id }, 0))
    for (const [i, n] of inputs) f.stock[i] = n
    assert.equal(apply(f, { op: 'work', id }, 1000), undefined)
    for (const [i] of inputs) assert.equal(f.stock[i], 0)
    assert.ok(apply(f, { op: 'pickup', id }, time * 1000))
    assert.equal(apply(f, { op: 'pickup', id }, time * 1000 + 1000), undefined)
    assert.ok(apply(f, { op: 'pickup', id }, time * 1000 + 1000))
    assert.equal(f.stock[31 + id], qty)
    assert.equal(
      apply(f, { op: 'sell', id: 31 + id, qty }, time * 1000 + 1000),
      undefined,
    )
    assert.equal(f.coins, 1250 + value(31 + id) * qty)
  })
})
test('três rebanhos independentes e fila exclusiva de laticínios', () => {
  const f = start(0)
  for (const id of [3, 4, 5])
    assert.equal(apply(f, { op: 'work', id }, 1), undefined)
  for (const id of [3, 4, 5])
    assert.equal(apply(f, { op: 'pickup', id }, 60000), undefined)
  assert.deepEqual(f.stock.slice(34, 37), [3, 1, 2])
  assert.equal(apply(f, { op: 'work', id: 6 }, 60000), undefined)
  assert.ok(apply(f, { op: 'work', id: 7 }, 61000))
  assert.ok(apply(f, { op: 'pickup', id: 7 }, 120000))
  assert.equal(f.stock[36], 2)
  assert.equal(apply(f, { op: 'pickup', id: 6 }, 120000), undefined)
  assert.equal(f.stock[37], 1)
})

test('cercados ficam fora do caminho e no nível do solo', async () => {
  const { ground, path } = await import('../src/engine/terrain')
  for (const center of [-8, -2, 4]) {
    for (let dx = -2.7; dx <= 2.7; dx += 0.1) {
      for (let z = -18.91; z <= -13.79; z += 0.1) {
        assert.ok(path(center + dx, z) > 0)
        assert.ok(Math.abs(ground(center + dx, z)) < 0.001)
      }
    }
  }
})
