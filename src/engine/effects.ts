import * as T from 'three'
import { Art, discard } from './art'
import { plot } from './terrain'
import { crops } from '../systems/crops'
export class AnimationController {
  animations = new Set<(t: number) => boolean>()
  constructor(
    public scene: T.Scene,
    public camera: T.Camera,
  ) {}
  play(index: number, id: number, take: boolean) {
    const { x, z } = plot(index),
      a = new Art(),
      b = new Art(),
      fruit = new Art()
    for (let i = 0; i < 15; i++)
      a.tuft(
        i % 2 ? '#a96030' : '#f4b551',
        Math.random() - 0.5,
        Math.random() * 0.54,
        Math.random() - 0.5,
        0.042,
        0.046,
        0.04,
      )
    b.cyl('#a35b29', 0, 0.38, 0, 0.054, 0.84, 0, -0.49)
    if (take)
      for (let i = 0; i < 11; i++) {
        const angle = i * 0.24
        b.box(
          '#e2f8ff',
          0.17 + 0.4 * Math.sin(angle),
          1.02 - 0.39 * Math.cos(angle),
          0,
          0.173,
          0.105,
          0.069,
          0,
          0,
          angle,
        )
      }
    else b.box('#768ca0', 0.17, 0.77, 0.06, 0.34, 0.12, 0.38)
    const tool = b.build(this.scene, x, 0.17, z),
      dust = a.build(this.scene, x, 0.19, z)
    if (id === 0 || id === 11) {
      for (let i = -1; i <= 1; i++) {
        fruit.cyl('#d77a12', i * 0.067, -0.1, 0, 0.023, 0.42, 0, -i * 0.25)
        fruit.ball(
          crops[id].color,
          i * 0.14,
          0.147,
          0,
          0.085,
          0.185,
          0.084,
          -i * 0.29,
        )
      }
      fruit.cyl('#af4723', 0, -0.1, 0, 0.117, 0.082)
    } else if (id === 2)
      fruit.cone(crops[id].color, 0, 0, 0, 0.146, 0.52, Math.PI)
    else if (id === 1) {
      fruit.ball('#ffd418', 0, 0, 0, 0.13, 0.274, 0.14)
      for (const dir of [-1, 1])
        fruit.ball(
          '#75b72a',
          dir * 0.12,
          -0.1,
          0,
          0.073,
          0.243,
          0.091,
          -dir * 0.39,
        )
    } else if (id === 13) {
      for (let j = 0; j < 9; j++)
        fruit.ball(
          crops[id].color,
          0.12 * Math.cos(j * 2.4),
          0.17 - j * 0.051,
          0.11 * Math.sin(j * 2.4),
          0.107,
        )
    } else fruit.ball(crops[id].color, 0, 0, 0, 0.213, 0.198, 0.208)
    if (id !== 0 && id !== 11)
      fruit.ball('#6eaa2a', 0.09, 0.24, 0, 0.078, 0.159, 0.074, -1)
    const reward = document.createElement('div')
    if (take) {
      reward.className = 'reward'
      reward.innerText = '+' + crops[id].yield + ' ' + crops[id].name
      document.body.append(reward)
    }
    const point = new T.Vector3()
    const item = fruit.build(this.scene, x, 0.48, z)
    item.visible = take
    let time = 0
    this.animations.add((dt) => {
      time += dt
      const u = Math.min(1, time / 0.92),
        k = Math.min(1, time / 0.46)
      tool.rotation.z = 2 * k - 1
      tool.rotation.y = 2 * k
      tool.scale.setScalar(1 - k ** 4)
      dust.position.y = 0.18 + Math.sin(k * Math.PI) * 0.64
      dust.scale.setScalar((1 - k) * 2.2)
      item.position.set(
        x + (1.65 - x) * u,
        0.48 + Math.sin(u * Math.PI) * 3.51 + 3.97 * u,
        z + (-6.56 - z) * u,
      )
      item.scale.setScalar((1 - u ** 6) * 1.48)
      if (take) {
        point.set(x, 1.48 + u * 1.2, z).project(this.camera)
        reward.style.left = (point.x + 1) * 50 + '%'
        reward.style.top = (1 - point.y) * 50 + '%'
        reward.style.opacity = String(1 - u ** 4)
      }
      if (u === 1) {
        reward.remove()
        ;[dust, tool, item].forEach(discard)
        return true
      }
      return false
    })
  }
  update(dt: number) {
    this.animations.forEach((fn) => {
      if (fn(dt)) this.animations.delete(fn)
    })
  }
}
