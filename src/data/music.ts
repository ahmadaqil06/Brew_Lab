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
      { id: 'w1', title: 'Los Dioses Hablan', artist: 'Ancestros', note: 'Belum ada di Spotify, pakai link YouTube atau tempel link sendiri' },
      { id: 'w2', title: 'The Rest Is Noise', artist: 'Jamie xx', spotifyId: '7JjzVELpOxqsKP4jNcZXlA' },
      { id: 'w3', title: 'Pain', artist: 'De La Soul', spotifyId: '2aaMrAxsMbLjdvvNTb8eA7', note: 'feat. Snoop Dogg' },
      { id: 'w4', title: "Urumbaby'ingwe", artist: 'Cécile Kayirebwa', spotifyId: '4gAst7ruUO1OBjrh81kQZe', note: 'Ejaan di platform: "Urubamby\'Ingwe"' },
    ],
  },
  {
    id: 'calm', name: 'Calm Brewing', mood: 'Calm Brewing', description: 'Tempo pelan untuk ritual pagi.',
    tracks: [
      { id: 'c1', title: 'Aruarian Dance', artist: 'Nujabes', spotifyId: '4sUTagdmyuyAxd7RvbygpQ' },
      { id: 'c2', title: 'White Gloves', artist: 'Khruangbin', spotifyId: '7g18n5nxV5ep8ugBR3BmHD' },
      { id: 'c3', title: 'Kerala', artist: 'Bonobo', spotifyId: '5DAjrJqXqYtgr67pVhmUeR' },
      { id: 'c4', title: 'Awake', artist: 'Tycho', spotifyId: '5MhMXTuVODDF234VDvSxQx' },
    ],
  },
  {
    id: 'focus', name: 'Focus & Precision', mood: 'Focus & Precision', description: 'Minim lirik, cocok saat menimbang dan menghitung pour.',
    tracks: [
      { id: 'f1', title: 'Says', artist: 'Nils Frahm', spotifyId: '5626KdflSKfeDK7RJQfSrE' },
      { id: 'f2', title: 'Saman', artist: 'Ólafur Arnalds', spotifyId: '5RqKo9P4DLA0bVyY70cWkr' },
      { id: 'f3', title: 'An Ending (Ascent)', artist: 'Brian Eno', spotifyId: '1vgSaC0BPlL6LEm4Xsx59J' },
      { id: 'f4', title: 'Immunity', artist: 'Jon Hopkins', spotifyId: '1WOxGNutRwrbik8BA5f2AY' },
    ],
  },
  {
    id: 'jazz', name: 'Jazz / Soul', mood: 'Jazz / Soul', description: 'Hangat, analog, cocok untuk slow bar.',
    tracks: [
      { id: 'j1', title: 'So What', artist: 'Miles Davis', spotifyId: '3Cwhf9hf89L8qIRy0T6GFv' },
      { id: 'j2', title: 'Peace Piece', artist: 'Bill Evans', spotifyId: '58yFroDNbzHpYzvicaC0de' },
      { id: 'j3', title: 'Feeling Good', artist: 'Nina Simone', spotifyId: '6Rqn2GFlmvmV4w9Ala0I1e' },
      { id: 'j4', title: 'On & On', artist: 'Erykah Badu', spotifyId: '0tNuJpBgtE65diL6Q8Q7fI' },
    ],
  },
  {
    id: 'ambient', name: 'Ambient', mood: 'Ambient', description: 'Lapisan suara tenang untuk cold brew dan sesi panjang.',
    tracks: [
      { id: 'a1', title: '1/1', artist: 'Brian Eno', spotifyId: '3bCmDqflFBHijgJfvtqev5' },
      { id: 'a2', title: 'First Light', artist: 'Harold Budd & Brian Eno', spotifyId: '0r4FEHukFd50r43uTuYmHY' },
      { id: 'a3', title: 'Water Copy', artist: 'Hiroshi Yoshimura', spotifyId: '48MPwRtt4PRuC0gUZgkI48' },
      { id: 'a4', title: 'dlp 1.1', artist: 'William Basinski', spotifyId: '31FiS1jMI38kYfC8ey358W' },
    ],
  },
  {
    id: 'world', name: 'World Music', mood: 'World Music', description: 'Dari asal kopi dan sekitarnya.',
    tracks: [
      { id: 'o1', title: 'Yègellé Tezeta', artist: 'Mulatu Astatke', spotifyId: '7k3YrlUP1DxGe802jjuT1L' },
      { id: 'o2', title: 'Diaraby', artist: 'Ali Farka Touré', spotifyId: '3N6XFwm2WSk1HihHouqB5L' },
      { id: 'o3', title: 'Sodade', artist: 'Cesária Évora', spotifyId: '7xzMrUmlooPa1Fmp88hlYc' },
      { id: 'o4', title: 'Cler Achel', artist: 'Tinariwen', spotifyId: '1sXLitmQULzwiWR8D38Ekw' },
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
