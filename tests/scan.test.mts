import assert from 'node:assert/strict'
import { parseLabel } from '../src/lib/beanScan.ts'

const a = parseLabel(`ETHIOPIA GUJI HAMBELA\nOrigin: Guji, Oromia\nVariety: Heirloom 74110\nProcess: Natural Anaerobic\nNotes: blueberry, jasmine\nRoasted on 12/11/2026 250g`)
assert.equal(a.coffeeName, 'Ethiopia Guji Hambela'); assert.equal(a.origin, 'Guji, Ethiopia'); assert.equal(a.process, 'Anaerobic Natural'); assert.match(a.variety, /74110/)
const b = parseLabel(`Kopi Arabika\nGAYO WINE\nAsal: Aceh Tengah\nVarietas: Ateng, Tim Tim, Abyssinia\nProses: Wine\nLight Roast`)
assert.equal(b.coffeeName, 'Gayo Wine'); assert.equal(b.origin, 'Aceh, Indonesia'); assert.equal(b.process, 'Wine Process'); assert.equal(b.roastLevel, 'Light'); assert.match(b.variety, /Ateng/)
const c = parseLabel(`FRINSA ESTATE\nWest Java\nSigararutang · Full Washed\nAltitude 1400 mdpl`)
assert.equal(c.coffeeName, 'Frinsa Estate'); assert.equal(c.origin, 'West Java, Indonesia'); assert.equal(c.process, 'Washed'); assert.equal(c.variety, 'Sigararutang')
const d = parseLabel('')
assert.deepEqual([d.coffeeName, d.origin, d.variety, d.process], ['', '', '', ''])
console.log('scan parser: 4/4 ok')
