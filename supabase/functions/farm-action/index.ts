import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { apply, start } from '../_shared/farm.ts'
import { migrate } from '../_shared/ranch.ts'

const ActionSchema = z.object({
  op: z.enum(['upgrade','plant','harvest','sell','make','collect','expand','deliver','animal-feed','animal-collect','enqueue','batch-collect']),
  index: z.number().int().min(0).max(35).optional(),
  id: z.number().int().min(0).max(43).optional(),
  qty: z.number().int().min(1).max(100000).optional(),
  animal: z.string().regex(/^(cow|pig|goat|chicken|sheep)-[0-5]$/).optional(),
}).strict()
const BodySchema = z.object({ action: ActionSchema.optional(), backup: z.record(z.unknown()).optional() }).strict()
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
})
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return response({ error: 'Método inválido' }, 405)
  const url = Deno.env.get('SUPABASE_URL')
  const anon = Deno.env.get('SUPABASE_ANON_KEY')
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const auth = req.headers.get('Authorization')
  if (!url || !anon || !service || !auth?.startsWith('Bearer ')) return response({ error: 'Entre na sua conta' }, 401)
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } })
  const { data: claims, error: authError } = await userClient.auth.getClaims(auth.slice(7))
  const userId = claims?.claims?.sub
  if (authError || !userId) return response({ error: 'Sessão inválida' }, 401)
  try {
    const text = await req.text()
    if (text.length > 100000) return response({ error: 'Pedido muito grande' }, 413)
    const parsed = BodySchema.safeParse(JSON.parse(text))
    if (!parsed.success) return response({ error: 'Comando inválido' }, 400)
    const admin = createClient(url, service)
    const time = Date.now()
    if (parsed.data.backup) {
      // A browser save is retained as an archive, never trusted as spendable inventory.
      const { error } = await admin.from('legacy_farm_backups').upsert({ user_id: userId, snapshot: parsed.data.backup }, { onConflict: 'user_id', ignoreDuplicates: true })
      if (error) throw error
    }
    let { data: saved, error: readError } = await admin.from('farm_saves').select('snapshot,revision').eq('user_id', userId).maybeSingle()
    if (readError) throw readError
    if (!saved) {
      const farm = start(time)
      const { error } = await admin.from('farm_saves').upsert({ user_id: userId, snapshot: farm, revision: 0 }, { onConflict: 'user_id', ignoreDuplicates: true })
      if (error) throw error
      const result = await admin.from('farm_saves').select('snapshot,revision').eq('user_id', userId).single()
      if (result.error) throw result.error
      saved = result.data
    }
    const farm = migrate(saved.snapshot)
    const action = parsed.data.action
    if (action) {
      const error = apply(farm, action, time)
      if (error) return response({ farm, time, error })
    }
    const { data: committed, error: commitError } = await admin.rpc('commit_farm', { p_user_id: userId, p_expected: saved.revision, p_snapshot: farm })
    if (commitError) throw commitError
    if (!committed) {
      const fresh = await admin.from('farm_saves').select('snapshot').eq('user_id', userId).single()
      if (fresh.error) throw fresh.error
      return response({ farm: fresh.data.snapshot, time, error: 'Fazenda atualizada; tente novamente' })
    }
    return response({ farm, time })
  } catch {
    return response({ error: 'Não foi possível salvar a fazenda' }, 500)
  }
})