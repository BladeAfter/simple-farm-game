import type { Farm } from './farm.ts'
export function produce(f: Farm, id: number, t: number) {
  if (f.job) return 'Produção em andamento'
  if (id > 14 || f.stock[id] < 2) return 'São necessárias duas unidades'
  f.stock[id] -= 2
  f.job = { id: id + 15, at: t + (15 + id * 5) * 1000 }
}
export function feed(f: Farm, t: number) {
  if (f.eggs) return 'Galinhas alimentadas'
  if (f.stock[0] < 2) return 'Colha dois trigos'
  f.stock[0] -= 2
  f.eggs = t + 30000
}
