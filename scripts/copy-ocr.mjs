// Copies the offline OCR engine (tesseract.js worker, WASM core, English data) into public/ocr
// so bean-bag photo scanning works without internet (PWA / Android app).
import { copyFileSync, mkdirSync } from 'node:fs'
const out = 'public/ocr'
mkdirSync(out, { recursive: true })
copyFileSync('node_modules/tesseract.js/dist/worker.min.js', `${out}/worker.min.js`)
for (const f of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js']) copyFileSync(`node_modules/tesseract.js-core/${f}`, `${out}/${f}`)
copyFileSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', `${out}/eng-traineddata-gz.wasm`) // served-type name; content is the gzipped traineddata, loaded by src/lib/beanScan.ts
console.log('OCR assets copied to public/ocr')
