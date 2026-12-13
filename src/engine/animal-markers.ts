import * as T from 'three'
import { Art } from './art'
import { animalPhase, animalRules, type Animal } from '../systems/livestock'
export const animalAnchors = new Map<string, T.Object3D>()
export const markerNodes = new Map<string, HTMLElement>()
export function animalMarker(scene: T.Scene, targets: T.Mesh[], id: string, height: number) {
  const anchor = new T.Group()
  scene.add(anchor)
  animalAnchors.set(id, anchor)
  const hit = new T.Mesh(new T.BoxGeometry(height * 0.8, height, height), new T.MeshBasicMaterial({ visible: false }))
  hit.name = 'animal:' + id
  scene.add(hit)
  targets.push(hit)
  const sack = new Art()
  sack.ball('#e9c16d', 0, 0, 0, 0.14, 0.18, 0.12)
  sack.ring('#795526', 0, 0.12, 0, 0.08, Math.PI / 2)
  const hunger = sack.build(anchor)
  const produce = new Art()
  produce.ball('#fffbe5', 0, 0, 0, 0.13, 0.18, 0.13)
  const product = produce.build(anchor)
  const ring = new T.Mesh(new T.TorusGeometry(0.23, 0.025, 4, 24), new T.MeshBasicMaterial({ color: '#72b92d' }))
  anchor.add(ring)
  return (position: T.Vector3, animal: Animal | undefined, time: number, camera: T.Camera, elapsed: number) => {
    hit.position.copy(position).y += height / 2
    anchor.position.copy(position).y += height + 0.3
    anchor.quaternion.copy(camera.quaternion)
    const phase = animal ? animalPhase(animal, time) : 'hungry'
    hunger.visible = phase === 'hungry'
    product.visible = phase === 'ready'
    product.rotation.z = Math.sin(elapsed * 3) * 0.15
    ring.visible = phase === 'eating' || phase === 'producing'
    if (animal && ring.visible) {
      const progress = Math.max(0, Math.min(1, (time - animal.startedAt) / (animal.readyAt - animal.startedAt)))
      ring.geometry.setDrawRange(0, Math.max(6, Math.floor(progress * 24) * 24))
    }
    const node = markerNodes.get(id)
    if (node) {
      const point = anchor.position.clone().project(camera)
      node.style.transform = `translate(${(point.x + 1) * innerWidth / 2}px,${(1 - point.y) * innerHeight / 2}px) translate(-50%,-50%)`
      node.style.visibility = point.z > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1 ? 'hidden' : 'visible'
    }
  }
}
export function collectionFlight(id: string, camera: T.Camera, product: number) {
  const anchor = animalAnchors.get(id)
  const inventory = document.querySelector('.tools button:last-child')
  if (!anchor || !inventory || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const p = anchor.position.clone().project(camera)
  const rect = inventory.getBoundingClientRect()
  const node = document.createElement('span')
  node.className = 'product-flight'
  node.textContent = product === 30 ? '🥚' : product === 43 ? '🧶' : product === 35 ? '🍄' : '🥛'
  node.style.left = `${(p.x + 1) * innerWidth / 2}px`
  node.style.top = `${(1 - p.y) * innerHeight / 2}px`
  document.body.append(node)
  const animation = node.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(${rect.x + rect.width / 2 - (p.x + 1) * innerWidth / 2}px,${rect.y - (1 - p.y) * innerHeight / 2}px) scale(.4)` }], { duration: 750, easing: 'ease-in-out' })
  animation.onfinish = () => node.remove()
}