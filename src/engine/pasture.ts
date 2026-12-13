import { walker } from './wander'
import * as T from 'three'
import { Art } from './art'
import { fence, roof } from './buildings'
import type { Farm } from '../systems/farm'
import { animalMarker } from './animal-markers'
import { speciesByPen, animalPhase, type Animal } from '../systems/livestock'
function livestock(scene: T.Scene, kind: number, index: number, targets: T.Mesh[]) {
  const pig = kind === 1,
    goat = kind === 2,
    cow = kind === 0
  const fur = pig
      ? '#ffab98'
      : goat
        ? index
          ? '#bf7140'
          : '#fff1ca'
        : '#fffae4',
    spot = index ? '#7a3a24' : '#32252b',
    dark = '#432a23'
  const a = new Art(),
    h = new Art(),
    tail = new Art()
  const y = pig ? 0.52 : 0.84,
    w = goat ? 0.31 : 0.454,
    l = goat ? 0.55 : 0.705
  a.ao(0, 0, 0, 1.6, 2.36)
  a.ball(fur, 0, y, 0, w, pig ? 0.414 : cow ? 0.49 : 0.36, l)
  if (cow) {
    a.ball(spot, 0, y + 0.23, -0.225, 0.399, 0.281, 0.443)
    a.ball('#ffb39c', 0, 0.456, -0.31, 0.255, 0.186, 0.24)
    for (const x of [-0.1, 0.1]) a.cyl('#ed9078', x, 0.281, -0.31, 0.034, 0.115)
  }
  if (goat) a.ball(fur, 0, 1, 0.41, 0.225, 0.43, 0.24, 0, 0, 0.35)
  const body = a.build(scene)
  if (kind === 3) {
    const wool = new Art()
    for (let j = 0; j < 12; j++) wool.ball('#fffbe5', Math.sin(j * 2.4) * 0.3, y + 0.18 + Math.cos(j * 1.7) * 0.14, Math.cos(j * 2.4) * 0.48, 0.2)
    wool.build(body)
  }
  const marker = animalMarker(scene, targets, `${speciesByPen[kind]}-${index}`, 1.5)
  const grain = new Art()
  for (let j = 0; j < 16; j++) grain.ball('#f7bc36', Math.sin(j * 2.4) * 0.24, 0.4, Math.cos(j * 2.4) * 0.16, 0.05, 0.03, 0.07)
  const feed = grain.build(scene, (kind === 3 ? -10 : -8 + kind * 6) + (index ? 1 : -1), 0, (kind === 3 ? -23.5 : -16.35) - 2.26)
  feed.visible = false
  const legs: T.Group[] = []
  for (const s of [-1, 1]) {
    if (cow) {
      const marks = new Art()
      marks.ball(spot, s * 0.375, y + 0.05, 0.173, 0.095, 0.21, 0.195)
      marks.ball(spot, s * 0.323, y, -0.383, 0.1, 0.246, 0.201)
      marks.build(body)
    }
    for (const z of [-1, 1]) {
      const leg = new Art(),
        length = y * 0.72,
        r = goat ? 0.074 : 0.102
      leg.cyl(fur, 0, -length * 0.45, 0, r, length * 0.9)
      leg.ball(fur, 0, -length * 0.19, 0, r * 1.31, r * 1.89, r * 1.22)
      leg.cyl(dark, 0, -length + 0.06, 0.015, r * 1.11, 0.127)
      legs.push(leg.build(body, w * 0.58 * s, length, z * l * 0.59))
    }
    h.ball(
      pig ? '#ff827d' : fur,
      s * 0.35,
      0.193,
      -0.021,
      0.106,
      0.204,
      0.087,
      -s * (pig ? 0.59 : 1.13),
    )
    h.ball(
      pig ? '#cb6458' : '#ecae86',
      s * 0.364,
      0.198,
      0.028,
      0.069,
      0.147,
      0.055,
      -s * (pig ? 0.59 : 1.13),
    )
    if (!pig)
      h.cone(
        goat ? '#704230' : '#f9d489',
        s * 0.17,
        goat ? 0.398 : 0.327,
        -0.05,
        0.078,
        goat ? 0.41 : 0.224,
        -0.41,
        -s * 0.34,
      )
    if (cow && s === 1) h.ball(spot, 0.165, 0.079, 0.164, 0.151, 0.185, 0.103)
    h.ball('#251512', s * 0.179, 0.039, 0.235, 0.045, 0.059, 0.042)
    h.ball('white', s * 0.186, 0.058, 0.269, 0.014)
    h.ball(dark, s * 0.082, -0.117, pig ? 0.421 : 0.413, 0.027, 0.037, 0.022)
  }
  h.ball(fur, 0, 0, 0, 0.329, 0.312, 0.297)
  h.ball(
    goat ? '#855444' : pig ? '#ef776c' : '#ffa497',
    0,
    -0.121,
    0.273,
    pig ? 0.18 : 0.232,
    0.144,
    0.159,
  )
  if (goat) h.cone('#e1c28d', 0, -0.32, 0.19, 0.102, 0.277, Math.PI)
  if (cow) {
    h.cyl('#b73522', 0, -0.244, -0.082, 0.286, 0.077)
    h.ball('#ffb41d', 0, -0.352, 0.132, 0.084)
  }
  const head = h.build(
    body,
    0,
    y + (pig ? 0.082 : goat ? 0.42 : 0.27),
    l * 0.86,
  )
  if (pig) {
    tail.ring('#f17f74', 0, 0.03, -0.135, 0.094, 0, Math.PI / 2)
    tail.cyl('#fb8e87', 0, 0, -0.06, 0.028, 0.2, Math.PI / 2)
  } else {
    tail.cyl(fur, 0, -0.15, -0.094, 0.034, 0.38, 0.37)
    tail.ball(goat ? fur : spot, 0, -0.331, -0.159, 0.064, 0.134, 0.058)
  }
  const wag = tail.build(body, 0, y + 0.157, -l * 0.9)
  body.scale.setScalar(index ? 0.85 : 1)
  const brain = walker(kind, index)
  let last = 0
  return {
    position: brain.position,
    step(t: number, animal: Animal | undefined, other: { x: number; z: number }, time: number, camera: T.Camera) {
      const eating = animal && animalPhase(animal, time) === 'eating'
      feed.visible = !!eating
      const m = brain.step(Math.min(0.05, t - last), other, !!eating, eating ? { x: index ? 1 : -1, z: -1.5 } : undefined)
      last = t
      body.position.set((kind === 3 ? -10 : -8 + kind * 6) + m.x, 0, (kind === 3 ? -23.5 : -16.35) + m.z)
      body.scale.y = (index ? 0.85 : 1) * (1 + Math.sin(t * 1.8 + index * 2 + kind) * 0.012)
      marker(body.position, animal, time, camera, t)
      body.rotation.y = m.angle
      head.rotation.x =
        0.09 +
        m.grazing *
          (pig ? 0.68 : 0.91) *
          (0.78 + 0.22 * Math.sin(t * (pig ? 4.2 : 2.6) + index))
      head.rotation.y = m.grazing * 0.28 * Math.sin(t * 1.3 + kind + index)
      wag.rotation.z = Math.sin(t * 4.3 + index) * 0.42
      legs.forEach(
        (leg, j) =>
          (leg.rotation.x =
            Math.sin(m.stride) *
            (j === 0 || j === 3 ? 1 : -1) *
            0.54 *
            m.speed),
      )
    },
  }
}
export function pasture(scene: T.Scene, targets: T.Mesh[]) {
  const a = new Art(),
    groups: ReturnType<typeof livestock>[][] = [],
    signals: T.Group[] = [],
    machines: { rotor: T.Group; place: number }[] = []
  for (let i = 0; i < 5; i++) {
    const pen = i < 3,
      x = pen ? -8 + i * 6 : i === 3 ? -5 : 1,
      z = pen ? -16.35 : -21.72
    const hit = new T.Mesh(
      new T.BoxGeometry(pen ? 5.76 : 4, pen ? 1.52 : 3, pen ? 5.52 : 3.14),
      new T.MeshBasicMaterial({ visible: false }),
    )
    hit.position.set(x, pen ? 0.76 : 1.5, z)
    hit.name = 'pen' + i
    scene.add(hit)
    targets.push(hit)
    const notice = new Art()
    notice.cyl('#489424', 0, 0, 0, 0.283, 0.096, Math.PI / 2)
    notice.box(
      '#fffad1',
      -0.084,
      -0.035,
      0.056,
      0.084,
      0.169,
      0.029,
      0,
      0,
      0.79,
    )
    notice.box('#fffad1', 0.063, 0.022, 0.056, 0.084, 0.316, 0.029, 0, 0, -0.67)
    const sign = notice.build(scene, x, pen ? 2.3 : 4, z)
    sign.visible = false
    signals.push(sign)
    if (pen) {
      for (const s of [-1, 1]) {
        fence(a, x - 2.8, z + 2.66 * s, x + 2.8, z + 2.66 * s, 5, 0.656)
        fence(a, x + 2.8 * s, z - 2.66, x + 2.8 * s, z + 2.66, 5, 0.656)
      }
      a.box('#95532a', x, 0.19, z - 2.26, 1.82, 0.38, 0.57, 0, 0, 0, true)
      a.box('#72cfe2', x, 0.388, z - 2.26, 1.65, 0.026, 0.433)
      if (i === 1)
        for (let j = 0; j < 5; j++)
          a.ball(
            j % 2 ? '#a76a3d' : '#975632',
            x + 0.88 * Math.sin(j),
            0.002,
            z + 0.58 * Math.cos(j),
            1.07,
            0.026,
            0.865,
          )
      else
        for (let j = 0; j < 2; j++) {
          a.box(
            '#f7bc36',
            x - 2.15,
            0.233 + j * 0.45,
            z - 2.1,
            0.93,
            0.47,
            0.68,
            0,
            0,
            0,
            true,
          )
          for (const s of [-1, 1])
            a.box(
              '#a97025',
              x - 2.15 + 0.272 * s,
              0.233 + j * 0.45,
              z - 2.1,
              0.057,
              0.49,
              0.686,
            )
        }
      groups.push([livestock(scene, i, 0, targets), livestock(scene, i, 1, targets)])
    } else {
      const b = new Art(),
        wall = i === 3 ? '#ea994f' : '#fff2c8'
      b.ao(0, 0, 0, 6, 5)
      b.box(wall, 0, 1.05, 0, 3.58, 2.1, 2.6)
      roof(b, 2.1, 4.16, 1.27, 3.13, i === 3 ? '#c74d2d' : '#298977', wall)
      for (const s of [-1, 1]) {
        b.box('#934a28', s * 1.704, 1, 1.33, 0.15, 2, 0.135)
        b.box('#90502e', s * 1.125, 1.18, 1.34, 0.85, 0.91, 0.15)
        b.box('#86c7dc', s * 1.125, 1.18, 1.44, 0.697, 0.769, 0.056)
        b.box('#fff1c8', s * 1.125, 1.18, 1.49, 0.077, 0.77, 0.04)
        b.box('#fff1c8', s * 1.125, 1.18, 1.49, 0.7, 0.081, 0.04)
      }
      b.box('#77402a', 0, 0.87, 1.34, 1, 1.74, 0.2)
      b.ball('#ffcd2c', 0.32, 0.81, 1.49, 0.061)
      if (i === 3)
        for (let j = -1; j <= 1; j++) {
          b.ball(
            '#ffe0a3',
            j * 0.197,
            2.55,
            1.46,
            0.095,
            0.316,
            0.087,
            -j * 0.44,
          )
        }
      else {
        b.cyl('#ffbb17', 0, 2.54, 1.53, 0.43, 0.178, Math.PI / 2)
        for (const s of [-1, 1])
          b.ball('#bd7117', s * 0.155, 2.55 + s * 0.103, 1.62, 0.082)
      }
      const model = b.build(scene, x, 0, z)
      const wheel = new Art()
      wheel.ring('#f4c553', 0, 0, 0, 0.32)
      wheel.box('#8c532d', 0, 0, 0, 0.68, 0.09, 0.08)
      const rotor = wheel.build(model, 0, 2.7, 1.57)
      machines.push({ rotor, place: i })
    }
  }
  groups.push([livestock(scene, 3, 0, targets), livestock(scene, 3, 1, targets)])
  for (const s of [-1, 1]) {
    fence(a, -12.2, -23.5 + 2.5 * s, -7.8, -23.5 + 2.5 * s, 4, 0.656)
    fence(a, -10 + 2.2 * s, -26, -10 + 2.2 * s, -21, 4, 0.656)
  }
  a.box('#95532a', -10, 0.19, -25.76, 2.8, 0.38, 0.57)
  const sheepHit = new T.Mesh(new T.BoxGeometry(4.4, 1.52, 5), new T.MeshBasicMaterial({ visible: false }))
  sheepHit.name = 'pen5'
  sheepHit.position.set(-10, 0.76, -23.5)
  scene.add(sheepHit)
  targets.push(sheepHit)
  a.build(scene)
  return (t: number, f: Farm, now: number, camera: T.Camera) => {
    groups.forEach((pair, i) =>
      pair.forEach((animal, j) =>
        animal.step(t, f.animals?.find((a) => a.id === `${speciesByPen[i]}-${j}`), pair[1 - j].position(), now, camera),
      ),
    )
    signals.forEach((g, i) => {
      g.visible = i >= 3 && !!f.queues?.[String(i)]?.some((b) => b.readyAt <= now)
      g.rotation.y = 0.19 * Math.sin(t)
    })
    machines.forEach(({ rotor, place }) => {
      if (f.queues?.[String(place)]?.some((b) => b.startedAt <= now && b.readyAt > now)) rotor.rotation.z = t * 2
    })
  }
}
