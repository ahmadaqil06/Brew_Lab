import { BookOpen, Calculator, ChevronDown, Coffee, NotebookPen, Scale, Sprout, Thermometer, Timer } from 'lucide-react'
import type { ReactNode } from 'react'
import { DEFAULT_RECIPE_ID } from '../data/methods'
import { Button, Card, H2, SectionTitle, cx } from '../components/ui'
import { useStore } from '../store'

const NEED: { item: string; why: string; must?: boolean }[] = [
  { item: 'Dripper V60 + kertas filternya', why: 'Corong tempat kopi diseduh. Ukuran 02 paling umum.', must: true },
  { item: 'Kopi bubuk / biji kopi', why: 'Lebih enak kalau digiling sesaat sebelum seduh.', must: true },
  { item: 'Timbangan digital', why: 'Paling penting setelah kopi. Tanpa timbangan, takaran mudah berubah-ubah.', must: true },
  { item: 'Air panas', why: 'Air mendidih yang didiamkan sekitar 30–60 detik sudah cukup dekat ke 92–94°C.', must: true },
  { item: 'Gelas / server', why: 'Tempat kopi menetes.', must: true },
  { item: 'Teko leher angsa (gooseneck)', why: 'Membuat tuangan lebih pelan dan terarah. Boleh menyusul.' },
  { item: 'Grinder', why: 'Kalau belum punya, minta coffee shop menggilingkan untuk "V60 / pour over".' },
]

const STEPS: { t: string; title: string; body: string }[] = [
  { t: 'Siapkan', title: 'Timbang 15 g kopi', body: 'Gilingannya sekasar garam dapur atau gula pasir. Panaskan air.' },
  { t: 'Bilas', title: 'Bilas kertas filter', body: 'Pasang kertas di V60, siram air panas supaya rasa kertas hilang dan alat hangat. Buang air bilasannya.' },
  { t: '00:00', title: 'Bloom: tuang 45 g air', body: 'Tuang pelan sampai semua bubuk basah, lalu tunggu. Kopi akan mengembang karena gas keluar.' },
  { t: '00:45', title: 'Tuang sampai 150 g', body: 'Tuang melingkar pelan dari tengah ke luar. Angka di timbangan menunjukkan total air.' },
  { t: '01:15', title: 'Tuang sampai 250 g', body: 'Tuangan terakhir. Setelah itu goyang dripper sedikit agar permukaan rata.' },
  { t: '±2:30–3:15', title: 'Tunggu sampai air habis menetes', body: 'Selesai. Aduk sebentar, cicipi saat hangat, lalu cicipi lagi saat agak dingin.' },
]

const FIX: { taste: string; mean: string; doThis: string }[] = [
  { taste: 'Asam tajam, encer, cepat hilang', mean: 'Kurang terekstrak (air kurang "mengambil" rasa).', doThis: 'Giling sedikit lebih halus, atau naikkan suhu air.' },
  { taste: 'Pahit, kering di mulut, getir', mean: 'Terlalu terekstrak.', doThis: 'Giling sedikit lebih kasar, atau turunkan suhu.' },
  { taste: 'Terlalu kuat / pekat', mean: 'Kopinya terlalu banyak dibanding air.', doThis: 'Pakai ratio lebih besar, misalnya 1:17 (tambah air).' },
  { taste: 'Terlalu tipis / seperti air', mean: 'Air terlalu banyak dibanding kopi.', doThis: 'Pakai ratio lebih kecil, misalnya 1:15 (tambah kopi).' },
]

const TASTE: { k: string; v: string }[] = [
  { k: 'Acidity (keasaman)', v: 'Rasa segar seperti buah. Asam yang enak itu cerah seperti jeruk atau apel, bukan seperti cuka.' },
  { k: 'Sweetness (manis)', v: 'Rasa manis alami walau tanpa gula, seperti karamel, madu, atau buah matang.' },
  { k: 'Bitterness (pahit)', v: 'Sedikit pahit itu wajar, seperti cokelat hitam. Terlalu pahit biasanya tanda seduhan berlebihan.' },
  { k: 'Body (kekentalan)', v: 'Berat atau ringannya kopi di mulut. Ringan seperti teh, berat seperti susu.' },
  { k: 'Aftertaste', v: 'Rasa yang tertinggal setelah ditelan. Bagus kalau manis dan bersih, kurang bagus kalau kering atau getir.' },
]

const GLOSSARY: { k: string; v: string }[] = [
  { k: 'Dose', v: 'Berat kopi bubuk yang dipakai, dalam gram. Contoh: 15 g.' },
  { k: 'Ratio (1:16.67)', v: 'Perbandingan kopi dan air. 1:16.67 artinya 1 g kopi untuk 16.67 g air. Makin besar angkanya, makin ringan kopinya.' },
  { k: 'Total water', v: 'Total air yang dituang ke kopi, dalam gram. Di timbangan, 1 g air = 1 ml.' },
  { k: 'Grind size', v: 'Ukuran gilingan. Halus = rasa lebih kuat dan air turun lebih lambat. Kasar = lebih ringan dan lebih cepat.' },
  { k: 'Bloom', v: 'Tuangan pertama yang sedikit untuk membasahi kopi dan melepas gas. Biasanya 2–3 kali berat kopi.' },
  { k: 'Pour / tahap', v: 'Setiap tuangan air. Target di aplikasi ini selalu angka total di timbangan, bukan tambahan.' },
  { k: 'Drawdown', v: 'Saat air terakhir habis menetes melewati kopi. Waktunya membantu menilai gilingan.' },
  { k: 'Ekstraksi', v: 'Proses air melarutkan rasa dari kopi. Kurang = asam dan encer, berlebih = pahit dan kering.' },
  { k: 'Origin', v: 'Asal kopi: negara atau daerah, misalnya Gayo (Aceh) atau Guji (Ethiopia).' },
  { k: 'Process', v: 'Cara buah kopi diolah setelah dipetik. Washed biasanya bersih dan segar, Natural lebih buah dan manis, Honey di antaranya.' },
  { k: 'Variety', v: 'Jenis tanaman kopinya, mirip jenis apel. Contoh: Typica, Bourbon, Gesha, Sigararutang.' },
  { k: 'Roast level', v: 'Tingkat sangrai. Light lebih asam dan aromatik, dark lebih pahit dan cokelat.' },
]

function Section({ n, icon, title, children }: { n: number; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card className="p-5 md:p-6">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-espresso text-cream">{icon}</span>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">Langkah {n}</div>
          <H2 className="leading-tight">{title}</H2>
        </div>
      </div>
      {children}
    </Card>
  )
}

export function StartPage() {
  const { navigate, setSelectedId, beginner, setBeginner } = useStore()
  const brewNow = () => { setSelectedId(DEFAULT_RECIPE_ID); navigate('timer') }

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Baru mulai ngopi?" title="Mulai dari Nol" />
      <div className="mb-5 rounded-2xl bg-espresso p-5 text-cream md:p-6">
        <div className="flex items-start gap-3">
          <Sprout className="mt-0.5 shrink-0 text-sage-soft" size={22} />
          <div>
            <p className="font-display text-xl leading-snug">Menyeduh kopi enak itu soal 3 angka: berat kopi, berat air, dan suhu air.</p>
            <p className="mt-2 text-sm leading-relaxed text-cream/80">Baca panduan ini sekitar 3 menit, lalu ikuti seduhan pertamamu bersama timer. Tidak perlu hafal istilah, semua dijelaskan di bawah.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="soft" className="bg-cream text-espresso" onClick={brewNow}><Timer size={15} />Langsung seduh dengan timer</Button>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-cream/90 hover:bg-white/10">
            <input type="checkbox" checked={!!beginner} onChange={(e) => setBeginner(e.target.checked)} />
            Tampilkan tips pemula di semua menu
          </label>
        </div>
      </div>

      <div className="space-y-5">
        <Section n={1} icon={<Scale size={18} />} title="Siapkan alat">
          <ul className="space-y-2">
            {NEED.map((x) => (
              <li key={x.item} className="flex gap-3 rounded-xl bg-white/55 p-3">
                <span className={cx('mt-0.5 h-fit shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase', x.must ? 'bg-sage-soft text-sage-dark' : 'bg-line/60 text-muted')}>{x.must ? 'Wajib' : 'Opsional'}</span>
                <span className="text-sm"><b>{x.item}.</b> <span className="text-muted">{x.why}</span></span>
              </li>
            ))}
          </ul>
        </Section>

        <Section n={2} icon={<Coffee size={18} />} title="Seduhan pertamamu (resep dasar V60)">
          <div className="mb-3 grid grid-cols-3 gap-2 text-center">
            {[['15 g', 'kopi'], ['250 g', 'air'], ['93°C', 'suhu air']].map(([a, b]) => (
              <div key={b} className="rounded-xl bg-white/60 px-2 py-3">
                <div className="font-display text-2xl font-semibold">{a}</div>
                <div className="text-xs text-muted">{b}</div>
              </div>
            ))}
          </div>
          <ol className="relative space-y-3 border-l-2 border-line pl-5">
            {STEPS.map((s) => (
              <li key={s.title} className="relative">
                <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-paper bg-sage" />
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="tabular rounded-md bg-espresso px-1.5 py-0.5 text-[11px] font-semibold text-cream">{s.t}</span>
                  <span className="font-semibold">{s.title}</span>
                </div>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="primary" onClick={brewNow}><Timer size={15} />Seduh sekarang dengan timer</Button>
            <Button variant="outline" onClick={() => { setSelectedId(DEFAULT_RECIPE_ID); navigate('calculator') }}><Calculator size={15} />Ubah takaran</Button>
          </div>
          <p className="mt-3 text-xs text-muted">Timer akan memberi tahu kapan menuang dan sampai angka berapa. Kamu cukup melihat timbangan.</p>
        </Section>

        <Section n={3} icon={<NotebookPen size={18} />} title="Cicipi dan catat">
          <p className="mb-3 text-sm leading-relaxed">Tidak ada jawaban benar atau salah. Cicipi pelan-pelan, lalu tanyakan 5 hal ini ke dirimu sendiri:</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {TASTE.map((t) => (
              <div key={t.k} className="rounded-xl bg-white/55 p-3 text-sm">
                <div className="font-semibold">{t.k}</div>
                <div className="text-muted">{t.v}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed">Beri nilai 1–5 untuk masing-masing di <b>Sensory Log</b>. Untuk menebak rasa spesifik (misalnya "jeruk" atau "cokelat"), pakai wheel di dalam form: mulai dari tengah, lalu keluar.</p>
          <Button variant="outline" className="mt-3" onClick={() => navigate('log')}><NotebookPen size={15} />Buka Sensory Log</Button>
        </Section>

        <Section n={4} icon={<Thermometer size={18} />} title="Kalau rasanya belum pas">
          <p className="mb-3 text-sm">Ubah <b>satu hal saja</b> setiap kali menyeduh, supaya kamu tahu apa yang membuat rasanya berubah.</p>
          <div className="space-y-2">
            {FIX.map((f) => (
              <div key={f.taste} className="rounded-xl bg-white/55 p-3 text-sm">
                <div className="font-semibold">"{f.taste}"</div>
                <div className="text-muted">{f.mean}</div>
                <div className="mt-1 font-medium text-sage-dark">→ {f.doThis}</div>
              </div>
            ))}
          </div>
        </Section>

        <Card className="p-5 md:p-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-sage-dark"><BookOpen size={18} /></span>
            <H2>Kamus istilah</H2>
          </div>
          <div className="divide-y divide-line/60">
            {GLOSSARY.map((g) => (
              <details key={g.k} className="group py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                  {g.k}
                  <ChevronDown size={16} className="shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{g.v}</p>
              </details>
            ))}
          </div>
        </Card>

        <Card className="p-5 md:p-6">
          <H2 className="mb-3">Menu di aplikasi ini</H2>
          <div className="grid gap-2 sm:grid-cols-2">
            {([
              ['timer', 'Brew Timer', 'Menemani saat menyeduh: kapan menuang dan sampai berapa gram.'],
              ['calculator', 'Brew Calculator', 'Mengubah takaran. Ganti berat kopi, air ikut menyesuaikan.'],
              ['log', 'Sensory Log', 'Mencatat rasa, bisa foto kemasan kopi supaya terisi otomatis.'],
              ['flavor', 'Flavor Guide', 'Belajar mengenali rasa dan aroma.'],
              ['methods', 'Brewing Methods', 'Alat seduh lain setelah kamu nyaman dengan V60.'],
              ['history', 'Brew History', 'Riwayat seduhanmu.'],
            ] as const).map(([id, name, desc]) => (
              <button key={id} onClick={() => navigate(id)} className="rounded-xl bg-white/55 p-3 text-left text-sm transition hover:bg-sage-soft/60">
                <div className="font-semibold">{name}</div>
                <div className="text-muted">{desc}</div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
