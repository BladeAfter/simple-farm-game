import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { chickenFeed } from '../src/engine/feed'
import { apply, start } from '../src/systems/farm'

test('feeding chickens places grain on the floor while they eat', () => {
  const scene = new Scene()
  const update = chickenFeed(scene)
  const feed = scene.getObjectByName('chicken-feed')
  assert.ok(feed)
  const farm = start(1000)
  farm.stock[0] = 2
  update(farm.eggs, 1000)
  assert.equal(feed.visible, false)
  assert.equal(apply(farm, { op: 'feed' }, 1000), undefined)
  update(farm.eggs, 1000)
  assert.equal(feed.visible, true)
  update(farm.eggs, farm.eggs)
  assert.equal(feed.visible, false)
})

test('unsuccessful feeding does not create grain on the floor', () => {
  const scene = new Scene()
  const update = chickenFeed(scene)
  const farm = start(1000)
  assert.ok(apply(farm, { op: 'feed' }, 1000))
  update(farm.eggs, 1000)
  assert.equal(scene.getObjectByName('chicken-feed')?.visible, false)
})