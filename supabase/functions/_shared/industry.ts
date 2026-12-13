import { recipes } from './ranch.ts'
export type Batch = { key: number; recipe: number; startedAt: number; readyAt: number }
export type IndustryFarm = { queues?: Record<string, Batch[]>; stock: number[]; rev: number }
export const QUEUE_LIMIT = 5
export function industryAction(f: IndustryFarm, recipe: number, collect: boolean, time: number) {
  const rule = recipes[recipe]
  if (!Number.isInteger(recipe) || !rule || rule.place < 3) return 'Receita industrial inválida'
  f.queues ??= { '3': [], '4': [] }
  const queue = f.queues[String(rule.place)] ??= []
  if (collect) {
    const batch = queue.find((b) => b.recipe === recipe && b.readyAt <= time)
    if (!batch) return 'Produção incompleta'
    f.stock[31 + recipe] = (f.stock[31 + recipe] || 0) + rule.qty
    queue.splice(queue.indexOf(batch), 1)
  } else {
    if (queue.length >= QUEUE_LIMIT) return 'Fila cheia'
    if (rule.inputs.some(([id, qty]) => !(f.stock[id] >= qty))) return 'Faltam ingredientes'
    for (const [id, qty] of rule.inputs) f.stock[id] -= qty
    const startedAt = Math.max(time, queue.at(-1)?.readyAt ?? time)
    queue.push({ key: f.rev, recipe, startedAt, readyAt: startedAt + rule.time * 1000 })
  }
}