import { start, type Farm } from '../systems/farm'
let db: IDBDatabase | undefined
const key = 'harvest-v1'
export async function load() {
  try {
    db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(key, 1)
      req.onupgradeneeded = () => req.result.createObjectStore('saves')
      req.onerror = () => reject(req.error)
      req.onsuccess = () => resolve(req.result)
    })
    const farm = await new Promise<Farm | undefined>((resolve, reject) => {
      const req = db!.transaction('saves').objectStore('saves').get('solo')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    if (farm) return farm
  } catch {
    db = undefined
  }
  try {
    return (
      (JSON.parse(localStorage.getItem(key) || 'null') as Farm | null) ??
      start(Date.now())
    )
  } catch {
    return start(Date.now())
  }
}
export function save(f: Farm, warn: () => void) {
  const fallback = () => {
    try {
      localStorage.setItem(key, JSON.stringify(f))
    } catch {
      warn()
    }
  }
  if (db) {
    try {
      const tx = db.transaction('saves', 'readwrite')
      tx.onabort = fallback
      tx.objectStore('saves').put(f, 'solo')
    } catch {
      fallback()
    }
  } else fallback()
}
