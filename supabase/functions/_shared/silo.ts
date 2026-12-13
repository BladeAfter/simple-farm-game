import type { Farm } from './farm.ts'
export const sizes = [80, 140, 230, 360, 550]
export const costs = [350, 850, 1800, 3500]
export const stored = (f: Farm) =>
  f.stock.slice(0, 15).reduce((a, b) => a + b, 0)
export const capacity = (f: Farm) => sizes[f.silo - 1]
export function upgrade(f: Farm, expected: number) {
  const price = costs[f.silo - 1]
  if (!price || expected !== f.silo) return 'Confira o nível atual'
  if (f.coins < price) return 'Moedas insuficientes'
  f.coins -= price
  f.silo++
}
