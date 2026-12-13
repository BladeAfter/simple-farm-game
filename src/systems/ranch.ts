import type { Farm } from './farm'
export const goods = [
  'Ração bovina',
  'Ração suína',
  'Ração caprina',
  'Leite de vaca',
  'Trufa negra',
  'Leite de cabra',
  'Queijo minas',
  'Queijo de cabra',
  'Manteiga',
  'Iogurte de morango',
]
export const prices = [8, 10, 9, 15, 42, 22, 49, 65, 44, 79]
export const places = [
  'Curral',
  'Chiqueiro',
  'Cabras',
  'Fábrica de ração',
  'Queijaria',
]
type Recipe = {
  place: number
  inputs: [number, number][]
  qty: number
  time: number
}
export const recipes: Recipe[] = [
  {
    place: 3,
    inputs: [
      [0, 2],
      [1, 1],
    ],
    qty: 2,
    time: 12,
  },
  {
    place: 3,
    inputs: [
      [1, 2],
      [2, 1],
    ],
    qty: 2,
    time: 15,
  },
  {
    place: 3,
    inputs: [
      [0, 2],
      [2, 1],
    ],
    qty: 2,
    time: 14,
  },
  { place: 0, inputs: [[31, 1]], qty: 3, time: 45 },
  { place: 1, inputs: [[32, 1]], qty: 1, time: 55 },
  { place: 2, inputs: [[33, 1]], qty: 2, time: 50 },
  { place: 4, inputs: [[34, 2]], qty: 1, time: 40 },
  { place: 4, inputs: [[36, 2]], qty: 1, time: 55 },
  { place: 4, inputs: [[34, 2]], qty: 1, time: 25 },
  {
    place: 4,
    inputs: [
      [34, 1],
      [5, 2],
    ],
    qty: 2,
    time: 60,
  },
]
export function migrate(f: Farm) {
  f.silo ??= 1
  if (!f.ranch) {
    f.ranch = places.map(() => null)
    f.stock.push(1, 1, 1, ...Array(7).fill(0))
  }
  return f
}
export function work(f: Farm, id: number, t: number, collect: boolean) {
  if (!Number.isInteger(id) || !recipes[id]) return 'Receita inválida'
  const { place, inputs, qty, time } = recipes[id],
    job = f.ranch[place]
  if (collect) {
    if (!job || job.id !== id || job.at > t) return 'Ainda não está pronto'
    f.stock[31 + id] += qty
    f.ranch[place] = null
    f.xp += place === 4 ? 16 : place === 3 ? 4 : 9
  } else {
    if (job) return 'Produção em andamento'
    if (inputs.some(([i, n]) => f.stock[i] < n)) return 'Faltam ingredientes'
    for (const [i, n] of inputs) f.stock[i] -= n
    f.ranch[place] = { id, at: t + time * 1000 }
  }
}
