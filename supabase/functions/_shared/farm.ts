import { crops, stage, names, type Plant } from './crops.ts'
import { level, deliver, sell } from './economy.ts'
import { produce, feed } from './production.ts'
import { places, work, migrate } from './ranch.ts'
import { capacity, stored, upgrade } from './silo.ts'
import { animalAction, initialAnimals, type Animal } from './livestock.ts'
import { industryAction, type Batch } from './industry.ts'
export type Farm = {
  animals?: Animal[]
  queues?: Record<string, Batch[]>
  silo: number
  ranch: (Plant | null)[]
  createdAt: number
  plots: (Plant | null)[]
  coins: number
  xp: number
  stock: number[]
  orders: number
  expanded: boolean
  eggs: number
  job: Plant | null
  rev: number
}
export type Action = {
  op:
    | 'upgrade'
    | 'work'
    | 'pickup'
    | 'plant'
    | 'harvest'
    | 'sell'
    | 'make'
    | 'feed'
    | 'collect'
    | 'eggs'
    | 'expand'
    | 'deliver'
    | 'animal-feed'
    | 'animal-collect'
    | 'enqueue'
    | 'batch-collect'
  index?: number
  id?: number
  qty?: number
  animal?: string
}
export function start(t: number): Farm {
  const layout = [
    0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2, 3, 3, 8, 8, -1, -1, 3, 3, 8, 8, -1, -1,
  ]
  return {
    animals: initialAnimals(),
    queues: { '3': [], '4': [] },
    createdAt: t,
    plots: Array.from({ length: 36 }, (_, i) =>
      layout[i] >= 0
        ? { id: layout[i], at: t - crops[layout[i]].seconds * 1000 }
        : null,
    ),
    silo: 1,
    coins: 1250,
    xp: 36,
    ranch: places.map(() => null),
    stock: names.map((_, i) => ((i >= 31 && i <= 33) || i === 41 || i === 42 ? 1 : 0)),
    orders: 0,
    expanded: false,
    eggs: 0,
    job: null,
    rev: 0,
  }
}
// The only entry point for both local play and room commands.
export function apply(f: Farm, a: Action, t: number): string | undefined {
  if (!a || typeof a !== 'object') return 'Comando inválido'
  migrate(f)
  const { op, index: i = -1, id = -1, qty = 1 } = a
  if (
    ['plant', 'sell', 'make'].includes(op) &&
    (!Number.isInteger(id) || id < 0 || id >= names.length)
  )
    return 'Item inválido'
  if (
    ['plant', 'harvest'].includes(op) &&
    (!Number.isInteger(i) || i < 0 || i >= (f.expanded ? 36 : 24))
  )
    return 'Terreno bloqueado'
  let error: string | undefined
  switch (op) {
    case 'animal-feed':
    case 'animal-collect':
      error = animalAction(f, a.animal ?? '', op === 'animal-collect', t)
      break
    case 'enqueue':
    case 'batch-collect':
      error = industryAction(f, id, op === 'batch-collect', t)
      break
    case 'plant': {
      const c = crops[id]
      if (!c || c.level > level(f.xp)) return 'Semente bloqueada'
      if (f.plots[i]) return 'Terreno ocupado'
      if (f.coins < c.cost) return 'Moedas insuficientes'
      f.coins -= c.cost
      f.plots[i] = { id, at: t }
      break
    }
    case 'harvest': {
      const p = f.plots[i]
      if (!p || stage(p, t) !== 6) return 'Ainda crescendo'
      const c = crops[p.id]
      if (stored(f) + c.yield > capacity(f))
        return 'Silo cheio • Venda ou amplie no Estoque'
      f.stock[p.id] += c.yield
      f.xp += c.xp
      f.plots[i] = null
      break
    }
    case 'upgrade':
      error = upgrade(f, id)
      break
    case 'work':
    case 'pickup':
      error = work(f, id, t, op === 'pickup')
      break
    case 'expand':
      if (f.expanded || f.coins < 500 || level(f.xp) < 2)
        return 'Requer nível 2 e 500 moedas'
      f.coins -= 500
      f.expanded = true
      break
    case 'sell':
      error = sell(f, id, qty)
      break
    case 'make':
      error = produce(f, id, t)
      break
    case 'feed':
      error = feed(f, t)
      break
    case 'collect':
      if (!f.job || f.job.at > t) return 'Produção incompleta'
      f.stock[f.job.id]++
      f.job = null
      f.xp += 10
      break
    case 'eggs':
      if (!f.eggs || f.eggs > t) return 'Aguarde os ovos'
      f.stock[30] += 3
      f.eggs = 0
      f.xp += 9
      break
    case 'deliver':
      error = deliver(f)
      break
    default:
      return 'Comando inválido'
  }
  if (error) return error
  f.rev++
}
