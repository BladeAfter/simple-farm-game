import sdk from '@twa-dev/sdk'
let context: AudioContext | undefined
export const telegram = Boolean(sdk.initData)
export function setup() {
  if (telegram) {
    sdk.ready()
    sdk.expand()
    if (sdk.isVersionAtLeast('7.7')) sdk.disableVerticalSwipes()
  }
}
export function unlock() {
  if (window.AudioContext) {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
  }
}
export function sound(id: number, harvest: boolean, mute: boolean) {
  if (telegram && sdk.isVersionAtLeast('6.1'))
    sdk.HapticFeedback.impactOccurred(harvest ? 'medium' : 'light')
  else navigator.vibrate?.(harvest ? 19 : 8)
  const ctx = context
  if (!ctx || mute) return
  for (let i = 0; i < (harvest ? 3 : 1); i++) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + i * 0.053
    osc.type = id % 2 ? 'sine' : 'triangle'
    osc.frequency.value = (harvest ? 377 : 201) * 2 ** ((id + i * 4) / 12)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(0.052, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.21)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.24)
  }
}
