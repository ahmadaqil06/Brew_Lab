import type { Playlist } from '../lib/types'

/**
 * No audio files are bundled. Tracks play through official Spotify / YouTube embeds when an ID is
 * known (or pasted by the user); otherwise the app shows "Open in Spotify / YouTube" search links.
 */
export const BUILTIN_PLAYLISTS: Playlist[] = [
  {
    id: 'wbc-butler-2016',
    name: 'WBC Inspiration — Lemuel Butler 2016',
    mood: 'World Music',
    description:
      'Terinspirasi musik yang terdokumentasi dipakai Lemuel Butler pada set World Barista Championship 2016. Ini bukan daftar lagu yang paling sering dipakai seluruh peserta WBC.',
    source: 'https://magazine.coffee/blog/1/5450/let-the-music-move-you',
    tracks: [
      { id: 'w1', title: 'Los Dioses Hablan', artist: 'Ancestros' },
      { id: 'w2', title: 'The Rest Is Noise', artist: 'Jamie xx' },
      { id: 'w3', title: 'Pain', artist: 'De La Soul', spotifyId: '2aaMrAxsMbLjdvvNTb8eA7', note: 'feat. Snoop Dogg' },
      { id: 'w4', title: "Urumbaby'ingwe", artist: 'Cécile Kayirebwa', note: 'Ejaan di platform: "Urubamby\'Ingwe"' },
    ],
  },
  {
    id: 'calm', name: 'Calm Brewing', mood: 'Calm Brewing', description: 'Tempo pelan untuk ritual pagi.',
    tracks: [
      { id: 'c1', title: 'Aruarian Dance', artist: 'Nujabes' },
      { id: 'c2', title: 'White Gloves', artist: 'Khruangbin' },
      { id: 'c3', title: 'Kerala', artist: 'Bonobo' },
      { id: 'c4', title: 'Awake', artist: 'Tycho' },
    ],
  },
  {
    id: 'focus', name: 'Focus & Precision', mood: 'Focus & Precision', description: 'Minim lirik, cocok saat menimbang dan menghitung pour.',
    tracks: [
      { id: 'f1', title: 'Says', artist: 'Nils Frahm' },
      { id: 'f2', title: 'Saman', artist: 'Ólafur Arnalds' },
      { id: 'f3', title: 'An Ending (Ascent)', artist: 'Brian Eno' },
      { id: 'f4', title: 'Immunity', artist: 'Jon Hopkins' },
    ],
  },
  {
    id: 'jazz', name: 'Jazz / Soul', mood: 'Jazz / Soul', description: 'Hangat, analog, cocok untuk slow bar.',
    tracks: [
      { id: 'j1', title: 'So What', artist: 'Miles Davis' },
      { id: 'j2', title: 'Peace Piece', artist: 'Bill Evans' },
      { id: 'j3', title: 'Feeling Good', artist: 'Nina Simone' },
      { id: 'j4', title: 'On & On', artist: 'Erykah Badu' },
    ],
  },
  {
    id: 'ambient', name: 'Ambient', mood: 'Ambient', description: 'Lapisan suara tenang untuk cold brew dan sesi panjang.',
    tracks: [
      { id: 'a1', title: '1/1', artist: 'Brian Eno' },
      { id: 'a2', title: 'First Light', artist: 'Harold Budd & Brian Eno' },
      { id: 'a3', title: 'Water Copy', artist: 'Hiroshi Yoshimura' },
      { id: 'a4', title: 'dlp 1.1', artist: 'William Basinski' },
    ],
  },
  {
    id: 'world', name: 'World Music', mood: 'World Music', description: 'Dari asal kopi dan sekitarnya.',
    tracks: [
      { id: 'o1', title: 'Yègellé Tezeta', artist: 'Mulatu Astatke' },
      { id: 'o2', title: 'Diaraby', artist: 'Ali Farka Touré' },
      { id: 'o3', title: 'Sodade', artist: 'Cesária Évora' },
      { id: 'o4', title: 'Cler Achel', artist: 'Tinariwen' },
    ],
  },
]

export const spotifySearch = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}`
export const youtubeSearch = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

/** Accepts a Spotify track URL/URI or a YouTube URL and returns ids */
export function parseMediaLink(input: string): { spotifyId?: string; youtubeId?: string } {
  const s = input.trim()
  const sp = s.match(/spotify(?:\.com\/(?:intl-[a-z]+\/)?track\/|:track:)([A-Za-z0-9]{22})/)
  if (sp) return { spotifyId: sp[1] }
  const yt = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/)
  if (yt) return { youtubeId: yt[1] }
  return {}
}
