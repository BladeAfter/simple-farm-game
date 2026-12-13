import { create } from 'zustand'
import { apply, start, type Action, type Farm } from '../systems/farm'
import { crops, stage, duration } from '../systems/crops'
import { level } from '../systems/economy'
import { save, load } from './storage'
import { sound } from '../systems/audio'
import type { Site } from '../engine/buildings'
import { migrate } from '../systems/ranch'
import { animalPhase, animalRules, type Species } from '../systems/livestock'
import { cloudFarm, cacheCloud, cachedCloud } from './cloud'
import { supabase } from '../integrations/supabase/client'
export type Panel =
  | 'industry'
  | Site
  | 'expand'
  | 'orders'
  | 'seeds'
  | 'settings'
  | 'friends'
  | null
type UI = {
  userId: string
  syncing: boolean
  selectedSpecies: Species | null
  selectedAnimal: string
  feedMode: Species | null
  pasture: boolean
  place: number
  farm: Farm
  tool: 'auto' | 'plant' | 'harvest'
  seed: number
  panel: Panel
  toast: string
  mute: boolean
  room: string
  peers: number
  connecting: boolean
  offset: number
  hour: number
  rain: boolean
  ready: boolean
}
export const useGame = create<UI>(() => ({
  userId: '', syncing: false, selectedSpecies: null, selectedAnimal: '', feedMode: null,
  pasture: false,
  place: 0,
  farm: start(Date.now()),
  tool: 'auto',
  seed: 0,
  panel: null,
  toast: '',
  mute: false,
  room: '',
  peers: 0,
  connecting: false,
  offset: 0,
  hour: 9,
  rain: false,
  ready: false,
}))
export const state = useGame.getState,
  set = useGame.setState
export const now = () => Date.now() + state().offset
export const open = (panel: Panel) => set({ panel, toast: '' })
let timeout = 0
export function say(toast: string) {
  set({ toast })
  clearTimeout(timeout)
  timeout = window.setTimeout(() => set({ toast: '' }), 2200)
}
let solo: Farm,
  socket: WebSocket | null = null
export const events = {
  play: (_i: number, _id: number, _take: boolean) => {},
  focus: (_key?: Site) => {},
  collectAnimal: (_id: string, _product: number) => {},
}
let actionQueue = Promise.resolve()
let authGeneration = 0
async function syncAccount() {
  const generation = ++authGeneration
  if (!navigator.onLine) {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user.id ?? ''
    const cache = userId ? cachedCloud(userId) : null
    if (generation !== authGeneration) return
    if (cache) set({ userId, farm: cache.farm, syncing: false })
    return
  }
  const { data } = await supabase.auth.getUser()
  if (generation !== authGeneration) return
  const userId = data.user?.id ?? ''
  set({ userId, syncing: !!userId })
  if (!userId) { if (solo) set({ farm: solo }); return }
  try {
    const result = await cloudFarm(undefined, solo)
    if (generation !== authGeneration) return
    cacheCloud(userId, result)
    set({ farm: result.farm, offset: result.time - Date.now(), syncing: false })
  } catch (error) {
    set({ syncing: false })
    say(error instanceof Error ? error.message : 'Não foi possível sincronizar')
  }
}
export async function restore() {
  solo = migrate(await load())
  set({ farm: solo, ready: true })
  save(solo, () => say('Sem espaço para salvar'))
  supabase.auth.onAuthStateChange(() => { setTimeout(() => void syncAccount(), 0) })
  void syncAccount()
  window.addEventListener('online', () => void syncAccount())
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state().userId) void syncAccount() })
}
function feedback(a: Action, f: Farm, old: Farm) {
  if (a.op === 'animal-collect' && a.animal) {
    const animal = old.animals?.find((animal) => animal.id === a.animal)
    if (animal) {
      events.collectAnimal(animal.id, animalRules[animal.species].product)
      sound(2, true, state().mute)
    }
    return
  }
  if (a.op === 'animal-feed') { sound(1, false, state().mute); return }
  if (a.op === 'upgrade') {
    open(null)
    events.focus('silo')
    say('Silo ampliado • Nível ' + f.silo)
    return
  }
  const take = a.op === 'harvest'
  if ((take || a.op === 'plant') && a.index != null) {
    const id = take ? old.plots[a.index]?.id : a.id
    if (id != null) {
      events.play(a.index, id, take)
      sound(id, take, state().mute)
    }
  } else if (a.op === 'sell' || a.op === 'deliver')
    say('+' + (f.coins - old.coins) + ' moedas')
  else if (a.op === 'expand') {
    open(null)
    say('12 novos terrenos liberados!')
  } else
    say(
      a.op === 'make' || a.op === 'work'
        ? 'Produção iniciada'
        : a.op === 'feed'
          ? 'Galinhas alimentadas'
          : 'Produtos guardados',
    )
  if (level(old.xp) < level(f.xp))
    say('Você alcançou o nível ' + level(f.xp) + '!')
}
export function act(a: Action) {
  const { farm, room, ready } = state()
  if (!ready) return
  if (state().userId) {
    const userId = state().userId
    actionQueue = actionQueue.then(async () => {
      if (!navigator.onLine) { say('Sem conexão • Sua produção continua; reconecte para alimentar ou recolher'); return }
      if (state().userId !== userId) return
      set({ syncing: true })
      const old = state().farm
      try {
        const result = await cloudFarm(a)
        if (state().userId !== userId) return
        cacheCloud(userId, result)
        set({ farm: result.farm, offset: result.time - Date.now() })
        if (result.error) say(result.error)
        else feedback(a, result.farm, old)
      } catch (error) { say(error instanceof Error ? error.message : 'Não foi possível salvar') }
      finally { set({ syncing: false }) }
    })
    return
  }
  if (room) {
    if (socket?.readyState === 1) socket.send(JSON.stringify(a))
    return
  }
  const f = structuredClone(farm),
    err = apply(f, a, now())
  if (err) return say(err)
  solo = f
  set({ farm: f })
  save(f, () => say('Não foi possível salvar'))
  feedback(a, f, farm)
}
export function interactAnimal(id: string, sweep = false) {
  const animal = state().farm.animals?.find((a) => a.id === id)
  if (!animal) return
  const phase = animalPhase(animal, now())
  if (phase === 'ready') { act({ op: 'animal-collect', animal: id }); return }
  if (state().feedMode === animal.species && phase === 'hungry') { act({ op: 'animal-feed', animal: id }); return }
  if (!sweep) set({ selectedSpecies: animal.species, selectedAnimal: id, panel: null })
}
export function touch(i: number) {
  const { farm, tool, seed } = state(),
    p = farm.plots[i]
  if (i >= 24 && !farm.expanded) {
    open('expand')
    return
  }
  if (!p) {
    if (tool === 'auto') open('seeds')
    if (tool === 'plant') act({ op: 'plant', index: i, id: seed })
    return
  }
  if (tool === 'plant') return
  if (stage(p, now()) === 6) act({ op: 'harvest', index: i })
  else
    say(
      crops[p.id].name +
        ' • ' +
        duration((p.at - now()) / 1000 + crops[p.id].seconds),
    )
}
export function leave() {
  const s = socket
  socket = null
  s?.close()
  set({ farm: solo, room: '', peers: 0, connecting: false, offset: 0 })
}
export function join(code: string) {
  if (!/^([a-f0-9]{16})?$/.test(code)) return say('Código inválido')
  if (!['http:', 'https:'].includes(location.protocol))
    return say('Abra o jogo pelo servidor para jogar em grupo')
  leave()
  set({ connecting: true })
  const conn = (socket = new WebSocket(
    (location.protocol === 'https:' ? 'wss://' : 'ws://') +
      location.host +
      '/room/' +
      (code || 'new'),
  ))
  const timer = setTimeout(() => {
    if (socket === conn && state().connecting) conn.close()
  }, 8000)
  conn.onmessage = (e) => {
    if (socket !== conn) return
    const m = JSON.parse(e.data)
    if (m.error) return say(m.error)
    if (m.peers) set({ peers: m.peers })
    if (!m.farm) return
    clearTimeout(timer)
    const old = state().farm
    set({
      farm: migrate(m.farm),
      connecting: false,
      room: m.room,
      offset: m.time - Date.now(),
    })
    if (m.action) feedback(m.action, m.farm, old)
    else say('Fazenda compartilhada conectada')
  }
  conn.onclose = () => {
    clearTimeout(timer)
    if (socket !== conn) return
    leave()
    say('Sala indisponível • Voltou ao modo solo')
  }
}
