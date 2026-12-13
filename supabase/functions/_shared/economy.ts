import { crops, value } from './crops.ts'
import type { Farm } from './farm.ts'
export const level = (xp: number) => 1 + Math.floor(xp / 100)
export function order(f: Farm) {
  const unlocked = crops.filter((c) => c.level <= level(f.xp)).length
  const id = f.orders % unlocked,
    qty = 3 + (f.orders % 3)
  return { id, qty, coins: value(id) * qty * 2 + 12 }
}
export function sell(f: Farm, id: number, qty: number) {
  if (!Number.isInteger(qty) || qty < 1 || f.stock[id] < qty)
    return 'Estoque insuficiente'
  f.stock[id] -= qty
  f.coins += qty * value(id)
}
export function deliver(f: Farm) {
  const { id, qty, coins } = order(f)
  if (f.stock[id] < qty) return 'Faltam produtos para a entrega'
  f.stock[id] -= qty
  f.coins += coins
  f.xp += 24
  f.orders++
}
