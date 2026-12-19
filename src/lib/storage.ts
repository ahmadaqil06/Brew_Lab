import { useEffect, useState } from 'react'

const PREFIX = 'v60lab:'

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full or unavailable */
  }
}

export function usePersistent<T>(key: string, fallback: T | (() => T)) {
  const [v, setV] = useState<T>(() => load(key, typeof fallback === 'function' ? (fallback as () => T)() : fallback))
  useEffect(() => save(key, v), [key, v])
  return [v, setV] as const
}

export function exportAll(): string {
  const out: Record<string, unknown> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k) || 'null')
  }
  return JSON.stringify({ app: 'V60 Brew Lab', version: 1, exportedAt: new Date().toISOString(), data: out }, null, 2)
}

export function importAll(json: string) {
  const parsed = JSON.parse(json)
  if (!parsed || parsed.app !== 'V60 Brew Lab' || typeof parsed.data !== 'object') throw new Error('File bukan backup V60 Brew Lab')
  for (const [k, v] of Object.entries(parsed.data)) localStorage.setItem(PREFIX + k, JSON.stringify(v))
}

/* Tiny IndexedDB key/value for large blobs (user's own flavor wheel image) */
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open('v60lab', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('kv')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
export async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await idb()
  return new Promise((res, rej) => {
    const q = db.transaction('kv').objectStore('kv').get(key)
    q.onsuccess = () => res(q.result as T)
    q.onerror = () => rej(q.error)
  })
}
export async function idbSet(key: string, value: unknown) {
  const db = await idb()
  return new Promise<void>((res, rej) => {
    const t = db.transaction('kv', 'readwrite')
    if (value === undefined) t.objectStore('kv').delete(key)
    else t.objectStore('kv').put(value, key)
    t.oncomplete = () => res()
    t.onerror = () => rej(t.error)
  })
}
