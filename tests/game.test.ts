import test from 'node:test'
import assert from 'node:assert/strict'
import { start, apply, type Action } from '../src/systems/farm'
import { crops, stage } from '../src/systems/crops'
import { sites, boxes } from '../src/engine/buildings'
import { ground, plot, edge } from '../src/engine/terrain'
import { roomKey } from '../server/security'
const time = 2000000
test('15 culturas, 7 fases e retorno ao solo preparado', () => {
  assert.equal(crops.length, 15)
  crops.forEach((c, id) => {
    const f = start(time)
    f.xp = 1000
    assert.equal(stage(f.plots[23], time), 0)
    assert.equal(apply(f, { op: 'plant', index: 23, id }, time), undefined)
    for (let k = 0; k < 6; k++)
      assert.equal(stage(f.plots[23], time + c.seconds * 200 * k), k + 1)
    assert.ok(
      apply(f, { op: 'harvest', index: 23 }, time + c.seconds * 1000 - 1),
    )
    assert.equal(
      apply(f, { op: 'harvest', index: 23 }, time + c.seconds * 1000),
      undefined,
    )
    assert.equal(f.stock[id], c.yield)
    assert.equal(f.coins, 1250 - c.cost)
    assert.equal(f.xp, 1000 + c.xp)
    assert.equal(f.plots[23], null)
    assert.ok(apply(f, { op: 'harvest', index: 23 }, time + c.seconds * 1000))
  })
})
test('ações inválidas não alteram estoque, XP ou moedas', () => {
  const f = start(time)
  for (const a of [
    { op: 'plant', index: 0, id: 0 },
    { op: 'plant', index: 23, id: 14 },
    { op: 'harvest', index: 39 },
    { op: 'plant', index: 25, id: 1 },
    { op: 'sell', qty: -1, id: 0 },
    { op: 'sell', qty: 1.2, id: 0 },
    { op: 'make', id: 31 },
    { op: 'feed' },
    { op: 'expand' },
    { op: 'hack' },
  ]) {
    assert.ok(apply(f, a as Action, time))
    assert.deepEqual(f, start(time))
  }
})
test('colher, entregar, alimentar, produzir, recolher e vender', () => {
  const f = start(time)
  for (const index of [0, 1, 6]) apply(f, { op: 'harvest', index }, time)
  assert.equal(f.stock[0], 9)
  for (const a of [
    { op: 'deliver' },
    { op: 'feed' },
    { op: 'make', id: 0 },
  ] as Action[])
    assert.equal(apply(f, a, time), undefined)
  assert.ok(apply(f, { op: 'eggs' }, time + 29999))
  assert.ok(apply(f, { op: 'collect' }, time))
  apply(f, { op: 'eggs' }, time + 30000)
  apply(f, { op: 'collect' }, time + 30000)
  assert.equal(f.stock[30], 3)
  assert.equal(f.stock[15], 1)
  assert.equal(f.stock[0], 2)
  const before = f.coins
  assert.equal(
    apply(f, { op: 'sell', qty: 3, id: 30 }, time + 31000),
    undefined,
  )
  assert.equal(f.coins, before + 36)
})
test('expansão só é cobrada uma vez', () => {
  const f = start(time)
  f.xp = 110
  assert.equal(apply(f, { op: 'expand' }, time), undefined)
  assert.ok(apply(f, { op: 'expand' }, time))
  assert.equal(f.coins, 750)
  assert.equal(apply(f, { op: 'plant', index: 35, id: 3 }, time), undefined)
})
test('validação dos códigos de convite', () => {
  assert.ok(roomKey('/room/new'))
  assert.equal(roomKey('/room/../../'), undefined)
})
test('terrenos e construções ficam fora do rio e no nível do solo', () => {
  for (let i = 0; i < 36; i++) {
    const { x, z } = plot(i)
    for (const dx of [-0.82, 0.82])
      for (const dz of [-0.82, 0.82])
        assert.ok(Math.abs(ground(x + dx, z + dz)) < 0.001, String(i))
  }
  for (const key of Object.keys(sites) as (keyof typeof sites)[]) {
    const [x, z, k] = sites[key],
      [w, , d] = boxes[key]
    for (const dx of [-w / 2, w / 2])
      for (const dz of [-d / 2, d / 2]) {
        const X = x + Math.cos(k) * dx + Math.sin(k) * dz,
          Z = z - Math.sin(k) * dx + Math.cos(k) * dz
        assert.ok(edge(X, Z) > 0, key)
        assert.ok(Math.abs(ground(X, Z)) < 0.02, key)
      }
  }
})
test('galinhas permanecem no cercado com física Rapier por 90 segundos simulados', async () => {
  const { animals } = await import('../src/engine/animals')
  const { Scene } = await import('three')
  const scene = new Scene(),
    step = await animals(scene)
  const hens = scene.children.filter((child) => child.name.startsWith('chicken-') && child.name !== 'chicken-feed')
  assert.equal(hens.length, 6)
  for (let i = 0; i < 2700; i++) {
    step(1 / 30, i / 30, 0, i / 30 * 1000)
    for (const hen of hens) {
      const { x, z } = hen.position
      assert.ok(x > 6.09 && x < 9.61 && z > -2.08 && z < 2.22)
      assert.ok(Math.hypot(x - 7.45, z + 1.5) > 1.17)
    }
  }
})
