import { Check, ExternalLink, Link2, ListMusic, Play, Plus, Timer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { parseMediaLink } from '../data/music'
import { uid } from '../lib/calc'
import type { Playlist, Track } from '../lib/types'
import { OpenLinks } from '../components/MusicDock'
import { Button, Card, H2, Modal, Note, SectionTitle, TextField, cx } from '../components/ui'
import { useStore } from '../store'

const MOODS = ['Semua', 'Calm Brewing', 'Focus & Precision', 'Jazz / Soul', 'Ambient', 'World Music']

export function MusicPage() {
  const { playlists, activePlaylistId, setActivePlaylistId, setMusicDockOpen, requestPlay, setTrackIndex, setTrackOverrides, setCustomPlaylists, navigate } = useStore()
  const [mood, setMood] = useState('Semua')
  const [linkFor, setLinkFor] = useState<{ pl: Playlist; t: Track } | null>(null)
  const [link, setLink] = useState('')
  const [newPl, setNewPl] = useState(false)
  const [plName, setPlName] = useState('')
  const [addTo, setAddTo] = useState<Playlist | null>(null)
  const [tTitle, setTTitle] = useState('')
  const [tArtist, setTArtist] = useState('')
  const [tLink, setTLink] = useState('')

  const shown = playlists.filter((p) => mood === 'Semua' || p.mood === mood)
  const active = playlists.find((p) => p.id === activePlaylistId)

  const playAt = (pl: Playlist, i: number) => {
    setActivePlaylistId(pl.id)
    setTrackIndex(i)
    setMusicDockOpen(true)
    requestPlay()
  }

  const parsed = parseMediaLink(link)

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Brewing atmosphere" title="Music Session">
        {active && (
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => playAt(active, 0)}><Play size={15} />Play Music</Button>
            <Button variant="soft" onClick={() => navigate('timer')}><Timer size={15} />Start Brewing with Music</Button>
          </div>
        )}
      </SectionTitle>

      <Note>
        Tidak ada file MP3 di aplikasi ini. Lagu diputar lewat embed resmi Spotify/YouTube bila link tersedia; jika tidak, gunakan tombol “Open in Spotify / YouTube”. Musik tidak diputar otomatis: tekan <b>Play Music</b>, atau pilih playlist lalu gunakan <b>Start Brewing with Music</b> di Timer. Embed Spotify tanpa login biasanya hanya memutar preview 30 detik.
      </Note>

      <div className="scrollbar-none my-5 flex gap-1.5 overflow-x-auto">
        {MOODS.map((m) => (
          <button key={m} onClick={() => setMood(m)} className={cx('shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition', m === mood ? 'bg-espresso text-cream' : 'bg-line/50 text-muted hover:bg-line')}>{m}</button>
        ))}
        <button onClick={() => { setPlName(''); setNewPl(true) }} className="flex shrink-0 items-center gap-1 rounded-full border border-dashed border-line px-4 py-1.5 text-sm font-semibold text-muted hover:border-sage hover:text-sage-dark"><Plus size={14} />Playlist baru</button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {shown.map((pl) => {
          const isActive = pl.id === activePlaylistId
          return (
            <Card key={pl.id} className={cx('p-5 transition', isActive && 'ring-2 ring-sage')}>
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-cream" style={{ background: pl.id.startsWith('wbc') ? '#3B2A20' : '#56704F' }}><ListMusic size={26} /></div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">{pl.mood}</div>
                  <H2 className="leading-tight">{pl.name}</H2>
                  <p className="mt-1 text-xs text-muted">{pl.description}</p>
                  {pl.source && <a className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-sage-dark hover:underline" href={pl.source} target="_blank" rel="noreferrer"><ExternalLink size={11} />Sumber: Barista Magazine</a>}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant={isActive ? 'soft' : 'outline'} onClick={() => setActivePlaylistId(pl.id)}>{isActive ? <><Check size={15} />Playlist aktif</> : 'Pilih playlist'}</Button>
                <Button variant="primary" onClick={() => playAt(pl, 0)}><Play size={15} />Play Music</Button>
                {pl.custom && (
                  <>
                    <Button variant="ghost" onClick={() => { setAddTo(pl); setTTitle(''); setTArtist(''); setTLink('') }}><Plus size={15} />Lagu</Button>
                    <Button variant="danger" onClick={() => setCustomPlaylists((ps) => ps.filter((x) => x.id !== pl.id))}><Trash2 size={15} /></Button>
                  </>
                )}
              </div>
              <ol className="mt-4 divide-y divide-line/60">
                {pl.tracks.map((t, i) => (
                  <li key={t.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5">
                    <span className="tabular w-5 text-xs text-muted">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{t.title}</div>
                      <div className="truncate text-xs text-muted">{t.artist}{t.note ? ` · ${t.note}` : ''}</div>
                    </div>
                    <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-semibold', t.spotifyId || t.youtubeId ? 'bg-sage-soft text-sage-dark' : 'bg-line/60 text-muted')}>{t.spotifyId ? 'Spotify embed' : t.youtubeId ? 'YouTube embed' : 'Link only'}</span>
                    <button className="rounded-lg p-1.5 text-muted hover:bg-line/50" title="Tempel link Spotify/YouTube" onClick={() => { setLinkFor({ pl, t }); setLink('') }}><Link2 size={15} /></button>
                    <button className="rounded-lg p-1.5 text-espresso hover:bg-line/50" title="Putar" onClick={() => playAt(pl, i)}><Play size={15} /></button>
                    <div className="w-full pl-8"><OpenLinks track={t} small /></div>
                  </li>
                ))}
              </ol>
            </Card>
          )
        })}
      </div>

      <Modal open={!!linkFor} onClose={() => setLinkFor(null)} title="Tempel link lagu">
        <p className="mb-3 text-sm text-muted">Tempel link track Spotify (open.spotify.com/track/…) atau YouTube resmi untuk “{linkFor?.t.title}”. Link disimpan di perangkat ini.</p>
        <TextField label="Link" value={link} onChange={setLink} placeholder="https://open.spotify.com/track/…" />
        <div className="mt-2 text-xs">{link && (parsed.spotifyId ? <span className="text-sage-dark">✓ Spotify track terdeteksi</span> : parsed.youtubeId ? <span className="text-sage-dark">✓ YouTube video terdeteksi</span> : <span className="text-terracotta">Link belum dikenali</span>)}</div>
        <div className="mt-5 flex justify-between gap-2">
          <Button variant="danger" onClick={() => { if (linkFor) setTrackOverrides((o) => { const n = { ...o }; n[`${linkFor.pl.id}:${linkFor.t.id}`] = { spotifyId: undefined, youtubeId: undefined }; return n }); setLinkFor(null) }}>Hapus link</Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setLinkFor(null)}>Batal</Button>
            <Button variant="primary" disabled={!parsed.spotifyId && !parsed.youtubeId} onClick={() => { if (linkFor) setTrackOverrides((o) => ({ ...o, [`${linkFor.pl.id}:${linkFor.t.id}`]: { spotifyId: parsed.spotifyId, youtubeId: parsed.youtubeId } })); setLinkFor(null) }}>Simpan</Button>
          </div>
        </div>
      </Modal>

      <Modal open={newPl} onClose={() => setNewPl(false)} title="Playlist baru">
        <TextField label="Nama playlist" value={plName} onChange={setPlName} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {MOODS.slice(1).map((m) => <button key={m} onClick={() => setMood(m)} className={cx('rounded-full px-3 py-1 text-xs font-semibold', mood === m ? 'bg-espresso text-cream' : 'bg-line/50 text-muted')}>{m}</button>)}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setNewPl(false)}>Batal</Button>
          <Button variant="primary" disabled={!plName.trim()} onClick={() => { setCustomPlaylists((ps) => [...ps, { id: uid(), name: plName.trim(), mood: mood === 'Semua' ? 'Calm Brewing' : mood, description: 'Playlist pribadi', tracks: [], custom: true }]); setNewPl(false) }}>Buat</Button>
        </div>
      </Modal>

      <Modal open={!!addTo} onClose={() => setAddTo(null)} title={`Tambah lagu ke ${addTo?.name ?? ''}`}>
        <div className="space-y-3">
          <TextField label="Judul" value={tTitle} onChange={setTTitle} />
          <TextField label="Artis" value={tArtist} onChange={setTArtist} />
          <TextField label="Link Spotify/YouTube (opsional)" value={tLink} onChange={setTLink} />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setAddTo(null)}>Batal</Button>
          <Button variant="primary" disabled={!tTitle.trim()} onClick={() => { const t: Track = { id: uid(), title: tTitle.trim(), artist: tArtist.trim(), ...parseMediaLink(tLink) }; setCustomPlaylists((ps) => ps.map((p) => (p.id === addTo!.id ? { ...p, tracks: [...p.tracks, t] } : p))); setAddTo(null) }}>Tambah</Button>
        </div>
      </Modal>
    </div>
  )
}
