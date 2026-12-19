import { strToU8, zipSync } from 'fflate'
import { methodById } from '../data/methods'
import type { BrewRecord, SensoryLog } from './types'
import { fmtTime } from './calc'

export type Cell = string | number | null

export const LOG_HEADERS = [
  'Date', 'Method', 'Recipe', 'Coffee', 'Origin', 'Variety', 'Processing', 'Roast Level', 'Roast Date', 'Grinder', 'Grind Setting',
  'Dose (g)', 'Water (g)', 'Ratio', 'Temperature (°C)', 'Brew Time',
  'Acidity', 'Sweetness', 'Bitterness', 'Body', 'Clarity', 'Aftertaste',
  'Aroma Notes', 'Flavor Notes', 'Mouthfeel', 'Personal Impression', 'Next Brew Change',
]

export function logRows(logs: SensoryLog[]): Cell[][] {
  return logs.map((l) => [
    new Date(l.createdAt).toISOString().slice(0, 10), methodById(l.methodId).name, l.recipeName, l.coffeeName, l.origin, l.variety, l.process,
    l.roastLevel, l.roastDate, l.grinder, l.grindSetting, l.dose, l.water, l.ratio, l.temp, l.brewTime,
    l.scores.acidity, l.scores.sweetness, l.scores.bitterness, l.scores.body, l.scores.clarity, l.scores.aftertaste,
    l.aroma, l.flavor, l.mouthfeel, l.impression, l.nextChange,
  ])
}

export const HISTORY_HEADERS = ['Date', 'Method', 'Recipe', 'Label', 'Dose (g)', 'Water (g)', 'Ratio', 'Temperature (°C)', 'Grind', 'Total Time', 'Target Min', 'Target Max']
export function historyRows(h: BrewRecord[]): Cell[][] {
  return h.map((b) => [
    new Date(b.startedAt).toISOString().slice(0, 16).replace('T', ' '), methodById(b.recipe.methodId).name, b.recipe.name, b.recipe.label,
    b.recipe.dose, b.recipe.water, Math.round(b.recipe.ratio * 100) / 100, b.recipe.temp, b.recipe.grind,
    fmtTime(b.totalSeconds), fmtTime(b.recipe.targetMin), fmtTime(b.recipe.targetMax),
  ])
}

/** In the Android app (Capacitor) there is no browser download: save to the app cache and open the share sheet instead. */
async function nativeSave(name: string, blob: Blob) {
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const b64 = await new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result).split(',')[1] ?? '')
    r.onerror = () => rej(r.error)
    r.readAsDataURL(blob)
  })
  const { uri } = await Filesystem.writeFile({ path: name, data: b64, directory: Directory.Cache })
  await Share.share({ title: name, files: [uri], dialogTitle: 'Simpan atau kirim file' })
}

const isNative = () => Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())

function download(name: string, data: BlobPart, type: string) {
  const blob = new Blob([data], { type })
  if (isNative()) {
    nativeSave(name, blob).catch((e) => console.error('export failed', e))
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(a.href)
    a.remove()
  }, 500)
}

export function toCSV(headers: string[], rows: Cell[][]) {
  const esc = (v: Cell) => {
    if (v === null || v === undefined) return ''
    const s = String(v)
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [headers, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
}

export function downloadCSV(name: string, headers: string[], rows: Cell[][]) {
  download(name, '\ufeff' + toCSV(headers, rows), 'text/csv;charset=utf-8')
}

/* ------- Minimal real .xlsx writer (inline strings, one sheet) ------- */
const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const colName = (i: number) => {
  let s = ''
  i++
  while (i > 0) {
    const m = (i - 1) % 26
    s = String.fromCharCode(65 + m) + s
    i = Math.floor((i - 1) / 26)
  }
  return s
}

export function buildXlsx(sheetName: string, headers: string[], rows: Cell[][]): Uint8Array {
  const all = [headers, ...rows]
  const sheetRows = all
    .map((r, ri) => {
      const cells = r
        .map((v, ci) => {
          const ref = `${colName(ci)}${ri + 1}`
          const style = ri === 0 ? ' s="1"' : ''
          if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"${style}><v>${v}</v></c>`
          if (v === null || v === undefined || v === '') return ''
          return `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${xmlEsc(String(v))}</t></is></c>`
        })
        .join('')
      return `<row r="${ri + 1}">${cells}</row>`
    })
    .join('')
  const cols = headers.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${i > 21 ? 34 : 16}" customWidth="1"/>`).join('')
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`),
    '_rels/.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEsc(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
    'xl/styles.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF3B2A20"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`),
    'xl/worksheets/sheet1.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${sheetRows}</sheetData></worksheet>`),
  }
  return zipSync(files)
}

export function downloadXlsx(name: string, sheetName: string, headers: string[], rows: Cell[][]) {
  const data = buildXlsx(sheetName, headers, rows)
  download(name, data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}

export function downloadText(name: string, text: string, type = 'application/json') {
  download(name, text, type)
}
