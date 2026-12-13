import type { Controls } from './camera'
import { animalAnchors } from './animal-markers'
import { state, set } from '../net/session'
import type { Farm } from '../systems/farm'
type Debug = {
  snapshot: () => Farm
  focusAnimal: (id: string) => void
  focusIndustry: (place: number) => void
  projectTarget: (name: string) => { x: number; y: number } | undefined
  sim: (seconds: number) => boolean
}
declare global { interface Window { __game?: Debug } }
export function installDebug(controls: Controls) {
  if (!import.meta.env.DEV) return
  window.__game = {
    snapshot: () => structuredClone(state().farm),
    focusAnimal(id) {
      const anchor = animalAnchors.get(id)
      if (!anchor) return
      controls.goal.copy(anchor.position); controls.goal.y = 1
      controls.focus.copy(controls.goal)
      controls.zoomGoal = 1.7; controls.zoom = 1.7
      controls.update(0.05)
      set({ panel: null, pasture: !id.startsWith('chicken') })
    },
    focusIndustry(place) {
      controls.goal.set(place === 3 ? -5 : 1, 1, -21.72)
      controls.focus.copy(controls.goal); controls.zoom = 1.4; controls.zoomGoal = 1.4
      controls.update(0.05)
      set({ panel: null, selectedSpecies: null })
    },
    projectTarget(name) {
      const target = controls.targets.find((target) => target.name === name)
      const point = target?.position.clone().project(controls.camera)
      if (!point) return
      return { x: (point.x + 1) * innerWidth / 2, y: (1 - point.y) * innerHeight / 2 }
    },
    sim(seconds) {
      if (state().userId || !Number.isFinite(seconds) || seconds < 0) return false
      set({ offset: state().offset + seconds * 1000 })
      return true
    },
  }
}