export type Species = 'cow' | 'pig' | 'goat' | 'chicken' | 'sheep'
export type Animal = {
  id: string
  species: Species
  startedAt: number
  readyAt: number
  collectedAt: number
  quantity: number
}
export const animalRules = {
  chicken: { label: 'Galinha', feed: 41, product: 30, minutes: 20, quantity: 1 },
  cow: { label: 'Vaca', feed: 31, product: 34, minutes: 60, quantity: 1 },
  goat: { label: 'Cabra', feed: 33, product: 36, minutes: 90, quantity: 1 },
  pig: { label: 'Porco', feed: 32, product: 35, minutes: 120, quantity: 1 },
  sheep: { label: 'Ovelha', feed: 42, product: 43, minutes: 180, quantity: 1 },
} satisfies Record<Species, { label: string; feed: number; product: number; minutes: number; quantity: number }>
export const EATING_SECONDS = 10
export const speciesByPen: Species[] = ['cow', 'pig', 'goat', 'sheep']
export type AnimalFarm = { animals?: Animal[]; stock: number[] }
export function initialAnimals(): Animal[] {
  return (Object.keys(animalRules) as Species[]).flatMap((species) =>
    Array.from({ length: species === 'chicken' ? 6 : 2 }, (_, i) => ({
      id: `${species}-${i}`, species, startedAt: 0, readyAt: 0, collectedAt: 0,
      quantity: animalRules[species].quantity,
    })),
  )
}
export function animalPhase(animal: Animal, time: number) {
  if (!animal.readyAt) return 'hungry'
  if (time >= animal.readyAt) return 'ready'
  return time < animal.startedAt + EATING_SECONDS * 1000 ? 'eating' : 'producing'
}
export function animalAction(f: AnimalFarm, id: string, collect: boolean, time: number) {
  const animal = f.animals?.find((a) => a.id === id)
  if (!animal) return 'Animal inválido'
  const rule = animalRules[animal.species]
  const phase = animalPhase(animal, time)
  if (collect) {
    if (phase !== 'ready') return 'Produto ainda não está pronto'
    f.stock[rule.product] = (f.stock[rule.product] || 0) + animal.quantity
    animal.collectedAt = time
    animal.startedAt = 0
    animal.readyAt = 0
    animal.quantity = rule.quantity
  } else {
    if (phase !== 'hungry') return 'Animal já alimentado'
    if (!(f.stock[rule.feed] >= 1)) return 'Ração insuficiente'
    f.stock[rule.feed]--
    animal.startedAt = time
    animal.readyAt = time + rule.minutes * 60000
  }
}