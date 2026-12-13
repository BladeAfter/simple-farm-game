import * as T from 'three'
import { reflection } from './reflection'
import { Art, random, TAU } from './art'
export const spacing = 1.68
export function plot(i: number) {
  return {
    x: ((i % 6) - 2.5) * spacing - 1,
    z: Math.floor(i / 6) * spacing - 1.05,
  }
}
export const edge = (x: number, z: number) =>
  Math.min(
    Math.hypot((x - 9) * 0.88, z - 7) - 3.35,
    Math.abs(x - (13.45 + 1.25 * Math.sin(z * 0.38))) - 1.62,
    z > 6 && x <= 10
      ? Math.abs(z - (11.85 + 0.95 * Math.sin(x * 0.32))) - 1.53
      : 99,
  )
const smooth = (v: number) => Math.min(1, Math.max(0, v))
export function ground(x: number, z: number) {
  if (x >= -12.3 && x <= -7.7 && z >= -26.1 && z <= -20.9) return 0
  const h =
    smooth((Math.max(Math.abs(x), Math.abs(z)) - 11.9) / 5) *
    smooth(Math.max(Math.abs(x + 2) - 10.5, -z - 24, z + 11) / 3)
  return (
    h *
      (1.45 +
        0.82 * Math.sin(x * 0.4) * Math.cos(z * 0.51) +
        0.67 * Math.cos(z * 0.34 + x * 0.17)) *
      smooth((edge(x, z) - 1) / 4) -
    0.94 * smooth((0.85 - edge(x, z)) * 0.7)
  )
}
export function path(x: number, z: number) {
  return Math.min(
    Math.abs(z + 19.6) + Math.max(0, Math.abs(x) - 8) - 0.61,
    Math.abs(
      x - 4.6 - 3.6 * smooth((-z - 10) / 3.4) - 0.38 * Math.sin(0.51 * z),
    ) - 0.83,
    Math.abs(z + 3.24 + 0.15 * Math.cos(x * 0.85)) +
      (x < -6 ? -6 - x : 0) -
      0.78,
    Math.abs(x + 6.84 + 0.2 * Math.cos(z)) + (z < -2 ? -2 - z : 0) - 0.59,
    Math.abs(z - 0.38 * Math.cos(x)) + Math.max(0, x + 6.7) - 0.75,
    Math.abs(z - 8.8 + 0.24 * Math.sin(x)) + Math.max(0, x - 4.6) - 0.54,
  )
}
function terrain() {
  const geo = new T.PlaneGeometry(76, 76, 280, 280)
  geo.rotateX(-Math.PI / 2)
  const v = geo.attributes.position,
    r = random(444),
    colors = []
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getZ(i),
      e = edge(x, z),
      road = path(x, z),
      y = ground(x, z)
    v.setY(i, y)
    const variation =
      0.5 +
      0.23 * Math.sin(x * 0.95 + z * 0.74) +
      0.22 * Math.sin(z * 1.8 - 0.35 * x) +
      0.1 * Math.cos(x * 3.4 + z * 2)
    const color = new T.Color('#74b742')
      .lerp(new T.Color('#b8d648'), variation)
      .lerp(new T.Color('#f4c27b'), smooth(0.5 - road * 3.7 + r() * 0.45))
      .lerp(new T.Color('#e9b673'), smooth((0.42 - e) * 3 + r() * 0.38))
      .multiplyScalar(0.91 + r() * 0.14)
    colors.push(color.r, color.g, color.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const grain = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < 65536; i++) {
    const c = Math.round(228 + r() * 27)
    grain.set([c, c, c, 255], 4 * i)
  }
  const map = new T.DataTexture(grain, 256, 256)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(14, 14)
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.minFilter = T.LinearMipMapLinearFilter
  map.needsUpdate = true
  const m = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ map, vertexColors: true }),
  )
  m.receiveShadow = true
  return m
}
export function landscape(scene: T.Scene) {
  const land = terrain()
  scene.add(land)
  const water = new T.Mesh(
    new T.PlaneGeometry(76, 76, 100, 100),
    new T.ShaderMaterial({
      uniforms: { mirror: { value: 0 }, time: { value: 0 }, sun: { value: 1 } },
      vertexShader: `varying vec3 p;uniform float time;void main(){p=(modelMatrix*vec4(position,1.)).xyz;p.y+=.025*sin(p.x*3.+p.z+time*2.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 p;uniform float time,sun,mirror;uniform sampler2D reflection;uniform mat4 reflectedView;void main(){
 float v=sin(8.*p.z+1.5*cos(p.x*3.+time)+time*2.)*.45+cos(11.*p.z+2.*p.x-time)*.4;
 vec3 c=mix(vec3(.01,.39,.65),vec3(.08,.81,.76),.42+.21*v+.22*sin(p.x*1.4+p.z));
 if(mirror>0.5){vec2 uv=(reflectedView*vec4(p,1.)).xy*.5+.5;
 vec3 reflected=texture2D(reflection,uv+vec2(v*.002,v*.003)).rgb;
 c=mix(c,reflected,.27);}
 c+=smoothstep(.75,.85,v)*vec3(.72,.72,.62);
 gl_FragColor=vec4(c*sun,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.y = -0.36
  scene.add(water)
  const a = new Art(),
    r = random(512)
  for (let i = 0; i < 5000; i++) {
    const x = r() * 44 - 22,
      z = r() * 44 - 22,
      e = edge(x, z)
    if (
      e > 1 ||
      e < -0.2 ||
      (Math.abs(x - 4.6) < 1.35 && z > 8) ||
      Math.abs(z + 3.25) < 1.28
    )
      continue
    const s = 0.08 + r() * 0.31
    if (r() < 0.55)
      a.tuft(
        r() < 0.5 ? '#a99583' : '#d1b895',
        x,
        ground(x, z),
        z,
        s,
        s * 0.83,
        s * 0.78,
        x,
      )
    else if (e > 0.3)
      for (let j = -1; j <= 1; j++) {
        const h = 0.18 + r() * 0.25
        a.ball(
          '#679739',
          x + 0.1 * j,
          ground(x, z) + h * 0.72,
          z,
          0.043,
          h,
          0.055,
          -j * 0.3,
        )
        if (j === 0) a.cyl('#994c23', x, ground(x, z) + h * 1.8, z, 0.056, 0.21)
      }
  }
  for (let j = 0; j < 21; j++) {
    const x = 7 + r() * 4,
      z = 5 + r() * 4
    a.cyl('#65ac42', x, -0.315, z, 0.12 + r() * 0.18, 0.022)
    if (j % 4 === 0)
      for (let i = 0; i < 6; i++)
        a.ball(
          '#ffb8da',
          x + 0.07 * Math.cos(i),
          -0.25,
          z + 0.07 * Math.sin(i),
          0.05,
          0.082,
          0.052,
          0.45,
          (i * TAU) / 6,
        )
  }
  for (let i = 0; i < 6000; i++) {
    const x = r() * 38 - 19,
      z = r() * 38 - 19
    if (path(x, z) < -0.05 && edge(x, z) > 0.85)
      a.ball(
        r() < 0.65 ? '#deb478' : '#ffe0a0',
        x,
        ground(x, z),
        z,
        0.035 + r() * 0.094,
        0.019,
        0.05,
      )
  }
  a.build(scene)
  return {
    mirrors(on: boolean) {
      water.material.uniforms.mirror.value = on ? 1 : 0
    },
    reflect: reflection(scene, land, water),
    update(t: number, sun: number) {
      water.material.uniforms.time.value = t
      water.material.uniforms.sun.value = sun
    },
  }
}
