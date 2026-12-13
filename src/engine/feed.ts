import { Art, random } from './art'
import type { Scene } from 'three'

// Feed is only on the floor while the chickens are eating.
export function chickenFeed(scene: Scene) {
  const grain = new Art()
  const rng = random(731)
  for (let pile = 0; pile < 6; pile++) {
    const x = 6.36 + (pile % 3) * 1.32
    const z = 0.99 + Math.floor(pile / 3) * 0.95
    for (let i = 0; i < 15; i++) {
      const angle = rng() * Math.PI * 2
      const radius = Math.sqrt(rng()) * 0.29
      grain.ball(
        i % 2 ? '#f7bc36' : '#fff1ca',
        x + Math.sin(angle) * radius,
        0.045,
        z + Math.cos(angle) * radius,
        0.043,
        0.029,
        0.065,
        0,
        angle,
      )
    }
  }
  const group = grain.build(scene)
  group.name = 'chicken-feed'
  group.visible = false
  return (eggsAt: number, now: number) => {
    group.visible = eggsAt > now
  }
}