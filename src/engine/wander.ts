import { random } from './art'
export function walker(kind: number, index: number) {
  const rng = random(981 + kind * 317 + index * 5719)
  let x = index ? 1.2 : -1.2,
    z = rng() - 0.4,
    tx = x,
    tz = z,
    angle = rng() * 2 - 1,
    pause = 0.2 + rng() * 3,
    pace = 0.4,
    stride = 0,
    grazing = 0
  return {
    position: () => ({ x, z }),
    step(dt: number, other: { x: number; z: number }, feeding: boolean, trough?: { x: number; z: number }) {
      let speed = 0
      if (trough) {
        const dist = Math.hypot(trough.x - x, trough.z - z)
        const turn = Math.atan2(trough.x - x, trough.z - z) - angle
        angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5)
        speed = Math.min(0.9, dist * 3)
        const nx = x + Math.sin(angle) * speed * dt
        const nz = z + Math.cos(angle) * speed * dt
        if (Math.hypot(nx - other.x, nz - other.z) >= 1.62) { x = nx; z = nz }
        stride += speed * dt * 14
        grazing += ((dist < 0.2 ? 1 : 0) - grazing) * Math.min(1, dt * 4)
        return { x, z, angle, stride, speed, grazing }
      }
      if (pause > 0) {
        pause -= dt
        if (pause <= 0) {
          for (let n = 0; n < 15; n++) {
            const px = rng() * 3.28 - 1.64,
              pz = rng() * 2.29 - 0.86
            if (
              Math.hypot(px - x, pz - z) > 0.75 &&
              Math.hypot(px - other.x, pz - other.z) > 1.65
            ) {
              tx = px
              tz = pz
              break
            }
          }
          pace =
            (kind === 2 ? 0.62 : kind === 1 ? 0.52 : 0.43) *
            (0.73 + rng() * 0.58)
        }
      } else {
        const dist = Math.hypot(tx - x, tz - z)
        const turn = Math.atan2(tx - x, tz - z) - angle
        const delta = Math.atan2(Math.sin(turn), Math.cos(turn))
        angle += Math.max(-dt * 2.25, Math.min(dt * 2.25, delta))
        speed = Math.min(dist * 3, pace) * Math.max(0, Math.cos(delta)) ** 5
        const nx = x + Math.sin(angle) * speed * dt,
          nz = z + Math.cos(angle) * speed * dt
        if (
          dist < 0.07 ||
          Math.hypot(nx - other.x, nz - other.z) < 1.62 ||
          Math.abs(nx) > 1.67 ||
          nz < -0.9 ||
          nz > 1.46
        ) {
          pause = 1.2 + rng() * (feeding ? 6 : 4)
          speed = 0
        } else {
          x = nx
          z = nz
          stride += speed * dt * 14
        }
      }
      grazing += ((pause > 0 ? 1 : 0) - grazing) * Math.min(1, dt * 4)
      return { x, z, angle, stride, speed, grazing }
    },
  }
}
