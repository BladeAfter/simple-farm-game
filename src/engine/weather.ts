import * as T from 'three'
import { random } from './art'
export function climate(scene: T.Scene, small: boolean) {
  const sky = new T.HemisphereLight('#fff7e6', '#fcba92', 1.86)
  const sun = new T.DirectionalLight('#ffedc6', 2.15)
  sun.position.set(-9, 17, 7)
  sun.castShadow = true
  const span = 23
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    bottom: -span,
    top: span,
    near: 0.2,
    far: 59,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.bias = -0.00022
  sun.shadow.normalBias = 0.034
  sun.shadow.radius = 3
  scene.add(sky, sun)
  scene.fog = new T.FogExp2('#ffe6a9', 0.006)
  const r = random(234),
    pos = new Float32Array(480 * 3)
  for (let i = 0; i < pos.length; i++)
    pos[i] = i % 3 === 1 ? r() * 14 : r() * 38 - 19
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  const motes = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 0.039,
      color: '#fffad0',
      transparent: true,
      opacity: 0.72,
    }),
  )
  scene.add(motes)
  const night = new T.Color('#5988c6'),
    day = new T.Color('#fff9ee'),
    dusk = new T.Color('#ffaf78')
  return (t: number, hour: number, rain: boolean) => {
    const height = Math.cos(((hour - 12) * Math.PI) / 12),
      k = T.MathUtils.smoothstep(height, -0.27, 0.58),
      lum = (0.39 + 0.61 * k) * (rain ? 0.79 : 1)
    sky.intensity = 1.79 * lum
    sky.color.copy(night).lerp(day, k)
    sun.intensity = 2.28 * lum
    sun.color
      .copy(night)
      .lerp(dusk, Math.min(1, k * 2))
      .lerp(day, Math.max(0, k * 2 - 1))
    scene.background = sky.color
    scene.fog!.color.copy(sky.color)
    motes.material.color.set(
      rain ? '#bce9ff' : k < 0.25 ? '#fff539' : '#fffbd5',
    )
    motes.material.size = rain ? 0.069 : 0.048
    motes.position.x = Math.sin(t * 0.42) * 1.33
    for (let i = 1; i < pos.length; i += 3)
      pos[i] = (i * 4.29 + 14 - ((t * (rain ? 8 : 0.22)) % 14)) % 14
    geo.attributes.position.needsUpdate = true
    return lum
  }
}
