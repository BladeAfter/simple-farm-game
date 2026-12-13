import { randomBytes } from 'node:crypto'
export function roomKey(url: string) {
  if (url === '/room/new') return randomBytes(8).toString('hex')
  return /^\/room\/([a-f0-9]{16})$/.exec(url)?.[1]
}
export function limiter() {
  let tokens = 50,
    last = Date.now()
  return () => {
    const t = Date.now()
    tokens = Math.min(50, tokens + (t - last) * 0.022)
    last = t
    if (tokens < 1) return false
    tokens--
    return true
  }
}
