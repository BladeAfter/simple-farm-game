import * as T from 'three'
import { Art, shade, random, TAU } from './art'
import { ground } from './terrain'
const white = '#fff1c8',
  wood = '#9d4f29',
  dark = '#633221',
  red = '#df3829',
  slate = '#346288'
export function fence(
  a: Art,
  x: number,
  z: number,
  X: number,
  Z: number,
  n: number,
  h = 0.86,
) {
  const angle = Math.atan2(X - x, Z - z),
    l = Math.hypot(X - x, Z - z) / n
  for (let i = 0; i <= n; i++) {
    const px = x + ((X - x) * i) / n,
      pz = z + ((Z - z) * i) / n,
      y = ground(px, pz)
    a.box('#c17a3f', px, y + h * 0.5, pz, 0.19, h, 0.19, 0, angle, 0, true)
    a.box('#f7bc70', px, y + h, pz, 0.21, 0.11, 0.21, 0, angle, 0, true)
    a.ao(px, y, pz, 0.67, 0.54)
    if (i < n)
      for (const k of [0.35, 0.75])
        a.box(
          '#e59a50',
          px + Math.sin(angle) * l * 0.5,
          y + h * k,
          pz + Math.cos(angle) * l * 0.5,
          0.108,
          0.13,
          l,
          0,
          angle,
        )
  }
}
export function roof(
  a: Art,
  y: number,
  w: number,
  h: number,
  d: number,
  c: string,
  wall: string,
) {
  a.gable(wall, 0, y + h / 2, 0, w - 0.45, h, d - 0.45)
  const angle = Math.atan2(h, w / 2),
    len = Math.hypot(h, w / 2),
    rows = Math.ceil(len / 0.43),
    cols = Math.ceil(d / 0.52)
  for (const s of [-1, 1]) {
    a.box(
      shade(c, 0.62),
      (s * w) / 4,
      y + h / 2,
      0,
      len + 0.09,
      0.19,
      d,
      0,
      0,
      -angle * s,
    )
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows
      for (let j = 0; j < cols; j++)
        a.box(
          shade(c, 0.84 + 0.1 * ((i * 3 + j * 5) % 4)),
          (s * t * w) / 2,
          y + h * (1 - t) + 0.13,
          d * ((j + 0.5) / cols - 0.5),
          len / rows + 0.075,
          0.135,
          d / cols - 0.008,
          0,
          0,
          -angle * s - 0.035 * s,
          true,
        )
    }
    for (const k of [-1, 1])
      a.box(
        white,
        (s * w) / 4,
        y + h / 2 + 0.04,
        k * d * 0.5,
        len + 0.18,
        0.19,
        0.17,
        0,
        0,
        -angle * s,
        true,
      )
    a.box(dark, s * w * 0.5, y - 0.08, 0, 0.14, 0.19, d)
  }
  a.box(shade(c, 1.24), 0, y + h + 0.16, 0, 0.33, 0.23, d + 0.24, 0, 0, 0, true)
}
function windowPane(
  a: Art,
  x: number,
  y: number,
  z: number,
  size: number,
  side = 0,
) {
  const part = (
    c: string,
    u: number,
    v: number,
    k: number,
    w: number,
    h: number,
    d: number,
  ) =>
    a.box(
      c,
      x + Math.cos(side) * u + Math.sin(side) * k,
      y + v,
      z + Math.cos(side) * k - Math.sin(side) * u,
      w * size,
      h * size,
      d,
      0,
      side,
    )
  part(dark, 0, 0, 0, 1.17, 1.25, 0.1)
  part('#68c5d4', 0, 0, 0.06, 1, 1, 0.06)
  for (const k of [-0.5, 0, 0.5]) {
    part(white, k * size, 0, 0.109, 0.087, 1.14, 0.07)
    part(white, 0, k * size, 0.108, 1.1, 0.08, 0.07)
  }
  part(white, 0, -size * 0.61, 0.13, 1.33, 0.14, 0.26)
}
function house(barn: boolean) {
  const a = new Art(),
    w = barn ? 4.35 : 3.65,
    h = barn ? 2.65 : 2.28,
    d = barn ? 3.3 : 3.48,
    wall = barn ? red : '#ffcd74',
    c = barn ? slate : '#d95127'
  a.ao(0, 0, 0, w * 1.74, d * 1.82)
  a.box(dark, 0, h / 2, 0, w, h, d)
  for (let j = 0; j < 19; j++) {
    a.box(
      shade(wall, 0.87 + 0.08 * (j % 3)),
      w * ((j + 0.5) / 19 - 0.5),
      h * 0.5,
      0,
      w / 19 - 0.01,
      h,
      d + 0.04,
    )
    for (const k of [-1, 1])
      a.box(
        shade(wall, 0.9 + 0.06 * (j % 3)),
        k * w * 0.5,
        h * 0.5,
        d * ((j + 0.5) / 19 - 0.5),
        0.065,
        h,
        d / 19 - 0.009,
      )
  }
  for (const k of [-1, 1])
    for (const s of [-1, 1])
      a.box(white, (k * w) / 2, h / 2, (s * d) / 2, 0.16, h + 0.11, 0.16)
  for (const y of [0.18, h - 0.09])
    a.box(white, 0, y, 0, w + 0.21, 0.18, d + 0.23)
  roof(a, h, w + 0.66, barn ? 1.75 : 1.61, d + 0.76, c, wall)
  const z = d / 2
  windowPane(a, 0, h + 0.59, z + 0.16, 0.73)
  for (const s of [-1, 1]) {
    windowPane(a, s * (w / 2 + 0.04), 1.43, -0.62, 0.85, (s * Math.PI) / 2)
    windowPane(a, s * (w / 2 + 0.04), 1.43, 0.69, 0.85, (s * Math.PI) / 2)
  }
  if (barn) {
    a.box(dark, 0, 1.14, z + 0.14, 2.53, 2.28, 0.15)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 5; j++)
        a.box(
          j % 2 ? '#ba231d' : '#cc3021',
          s * (0.136 + j * 0.239),
          1.1,
          z + 0.225,
          0.232,
          2.16,
          0.06,
        )
      for (const k of [-1, 1])
        a.box(
          white,
          s * 0.63,
          1.12,
          z + 0.274,
          0.106,
          2.31,
          0.094,
          0,
          0,
          k * 0.49,
        )
      a.box(white, s * 1.26, 1.16, z + 0.28, 0.142, 2.29, 0.14)
      a.ball(dark, s * 0.14, 1.05, z + 0.375, 0.08)
    }
    a.box(white, 0, 1.125, z + 0.3, 0.1, 2.25, 0.13)
    a.box(white, 0, 2.28, z + 0.27, 2.86, 0.17, 0.16)
  } else {
    a.box(wood, 0, 1, z + 0.14, 1.17, 2, 0.22)
    a.box('#38867b', 0, 0.95, z + 0.26, 0.95, 1.9, 0.1)
    windowPane(a, 0, 1.36, z + 0.32, 0.51)
    a.ball('#ffb728', 0.32, 0.86, z + 0.37, 0.083)
    for (const s of [-1, 1]) {
      windowPane(a, s * 1.16, 1.24, z + 0.15, 0.78)
      a.box(wood, s * 1.16, 0.68, z + 0.36, 0.91, 0.23, 0.36)
      for (let j = 0; j < 9; j++)
        a.ball(
          j % 2 ? '#ff5570' : '#81b838',
          s * 1.16 + (j - 4) * 0.093,
          0.83 + 0.095 * (j % 2),
          z + 0.39,
          0.115,
        )
      a.box(white, s * 1.56, 1, z + 1, 0.13, 2, 0.13)
    }
    a.box(wood, 0, 0.12, z + 0.65, 3.53, 0.24, 1.3)
    a.box('#bb7945', 0, 0.06, z + 1.42, 1.56, 0.12, 0.35)
    for (let j = 0; j < 14; j++)
      a.box(
        j % 2 ? c : '#f07539',
        (j - 6.5) * 0.273,
        2.16,
        z + 0.6,
        0.28,
        0.135,
        1.72,
        0.26,
        0,
        0,
        true,
      )
    a.box('#ad5941', -0.98, 3.31, -0.65, 0.59, 1.82, 0.67)
    a.box('#753a2e', -0.98, 4.18, -0.65, 0.74, 0.22, 0.81)
  }
  return a
}
function silo() {
  const a = new Art()
  a.ao(0, 0, 0, 3.8, 3.8)
  a.cyl('#f9dfae', 0, 1.96, 0, 1.02, 3.92)
  for (let j = 0; j < 24; j++) {
    const k = (j * TAU) / 24
    a.cyl('#ebbc86', Math.sin(k), 1.93, Math.cos(k), 0.046, 3.78)
  }
  for (const y of [0.2, 1.21, 2.38, 3.55, 3.99])
    a.cyl('#768298', 0, y, 0, 1.075, 0.11)
  a.ball('#dd3e25', 0, 3.96, 0, 1.14, 0.86, 1.14)
  a.cyl('#f8502b', 0, 3.97, 0, 1.19, 0.14)
  a.cyl('#533d39', 0, 4.85, 0, 0.24, 0.31)
  a.cone('#d13922', 0, 5.1, 0, 0.38, 0.28)
  for (const x of [-0.23, 0.23]) a.cyl('#635043', x, 2, 1.06, 0.04, 4)
  for (let i = 0; i < 12; i++)
    a.box('#846555', 0, 0.22 + i * 0.325, 1.09, 0.56, 0.054, 0.07)
  return a
}
function coop() {
  const a = new Art()
  for (const s of [-1, 1])
    for (const k of [-1, 1])
      a.box(wood, s * 0.91, 0.38, k * 0.66, 0.17, 0.76, 0.17)
  a.ao(0, 0, 0, 3.7, 3)
  a.box('#f09739', 0, 1.09, 0, 2.15, 1.24, 1.55)
  for (let i = 0; i < 7; i++)
    a.box('#ffa747', 0, 0.54 + i * 0.18, 0, 2.21, 0.157, 1.58)
  a.box(white, 0, 0.46, 0, 2.35, 0.16, 1.76)
  roof(a, 1.71, 2.65, 0.89, 2.07, '#3a9d8b', '#fba03d')
  a.box(white, 0, 0.99, 0.8, 0.85, 1.05, 0.1)
  a.box(dark, 0, 0.94, 0.87, 0.68, 0.86, 0.1)
  for (let j = 0; j < 6; j++)
    a.box(
      '#c47a43',
      0,
      0.48 - j * 0.076,
      0.99 + j * 0.19,
      0.79,
      0.1,
      0.18,
      0.35,
    )
  windowPane(a, 1.11, 1.14, 0, 0.59, Math.PI / 2)
  return a
}
function bridge(scene: T.Scene, x: number, z: number, angle: number) {
  const a = new Art()
  for (let j = -9; j <= 9; j++) {
    const h = 0.32 - 0.0035 * j * j
    a.box(
      j % 2 ? '#c4793d' : '#dd9551',
      0,
      h,
      j * 0.34,
      2.38,
      0.18,
      0.328,
      0.019 * j,
      0,
      0,
      true,
    )
    for (const s of [-1, 1]) {
      a.ball(dark, s * 0.92, h + 0.085, j * 0.34, 0.033)
      if (j % 3 === 0) {
        a.cyl(wood, s * 1.08, h, j * 0.34, 0.115, 1.83)
        a.cyl('#f6b969', s * 1.08, h + 0.92, j * 0.34, 0.13, 0.088)
        if (j < 9)
          a.box(
            '#a66033',
            s * 1.08,
            h + 0.69 - 0.0035 * (3 * j + 4.5),
            (j + 1.5) * 0.34,
            0.14,
            0.15,
            1.06,
            0.02 * (j + 1.5),
          )
      }
    }
  }
  a.build(scene, x, 0, z, angle)
}
export const sites = {
  home: [-9.08, -3.88, 0.39],
  barn: [-1.91, -6.12, 0],
  silo: [1.65, -6.56, 0],
  coop: [7.45, -1.5, -0.24],
  mill: [7.73, -8.48, -0.23],
} as const
export type Site = keyof typeof sites
export const boxes: Record<Site, [number, number, number]> = {
  home: [4.1, 3.68, 4.25],
  barn: [4.6, 4, 3.56],
  silo: [2.15, 4.55, 2.15],
  coop: [2.5, 2.32, 1.86],
  mill: [2.6, 4, 2.6],
}
export function buildings(scene: T.Scene) {
  const targets: T.Mesh[] = []
  const mill = new Art()
  mill.cyl('#fce3ac', 0, 1.95, 0, 1.19, 3.9)
  mill.cone('#d94725', 0, 4.57, 0, 1.65, 2)
  mill.cyl(wood, 0, 2.49, 0, 1.36, 0.19)
  mill.box(wood, 0, 0.88, 1.11, 1, 1.76, 0.25)
  mill.ao(0, 0, 0, 4.5, 4.5)
  const blades = new Art()
  for (let j = 0; j < 4; j++) {
    const k = (j * Math.PI) / 2,
      dx = -Math.sin(k),
      dy = Math.cos(k)
    blades.box(wood, dx * 1.27, dy * 1.27, 0, 0.14, 2.7, 0.14, 0, 0, k)
    for (let i = 0; i < 7; i++)
      blades.box(
        white,
        dx * (0.76 + i * 0.28) + dy * 0.27,
        dy * (0.76 + i * 0.28) - dx * 0.27,
        0,
        0.47,
        0.26,
        0.06,
        0,
        0,
        k,
      )
  }
  blades.cyl('#754127', 0, 0, 0.04, 0.27, 0.31, Math.PI / 2)
  let tower!: T.Group
  const additions: T.Group[] = []
  let rotor!: T.Group
  for (const key of Object.keys(sites) as Site[]) {
    const [x, z, rot] = sites[key],
      size = boxes[key]
    const model =
      key === 'mill'
        ? mill
        : key === 'silo'
          ? silo()
          : key === 'coop'
            ? coop()
            : house(key === 'barn')
    const g = model.build(scene, x, ground(x, z), z, rot)
    if (key === 'mill') rotor = blades.build(g, 0, 3.78, 1.52)
    const hit = new T.Mesh(
      new T.BoxGeometry(...size),
      new T.MeshBasicMaterial({ visible: false }),
    )
    hit.name = key
    hit.position.y = size[1] / 2
    g.add(hit)
    if (key === 'silo') {
      tower = g
      for (let n = 2; n <= 5; n++) {
        const part = new Art()
        if (n === 2) {
          part.cyl('#994a26', 0, 0.18, 0, 1.23, 0.36)
          part.cyl('#fac576', 0, 0.39, 0, 1.25, 0.088)
        }
        if (n === 3) {
          part.cyl('#487485', 0, 3.53, 0, 1.33, 0.12)
          for (let j = 0; j < 16; j++) {
            const k = (TAU * j) / 16
            part.cyl(
              white,
              1.26 * Math.sin(k),
              3.81,
              1.26 * Math.cos(k),
              0.035,
              0.51,
            )
          }
          part.ring(white, 0, 4.04, 0, 1.26, Math.PI / 2)
        }
        if (n === 4) {
          part.cyl('#446579', 0, 5.28, 0, 0.18, 0.9)
          part.cone('#2c9487', 0, 5.82, 0, 0.55, 0.53)
        }
        if (n === 5) {
          part.cyl('#854721', 0, 6.31, 0, 0.043, 0.86)
          part.box('#ffb818', 0.37, 6.53, 0, 0.76, 0.4, 0.06)
          for (const s of [-1, 1]) {
            part.cyl('#588697', s * 1.13, 1.86, 0, 0.16, 3.34)
            part.cone('#ffd46e', s * 1.13, 3.52, 0, 0.24, 0.28)
          }
        }
        additions.push(part.build(g))
      }
    }
    targets.push(hit)
  }
  const a = new Art()
  fence(a, -6.25, -2.12, -6.25, 4.78, 6)
  fence(a, -6.25, 4.78, -3.81, 4.78, 2)
  fence(a, 1.21, 4.78, 3.96, 4.78, 2)
  fence(a, 5.72, -2.45, 9.96, -2.45, 4, 0.69)
  fence(a, 5.72, -2.45, 5.72, 2.6, 5, 0.69)
  fence(a, 9.96, -2.45, 9.96, 2.6, 5, 0.69)
  fence(a, 5.72, 2.6, 9.96, 2.6, 4, 0.69)
  fence(a, -11.36, -7.93, -5.42, -7.93, 5)
  fence(a, 3.51, -10.5, 3.51, -5.21, 5)
  for (const [x, z] of [
    [-4.92, -5.7],
    [-4.68, -4.92],
    [2.6, -4.89],
    [-8, 1.59],
    [-8.39, 2.24],
  ]) {
    a.ao(x, 0, z, 1.56, 1.52)
    a.cyl('#ab5a2d', x, 0.45, z, 0.409, 0.86)
    a.cyl('#ffb764', x, 0.89, z, 0.385, 0.05)
    for (const y of [0.14, 0.69, 0.86]) a.cyl('#68504a', x, y, z, 0.43, 0.071)
  }
  for (const [x, y, z] of [
    [-5.1, 0, -7.2],
    [-5.3, 0, -8.3],
    [-5.13, 0.95, -7.65],
    [-9.67, 0, 1.52],
    [2.51, 0, -8.3],
  ]) {
    a.cyl('#f6af25', x, y + 0.51, z, 0.538, 1.25, 0, Math.PI / 2)
    for (const s of [-1, 1]) {
      a.ring('#b86d1f', x + s * 0.35, y + 0.51, z, 0.54, 0, Math.PI / 2)
      a.ring('#dc8910', x + s * 0.63, y + 0.51, z, 0.341, 0, Math.PI / 2)
    }
  }
  a.build(scene)
  bridge(scene, 4.67, 12.8, 0)
  bridge(scene, 12.24, -3.24, Math.PI / 2)
  return {
    targets,
    rotor,
    resizeSilo(level: number) {
      const r = 0.76 + 0.046 * level
      tower.scale.set(r, 0.49 + 0.11 * level, r)
      additions.forEach((g, i) => (g.visible = level >= i + 2))
    },
  }
}
