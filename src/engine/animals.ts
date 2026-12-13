import * as T from 'three'
import R from '@dimforge/rapier3d-compat/rapier.es.js'
import { Art, random } from './art'
import { sites, boxes } from './buildings'
import { chickenFeed } from './feed'
import { animalMarker } from './animal-markers'
import { animalPhase, type Animal } from '../systems/livestock'
type Components = {
  model: T.Group
  body: R.RigidBody
  head: T.Group
  legs: T.Group[]
  ai: { clock: number; angle: number; peck: boolean }
}
// Component stores use physics handles as entity IDs.
class Registry {
  stores: { [K in keyof Components]: Map<number, Components[K]> } = {
    model: new Map(),
    body: new Map(),
    head: new Map(),
    legs: new Map(),
    ai: new Map(),
  }
  add(id: number, c: Components) {
    const set = <K extends keyof Components>(key: K) =>
      this.stores[key].set(id, c[key])
    ;(Object.keys(c) as (keyof Components)[]).forEach(set)
  }
}
function hen(scene: T.Scene, x: number, z: number, white: string) {
  const a = new Art()
  a.ao(0, 0, 0, 0.83, 0.73)
  a.ball(white, 0, 0.33, 0, 0.245, 0.23, 0.31)
  for (const s of [-1, 1]) {
    a.ball('#edbf77', s * 0.188, 0.34, -0.04, 0.091, 0.135, 0.212, 0, 0, 0.31)
    a.ball(white, s * 0.061, 0.48, -0.241, 0.085, 0.201, 0.092, 0, 0, -0.57)
  }
  const model = a.build(scene, x, 0, z),
    h = new Art()
  h.ball(white, 0, 0.11, 0.037, 0.185, 0.185, 0.167)
  h.ball('#ed3323', 0, 0.31, 0.04, 0.068, 0.098, 0.118)
  h.ball('#da341d', 0, 0.01, 0.176, 0.047, 0.081, 0.05)
  for (const i of [-1, 1]) h.ball('#321d17', i * 0.105, 0.143, 0.169, 0.03)
  h.cone('#ff9010', 0, 0.1, 0.234, 0.073, 0.148, Math.PI / 2)
  const head = h.build(model, 0, 0.444, 0.174)
  const legs = [-1, 1].map((s) => {
    const leg = new Art()
    leg.cyl('#f69010', 0, -0.094, 0, 0.029, 0.188)
    leg.ball('#f69010', 0, -0.178, 0.035, 0.053, 0.035, 0.088)
    return leg.build(model, s * 0.093, 0.199, 0)
  })
  return { head, legs, model }
}
export async function animals(scene: T.Scene, targets: T.Mesh[] = []) {
  await R.init()
  const updateFeed = chickenFeed(scene)
  const markers = new Map<number, ReturnType<typeof animalMarker>>()
  const identities = new Map<number, string>()
  const world = new R.World({ x: 0, y: 0, z: 0 }),
    ecs = new Registry(),
    r = random(909)
  const wall = (x: number, z: number, w: number, d: number, angle = 0) =>
    world.createCollider(
      R.ColliderDesc.cuboid(w / 2, 2, d / 2)
        .setTranslation(x, 0, z)
        .setRotation(
          new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), angle),
        ),
    )
  for (const x of [5.72, 9.96]) wall(x, 0.075, 0.24, 5.36)
  for (const z of [-2.45, 2.6]) wall(7.84, z, 4.5, 0.24)
  for (const key of Object.keys(sites) as (keyof typeof sites)[]) {
    const [x, z, rot] = sites[key],
      [w, , d] = boxes[key]
    wall(x, z, w, d, rot)
  }
  wall(7.1, -0.04, 1.12, 1.42, -0.24)
  for (let i = 0; i < 6; i++) {
    const x = 6.36 + (i % 3) * 1.32,
      z = 0.99 + Math.floor(i / 3) * 0.95
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(x, 0, z)
        .lockRotations()
        .enabledTranslations(true, false, true),
    )
    world.createCollider(R.ColliderDesc.ball(0.34), body)
    ecs.add(body.handle, {
      ...hen(scene, x, z, i % 3 ? '#fffbe5' : '#e9963e'),
      body,
      ai: { angle: i, clock: r() * 2, peck: false },
    })
    const id = `chicken-${i}`
    const model = ecs.stores.model.get(body.handle)
    if (model) model.name = id
    identities.set(body.handle, id)
    markers.set(body.handle, animalMarker(scene, targets, id, 0.8))
  }
  world.timestep = 1 / 30
  const { body, model, ai, head, legs } = ecs.stores
  let debt = 0
  return (dt: number, t: number, eggsAt: number, now: number, flock?: Animal[], camera?: T.Camera) => {
    updateFeed(flock?.some((a) => a.species === 'chicken' && animalPhase(a, now) === 'eating') ? now + 1 : eggsAt, now)
    debt += dt
    while (debt >= world.timestep) {
      ai.forEach((state, id) => {
        state.clock -= world.timestep
        if (state.clock < 0) {
          state.clock = 0.64 + r() * 2
          state.angle += 1.17 + r() * 3.78
          state.peck = !state.peck
        }
        const animal = flock?.find((a) => a.id === identities.get(id))
        const eating = animal && animalPhase(animal, now) === 'eating'
        const rigid = body.get(id)
        if (!rigid) return
        if (eating) {
          const p = rigid.translation()
          const n = Number(identities.get(id)?.split('-')[1] ?? 0)
          const tx = 6.36 + n % 3 * 1.32
          const tz = 0.99 + Math.floor(n / 3) * 0.95
          state.angle = Math.atan2(tx - p.x, tz - p.z)
          state.peck = Math.hypot(tx - p.x, tz - p.z) < 0.15
        }
        const v = state.peck ? 0 : eating ? 0.85 : 0.49
        rigid.setLinvel(
          {
            x: v * Math.sin(state.angle),
            y: 0,
            z: v * Math.cos(state.angle),
          },
          true,
        )
      })
      world.step()
      debt -= world.timestep
    }
    model.forEach((g, id) => {
      const rigid = body.get(id), state = ai.get(id), skull = head.get(id), feet = legs.get(id)
      if (!rigid || !state || !skull || !feet) return
      const p = rigid.translation(), k = t * 12 + p.x
      g.position.set(p.x, 0, p.z)
      if (camera) markers.get(id)?.(g.position, flock?.find((a) => a.id === identities.get(id)), now, camera, t)
      g.rotation.y +=
        Math.atan2(
          Math.sin(state.angle - g.rotation.y),
          Math.cos(state.angle - g.rotation.y),
        ) * Math.min(1, 7 * dt)
      const nod = state.peck ? Math.max(0, Math.sin(k * 0.62)) : 0
      skull.rotation.x = nod * 1.63 + 0.113 * Math.sin(k)
      skull.position.y = 0.445 - nod * 0.274
      feet.forEach(
          (leg, i) =>
            (leg.rotation.x = state.peck
              ? 0
              : Math.sin(k) * (i ? 1 : -1) * 0.51),
        )
    })
  }
}
