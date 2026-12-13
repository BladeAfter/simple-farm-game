import { Art, random, TAU, shade } from './art'
import { ground, path, edge } from './terrain'
import type { Scene } from 'three'
export function orchard(scene: Scene) {
  const r = random(3004),
    a = new Art(),
    v = new Art(true)
  function tree(x: number, z: number, s: number, style: number) {
    const y = ground(x, z)
    a.ao(x, y, z, 4.35 * s, 3.68 * s)
    a.cyl('#80432a', x, y + 0.94 * s, z, 0.185 * s, 2.11 * s)
    for (let i = -1; i <= 1; i += 2)
      a.cyl(
        '#94542d',
        x + i * 0.29 * s,
        y + 1.38 * s,
        z,
        0.109 * s,
        1.13 * s,
        0,
        -i * 0.57,
      )
    if (style === 3) {
      for (let i = 0; i < 4; i++)
        v.cone(
          ['#1e7044', '#25804c', '#379a45', '#6db535'][i],
          x,
          y + (1.71 + i * 0.74) * s,
          z,
          (1.35 - i * 0.235) * s,
          2.36 * s,
        )
      return
    }
    const colors = [
      ['#439527', '#78bd26', '#b0d22c'],
      ['#a9b91f', '#f0bc1b', '#ffda32'],
      ['#247f34', '#45a62f', '#7fc224'],
    ][style]
    for (let j = 0; j < 13; j++) {
      const k = j * 2.4,
        t = j / 13,
        b = (1 - t) * 1.05 * s,
        rad = s * (0.63 + r() * 0.39)
      const X = x + b * Math.cos(k),
        Z = z + b * Math.sin(k),
        Y = y + s * (1.76 + t * 1.54 + r() * 0.43)
      v.tuft(
        shade(colors[Math.floor(t * 3)], 0.91 + r() * 0.21),
        X,
        Y,
        Z,
        rad,
        rad * 0.94,
        rad,
        k,
      )
      if (j < 8 && style === 0) {
        for (let i = 0; i < 2; i++)
          v.ball(
            '#ff4221',
            X + rad * 0.89 * Math.cos(k + i * 0.55),
            Y + 0.25 * i,
            Z + rad * 0.89 * Math.sin(k + i * 0.55),
            0.125 * s,
          )
      }
    }
  }
  const fixed = [
    [-11, 0.5, 0.92, 0],
    [-8.91, 4, 0.91, 2],
    [-11, 5, 1.15, 1],
    [-7.68, 6.71, 0.72, 0],
    [-10, 8, 0.98, 2],
    [-13, -3, 1.15, 3],
    [-12, -6.4, 1.18, 2],
    [-9, -9.35, 1, 0],
    [-5.76, -10, 0.83, 1],
    [1.41, -10.41, 0.98, 0],
    [10, -6, 1, 2],
    [11.31, 1.33, 0.68, 0],
    [1.53, 10.24, 0.81, 2],
    [-5, 10.68, 0.86, 0],
    [3.14, -11.2, 0.67, 3],
    [9.45, -11.65, 0.92, 3],
  ]
  fixed.forEach(([x, z, s, k]) => tree(x, z, s, k))
  for (let i = 0; i < 180; i++) {
    const x = r() * 55 - 27,
      z = r() * 55 - 27
    if (
      (z < -11.8 && z > -25 && Math.abs(x + 2) < 10.8) ||
      Math.max(Math.abs(x), Math.abs(z)) < 12 ||
      edge(x, z) < 1.4 ||
      path(x, z) < 1.34
    )
      continue
    tree(x, z, 0.67 + r() * 0.75, Math.floor(r() * 4))
  }
  const detail = new Art(true)
  for (let i = 0; i < 2400; i++) {
    const x = r() * 41 - 20,
      z = r() * 41 - 20,
      y = ground(x, z)
    if (
      (x < -7.3 && x > -11.5 && z < -0.42 && z > -6) ||
      (z < -12 && z > -24 && Math.abs(x + 2) < 9.4) ||
      path(x, z) < 0.22 ||
      edge(x, z) < 0.47 ||
      (x > -6.19 && x < 3.98 && z > -8.23 && z < 8.16) ||
      (x > 5.55 && x < 10 && z > -2.5 && z < 2.6)
    )
      continue
    if (i % 14 === 0) {
      for (let j = 0; j < 5; j++)
        detail.tuft(
          j > 2 ? '#85bc27' : '#569c27',
          x + r() * 0.56,
          y + 0.17 + r() * 0.24,
          z + r() * 0.54,
          0.43,
          0.42,
          0.39,
          j,
        )
    } else if (i % 5 === 0) {
      const col = ['#fffbe9', '#ffc217', '#ff6f76', '#f4f2ff', '#ffad18'][
        Math.floor(r() * 5)
      ]
      for (let j = 0; j < 4; j++) {
        const X = x + r() * 0.58,
          Z = z + r() * 0.58,
          Y = ground(X, Z)
        detail.cone('#428321', X, Y + 0.12, Z, 0.075, 0.27)
        detail.tuft(col, X, Y + 0.256, Z, 0.086, 0.075, 0.091)
      }
    } else {
      for (let j = -1; j <= 1; j++)
        detail.cone(
          j ? '#6eb431' : '#b7df33',
          x + 0.048 * j,
          y + 0.105,
          z,
          0.043,
          0.21 + r() * 0.14,
          0,
          -j * 0.36,
        )
    }
  }
  for (const [x, z] of [
    [-5.95, -1.84],
    [-6.14, 3.99],
    [5.67, 2.96],
    [3.65, 4.8],
    [-3.52, -4.12],
    [-10, -0.78],
    [2.74, -5.54],
    [-4.27, 4.85],
  ]) {
    for (let i = 0; i < 8; i++) {
      const X = x + r() * 0.63 - 0.32,
        Z = z + r() * 0.45 - 0.22,
        h = 0.24 + r() * 0.32
      detail.cyl('#4b8d27', X, h / 2, Z, 0.023, h)
      for (let j = 0; j < 6; j++)
        detail.tuft(
          i % 2 ? '#fffaf0' : '#ffb10c',
          X + 0.073 * Math.cos((j * TAU) / 6),
          h,
          Z + 0.073 * Math.sin((j * TAU) / 6),
          0.062,
          0.065,
          0.062,
        )
      detail.ball('#ff7918', X, h + 0.05, Z, 0.057)
    }
  }
  a.build(scene)
  v.build(scene)
  return detail.build(scene)
}
