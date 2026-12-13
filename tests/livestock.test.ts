import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { apply, start } from '../src/systems/farm'
import { animalRules, animalPhase, type Species } from '../src/systems/livestock'
import { migrate } from '../src/systems/ranch'
for (const [species, minutes] of Object.entries({ chicken: 20, cow: 60, goat: 90, pig: 120, sheep: 180 })) {
  test(`${species} produces after exactly ${minutes} minutes`, () => {
    const f = start(1000)
    const id = `${species}-0`
    const rule = animalRules[species as Species]
    f.stock[rule.feed] = 1
    assert.equal(apply(f, { op: 'animal-feed', animal: id }, 1000), undefined)
    const animal = f.animals?.find((a) => a.id === id)
    assert.ok(animal)
    assert.equal(animal.readyAt, 1000 + minutes * 60000)
    assert.equal(f.stock[rule.feed], 0)
    assert.equal(animalPhase(animal, 1001), 'eating')
    assert.equal(animalPhase(animal, 11001), 'producing')
    assert.ok(apply(f, { op: 'animal-collect', animal: id }, animal.readyAt - 1))
    const ready = animal.readyAt
    assert.equal(apply(f, { op: 'animal-collect', animal: id }, ready), undefined)
    assert.equal(f.stock[rule.product], 1)
    assert.equal(animalPhase(animal, ready), 'hungry')
    assert.ok(apply(f, { op: 'animal-collect', animal: id }, ready))
    assert.equal(f.stock[rule.product], 1)
  })
  test(`${species} consumes only its own feed`, () => {
    const f = start(1000)
    f.stock.fill(100)
    f.stock[animalRules[species as Species].feed] = 0
    assert.ok(apply(f, { op: 'animal-feed', animal: `${species}-0` }, 1000))
    assert.equal(f.animals?.find((a) => a.id === `${species}-0`)?.readyAt, 0)
  })
}
test('feeding and collecting are independent for each animal and survive offline time', () => {
  const f = start(1000)
  f.stock[31] = 2
  assert.equal(apply(f, { op: 'animal-feed', animal: 'cow-0' }, 1000), undefined)
  assert.equal(apply(f, { op: 'animal-feed', animal: 'cow-1' }, 2000), undefined)
  assert.ok(apply(f, { op: 'animal-feed', animal: 'cow-0' }, 3000))
  const restored = JSON.parse(JSON.stringify(f))
  assert.equal(apply(restored, { op: 'animal-collect', animal: 'cow-0' }, 3601000), undefined)
  assert.ok(apply(restored, { op: 'animal-collect', animal: 'cow-1' }, 3601000))
})
test('legacy animal jobs, industrial jobs and inventory are preserved once', () => {
  const f = start(1000)
  Reflect.deleteProperty(f, 'animals'); Reflect.deleteProperty(f, 'queues')
  f.eggs = 40000
  f.ranch[0] = { id: 3, at: 60000 }
  f.ranch[3] = { id: 0, at: 50000 }
  const stock = [...f.stock]
  migrate(f); const once = JSON.stringify(f); migrate(f)
  assert.equal(JSON.stringify(f), once)
  assert.deepEqual(f.stock, stock)
  assert.equal(f.animals?.find((a) => a.id === 'cow-0')?.quantity, 3)
  assert.equal(f.animals?.find((a) => a.id === 'chicken-0')?.readyAt, 40000)
  assert.equal(f.queues?.['3'][0].readyAt, 50000)
})
test('industrial queues consume ingredients on enqueue and collect each batch once', () => {
  const f = start(1000); f.stock[0] = 20; f.stock[1] = 10
  assert.equal(apply(f, { op: 'enqueue', id: 0 }, 1000), undefined)
  assert.equal(apply(f, { op: 'enqueue', id: 0 }, 1000), undefined)
  assert.equal(f.queues?.['3'][0].readyAt, 13000)
  assert.equal(f.queues?.['3'][1].startedAt, 13000)
  assert.equal(f.stock[0], 16)
  assert.ok(apply(f, { op: 'batch-collect', id: 0 }, 12999))
  assert.equal(apply(f, { op: 'batch-collect', id: 0 }, 13000), undefined)
  assert.ok(apply(f, { op: 'batch-collect', id: 0 }, 13000))
  assert.equal(f.stock[31], 3)
})
test('industrial recipes cannot feed animals and factories have independent queues', () => {
  const f = start(0); f.stock.fill(100)
  assert.ok(apply(f, { op: 'enqueue', id: 3 }, 1000))
  assert.equal(apply(f, { op: 'enqueue', id: 0 }, 1000), undefined)
  assert.equal(apply(f, { op: 'enqueue', id: 6 }, 1000), undefined)
  assert.equal(f.queues?.['3'].length, 1); assert.equal(f.queues?.['4'].length, 1)
})
test('each factory queue accepts five batches and rejects a sixth without spending stock', () => {
  const f = start(1000); f.stock.fill(100)
  for (let i = 0; i < 5; i++) assert.equal(apply(f, { op: 'enqueue', id: 0 }, 1000), undefined)
  const stock = [...f.stock]
  assert.ok(apply(f, { op: 'enqueue', id: 0 }, 1000))
  assert.deepEqual(f.stock, stock)
  assert.equal(f.queues?.['3'].length, 5)
})
test('feeding walks to an individual trough without crossing its neighbor', async () => {
  const { walker } = await import('../src/engine/wander')
  const a = walker(0, 0)
  const other = { x: 1.2, z: 0 }
  let frame = a.step(0.05, other, true, { x: -1, z: -1.5 })
  for (let i = 0; i < 400; i++) {
    frame = a.step(0.05, other, true, { x: -1, z: -1.5 })
    assert.ok(Math.hypot(frame.x - other.x, frame.z - other.z) >= 1.62)
  }
  assert.ok(Math.hypot(frame.x + 1, frame.z + 1.5) < 0.1)
  assert.ok(frame.grazing > 0.9)
})
test('edge rules match the client rules', () => {
  for (const file of ['farm', 'livestock', 'ranch', 'industry', 'crops', 'silo', 'production', 'economy']) {
    const source = readFileSync(`src/systems/${file}.ts`, 'utf8').replace(/from '(\.\/[^']+)'/g, "from '$1.ts'")
    assert.equal(readFileSync(`supabase/functions/_shared/${file}.ts`, 'utf8'), source)
  }
})