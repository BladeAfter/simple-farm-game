import * as T from 'three'
import { sites, type Site } from './buildings'
import { state, events, open, touch, set, interactAnimal } from '../net/session'
import { speciesByPen } from '../systems/livestock'
import { unlock } from '../systems/audio'
import { plot } from './terrain'
export class Controls {
  camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 100)
  focus = new T.Vector3(0, 1.12, -0.63)
  goal = this.focus.clone()
  yaw = 0.43
  pitch = 0.724
  zoom = 1
  zoomGoal = 1
  rotation = 0.43
  inertia = new T.Vector3()
  ray = new T.Raycaster()
  pointers = new Map<number, T.Vector2>()
  visited = new Set<number>()
  mode = ''
  start = new T.Vector2()
  item = ''
  span = 16
  hover = new T.Group()
  constructor(
    public canvas: HTMLCanvasElement,
    public targets: T.Mesh[],
    public plots: T.Mesh[],
  ) {
    this.resize()
    window.addEventListener('resize', () => this.resize())
    events.focus = (key) => {
      set({ pasture: false })
      set({ selectedSpecies: null, feedMode: null })
      if (!key) {
        this.goal.set(0, 1.12, -0.63)
        this.zoomGoal = 1
        this.rotation = 0.43
      } else {
        const [x, z] = sites[key]
        this.goal.set(x, 1.16, z)
        this.zoomGoal = 1.47
      }
      this.inertia.setScalar(0)
    }
    const pos = (e: PointerEvent) => new T.Vector2(e.clientX, e.clientY)
    canvas.oncontextmenu = (e) => e.preventDefault()
    canvas.onwheel = (e) => {
      e.preventDefault()
      this.zoomGoal = T.MathUtils.clamp(
        this.zoomGoal * Math.exp(-e.deltaY * 0.001),
        0.77,
        2.65,
      )
    }
    canvas.onpointerdown = (e) => {
      unlock()
      const p = pos(e)
      this.pointers.set(e.pointerId, p)
      canvas.setPointerCapture(e.pointerId)
      this.inertia.setScalar(0)
      if (this.pointers.size > 1) {
        this.mode = 'pinch'
        return
      }
      this.start.copy(p)
      this.visited.clear()
      this.item = this.hit(p)
      this.hover.visible = false
      const brush =
        state().tool !== 'auto' && this.item !== '' && !isNaN(+this.item)
      this.mode =
        e.button === 2 || e.shiftKey ? 'rotate' : state().feedMode || this.item.startsWith('animal:') ? 'animals' : brush ? 'paint' : 'tap'
      if (this.mode === 'animals') this.animalPaint(this.item)
    }
    canvas.onpointermove = (e) => {
      const p = pos(e),
        prev = this.pointers.get(e.pointerId)
      if (!prev) {
        const hit = this.hit(p)
        canvas.style.cursor = hit ? 'pointer' : 'grab'
        this.hover.visible =
          !!hit && !isNaN(+hit) && (+hit < 24 || state().farm.expanded)
        if (this.hover.visible) {
          const { x, z } = plot(+hit)
          this.hover.position.set(x, 0.195, z)
        }
        return
      }
      const dx = p.x - prev.x,
        dy = p.y - prev.y
      if (this.mode === 'pinch') {
        const other = [...this.pointers.entries()].find(
          ([id]) => id !== e.pointerId,
        )?.[1]
        if (other) {
          const a = prev.clone().sub(other),
            b = p.clone().sub(other)
          this.zoomGoal = T.MathUtils.clamp(
            (this.zoomGoal * b.length()) / Math.max(1, a.length()),
            0.77,
            2.65,
          )
          this.rotation += Math.atan2(a.cross(b), a.dot(b))
        }
      } else if (this.mode === 'animals') {
        const steps = Math.ceil(p.distanceTo(prev) / 8)
        for (let j = 0; j <= steps; j++) this.animalPaint(this.hit(prev.clone().lerp(p, j / Math.max(1, steps))))
      } else if (this.mode === 'rotate') this.rotation -= dx * 0.008
      else if (this.mode === 'paint') {
        const steps = Math.ceil(p.distanceTo(prev) / 9)
        for (let j = 0; j <= steps; j++)
          this.paint(this.hit(prev.clone().lerp(p, j / Math.max(1, steps))))
      } else {
        if (this.start.distanceTo(p) > 6) this.mode = 'drag'
        if (this.mode === 'drag') {
          const k = this.span / innerHeight / this.zoom
          this.inertia
            .set(-dx * k, 0, (-dy * k) / Math.sin(this.pitch))
            .applyAxisAngle(new T.Vector3(0, 1, 0), this.yaw)
          this.goal.add(this.inertia)
        }
      }
      this.pointers.set(e.pointerId, p)
    }
    canvas.onpointerup = (e) => {
      this.pointers.delete(e.pointerId)
      if (this.mode === 'paint') this.paint(this.hit(pos(e)))
      if (this.mode === 'animals') this.animalPaint(this.hit(pos(e)))
      if (this.mode === 'tap' && this.item) {
        if (!isNaN(+this.item)) touch(+this.item)
        else {
          if (this.item.startsWith('pen')) {
            const place = Number(this.item.slice(3))
            if (place === 3 || place === 4) set({ place, panel: 'industry', selectedSpecies: null, feedMode: null })
            else set({ pasture: true, selectedSpecies: speciesByPen[place === 5 ? 3 : place], selectedAnimal: '', panel: null, toast: '' })
            return
          }
          if (this.item === 'coop') { set({ selectedSpecies: 'chicken', selectedAnimal: '', panel: null }); return }
          const key = this.item as Site
          events.focus(key)
          open(key)
        }
      }
      this.mode = this.pointers.size ? 'pinch' : ''
    }
    canvas.onpointercancel = (e) => {
      this.pointers.delete(e.pointerId)
      this.mode = 'pinch'
    }
    canvas.onpointerleave = () => (this.hover.visible = false)
  }
  ranch() {
    this.goal.set(-2, 1, -17.35)
    this.rotation = 0.15
    this.zoomGoal = innerWidth < innerHeight ? 0.79 : 1.28
    this.inertia.setScalar(0)
    set({ pasture: true, tool: 'auto', panel: null, toast: '' })
  }
  hit(p: T.Vector2) {
    this.ray.setFromCamera(
      {
        x: (2 * p.x) / innerWidth - 1,
        y: 1 - (2 * p.y) / innerHeight,
      } as T.Vector2,
      this.camera,
    )
    const hits = this.ray.intersectObjects([...this.targets, ...this.plots], false)
    return hits.find((hit) => hit.object.name.startsWith('animal:'))?.object.name || hits[0]?.object.name || ''
  }
  animalPaint(item: string) {
    if (!item.startsWith('animal:')) return
    const id = item.slice(7)
    const key = this.targets.findIndex((target) => target.name === item) + 1000
    if (this.visited.has(key)) return
    this.visited.add(key)
    interactAnimal(id, !!state().feedMode)
  }
  paint(item: string) {
    if (item && !isNaN(+item) && !this.visited.has(+item)) {
      touch(+item)
      this.visited.add(+item)
    }
  }
  resize() {
    const ratio = innerWidth / innerHeight
    this.span = Math.min(42 / ratio, Math.max(17.75, Math.min(32, 21 / ratio)))
    Object.assign(this.camera, {
      left: (-this.span * ratio) / 2,
      right: (this.span * ratio) / 2,
      top: this.span / 2,
      bottom: -this.span / 2,
    })
    this.camera.updateProjectionMatrix()
  }
  update(dt: number) {
    if (!this.pointers.size) {
      this.goal.addScaledVector(this.inertia, dt * 24)
      this.inertia.multiplyScalar(Math.exp(-dt * 9))
    }
    this.goal.clamp(new T.Vector3(-12, 0.5, -28), new T.Vector3(12, 2, 11))
    const ease = 1 - Math.exp(-dt * 11)
    this.focus.lerp(this.goal, ease)
    this.yaw += (this.rotation - this.yaw) * ease
    this.zoom += (this.zoomGoal - this.zoom) * ease
    this.camera.position
      .setFromSphericalCoords(32, Math.PI / 2 - this.pitch, this.yaw)
      .add(this.focus)
    this.camera.lookAt(this.focus)
    this.camera.zoom = this.zoom
    this.camera.updateProjectionMatrix()
  }
}
