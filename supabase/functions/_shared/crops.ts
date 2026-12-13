export type Crop = {
  name: string
  seconds: number
  cost: number
  yield: number
  xp: number
  price: number
  level: number
  color: string
  product: string
}
function seed(
  name: string,
  seconds: number,
  cost: number,
  qty: number,
  xp: number,
  price: number,
  level: number,
  color: string,
  product: string,
): Crop {
  return { name, seconds, cost, yield: qty, xp, price, level, color, product }
}
export const crops = [
  seed('Trigo', 20, 2, 3, 4, 2, 1, '#ffc331', 'Farinha'),
  seed('Milho', 45, 4, 3, 6, 4, 1, '#ffda25', 'Fubá'),
  seed('Cenoura', 75, 6, 4, 8, 5, 1, '#ff7524', 'Suco de cenoura'),
  seed('Tomate', 110, 9, 4, 11, 7, 2, '#ef3b23', 'Molho'),
  seed('Batata', 150, 12, 5, 14, 8, 2, '#e9ad54', 'Purê'),
  seed('Morango', 210, 15, 5, 16, 10, 3, '#fa2844', 'Geleia'),
  seed('Algodão', 300, 19, 4, 21, 16, 3, '#fffbe9', 'Tecido'),
  seed('Cana-de-açúcar', 380, 24, 5, 23, 16, 4, '#bfdf45', 'Açúcar'),
  seed('Abóbora', 480, 28, 3, 27, 30, 4, '#ff8210', 'Doce de abóbora'),
  seed('Girassol', 600, 33, 6, 30, 18, 5, '#ffbf00', 'Óleo'),
  seed('Soja', 720, 39, 6, 33, 21, 6, '#b0e45a', 'Leite de soja'),
  seed('Arroz', 840, 46, 7, 37, 22, 7, '#ffe99d', 'Farinha de arroz'),
  seed('Café', 1050, 55, 6, 42, 29, 8, '#c52634', 'Café torrado'),
  seed('Uva', 1200, 66, 7, 47, 30, 9, '#973dc9', 'Suco de uva'),
  seed('Melancia', 1500, 80, 4, 55, 62, 10, '#6cbd37', 'Suco de melancia'),
]
export type Plant = { id: number; at: number }
export function stage(p: Plant | null, now: number) {
  if (!p) return 0
  return Math.min(
    6,
    1 +
      Math.floor((5 * Math.max(0, now - p.at)) / (crops[p.id].seconds * 1000)),
  )
}
import { goods, prices } from './ranch.ts'
export const names = [
  ...crops.map((c) => c.name),
  ...crops.map((c) => c.product),
  'Ovo',
  ...goods,
]
export const value = (id: number) =>
  id >= 31
    ? prices[id - 31]
    : id === 30
      ? 12
      : id < 15
        ? crops[id].price
        : crops[id - 15].price * 3 + 5
export function duration(s: number) {
  s = Math.max(0, Math.ceil(s))
  return s >= 60 ? Math.floor(s / 60) + 'm ' + (s % 60) + 's' : s + 's'
}
