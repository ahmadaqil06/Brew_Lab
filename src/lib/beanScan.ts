/**
 * Offline OCR for coffee bag labels (tesseract.js, files served from ./ocr/).
 * Reads the photo, then guesses Coffee Name, Origin, Variety and Process.
 * Everything runs on the device: no photo leaves the phone.
 */

export interface ScanResult {
  coffeeName: string
  origin: string
  variety: string
  process: string
  roastLevel: string
  rawText: string
  confidence: number
}

type Progress = (pct: number, label: string) => void

/* ---------- dictionaries ---------- */

// [match regex, display value]
const COUNTRIES: [RegExp, string][] = [
  [/\bethiopi[ae]n?\b|\bethiopie\b/i, 'Ethiopia'], [/\bkenya\b/i, 'Kenya'], [/\brwanda\b/i, 'Rwanda'], [/\bburundi\b/i, 'Burundi'],
  [/\btanzania\b/i, 'Tanzania'], [/\buganda\b/i, 'Uganda'], [/\bcongo\b|\bd\.?r\.?c\b/i, 'DR Congo'], [/\byemen\b/i, 'Yemen'],
  [/\bcolombi[ae]\b/i, 'Colombia'], [/\bbrazil\b|\bbrasil\b/i, 'Brazil'], [/\bperu\b/i, 'Peru'], [/\becuador\b/i, 'Ecuador'], [/\bbolivia\b/i, 'Bolivia'],
  [/\bpanama\b/i, 'Panama'], [/\bcosta\s*rica\b/i, 'Costa Rica'], [/\bguatemala\b/i, 'Guatemala'], [/\bhonduras\b/i, 'Honduras'],
  [/\bel\s*salvador\b/i, 'El Salvador'], [/\bnicaragua\b/i, 'Nicaragua'], [/\bmexico\b|\bméxico\b/i, 'Mexico'],
  [/\bjamaica\b/i, 'Jamaica'], [/\bhawai+i?\b|\bkona\b/i, 'Hawaii'], [/\bindonesia\b/i, 'Indonesia'], [/\bpapua\s*new\s*guinea\b|\bpng\b/i, 'Papua New Guinea'],
  [/\bvietnam\b|\bviet\s*nam\b/i, 'Vietnam'], [/\bthailand\b/i, 'Thailand'], [/\bmyanmar\b/i, 'Myanmar'], [/\bindia\b/i, 'India'],
  [/\bchina\b|\byunnan\b/i, 'China'], [/\btaiwan\b/i, 'Taiwan'], [/\bphilippines\b/i, 'Philippines'], [/\blaos\b/i, 'Laos'], [/\btimor\b/i, 'Timor-Leste'],
]

// regions → "Region, Country"
const REGIONS: [RegExp, string][] = [
  // Indonesia
  [/\bgayo\b/i, 'Gayo, Aceh, Indonesia'], [/\baceh\b/i, 'Aceh, Indonesia'], [/\btoraja\b/i, 'Toraja, Sulawesi, Indonesia'], [/\bkalosi\b/i, 'Kalosi, Sulawesi, Indonesia'],
  [/\bkintamani\b/i, 'Kintamani, Bali, Indonesia'], [/\bbajawa\b/i, 'Bajawa, Flores, Indonesia'], [/\bflores\b/i, 'Flores, Indonesia'],
  [/\bpreanger\b|\bpriangan\b/i, 'Java Preanger, Indonesia'], [/\bwamena\b/i, 'Wamena, Papua, Indonesia'], [/\bkerinci\b/i, 'Kerinci, Jambi, Indonesia'],
  [/\bmandailing\b/i, 'Mandailing, Sumatra, Indonesia'], [/\blintong\b/i, 'Lintong, Sumatra, Indonesia'], [/\bsidikalang\b/i, 'Sidikalang, Sumatra, Indonesia'],
  [/\bijen\b/i, 'Ijen, East Java, Indonesia'], [/\bpuntang\b/i, 'Puntang, West Java, Indonesia'], [/\bmalabar\b/i, 'Malabar, West Java, Indonesia'],
  [/\btemanggung\b/i, 'Temanggung, Central Java, Indonesia'], [/\bsemeru\b/i, 'Semeru, East Java, Indonesia'], [/\bpapandayan\b/i, 'Papandayan, West Java, Indonesia'],
  [/\bsunda\s*hejo\b/i, 'Sunda Hejo, West Java, Indonesia'], [/\bgarut\b/i, 'Garut, West Java, Indonesia'], [/\bciwidey\b/i, 'Ciwidey, West Java, Indonesia'],
  [/\benrekang\b/i, 'Enrekang, Sulawesi, Indonesia'], [/\bwest\s*java\b|\bjawa\s*barat\b/i, 'West Java, Indonesia'], [/\beast\s*java\b|\bjawa\s*timur\b/i, 'East Java, Indonesia'], [/\bcentral\s*java\b|\bjawa\s*tengah\b/i, 'Central Java, Indonesia'],
  [/\bsumatra\b|\bsumatera\b/i, 'Sumatra, Indonesia'], [/\bjava\b|\bjawa\b/i, 'Java, Indonesia'],
  [/\bbali\b/i, 'Bali, Indonesia'], [/\bsulawesi\b/i, 'Sulawesi, Indonesia'], [/\bpapua\b/i, 'Papua, Indonesia'],
  // Ethiopia
  [/\bguji\b/i, 'Guji, Ethiopia'], [/\byirga\s*ch?ef+e\b|\byirgacheffe\b/i, 'Yirgacheffe, Ethiopia'], [/\bsidam[ao]\b/i, 'Sidama, Ethiopia'],
  [/\bharr?ar\b/i, 'Harrar, Ethiopia'], [/\blimu\b/i, 'Limu, Ethiopia'], [/\bjimma\b/i, 'Jimma, Ethiopia'], [/\bbench\s*maji\b/i, 'Bench Maji, Ethiopia'],
  [/\bbanko\b/i, 'Gedeo, Ethiopia'], [/\bhambela\b/i, 'Hambela, Guji, Ethiopia'], [/\bshakiso\b/i, 'Shakiso, Guji, Ethiopia'],
  // Kenya
  [/\bnyeri\b/i, 'Nyeri, Kenya'], [/\bkirinyaga\b/i, 'Kirinyaga, Kenya'], [/\bmurang'?a\b/i, "Murang'a, Kenya"], [/\bembu\b/i, 'Embu, Kenya'], [/\bkiambu\b/i, 'Kiambu, Kenya'],
  // Latin America
  [/\bhuila\b/i, 'Huila, Colombia'], [/\bnari[nñ]o\b/i, 'Nariño, Colombia'], [/\bcauca\b/i, 'Cauca, Colombia'], [/\btolima\b/i, 'Tolima, Colombia'], [/\bantioquia\b/i, 'Antioquia, Colombia'],
  [/\bquind[ií]o\b/i, 'Quindío, Colombia'], [/\bboquete\b/i, 'Boquete, Panama'], [/\bvolc[aá]n\b/i, 'Volcán, Panama'], [/\btarraz[uú]\b/i, 'Tarrazú, Costa Rica'],
  [/\bwest\s*valley\b/i, 'West Valley, Costa Rica'], [/\bantigua\b/i, 'Antigua, Guatemala'], [/\bhuehuetenango\b/i, 'Huehuetenango, Guatemala'], [/\batitl[aá]n\b/i, 'Atitlán, Guatemala'],
  [/\bcajamarca\b/i, 'Cajamarca, Peru'], [/\bminas\s*gerais\b/i, 'Minas Gerais, Brazil'], [/\bcerrado\b/i, 'Cerrado, Brazil'], [/\bmogiana\b/i, 'Mogiana, Brazil'],
  [/\bsanta\s*b[aá]rbara\b/i, 'Santa Bárbara, Honduras'], [/\bmarcala\b/i, 'Marcala, Honduras'], [/\bchiapas\b/i, 'Chiapas, Mexico'], [/\boaxaca\b/i, 'Oaxaca, Mexico'],
  [/\bblue\s*mountain\b/i, 'Blue Mountain, Jamaica'],
]

const PROCESSES: [RegExp, string][] = [
  [/carbonic\s*macerat/i, 'Carbonic Maceration'], [/anaerob\w*\s*natural|natural\s*anaerob/i, 'Anaerobic Natural'],
  [/anaerob\w*\s*(washed|fully\s*washed)|(washed)\s*anaerob/i, 'Anaerobic Washed'], [/anaerob\w*\s*honey/i, 'Anaerobic Honey'],
  [/double\s*anaerob/i, 'Double Anaerobic'], [/\banaerob/i, 'Anaerobic'], [/thermal\s*shock/i, 'Thermal Shock'], [/\bco[-\s]?ferment|infused|\binfusion\b/i, 'Co-fermented'],
  [/\byeast\b/i, 'Yeast Fermented'], [/lactic/i, 'Lactic Fermentation'], [/\bwine\s*process|\bwiney\b|\bwine\b/i, 'Wine Process'],
  [/black\s*honey/i, 'Black Honey'], [/red\s*honey/i, 'Red Honey'], [/yellow\s*honey/i, 'Yellow Honey'], [/white\s*honey/i, 'White Honey'], [/golden\s*honey/i, 'Golden Honey'],
  [/\bhoney\b|pulped\s*natural|\bmadu\b/i, 'Honey'], [/wet[-\s]*hull|giling\s*basah|semi[-\s]*wash/i, 'Wet Hulled (Giling Basah)'],
  [/full(y)?\s*wash|\bwashed\b|\bwash\b|\bbasah\b|\blavado\b|\bcuci\b/i, 'Washed'],
  [/\bnatural\b|dry\s*process|sun[-\s]*dried|\bkering\b|\bnatural(es)?\b/i, 'Natural'],
]

const VARIETIES: [RegExp, string][] = [
  [/\bg[ea]i?sha\b|\bgeisha\b/i, 'Gesha'], [/\bpink\s*bourbon\b/i, 'Pink Bourbon'], [/\bred\s*bourbon\b/i, 'Red Bourbon'], [/\byellow\s*bourbon\b/i, 'Yellow Bourbon'],
  [/\bbourbon\b|\bborb[oó]n\b/i, 'Bourbon'], [/\btypica\b|\btipica\b|\btípica\b/i, 'Typica'], [/\bcaturra\b/i, 'Caturra'], [/\bcatua[ií]\b/i, 'Catuai'],
  [/\bpacamara\b/i, 'Pacamara'], [/\bpacas\b/i, 'Pacas'], [/\bmaragog[iy]pe\b/i, 'Maragogype'], [/\bsl\s*-?\s*28\b/i, 'SL28'], [/\bsl\s*-?\s*34\b/i, 'SL34'],
  [/\bruiru\s*11\b/i, 'Ruiru 11'], [/\bbatian\b/i, 'Batian'], [/\bheirloom\b|\blandrace\b/i, 'Ethiopian Landrace'], [/\b74110\b/i, '74110'], [/\b74112\b/i, '74112'], [/\b74158\b/i, '74158'],
  [/\bkurume\b/i, 'Kurume'], [/\bwolisho\b/i, 'Wolisho'], [/\bdega\b/i, 'Dega'], [/\bcastillo\b/i, 'Castillo'], [/\bcolombia\s*var/i, 'Colombia'], [/\bsidra\b/i, 'Sidra'],
  [/\bwush\s*wush\b/i, 'Wush Wush'], [/\bjava\s*var/i, 'Java'], [/\bmundo\s*novo\b/i, 'Mundo Novo'], [/\byellow\s*catua[ií]\b/i, 'Yellow Catuai'], [/\bvilla\s*sarchi\b/i, 'Villa Sarchi'],
  [/\bmarsellesa\b/i, 'Marsellesa'], [/\bparainema\b/i, 'Parainema'], [/\blempira\b/i, 'Lempira'], [/\bcatimor\b/i, 'Catimor'], [/\bsarchimor\b/i, 'Sarchimor'],
  [/\bsigar\w*\s*utang\b|\bsigararutang\b/i, 'Sigararutang'], [/\bateng\b/i, 'Ateng'], [/\babyssinia\b|\babysinia\b/i, 'Abyssinia'], [/\blini\s*s\b/i, 'Lini S'],
  [/\bs\s*-?\s*795\b/i, 'S795'], [/\bandungsari\b/i, 'Andungsari'], [/\btim\s*-?\s*tim\b|\btimor\s*hybrid\b/i, 'Tim Tim'], [/\bborbor\b/i, 'Borbor'], [/\bgayo\s*[12]\b/i, 'Gayo 1/2'],
  [/\brasuna\b/i, 'Rasuna'], [/\bsl\s*-?\s*795\b/i, 'S795'], [/\bmokka\b|\bmocha\b/i, 'Mokka'], [/\beugenioides\b/i, 'Eugenioides'], [/\blaurina\b/i, 'Laurina'],
]

const ROASTS: [RegExp, string][] = [
  [/medium[-\s]*light|light[-\s]*medium/i, 'Medium-light'], [/medium[-\s]*dark/i, 'Medium-dark'], [/\blight\s*roast\b|\bterang\b|\bfilter\s*roast\b/i, 'Light'],
  [/\bmedium\s*roast\b|\bsedang\b/i, 'Medium'], [/\bdark\s*roast\b|\bgelap\b|\bespresso\s*roast\b/i, 'Dark'],
]

// lines that are certainly not the coffee name
const NOISE = /\b(roast(ed|ery|er)?|net\s*w|netto|weight|berat|gram|\d+\s*g\b|altitude|ketinggian|masl|m\.?a\.?s\.?l|mdpl|notes?|tasting|flavou?r|process|proses|variet|origin|asal|farm|producer|harvest|panen|elevation|best\s*before|exp|www\.|http|@|instagram|\.com|whole\s*bean|biji|specialty\s*coffee|100%|arabica|arabika|robusta|kopi\s*arabika|single\s*origin|cupping|score)\b/i

/* ---------- field extraction ---------- */

const clean = (s: string) => s.replace(/[|_~^`"“”«»]+/g, ' ').replace(/\s{2,}/g, ' ').trim()
const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())

function labelled(lines: string[], keys: RegExp): string {
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(new RegExp(`^\\s*(?:${keys.source})\\s*[:：\\-–]?\\s*(.*)$`, 'i'))
    if (m) {
      const v = clean(m[1] || '')
      if (v.length >= 2) return v
      if (lines[i + 1] && !NOISE.test(lines[i + 1])) return clean(lines[i + 1])
    }
  }
  return ''
}

function firstMatch(text: string, dict: [RegExp, string][]): string {
  for (const [re, v] of dict) if (re.test(text)) return v
  return ''
}

function allMatches(text: string, dict: [RegExp, string][], max = 3): string {
  const out: string[] = []
  for (const [re, v] of dict) if (re.test(text) && !out.includes(v)) out.push(v)
  // drop generic "Bourbon" when a coloured bourbon was found
  const filtered = out.filter((v) => !(v === 'Bourbon' && out.some((o) => o.endsWith(' Bourbon'))) && !(v === 'Catuai' && out.includes('Yellow Catuai')))
  return filtered.slice(0, max).join(', ')
}

function normaliseLabelled(v: string, dict: [RegExp, string][]): string {
  const d = firstMatch(v, dict)
  return d || titleCase(v).slice(0, 48)
}

export interface OcrLine { text: string; height: number; confidence: number }

/** Pure parser, exported for tests. `lines` may carry the text height (bigger = more likely the product name). */
export function parseLabel(rawText: string, lines?: OcrLine[]): Omit<ScanResult, 'rawText' | 'confidence'> {
  const textLines = (lines?.map((l) => l.text) ?? rawText.split(/\r?\n/)).map(clean).filter((l) => l.length > 0)
  const text = textLines.join('\n')

  // 1) explicit labels win
  const lOrigin = labelled(textLines, /origin|origen|asal|region|daerah|wilayah|country/)
  const lProcess = labelled(textLines, /process(?:ing)?(?:\s*method)?|proses|pasca\s*panen|processing/)
  const lVariety = labelled(textLines, /variet(?:y|ies|al|as)|varietas|cultivar|varietal/)

  const origin = lOrigin
    ? (firstMatch(lOrigin, REGIONS) || firstMatch(lOrigin, COUNTRIES) || titleCase(lOrigin).slice(0, 48))
    : (firstMatch(text, REGIONS) || firstMatch(text, COUNTRIES))
  const process = lProcess ? normaliseLabelled(lProcess, PROCESSES) : firstMatch(text, PROCESSES)
  const variety = lVariety ? (allMatches(lVariety, VARIETIES) || titleCase(lVariety).slice(0, 48)) : allMatches(text, VARIETIES)
  const roastLevel = firstMatch(text, ROASTS)

  // 2) coffee name: labelled, else the tallest plausible line, else first plausible line
  let coffeeName = labelled(textLines, /coffee\s*name|nama\s*kopi|name|nama|product/)
  if (!coffeeName) {
    const candidates = (lines ?? textLines.map((t, i) => ({ text: t, height: 100 - i, confidence: 80 })))
      .map((l) => ({ ...l, text: clean(l.text) }))
      .filter((l) => {
        const letters = (l.text.match(/\p{L}/gu) || []).length
        return letters >= 3 && letters / l.text.length > 0.6 && l.text.length <= 40 && !NOISE.test(l.text) && l.confidence >= 45
      })
    candidates.sort((a, b) => b.height - a.height)
    coffeeName = candidates[0]?.text ?? ''
    // join with the next line if both are big (two-line names like "ETHIOPIA / GUJI HAMBELA")
    const second = lines ? candidates[1] : undefined
    if (coffeeName && second && second.height >= candidates[0].height * 0.85 && (coffeeName + ' ' + second.text).length <= 40) {
      const ia = textLines.indexOf(coffeeName), ib = textLines.indexOf(second.text)
      if (Math.abs(ia - ib) === 1) coffeeName = ia < ib ? `${coffeeName} ${second.text}` : `${second.text} ${coffeeName}`
    }
  }
  if (coffeeName && coffeeName === coffeeName.toUpperCase()) coffeeName = titleCase(coffeeName)
  return { coffeeName: coffeeName.slice(0, 60), origin, variety, process, roastLevel }
}

/* ---------- image prep + OCR ---------- */

async function prepare(file: Blob, maxSide = 1800): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions)
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  const g = c.getContext('2d')!
  g.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close?.()
  // grayscale + contrast stretch helps on glossy bags
  const img = g.getImageData(0, 0, c.width, c.height)
  const d = img.data
  let min = 255, max = 0
  for (let i = 0; i < d.length; i += 4) {
    const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    d[i] = y
    if (y < min) min = y
    if (y > max) max = y
  }
  const range = Math.max(1, max - min)
  for (let i = 0; i < d.length; i += 4) {
    const v = ((d[i] - min) / range) * 255
    d[i] = d[i + 1] = d[i + 2] = v
  }
  g.putImageData(img, 0, 0)
  return c
}

/** Small JPEG thumbnail to keep with the log (IndexedDB) */
export async function makeThumb(file: Blob, maxSide = 640): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions)
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close?.()
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('thumb'))), 'image/jpeg', 0.8))
}

const LANG_KEY = './eng.traineddata'
const LANG_VERSION_KEY = 'v60lab:ocr-lang'
const LANG_VERSION = 'eng-4.0.0_best_int'

function keyvalStore(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open('keyval-store')
    r.onupgradeneeded = () => r.result.createObjectStore('keyval')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function primeLangCache(url: string) {
  const db = await keyvalStore()
  const tx = (mode: IDBTransactionMode) => db.transaction('keyval', mode).objectStore('keyval')
  const have = await new Promise<unknown>((res) => { const g = tx('readonly').get(LANG_KEY); g.onsuccess = () => res(g.result); g.onerror = () => res(undefined) })
  if (have && localStorage.getItem(LANG_VERSION_KEY) === LANG_VERSION) return db.close()
  progressCb?.(10, 'Memuat data bahasa')
  const resp = await fetch(url)
  if (!resp.ok) throw new Error('OCR language data ' + resp.status)
  const data = new Uint8Array(await resp.arrayBuffer())
  await new Promise<void>((res, rej) => { const p = tx('readwrite').put(data, LANG_KEY); p.onsuccess = () => res(); p.onerror = () => rej(p.error) })
  localStorage.setItem(LANG_VERSION_KEY, LANG_VERSION)
  db.close()
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let workerPromise: Promise<any> | null = null
let progressCb: Progress | null = null

async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker, OEM } = await import('tesseract.js')
      const base = new URL('./ocr/', location.href).href
      // Language data ships as ocr/eng-traineddata-gz.wasm: gzipped traineddata under a name every host serves as-is
      // (a plain .gz is unpacked by Android packaging and refused by some static hosts). We place it in the IndexedDB
      // cache that tesseract's worker reads (idb-keyval default store, key "./eng.traineddata"); tesseract gunzips it.
      await primeLangCache(base + 'eng-traineddata-gz.wasm')
      return createWorker('eng', OEM.LSTM_ONLY, {
        workerPath: base + 'worker.min.js',
        corePath: base,
        workerBlobURL: false,
        langPath: base.replace(/\/$/, ''),
        cacheMethod: 'readOnly',
        logger: (m: { status: string; progress: number }) => {
          const map: Record<string, string> = {
            'loading tesseract core': 'Menyiapkan mesin OCR',
            'initializing tesseract': 'Menyiapkan mesin OCR',
            'loading language traineddata': 'Memuat data bahasa',
            'initializing api': 'Menyiapkan mesin OCR',
            'recognizing text': 'Membaca tulisan di kemasan',
          }
          const label = map[m.status] ?? 'Memproses'
          const pct = m.status === 'recognizing text' ? 40 + m.progress * 60 : Math.min(39, m.progress * 39)
          progressCb?.(Math.round(pct), label)
        },
      })
    })().catch((e) => {
      workerPromise = null
      throw e
    })
  }
  return workerPromise
}

export async function scanBeanLabel(file: Blob, onProgress?: Progress): Promise<ScanResult> {
  progressCb = onProgress ?? null
  onProgress?.(2, 'Menyiapkan foto')
  const canvas = await prepare(file)
  const worker = await getWorker()
  onProgress?.(40, 'Membaca tulisan di kemasan')
  const { data } = await worker.recognize(canvas, {}, { text: true, blocks: true })
  const lines: OcrLine[] = []
  for (const b of data.blocks ?? []) for (const p of b.paragraphs ?? []) for (const l of p.lines ?? []) {
    lines.push({ text: l.text.trim(), height: l.bbox.y1 - l.bbox.y0, confidence: l.confidence })
  }
  const rawText: string = data.text ?? lines.map((l) => l.text).join('\n')
  onProgress?.(100, 'Selesai')
  progressCb = null
  return { ...parseLabel(rawText, lines.length ? lines : undefined), rawText, confidence: Math.round(data.confidence ?? 0) }
}
