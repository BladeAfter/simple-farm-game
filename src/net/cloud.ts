import { supabase } from '../integrations/supabase/client'
import type { Action, Farm } from '../systems/farm'
export type CloudResult = { farm: Farm; time: number; error?: string }
export function cacheCloud(userId: string, result: CloudResult) {
  try { localStorage.setItem('harvest-cloud-' + userId, JSON.stringify(result)) } catch { /* Cloud remains authoritative. */ }
}
export function cachedCloud(userId: string): CloudResult | null {
  try { return JSON.parse(localStorage.getItem('harvest-cloud-' + userId) || 'null') } catch { return null }
}
export async function cloudFarm(action?: Action, backup?: Farm): Promise<CloudResult> {
  const { data, error } = await supabase.functions.invoke('farm-action', {
    body: { action, backup },
  })
  if (error) throw new Error('Não foi possível sincronizar a fazenda')
  if (!data?.farm) throw new Error(data?.error || 'Entre para salvar sua fazenda')
  return data as CloudResult
}