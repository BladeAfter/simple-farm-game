import { create } from 'zustand'
export const profiles = [
  {
    name: 'Leve',
    fps: 24,
    ratio: 0.78,
    info: '24 FPS • Sem sombras dinâmicas e reflexos',
  },
  {
    name: 'Médio',
    fps: 30,
    ratio: 1.1,
    info: '30 FPS • Sombras e vegetação reduzida',
  },
  {
    name: 'Alto',
    fps: 60,
    ratio: 1.6,
    info: '60 FPS • Reflexos, sombras e vegetação completa',
  },
]
function initial() {
  try {
    const value = localStorage.getItem('hk-quality')
    if (value && ['0', '1', '2'].includes(value)) return Number(value)
  } catch {}
  return innerWidth < 800 ||
    navigator.maxTouchPoints > 0 ||
    location.hash.includes('tgWebApp')
    ? 0
    : 1
}
export const quality = create(() => ({ level: initial() }))
export function selectQuality(level: number) {
  quality.setState({ level })
  try {
    localStorage.setItem('hk-quality', String(level))
  } catch {}
}
