# V60 Brew Lab

**Understand Your Coffee. Control Your Brew.**

Aplikasi web untuk belajar dan praktik manual brewing: kalkulator per metode, brew timer, sensory log, flavor guide, music session, dan brew history. Dibangun dengan React + TypeScript + Vite + Tailwind CSS + Lucide Icons + Recharts. Tidak butuh backend dan tidak butuh API key.

## Menjalankan

Prasyarat: Node.js 20 atau lebih baru.

```bash
npm install
npm run dev        # mode pengembangan, buka http://localhost:5173
npm run build      # build produksi ke folder dist/
npm run preview    # coba hasil build di http://localhost:4173
npm test           # uji rumus kalkulator (dose, ratio, lock, pouring, iced, cold brew, cold drip)
```

Folder `dist/` bisa di-host di hosting statis apa pun (Netlify, Vercel, GitHub Pages, Cloudflare Pages). Build memakai path relatif, jadi juga jalan dari sub-folder.

### Install sebagai aplikasi (PWA)

Saat dibuka lewat HTTPS (atau `localhost`), browser menawarkan **Install app**. Setelah dibuka sekali, kalkulator, timer, dan catatan bisa dipakai offline. Musik (Spotify/YouTube) tetap butuh internet.

### Aplikasi Android (APK)

Proyek ini dibungkus dengan Capacitor 8 (`capacitor.config.json`, folder `android/`). APK siap pakai: `V60_Brew_Lab.apk` (lihat `CARA-INSTAL.md`).

Build ulang sendiri (butuh Node 22+, JDK 21, Android SDK platform 36):

```bash
npm install
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug      # hasil: android/app/build/outputs/apk/debug/app-debug.apk
```

Catatan teknis Android: izin `CAMERA` dipakai untuk tombol **Ambil foto**; export CSV/xlsx/backup di aplikasi Android membuka menu *Share* (simpan ke Files, kirim ke WhatsApp/Drive, dll.) karena WebView tidak punya download browser. Data bahasa OCR dikirim sebagai `ocr/eng-traineddata-gz.wasm` (isi gzip, nama aman untuk semua host dan packaging Android) lalu disimpan di IndexedDB setelah scan pertama.

## Fitur

| Menu | Isi |
|---|---|
| **Brew Calculator** | Dose, ratio, total water, suhu, bloom ratio, grind (free text), target waktu. Mode **Lock Coffee Dose** / **Lock Total Water**. Dynamic pouring calculator: target kumulatif dan tambahan per tahap ikut berubah real-time. Edit baseline, reset to default, save as custom, duplicate, rename, delete. |
| **Brew Timer** | Timer besar, tahap aktif, target kumulatif, instruksi, progress bar dengan target window, notifikasi tahap berikutnya (chime + hitung mundur 3-2-1, bisa mute), pause/resume/reset/finish. Membaca tahap dari resep yang dipilih. Timer berbasis jam perangkat, jadi tetap benar setelah refresh, termasuk cold brew berjam-jam. |
| **Brewing Methods** | 19 metode dalam 5 kategori (Percolation, Immersion, Hybrid, Iced, Other) dengan ilustrasi, prinsip ekstraksi, peralatan, variabel, resep, step-by-step, timer, sensory expectation, troubleshooting, dan sensory comparison. Peta klasifikasi metode. 8 pouring technique terpisah dari alat. |
| **Compare Methods** | Perbandingan dua metode (principle, equipment, variabel, waktu, yield, body, acidity, clarity, flavor) + rata-rata skor Sensory Log Anda. |
| **Sensory Log** | **Foto kemasan beans**: ambil foto atau pilih dari galeri, teks label dibaca offline di perangkat (tesseract.js, tanpa server), lalu Coffee Name, Origin, Variety, Processing method (dan roast level bila tertulis) diusulkan untuk dicek sebelum diisi ke form. Foto kecilnya disimpan bersama catatan. **Flavor wheel di dalam form** dengan panduan mencicipi: pilih kategori dari tengah, tap descriptor untuk menambahkannya ke Aroma notes atau Flavor notes. Data kopi & brewing, skor 1–5 (acidity, sweetness, bitterness, body, clarity, aftertaste), catatan, radar chart, overlay hingga 4 catatan, export CSV dan .xlsx. |
| **Flavor Guide** | Diagram kategori original berbasis istilah WCR Sensory Lexicon, descriptor + bahan pembanding + catatan personal, pencarian, latihan kalibrasi, area terpisah untuk artwork resmi SCA milik pengguna (ditampilkan tanpa modifikasi). |
| **Music Session** | Playlist “WBC Inspiration — Lemuel Butler 2016” + 5 mood. Play/pause, next, progress, volume (YouTube). Fallback “Open in Spotify / YouTube”. “Start Brewing with Music” di Timer. |
| **Brew History** | Semua sesi yang di-finish, status target window, grafik waktu, export, brew ulang, backup/restore JSON semua data. |

## Rumus

- `Total Water = Coffee Dose × Brew Ratio`
- `Brew Ratio = Total Water ÷ Coffee Dose`
- Lock Coffee Dose: ubah ratio → water dihitung ulang; ubah water → ratio dihitung ulang.
- Lock Total Water: ubah ratio → dose dihitung ulang; ubah dose → ratio dihitung ulang.
- Pouring: `target kumulatif = ROUND(brew water × %)`; bloom bisa `dose × bloom ratio` atau `% air`; tahap terakhir 100% selalu = brew water; `tambahan = kumulatif − kumulatif sebelumnya`.
- Japanese iced / flash chill: `hot = total × (1 − ice%)`, `ice = total − hot`, `Final Beverage Weight = Hot Brew Water + Ice Weight`, estimasi di gelas dikurangi air yang tertahan di ampas (`absorption × dose`), dan cairan saat selesai memperhitungkan % es yang sudah mencair.
- Cold brew: `yield = water − absorption × dose`, dilusi `yield × faktor dilusi`.
- Cold drip: `g/menit = (tetes per 10 s ÷ 10) × 60 × berat per tetes`, `waktu = air menetes ÷ g/menit`.

Semua logika ada di `src/lib/calc.ts` dan diuji di `tests/calc.test.mts`.

## Data dan privasi

Foto kemasan diproses di perangkat (OCR offline dari folder `public/ocr`, disalin otomatis oleh `scripts/copy-ocr.mjs` saat `npm run dev/build`) dan tidak dikirim ke server mana pun. OCR paling akurat untuk label berbahasa Inggris/Latin dengan foto lurus, dekat, dan terang; hasil selalu ditampilkan untuk dicek dulu.

Semua data (resep, log, history, playlist, catatan flavor) disimpan di `localStorage` browser. File flavor wheel yang diunggah disimpan di IndexedDB. Tidak ada yang dikirim ke server. Gunakan **Brew History → Export backup** untuk memindahkan data.

## Musik

Tidak ada file audio di aplikasi. Lagu diputar memakai Spotify iFrame API / YouTube IFrame API bila track punya ID (bawaan: *Pain* — De La Soul; lainnya bisa ditambah dengan menempel link resmi). Jika embed tidak tersedia atau diblokir, aplikasi menampilkan tombol Open in Spotify / YouTube. Musik tidak autoplay tanpa interaksi pengguna. Embed Spotify tanpa login biasanya memutar preview 30 detik.

Playlist WBC terinspirasi dari musik yang terdokumentasi dipakai Lemuel Butler pada WBC 2016 (sumber: https://magazine.coffee/blog/1/5450/let-the-music-move-you) dan bukan klaim daftar lagu terpopuler semua peserta WBC.

## Flavor Wheel

Artwork resmi *Coffee Taster’s Flavor Wheel* © Specialty Coffee Association dan World Coffee Research (dikembangkan bersama UC Davis Coffee Center) **tidak** dibundel karena memerlukan lisensi. Aplikasi memakai diagram edukasi original yang disusun dari nama atribut WCR Sensory Lexicon, dengan warna dan tata letak sendiri. Pengguna yang memiliki salinan resmi dapat mengunggahnya; gambar ditampilkan apa adanya.

- https://sca.coffee/store/handbook
- https://sca.coffee/store/p/coffee-tasters-flavor-wheel-large-format-english-sdrh4
- https://worldcoffeeresearch.org/resources/sensory-lexicon

## Struktur

```
src/
  App.tsx               shell, navigasi desktop + mobile
  store.tsx             state global + persistensi localStorage
  lib/calc.ts           semua rumus (pure functions)
  lib/export.ts         CSV + writer .xlsx ringan
  lib/sound.ts          chime WebAudio
  data/methods.ts       19 metode + resep Baseline / Reference
  data/techniques.ts    8 pouring technique
  data/flavors.ts       kategori flavor + bahan kalibrasi
  data/music.ts         playlist
  components/           UI, RecipeEditor, MethodArt (ilustrasi SVG), Radar, FlavorRadial, MusicDock
  pages/                Calculator, Timer, Methods, Compare, SensoryLog, FlavorGuide, Music, History
public/sw.js            service worker (offline)
```

## Catatan resep

Label resep: **Baseline**, **Reference Recipe**, **Custom Recipe**. Semua angka adalah titik awal eksperimen, bukan standar universal. Hasil aktual dipengaruhi bean, roast, grinder, air, dan teknik.

## Share & link pendek

Tombol **Bagikan** di Sensory Log membuat link berisi catatan rasa + resep (data dikompres di dalam link, `src/lib/share.ts`). Bila server tersedia, link diperpendek lewat `api/s.js` (Vercel Function + Vercel Blob store `v60-share-links`, env `BLOB_READ_WRITE_TOKEN`) menjadi `https://<domain>/s/<id>`; tanpa server/offline, link panjang dipakai. Penerima membuka link di web, atau di app lewat **Link dari teman** / Android App Links (`public/.well-known/assetlinks.json`).

## Deploy (Vercel)

`vercel.json` sudah siap: import repo ini di Vercel (framework Vite, build `npm run build`, output `dist`), hubungkan Blob store ke project agar `BLOB_READ_WRITE_TOKEN` tersedia. Production: https://v60-brew-lab-two.vercel.app
