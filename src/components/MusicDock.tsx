/* eslint-disable @typescript-eslint/no-explicit-any */
import { ChevronDown, ChevronUp, ExternalLink, Music2, Pause, Play, SkipBack, SkipForward, Volume2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { spotifySearch, youtubeSearch } from '../data/music'
import { fmtTime } from '../lib/calc'
import type { Track } from '../lib/types'
import { useStore } from '../store'
import { cx } from './ui'

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: any) => void
    onYouTubeIframeAPIReady?: () => void
    YT?: any
  }
}

let spotifyApi: Promise<any> | null = null
function loadSpotify(): Promise<any> {
  if (spotifyApi) return spotifyApi
  spotifyApi = new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error('timeout')), 9000)
    window.onSpotifyIframeApiReady = (api) => { clearTimeout(timer); res(api) }
    const s = document.createElement('script')
    s.src = 'https://open.spotify.com/embed/iframe-api/v1'
    s.async = true
    s.onerror = () => { clearTimeout(timer); rej(new Error('blocked')) }
    document.body.appendChild(s)
  })
  spotifyApi.catch(() => { spotifyApi = null })
  return spotifyApi
}

let ytApi: Promise<any> | null = null
function loadYouTube(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (ytApi) return ytApi
  ytApi = new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error('timeout')), 9000)
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); res(window.YT) }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    s.onerror = () => { clearTimeout(timer); rej(new Error('blocked')) }
    document.body.appendChild(s)
  })
  ytApi.catch(() => { ytApi = null })
  return ytApi
}

type Engine = 'spotify' | 'youtube' | 'none'
const engineFor = (t?: Track): Engine => (t?.spotifyId ? 'spotify' : t?.youtubeId ? 'youtube' : 'none')

export function OpenLinks({ track, small }: { track: Track; small?: boolean }) {
  const q = `${track.artist} ${track.title}`
  const cls = cx('inline-flex items-center gap-1 rounded-lg font-semibold transition', small ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs')
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <a className={cx(cls, 'bg-[#1DB954]/15 text-[#147a38] hover:bg-[#1DB954]/25')} href={track.spotifyId ? `https://open.spotify.com/track/${track.spotifyId}` : spotifySearch(q)} target="_blank" rel="noreferrer">
        <ExternalLink size={12} />Open in Spotify
      </a>
      <a className={cx(cls, 'bg-[#FF0000]/10 text-[#b3261e] hover:bg-[#FF0000]/20')} href={track.youtubeId ? `https://www.youtube.com/watch?v=${track.youtubeId}` : youtubeSearch(q)} target="_blank" rel="noreferrer">
        <ExternalLink size={12} />Open in YouTube
      </a>
    </span>
  )
}

export function MusicDock() {
  const { playlists, activePlaylistId, musicDockOpen, setMusicDockOpen, playRequest, trackIndex: index, setTrackIndex: setIndex } = useStore()
  const playlist = playlists.find((p) => p.id === activePlaylistId)
  const [expanded, setExpanded] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  const [dur, setDur] = useState(0)
  const [volume, setVolume] = useState(70)
  const [apiFailed, setApiFailed] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const host = useRef<HTMLDivElement>(null)
  const ctrl = useRef<{ engine: Engine; obj: any } | null>(null)
  const track = playlist?.tracks[Math.min(index, (playlist?.tracks.length ?? 1) - 1)]
  const engine = engineFor(track)
  const pendingPlay = useRef(false)

  // (Re)build player when the track/engine changes
  useEffect(() => {
    if (!musicDockOpen || !track || !host.current) return
    setPos(0); setDur(0); setPlaying(false); setApiFailed(false)
    const el = host.current
    if (engine === 'none') {
      try { ctrl.current?.obj?.destroy?.() } catch { /* */ }
      ctrl.current = null
      el.innerHTML = ''
      return
    }
    // Reuse spotify controller if possible
    if (engine === 'spotify' && ctrl.current?.engine === 'spotify') {
      ctrl.current.obj.loadUri(`spotify:track:${track.spotifyId}`)
      if (pendingPlay.current) setTimeout(() => ctrl.current?.obj.play(), 600)
      return
    }
    try { ctrl.current?.obj?.destroy?.() } catch { /* */ }
    ctrl.current = null
    el.innerHTML = ''
    const mount = document.createElement('div')
    el.appendChild(mount)
    let cancelled = false
    let poll: ReturnType<typeof setInterval> | undefined
    if (engine === 'spotify') {
      loadSpotify()
        .then((api) => {
          if (cancelled) return
          api.createController(mount, { uri: `spotify:track:${track.spotifyId}`, width: '100%', height: 80 }, (c: any) => {
            ctrl.current = { engine: 'spotify', obj: c }
            c.addListener('playback_update', (e: any) => {
              setPlaying(!e.data.isPaused)
              setPos(e.data.position / 1000)
              setDur(e.data.duration / 1000)
            })
            if (pendingPlay.current) c.play()
          })
        })
        .catch(() => !cancelled && setApiFailed(true))
    } else {
      loadYouTube()
        .then((YT) => {
          if (cancelled) return
          const p = new YT.Player(mount, {
            videoId: track.youtubeId, height: '120', width: '100%', playerVars: { playsinline: 1, rel: 0 },
            events: {
              onReady: () => { p.setVolume(volume); if (pendingPlay.current) p.playVideo() },
              onStateChange: (e: any) => {
                setPlaying(e.data === 1)
                if (e.data === 0) setIndex((i) => i + 1)
              },
            },
          })
          ctrl.current = { engine: 'youtube', obj: p }
          poll = setInterval(() => {
            try { setPos(p.getCurrentTime?.() ?? 0); setDur(p.getDuration?.() ?? 0) } catch { /* */ }
          }, 500)
        })
        .catch(() => !cancelled && setApiFailed(true))
    }
    return () => { cancelled = true; if (poll) clearInterval(poll) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicDockOpen, track?.id, track?.spotifyId, track?.youtubeId, engine, playlist?.id])

  const play = useCallback(() => {
    pendingPlay.current = true
    const c = ctrl.current
    if (!c) {
      if (engine === 'none') setHint('Lagu ini belum punya link embed. Buka di Spotify/YouTube, atau tempel link di Music Session.')
      return
    }
    if (c.engine === 'spotify') c.obj.play()
    else c.obj.playVideo()
    setTimeout(() => {
      if (!ctrl.current) return
      const st = ctrl.current.engine === 'youtube' ? ctrl.current.obj.getPlayerState?.() : null
      if (ctrl.current.engine === 'youtube' && st !== 1 && st !== 3) setHint('Browser memblokir autoplay. Tekan tombol Play di player.')
    }, 1800)
  }, [engine])

  const pause = () => {
    pendingPlay.current = false
    const c = ctrl.current
    if (!c) return
    if (c.engine === 'spotify') c.obj.pause()
    else c.obj.pauseVideo()
  }

  useEffect(() => {
    if (playRequest > 0 && musicDockOpen) {
      setExpanded(true)
      setTimeout(play, 300)
      setHint('Jika musik tidak mulai otomatis, tekan Play pada player.')
      setTimeout(() => setHint(null), 6000)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playRequest])

  useEffect(() => {
    if (!hint) return
    const t = setTimeout(() => setHint(null), 7000)
    return () => clearTimeout(t)
  }, [hint])

  if (!musicDockOpen || !playlist || !track) return null
  const n = playlist.tracks.length
  const go = (d: number) => setIndex((i) => ((i % n) + d + n) % n)

  return (
    <div className="no-print fixed inset-x-2 bottom-[76px] z-40 mx-auto max-w-xl animate-fade-up md:bottom-4 md:left-auto md:right-4 md:w-[400px]">
      <div className="overflow-hidden rounded-2xl border border-line bg-paper/95 shadow-lift backdrop-blur">
        <div className="flex items-center gap-3 p-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-espresso text-cream"><Music2 size={18} /></div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{track.title}</div>
            <div className="truncate text-xs text-muted">{track.artist} · {playlist.name}</div>
          </div>
          <button className="rounded-lg p-1.5 hover:bg-line/50" onClick={() => go(-1)} aria-label="Previous"><SkipBack size={16} /></button>
          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-cream active:scale-95" onClick={() => (playing ? pause() : play())} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </button>
          <button className="rounded-lg p-1.5 hover:bg-line/50" onClick={() => go(1)} aria-label="Next track"><SkipForward size={16} /></button>
          <button className="rounded-lg p-1.5 hover:bg-line/50" onClick={() => setExpanded(!expanded)} aria-label="Expand">{expanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button>
          <button className="rounded-lg p-1.5 hover:bg-line/50" onClick={() => { pause(); setMusicDockOpen(false) }} aria-label="Tutup player"><X size={16} /></button>
        </div>
        {dur > 0 && (
          <div className="px-3 pb-2">
            <div className="h-1 rounded-full bg-line"><div className="h-1 rounded-full bg-sage-dark transition-[width]" style={{ width: `${Math.min(100, (pos / dur) * 100)}%` }} /></div>
            <div className="tabular mt-0.5 flex justify-between text-[10px] text-muted"><span>{fmtTime(pos)}</span><span>{fmtTime(dur)}</span></div>
          </div>
        )}
        {hint && <div className="mx-3 mb-2 rounded-lg bg-caramel-soft px-3 py-2 text-xs text-roast">{hint}</div>}
        <div className={cx(expanded ? 'block' : 'hidden', 'border-t border-line px-3 pb-3 pt-2')}>
          <div ref={host} className={cx(engine === 'none' || apiFailed ? 'hidden' : 'block', 'overflow-hidden rounded-xl')} />
          {apiFailed && engine === 'spotify' && <iframe title="Spotify" className="w-full rounded-xl" height={80} src={`https://open.spotify.com/embed/track/${track.spotifyId}`} allow="encrypted-media; clipboard-write" loading="lazy" />}
          {apiFailed && engine === 'youtube' && <iframe title="YouTube" className="w-full rounded-xl" height={140} src={`https://www.youtube-nocookie.com/embed/${track.youtubeId}`} allow="encrypted-media" loading="lazy" />}
          {(engine === 'none' || apiFailed) && (
            <p className="mb-2 mt-1 text-xs text-muted">
              {engine === 'none' ? 'Embed belum tersedia untuk lagu ini. Putar lewat platform resmi:' : 'Player kontrol tidak dapat dimuat; gunakan embed di atas atau buka di platform:'}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <OpenLinks track={track} small />
            {engine === 'youtube' && !apiFailed ? (
              <label className="flex items-center gap-1.5 text-xs text-muted">
                <Volume2 size={13} />
                <input type="range" min={0} max={100} value={volume} onChange={(e) => { const v = +e.target.value; setVolume(v); try { ctrl.current?.obj.setVolume(v) } catch { /* */ } }} className="w-20" aria-label="Volume" />
              </label>
            ) : engine === 'spotify' ? (
              <span className="text-[10px] text-muted">Volume diatur dari perangkat</span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
