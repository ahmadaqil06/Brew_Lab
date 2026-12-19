/**
 * Share a Sensory Log (+ the recipe used) with another V60 Brew Lab user, without any server:
 * the data is compressed into the link itself (#share/<code>). Whoever opens the link in the app
 * (web or Android) sees the notes and can save them or brew with the recipe.
 */
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate'
import type { Recipe, SensoryLog } from './types'

/** Public address of the web app. The Android app has no public address of its own, so its links point here.
 *  Draft builds set VITE_SHARE_URL to the draft site. */
export const APP_URL: string = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_SHARE_URL || 'https://v60-brew-lab-two.vercel.app/'

const isNative = () => Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())

/** Web: link to the site the person is on (production, draft or localhost). App: link to APP_URL. */
export function shareBase(): string {
  if (isNative() || typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return APP_URL
  return location.origin + location.pathname
}

/** Accepts a full link from web or app (any host), or just the code; returns the code */
export function extractShareCode(input: string): string | null {
  const t = input.trim()
  const m = t.match(/#share\/([A-Za-z0-9_-]+)/)
  const code = m ? m[1] : /^[A-Za-z0-9_-]{40,}$/.test(t) ? t : null
  return code && decodeShare(code) ? code : null
}

export type SharedRecipe = Omit<Recipe, 'id' | 'builtIn' | 'updatedAt' | 'label'>
export type SharedLog = Omit<SensoryLog, 'id' | 'photo' | 'sample' | 'sharedBy'>

export interface SharePayload {
  v: 1
  from: string
  log: SharedLog
  recipe?: SharedRecipe
}

const b64url = (u8: Uint8Array) => {
  let s = ''
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64url = (s: string) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))
  const u8 = new Uint8Array(b.length)
  for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i)
  return u8
}

export function buildPayload(log: SensoryLog, recipe: Recipe | undefined, from: string): SharePayload {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, photo, sample, sharedBy, ...l } = log
  let r: SharedRecipe | undefined
  if (recipe) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _i, builtIn, updatedAt, label, ...rest } = recipe
    r = rest
  }
  return { v: 1, from: from.trim().slice(0, 40), log: l, recipe: r }
}

export function encodeShare(p: SharePayload): string {
  return b64url(deflateSync(strToU8(JSON.stringify(p)), { level: 9 }))
}

export function decodeShare(code: string): SharePayload | null {
  try {
    const p = JSON.parse(strFromU8(inflateSync(unb64url(code)))) as SharePayload
    if (p?.v !== 1 || !p.log || typeof p.log.coffeeName !== 'string') return null
    return p
  } catch {
    return null
  }
}

export const shareUrl = (code: string) => `${shareBase()}#share/${code}`

/** Short human-readable summary that goes with the link (WhatsApp etc.) */
export function shareText(p: SharePayload): string {
  const l = p.log
  const bean = [l.coffeeName || 'Kopi', [l.origin, l.process].filter(Boolean).join(', ')].filter(Boolean).join(' · ')
  const recipe = `${l.dose} g / ${l.water} g (1:${l.ratio}) · ${l.temp}°C${l.grindSetting ? ` · grind ${l.grindSetting}` : ''}${l.brewTime ? ` · ${l.brewTime}` : ''}`
  const notes = [l.flavor && `Flavor: ${l.flavor}`, l.aroma && `Aroma: ${l.aroma}`].filter(Boolean).join(' | ')
  return [`☕ ${bean}`, `Resep: ${recipe}`, notes, `Buka di V60 Brew Lab untuk lihat skor lengkap & pakai resepnya:`].filter(Boolean).join('\n')
}

/** Ask the server for a short link (…/s/abcd1234). Falls back to the long link when offline or unavailable. */
export async function shortShareUrl(code: string, timeoutMs = 5000): Promise<{ url: string; short: boolean }> {
  const long = shareUrl(code)
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const res = await fetch(`${shareBase()}api/s`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }), signal: ctl.signal })
    if (!res.ok) throw new Error(String(res.status))
    const { url } = (await res.json()) as { url?: string }
    return url && /\/s\/[A-Za-z0-9]{8}$/.test(url) ? { url, short: true } : { url: long, short: false }
  } catch {
    return { url: long, short: false }
  } finally {
    clearTimeout(t)
  }
}

/** Short link id in a pasted text or opened URL (…/s/abcd1234), if any */
export const shortIdIn = (input: string) => input.match(/\/s\/([A-Za-z0-9]{8})(?![A-Za-z0-9])/)?.[1] ?? null

/** Turn a short link id into the share code (asks the server that made it) */
export async function resolveShortId(id: string, input = ''): Promise<string | null> {
  const host = input.match(/https?:\/\/[^/\s]+\//)?.[0]
  for (const base of [host, shareBase(), APP_URL].filter(Boolean) as string[]) {
    try {
      const res = await fetch(`${base}api/s?id=${id}&json=1`)
      if (!res.ok) continue
      const { code } = (await res.json()) as { code?: string }
      if (code && decodeShare(code)) return code
    } catch { /* try next */ }
  }
  return null
}
