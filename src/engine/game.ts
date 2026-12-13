import * as T from 'three'
import { Controls } from './camera'
import { Field } from './field'
import { landscape } from './terrain'
import { orchard } from './orchard'
import { buildings } from './buildings'
import { animals } from './animals'
import { climate } from './weather'
import { AnimationController } from './effects'
import { events, state, set, now, say } from '../net/session'
import { Art, wind } from './art'
import { pasture } from './pasture'
import { quality, profiles } from './quality'
import type { Animal } from '../systems/livestock'
import { collectionFlight } from './animal-markers'
import { installDebug } from './debug'
export let controls: Controls
export function launch(canvas: HTMLCanvasElement) {
  const small = innerWidth < 720
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !small,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const resize = () => {
    renderer.setPixelRatio(
      Math.min(profiles[quality.getState().level].ratio, devicePixelRatio),
    )
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  window.addEventListener('resize', resize)
  const world = new T.Scene(),
    weather = climate(world, small),
    terrain = landscape(world),
    farm = buildings(world),
    field = new Field(world)
  const detail = orchard(world)
  const configure = () => {
    const q = quality.getState().level
    renderer.shadowMap.enabled = q > 0
    renderer.shadowMap.needsUpdate = q > 0
    terrain.mirrors(q === 2)
    detail.visible = q === 2
    world.children.forEach((o) => {
      if (o instanceof T.DirectionalLight) o.castShadow = q > 0
      if (o instanceof T.Points) o.visible = q > 0
    })
    resize()
  }
  configure()
  quality.subscribe(configure)
  const herd = pasture(world, farm.targets)
  controls = new Controls(canvas, farm.targets, field.hits)
  installDebug(controls)
  const fx = new AnimationController(world, controls.camera)
  events.play = fx.play.bind(fx)
  events.collectAnimal = (id, product) => collectionFlight(id, controls.camera, product)
  const outline = new Art()
  for (const i of [-1, 1]) {
    outline.box('#fff496', i * 0.811, 0, 0, 0.047, 0.056, 1.64)
    outline.box('#fff496', 0, 0, i * 0.811, 1.64, 0.056, 0.047)
  }
  outline.build(controls.hover)
  controls.hover.visible = false
  world.add(controls.hover)
  let tickAnimals:
    | ((dt: number, t: number, eggsAt: number, now: number, animals?: Animal[], camera?: T.Camera) => void)
    | undefined
  animals(world, farm.targets)
    .then((fn) => (tickAnimals = fn))
    .catch((e) => {
      console.error(e)
      say('Não foi possível carregar os animais')
    })
  let shadowTime = -10,
    previousRev = -1,
    previousSignature = '',
    last = performance.now(),
    elapsed = 0,
    second = -1
  function loop(ms: number) {
    requestAnimationFrame(loop)
    if (document.hidden) return
    const q = quality.getState().level
    if (ms - last < 1000 / profiles[q].fps - 1) return
    const dt = Math.max(0.001, Math.min(0.1, (ms - last) / 1000))
    last = ms
    elapsed += dt
    controls.update(dt)
    wind(elapsed)
    fx.update(dt)
    farm.rotor.rotation.z = -elapsed * 0.39
    const t = now(),
      f = state().farm
    tickAnimals?.(dt, elapsed, f.eggs, t, f.animals, controls.camera)
    farm.resizeSilo(f.silo)
    field.sync(f, t)
    herd(elapsed, f, t, controls.camera)
    const since = Math.max(0, (t - f.createdAt) / 1000)
    const hour = (9 + since / 60) % 24,
      rain = since % 420 > 365
    if (Math.floor(since) !== second) {
      second = Math.floor(since)
      set({ hour, rain })
    }
    terrain.update(elapsed, weather(elapsed, hour, rain))
    if (q === 2)
      terrain.reflect(renderer, controls.yaw, controls.pitch, elapsed)
    if (
      previousRev !== f.rev ||
      previousSignature !== field.signature ||
      elapsed - shadowTime > (q === 1 ? 0.42 : 0.15)
    ) {
      renderer.shadowMap.needsUpdate = true
      shadowTime = elapsed
      previousRev = f.rev
      previousSignature = field.signature
    }
    renderer.render(world, controls.camera)
    if (tickAnimals) canvas.dataset.sceneReady = 'true'
  }

  requestAnimationFrame(loop)
}
