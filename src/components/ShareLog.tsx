import { Check, ClipboardPaste, Copy, Inbox, Share2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { buildPayload, encodeShare, extractShareCode, resolveShortId, shareText, shortIdIn, shortShareUrl } from '../lib/share'
import type { Recipe, SensoryLog } from '../lib/types'
import { useStore } from '../store'
import { Button, Modal, TextField } from './ui'

const isNative = () => Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())

/** Find the recipe a log was brewed with (same method + name), if it still exists */
export function recipeForLog(recipes: Recipe[], log: SensoryLog) {
  return recipes.find((r) => r.methodId === log.methodId && r.name === log.recipeName)
}

export function ShareLogButton({ log }: { log: SensoryLog }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="rounded-lg p-1.5 text-muted hover:bg-line/40" onClick={() => setOpen(true)} aria-label="Bagikan" title="Bagikan ke teman"><Share2 size={15} /></button>
      {open && <ShareDialog log={log} onClose={() => setOpen(false)} />}
    </>
  )
}

function ShareDialog({ log, onClose }: { log: SensoryLog; onClose: () => void }) {
  const { recipes, shareName, setShareName } = useStore()
  const recipe = recipeForLog(recipes, log)
  const [withRecipe, setWithRecipe] = useState(true)
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState('')

  const { code, text } = useMemo(() => {
    const p = buildPayload(log, withRecipe ? recipe : undefined, shareName)
    return { code: encodeShare(p), text: shareText(p) }
  }, [log, recipe, withRecipe, shareName])
  const [link, setLink] = useState<{ code: string; url: string; short: boolean } | null>(null)
  useEffect(() => {
    let alive = true
    const t = setTimeout(() => { shortShareUrl(code).then((r) => alive && setLink({ code, ...r })) }, 400)
    return () => { alive = false; clearTimeout(t) }
  }, [code])
  const ready = link?.code === code
  const url = ready ? link!.url : ''

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setStatus('Tidak bisa menyalin otomatis. Tekan lama link di bawah untuk menyalin.')
    }
  }

  const share = async () => {
    setStatus('')
    try {
      if (isNative()) {
        const { Share } = await import('@capacitor/share')
        await Share.share({ title: `Catatan kopi: ${log.coffeeName}`, text, url, dialogTitle: 'Bagikan ke teman' })
      } else if (navigator.share) {
        await navigator.share({ title: `Catatan kopi: ${log.coffeeName}`, text, url })
      } else {
        await copy()
        setStatus('Link sudah disalin. Tempel di WhatsApp atau chat lain.')
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') await copy()
    }
  }

  return (
    <Modal open onClose={onClose} title="Bagikan ke teman">
      <p className="mb-3 text-sm text-muted">
        Temanmu bisa melihat catatan rasa “{log.coffeeName || 'kopi ini'}”{recipe ? ' dan resep seduhnya' : ''}, lalu menyimpannya atau langsung menyeduh dengan resep yang sama di V60 Brew Lab.
      </p>
      <TextField label="Nama kamu (ditampilkan ke teman)" value={shareName} onChange={setShareName} placeholder="mis. Aqil" />
      <div className="mt-3 rounded-xl bg-white/60 p-3 text-sm">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Yang ikut dibagikan</div>
        <ul className="space-y-1 text-[13px]">
          <li>✓ Info kopi: nama, origin, variety, proses, roast</li>
          <li>✓ Skor rasa, flavor & aroma notes, catatan</li>
          <li>✓ Dose, air, ratio, suhu, grind, waktu seduh</li>
          {recipe ? (
            <li>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={withRecipe} onChange={(e) => setWithRecipe(e.target.checked)} />
                Resep lengkap “{recipe.name}” (tahap tuang &amp; bloom)
              </label>
            </li>
          ) : (
            <li className="text-muted">Resep lengkap tidak ditemukan (mungkin sudah dihapus), teman tetap dapat takarannya.</li>
          )}
          <li className="text-muted">✗ Foto kemasan tidak ikut (agar link tetap pendek)</li>
        </ul>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-muted">Data ada di dalam link itu sendiri, tidak disimpan di server. Siapa pun yang memegang link bisa membukanya, jadi kirim ke teman yang kamu tuju saja.</p>
      <div className="mt-3 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
        <span className="text-muted">Link: </span>
        {ready ? <span className="break-all font-medium text-espresso">{url}</span> : <span className="text-muted">menyiapkan link pendek…</span>}
      </div>
      {status && <p className="mt-2 text-xs text-sage-dark">{status}</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={copy} disabled={!ready}>{copied ? <><Check size={15} />Tersalin</> : <><Copy size={15} />Salin link</>}</Button>
        <Button variant="primary" onClick={share} disabled={!ready}><Share2 size={15} />Bagikan…</Button>
      </div>
    </Modal>
  )
}

/** Paste a link a friend sent (from the web or the app) and open it here */
export function OpenSharedLinkButton() {
  const { navigate } = useStore()
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const longCode = extractShareCode(value)
  const shortId = longCode ? null : shortIdIn(value)
  const [resolving, setResolving] = useState(false)
  const [failed, setFailed] = useState(false)
  const valid = Boolean(longCode || shortId)
  const openIt = async () => {
    if (longCode) { setOpen(false); navigate('share', longCode); return }
    if (!shortId) return
    setResolving(true); setFailed(false)
    const c = await resolveShortId(shortId, value)
    setResolving(false)
    if (c) { setOpen(false); navigate('share', c) } else setFailed(true)
  }
  const pasteFromClipboard = async () => {
    try { setValue(await navigator.clipboard.readText()) } catch { /* clipboard blocked: user pastes manually */ }
  }
  return (
    <>
      <Button variant="outline" onClick={() => { setValue(''); setOpen(true) }}><Inbox size={15} />Link dari teman</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Buka link dari teman">
        <p className="mb-3 text-sm text-muted">Tempel link yang dikirim temanmu, dari aplikasi Android maupun dari web. Catatan dan resepnya akan terbuka di sini.</p>
        <TextField label="Link" value={value} onChange={setValue} placeholder="https://…#share/…" />
        <div className="mt-2 text-xs">
          {value && (failed ? <span className="text-terracotta">Link tidak ditemukan atau internet tidak tersedia.</span> : valid ? <span className="text-sage-dark">✓ Link valid</span> : <span className="text-terracotta">Link belum dikenali. Pastikan tersalin utuh.</span>)}
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={pasteFromClipboard}><ClipboardPaste size={15} />Tempel</Button>
          <Button variant="primary" disabled={!valid || resolving} onClick={openIt}>{resolving ? 'Membuka…' : 'Buka'}</Button>
        </div>
      </Modal>
    </>
  )
}
