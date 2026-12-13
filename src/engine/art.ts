import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const TAU = Math.PI * 2
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const sphere = new T.SphereGeometry(1, 8, 6),
  foliage = new T.IcosahedronGeometry(1, 1),
  cube = new T.BoxGeometry(),
  soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.09),
  tube = new T.CylinderGeometry(1, 1, 1, 9),
  cone = new T.CylinderGeometry(0.03, 1, 1, 7),
  hoop = new T.TorusGeometry(1, 0.085, 5, 24)
const gable = new T.CylinderGeometry(1, 1, 1, 3)
gable.rotateX(-Math.PI / 2)
gable.scale(1 / 1.732, 1 / 1.5, 1)
gable.translate(0, -1 / 6, 0)
const material = new T.MeshStandardMaterial({ roughness: 0.92 })
const plants = new T.MeshLambertMaterial()
const clock = { value: 0 }
export function wind(t: number) {
  clock.value = t
}
plants.onBeforeCompile = (s) => {
  s.uniforms.uTime = clock
  s.vertexShader =
    'uniform float uTime;\n' +
    s.vertexShader.replace(
      '#include <project_vertex>',
      `
 vec3 coord=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 transformed.x+=0.036*sin(coord.z*1.8+coord.x*.87+uTime*2.)*max(0.,position.y+.3);
 #include <project_vertex>`,
    )
}
function shadow() {
  const bytes = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < 4096; i++) {
    const radius = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32
    bytes.set([46, 24, 12, Math.max(0, Math.round((1 - radius) * 168))], i * 4)
  }
  const map = new T.DataTexture(bytes, 64, 64)
  map.needsUpdate = true
  map.magFilter = T.LinearFilter
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}
const contact = shadow(),
  flat = new T.PlaneGeometry()
export type Tint = string | T.Color
export const shade = (c: Tint, n: number) => new T.Color(c).multiplyScalar(n)
type Parts = { matrix: T.Matrix4; color: T.Color }[]
const scratch = new T.Object3D()
export class Art {
  parts = new Map<T.BufferGeometry, Parts>()
  constructor(public vegetation = false) {}
  add(
    g: T.BufferGeometry,
    c: Tint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    scratch.position.set(x, y, z)
    scratch.scale.set(w, h, d)
    scratch.rotation.set(rx, ry, rz, 'YXZ')
    scratch.updateMatrix()
    if (!this.parts.has(g)) this.parts.set(g, [])
    this.parts
      .get(g)!
      .push({ matrix: scratch.matrix.clone(), color: new T.Color(c) })
  }
  box(
    c: Tint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    round = false,
  ) {
    this.add(round ? soft : cube, c, x, y, z, w, h, d, rx, ry, rz)
  }
  ball(
    c: Tint,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    this.add(sphere, c, x, y, z, w, h, d, rx, ry, rz)
  }
  tuft(
    c: Tint,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    angle = 0,
  ) {
    this.add(foliage, c, x, y, z, w, h, d, 0, angle)
  }
  cyl(
    c: Tint,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    rx = 0,
    rz = 0,
  ) {
    this.add(tube, c, x, y, z, r, h, r, rx, 0, rz)
  }
  cone(
    c: Tint,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    rx = 0,
    rz = 0,
  ) {
    this.add(cone, c, x, y, z, r, h, r, rx, 0, rz)
  }
  ring(c: Tint, x: number, y: number, z: number, r: number, rx = 0, ry = 0) {
    this.add(hoop, c, x, y, z, r, r, r, rx, ry)
  }
  gable(
    c: Tint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    this.add(gable, c, x, y, z, w, h, d)
  }
  ao(x: number, y: number, z: number, w: number, d: number) {
    this.add(flat, 'white', x, y + 0.018, z, w, d, 1, -Math.PI / 2)
  }
  build(parent?: T.Object3D, x = 0, y = 0, z = 0, rot = 0) {
    const group = new T.Group()
    for (const [geo, list] of this.parts) {
      const mesh = new T.InstancedMesh(
        geo,
        geo === flat ? contact : this.vegetation ? plants : material,
        list.length,
      )
      list.forEach((e, i) => {
        mesh.setMatrixAt(i, e.matrix)
        mesh.setColorAt(i, e.color)
      })
      mesh.receiveShadow = mesh.castShadow = geo !== flat
      group.add(mesh)
    }
    group.position.set(x, y, z)
    group.rotation.y = rot
    parent?.add(group)
    return group
  }
}
export function discard(group: T.Object3D) {
  group.removeFromParent()
  group.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose()
  })
}
