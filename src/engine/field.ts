import * as T from 'three'
import { Art, random, shade, TAU, discard } from './art'
import { plot, spacing } from './terrain'
import { crops, stage } from '../systems/crops'
import type { Farm } from '../systems/farm'
import { fence } from './buildings'
export function plant(
  a: Art,
  id: number,
  s: number,
  x: number,
  z: number,
  r: () => number,
) {
  const color = crops[id].color
  if (s === 1) {
    a.ball('#f3bc64', x, 0.148, z, 0.06, 0.039, 0.053)
    return
  }
  const k = [0, 0, 0.16, 0.34, 0.57, 0.86, 1][s] * (0.89 + r() * 0.23),
    base = 0.135
  const green =
    id === 0 && s === 6 ? '#f49b11' : s === 6 ? '#56a51f' : '#76b924'
  const leaf = (
    angle: number,
    y: number,
    l: number,
    w: number,
    c: string,
    tilt: number,
  ) => {
    a.ball(
      c,
      x + Math.sin(angle) * l * k * Math.sin(tilt),
      base + y * k,
      z + Math.cos(angle) * l * k * Math.sin(tilt),
      w * k,
      l * k,
      w * 0.45 * k,
      0,
      angle,
      tilt,
    )
  }
  if (id === 11) {
    for (let j = 0; j < 4; j++) {
      const sign = j % 2 ? 1 : -1,
        Y = base + (0.58 + r() * 0.19) * k,
        X = x + sign * 0.12 * k,
        Z = z + r() * 0.22 - 0.11
      a.cyl('#94bd28', X, (Y + base) / 2, Z, 0.019 * k, Y - base)
      a.ball(
        s === 6 ? color : green,
        X + 0.089 * sign * k,
        Y,
        Z,
        0.044 * k,
        0.185 * k,
        0.049 * k,
        -sign * 1.1,
      )
      leaf(j * 1.56, 0.36, 0.31, 0.043, green, 0.59)
    }
    return
  }
  if (id === 0) {
    for (let j = 0; j < 5; j++) {
      const X = x + (r() - 0.5) * 0.33,
        Z = z + (r() - 0.5) * 0.33,
        h = (0.61 + r() * 0.29) * k
      a.cyl(green, X, base + h / 2, Z, 0.024 * k, h)
      a.ball(
        s === 6 ? (j % 2 ? '#ffdc44' : color) : green,
        X,
        base + h,
        Z,
        0.072 * k,
        0.217 * k,
        0.063 * k,
        r() * 0.38 - 0.19,
      )
      a.ball(
        s === 6 ? '#ffbf23' : '#9edb24',
        X + 0.06 * k,
        base + h * 0.64,
        Z,
        0.037 * k,
        0.22 * k,
        0.037 * k,
        -0.43,
      )
    }
    return
  }
  if (id === 2) {
    for (let j = 0; j < 4; j++) leaf(j * 1.56, 0.318, 0.2, 0.058, green, 0.54)
    if (s >= 4)
      a.ball(
        s === 6 ? color : '#d59736',
        x,
        0.21,
        z,
        0.182 * k,
        0.174 * k,
        0.182 * k,
      )
    return
  }
  const high = [1, 7, 9, 12, 13].includes(id),
    h = high ? 1.21 : 0.68
  if (high || id === 3 || id === 6)
    a.cyl('#4d951d', x, base + h * 0.45 * k, z, 0.052 * k, h * 0.91 * k)
  for (let j = 0; j < 7; j++)
    leaf(
      j * 2.4,
      high ? 0.22 + j * 0.121 : 0.125 + 0.032 * j,
      high ? 0.348 : 0.25,
      high ? 0.113 : 0.119,
      j % 2 ? '#428d1d' : green,
      high ? 0.91 : 1.09,
    )
  if (s < 4) return
  const size = s === 4 ? 0.42 : s === 5 ? 0.78 : 1,
    fruit = s === 6 ? color : '#9acc2c'
  if (id === 7) {
    for (const dir of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const y = base + (0.12 + j * 0.23) * k
        a.cyl(fruit, x + dir * 0.086 * k, y, z, 0.058 * k, 0.23 * k)
        a.cyl(
          '#779d2e',
          x + dir * 0.086 * k,
          y + 0.105 * k,
          z,
          0.065 * k,
          0.03 * k,
        )
      }
      leaf(dir * 1.57, 1.5, 0.36, 0.078, '#82bf33', 0.49)
    }
  } else if (id === 13) {
    a.box('#905329', x, base + 0.48 * k, z, 0.06, 0.96 * k, 0.055)
    a.box('#ac7238', x, base + 0.91 * k, z, 0.74 * k, 0.05, 0.055)
    for (const dir of [-1, 1])
      for (let j = 0; j < 6; j++) {
        const u = j * 2.4
        a.ball(
          fruit,
          x + (0.18 * dir + 0.07 * Math.cos(u)) * k,
          base + (0.84 - j * 0.05) * k,
          z + (0.14 + 0.061 * Math.sin(u)) * k,
          0.089 * size,
        )
      }
  } else if (id === 12) {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 5; i++) {
        const u = j * 1.57,
          dist = (i + 1) * 0.047 * k
        a.ball(
          fruit,
          x + Math.cos(u) * dist,
          base + (0.5 + j * 0.121) * k,
          z + Math.sin(u) * dist,
          0.064 * size,
        )
      }
  } else if (id === 10) {
    for (let j = 0; j < 5; j++)
      a.ball(
        fruit,
        x + 0.181 * Math.cos(j * 2.4) * k,
        base + 0.326 * k,
        z + 0.179 * Math.sin(j * 2.4) * k,
        0.064 * size,
        0.189 * size,
        0.068 * size,
        0.43,
      )
  } else if (id === 1) {
    for (const i of [-1, 1]) {
      a.ball(
        fruit,
        x + i * 0.104 * k,
        base + (0.77 + i * 0.13) * k,
        z + 0.032,
        0.106 * k,
        0.224 * k,
        0.106 * k,
        -i * 0.28,
      )
      a.ball(
        '#abcb11',
        x + i * 0.2 * k,
        base + (0.68 + i * 0.13) * k,
        z + 0.033,
        0.081 * k,
        0.215 * k,
        0.096 * k,
        -i * 0.43,
      )
    }
    a.ball('#ffe38c', x, base + 1.31 * k, z, 0.044 * k, 0.181 * k, 0.04 * k)
  } else if (id === 8 || id === 14) {
    for (let j = 0; j < 9; j++) {
      const angle = (j * TAU) / 9
      a.ball(
        shade(fruit, id === 14 && j % 2 ? 0.54 : 0.89 + 0.12 * (j % 2)),
        x + 0.176 * size * Math.sin(angle),
        base + 0.225 * size,
        z + 0.176 * size * Math.cos(angle),
        0.135 * size,
        0.235 * size,
        0.14 * size,
        0,
        angle,
      )
    }
    a.cyl(
      '#52731e',
      x,
      base + 0.49 * size,
      z,
      0.051 * size,
      0.19 * size,
      0,
      0.25,
    )
  } else if (id === 9) {
    for (let j = 0; j < 13; j++) {
      const angle = (TAU * j) / 13
      a.ball(
        fruit,
        x + 0.18 * k * Math.cos(angle),
        base + h * k + 0.18 * k * Math.sin(angle),
        z + 0.01,
        0.074 * k,
        0.133 * k,
        0.052 * k,
        angle - Math.PI / 2,
      )
    }
    a.ball('#80421e', x, base + h * k, z + 0.06, 0.162 * k, 0.16 * k, 0.082 * k)
  } else {
    for (let j = 0; j < 6; j++) {
      const angle = j * 2.4,
        rad = size * (id === 3 || id === 4 ? 0.137 : 0.091),
        X = x + 0.195 * k * Math.sin(angle),
        Z = z + 0.195 * k * Math.cos(angle),
        Y =
          base +
          (id === 4 ? 0.06 : high ? 0.62 + 0.07 * j : 0.21 + 0.055 * j) * k
      a.ball(fruit, X, Y, Z, rad, rad * 1.09, rad)
      if (id === 6) {
        a.ball(fruit, X + 0.07, Y + 0.061, Z, rad * 0.97)
        a.ball(fruit, X - 0.07, Y + 0.066, Z, rad * 0.99)
      }
      if (id === 3 || id === 5)
        a.ball('#397619', X, Y + rad, Z, rad * 0.62, 0.029, rad * 0.6)
    }
  }
}
export class Field {
  signature = ''
  beds?: T.Group
  plants?: T.Group
  lock: T.Group
  hits: T.Mesh[] = []
  constructor(public scene: T.Scene) {
    const a = new Art()
    fence(a, -6.18, 5.54, -6.18, 8.04, 3, 0.61)
    fence(a, -6.18, 8.04, 3.98, 8.04, 8, 0.62)
    a.box('#8c4d2d', -1, 0.53, 6.64, 0.146, 1.12, 0.146)
    a.box('#bc743d', -1, 1.01, 6.64, 1.12, 0.79, 0.16, 0, 0.37, 0, true)
    a.ring('#ffdf86', -0.98, 1.14, 6.73, 0.152, 0, 0.37)
    a.box('#ffcc37', -0.95, 0.985, 6.77, 0.46, 0.34, 0.09, 0, 0.37, 0, true)
    a.ball('#70401c', -0.92, 1, 6.82, 0.059)
    this.lock = a.build(scene)
    for (let i = 0; i < 36; i++) {
      const { x, z } = plot(i)
      const hit = new T.Mesh(
        new T.BoxGeometry(spacing, 0.19, spacing),
        new T.MeshBasicMaterial({ visible: false }),
      )
      hit.position.set(x, 0.08, z)
      hit.name = String(i)
      this.hits.push(hit)
      scene.add(hit)
    }
  }
  sync(f: Farm, t: number) {
    const stages = f.plots.map((p) => stage(p, t)),
      signature =
        String(f.expanded) +
        stages.map((s, i) => s + ':' + f.plots[i]?.id).join(',')
    if (this.signature === signature) return
    this.signature = signature
    const n = f.expanded ? 36 : 24
    if (!this.beds || this.lock.visible === f.expanded) {
      this.lock.visible = !f.expanded
      if (this.beds) discard(this.beds)
      const soil = new Art(),
        r = random(931)
      for (let i = 0; i < n; i++) {
        const { x, z } = plot(i)
        soil.ao(x, 0, z, 2.54, 2.51)
        soil.box('#784326', x, 0.048, z, 1.634, 0.15, 1.63, 0, 0, 0, true)
        for (let j = -2; j <= 2; j++)
          soil.box(
            j % 2 ? '#a6582d' : '#b86636',
            x + j * 0.302,
            0.114,
            z,
            0.275,
            0.078,
            1.52,
            0,
            0,
            0,
            true,
          )
        for (let j = 0; j < 17; j++)
          soil.tuft(
            j % 2 ? '#87441f' : '#d38047',
            x + r() * 1.41 - 0.7,
            0.143,
            z + r() * 1.4 - 0.7,
            0.051,
            0.036,
            0.064,
            j,
          )
      }
      this.beds = soil.build(this.scene)
    }
    if (this.plants) discard(this.plants)
    const a = new Art(true)
    for (let i = 0; i < n; i++) {
      const p = f.plots[i]
      if (!p) continue
      const { x, z } = plot(i),
        r = random(i * 987)
      const count = [0, 1, 2, 11].includes(p.id) ? 3 : 2
      for (let row = 0; row < count; row++)
        for (let col = 0; col < count; col++) {
          plant(
            a,
            p.id,
            stages[i],
            x + ((col + 0.5) / count - 0.5) * 1.52,
            z + ((row + 0.5) / count - 0.5) * 1.52,
            r,
          )
        }
    }
    this.plants = a.build(this.scene)
  }
}
