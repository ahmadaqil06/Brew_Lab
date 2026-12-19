/**
 * Original educational flavor structure based on publicly listed attribute names from the
 * World Coffee Research Sensory Lexicon (which also underlies the SCA Coffee Taster's Flavor Wheel).
 * Colors, layout, ordering and reference suggestions here are original to this app and are NOT
 * a reproduction of the official SCA/WCR artwork. Reference items are simple kitchen references,
 * not the official lexicon reference standards.
 */
export interface Descriptor { name: string; aroma: string; reference: string }
export interface SubCategory { name: string; descriptors: Descriptor[] }
export interface FlavorCategory { id: string; name: string; color: string; desc: string; subs: SubCategory[] }

const d = (name: string, aroma: string, reference: string): Descriptor => ({ name, aroma, reference })

export const FLAVORS: FlavorCategory[] = [
  {
    id: 'fruity', name: 'Fruity', color: '#C0714F', desc: 'Aroma dan rasa buah: segar, matang, atau kering. Umum pada kopi washed/natural Afrika dan light roast.',
    subs: [
      { name: 'Berry', descriptors: [d('Blackberry', 'Berry gelap, manis-asam', 'Selai blackberry'), d('Raspberry', 'Berry merah tajam, sedikit floral', 'Raspberry segar/beku'), d('Blueberry', 'Manis, jammy', 'Blueberry segar'), d('Strawberry', 'Manis merah, harum', 'Stroberi matang')] },
      { name: 'Dried Fruit', descriptors: [d('Raisin', 'Manis pekat, sedikit fermentasi', 'Kismis'), d('Prune', 'Manis gelap, dalam', 'Prune / plum kering')] },
      { name: 'Other Fruit', descriptors: [d('Coconut', 'Lemak manis tropis', 'Kelapa parut'), d('Cherry', 'Merah manis-asam', 'Ceri segar'), d('Pomegranate', 'Merah, asam-sepat', 'Biji delima'), d('Pineapple', 'Tropis, asam terang', 'Nanas'), d('Grape', 'Juicy, winey ringan', 'Anggur merah'), d('Apple', 'Malic, renyah', 'Apel hijau / merah'), d('Peach', 'Stone fruit manis', 'Persik kaleng/segar'), d('Pear', 'Manis halus, juicy', 'Pir')] },
      { name: 'Citrus Fruit', descriptors: [d('Grapefruit', 'Citrus pahit-asam', 'Jeruk bali / grapefruit'), d('Orange', 'Citrus manis', 'Jeruk manis'), d('Lemon', 'Citrus terang, tajam', 'Kulit dan air lemon'), d('Lime', 'Citrus hijau, zesty', 'Jeruk nipis')] },
    ],
  },
  {
    id: 'floral', name: 'Floral', color: '#B58DA0', desc: 'Aroma bunga dan teh. Halus dan volatil, lebih mudah tercium saat kopi hangat.',
    subs: [
      { name: 'Black Tea', descriptors: [d('Black Tea', 'Teh hitam, sedikit sepat', 'Seduhan teh hitam')] },
      { name: 'Floral', descriptors: [d('Chamomile', 'Bunga kering, manis lembut', 'Teh chamomile'), d('Rose', 'Mawar manis', 'Air mawar'), d('Jasmine', 'Melati harum, ringan', 'Teh melati')] },
    ],
  },
  {
    id: 'sweet', name: 'Sweet', color: '#C89B5E', desc: 'Kesan manis dari karamelisasi dan aromatik manis. Sweetness juga atribut rasa, bukan hanya aroma.',
    subs: [
      { name: 'Brown Sugar', descriptors: [d('Molasses', 'Gula tetes gelap', 'Molase'), d('Maple Syrup', 'Manis kayu', 'Sirup maple'), d('Caramelized', 'Karamel', 'Gula dikaramelkan'), d('Honey', 'Madu floral', 'Madu')] },
      { name: 'Vanilla', descriptors: [d('Vanilla', 'Vanila alami', 'Polong vanila')] },
      { name: 'Vanillin', descriptors: [d('Vanillin', 'Vanila sintetis, manis tajam', 'Ekstrak vanili')] },
      { name: 'Overall Sweet', descriptors: [d('Overall Sweet', 'Kesan manis umum', 'Larutan gula ringan')] },
      { name: 'Sweet Aromatics', descriptors: [d('Sweet Aromatics', 'Aroma manis (kue, permen)', 'Kue vanila')] },
    ],
  },
  {
    id: 'nutty', name: 'Nutty / Cocoa', color: '#8A5A3C', desc: 'Kacang dan cokelat. Umum pada kopi Amerika Latin dan medium roast.',
    subs: [
      { name: 'Nutty', descriptors: [d('Peanuts', 'Kacang tanah sangrai', 'Kacang tanah'), d('Hazelnut', 'Kacang manis', 'Hazelnut sangrai'), d('Almond', 'Kacang lembut, marzipan', 'Almond sangrai')] },
      { name: 'Cocoa', descriptors: [d('Chocolate', 'Cokelat susu', 'Cokelat susu'), d('Dark Chocolate', 'Cokelat pahit', 'Dark chocolate 70%+')] },
    ],
  },
  {
    id: 'spices', name: 'Spices', color: '#A2603F', desc: 'Rempah: tajam (pungent), lada, dan rempah manis.',
    subs: [
      { name: 'Pungent', descriptors: [d('Pungent', 'Tajam menusuk', 'Lada putih bubuk')] },
      { name: 'Pepper', descriptors: [d('Pepper', 'Lada hitam', 'Lada hitam tumbuk')] },
      { name: 'Brown Spice', descriptors: [d('Anise', 'Adas manis', 'Bunga lawang'), d('Nutmeg', 'Pala', 'Pala parut'), d('Cinnamon', 'Kayu manis', 'Kayu manis'), d('Clove', 'Cengkeh', 'Cengkeh')] },
    ],
  },
  {
    id: 'roasted', name: 'Roasted', color: '#5B4334', desc: 'Hasil roasting: sereal, tembakau, hingga gosong. Pada level tinggi bisa menandakan roast gelap atau defect.',
    subs: [
      { name: 'Pipe Tobacco', descriptors: [d('Pipe Tobacco', 'Tembakau manis', 'Tembakau pipa (cium saja)')] },
      { name: 'Tobacco', descriptors: [d('Tobacco', 'Tembakau kering', 'Daun tembakau')] },
      { name: 'Burnt', descriptors: [d('Acrid', 'Gosong tajam', 'Roti gosong'), d('Ashy', 'Abu', 'Abu kertas'), d('Smoky', 'Asap', 'Asap kayu'), d('Brown, Roast', 'Sangrai cokelat', 'Biji kopi dark roast')] },
      { name: 'Cereal', descriptors: [d('Grain', 'Sereal, biji-bijian', 'Oat / beras sangrai'), d('Malt', 'Malt manis', 'Susu malt / Milo')] },
    ],
  },
  {
    id: 'green', name: 'Green / Vegetative', color: '#7F9479', desc: 'Hijau, mentah, sayuran. Bisa karakter bean atau tanda under-development pada roast.',
    subs: [
      { name: 'Olive Oil', descriptors: [d('Olive Oil', 'Minyak zaitun', 'Minyak zaitun')] },
      { name: 'Raw', descriptors: [d('Raw', 'Mentah', 'Kacang mentah')] },
      { name: 'Green / Vegetative', descriptors: [d('Under-ripe', 'Buah mentah', 'Pisang mengkal'), d('Peapod', 'Kacang polong', 'Kacang kapri'), d('Fresh', 'Hijau segar', 'Daun dipotong'), d('Dark Green', 'Sayur hijau tua', 'Bayam'), d('Vegetative', 'Sayuran', 'Seledri'), d('Hay-like', 'Jerami', 'Jerami kering'), d('Herb-like', 'Herba', 'Daun basil / mint')] },
      { name: 'Beany', descriptors: [d('Beany', 'Kacang-kacangan mentah', 'Kacang hijau mentah')] },
    ],
  },
  {
    id: 'sour', name: 'Sour / Fermented', color: '#B9894A', desc: 'Asam dan fermentasi. Acidity yang menyenangkan berbeda dari sour yang tajam atau fermentasi berlebih.',
    subs: [
      { name: 'Sour', descriptors: [d('Sour Aromatics', 'Aroma asam', 'Cuka apel encer'), d('Acetic Acid', 'Cuka', 'Cuka'), d('Butyric Acid', 'Mentega tengik', 'Keju parmesan'), d('Isovaleric Acid', 'Keju, keringat', 'Keju tua'), d('Citric Acid', 'Asam sitrat', 'Larutan asam sitrat'), d('Malic Acid', 'Asam apel', 'Apel hijau')] },
      { name: 'Alcohol / Fermented', descriptors: [d('Winey', 'Anggur', 'Red wine (cium)'), d('Whiskey', 'Wiski', 'Wiski (cium)'), d('Fermented', 'Fermentasi', 'Tape'), d('Overripe', 'Terlalu matang', 'Pisang terlalu matang')] },
    ],
  },
  {
    id: 'other', name: 'Other', color: '#8C8C84', desc: 'Kimia, kertas, apek. Sering terkait defect, penyimpanan, atau air.',
    subs: [
      { name: 'Papery / Musty', descriptors: [d('Stale', 'Basi', 'Kopi bubuk lama'), d('Cardboard', 'Kardus', 'Kardus basah'), d('Papery', 'Kertas', 'Filter kertas basah'), d('Woody', 'Kayu', 'Serutan kayu'), d('Moldy / Damp', 'Lembap, jamur', 'Ruang lembap'), d('Musty / Dusty', 'Apek berdebu', 'Gudang'), d('Musty / Earthy', 'Tanah', 'Tanah basah'), d('Animalic', 'Hewani', 'Kulit/wol basah'), d('Meaty Brothy', 'Kaldu', 'Kaldu sapi'), d('Phenolic', 'Fenolik, obat', 'Plester')] },
      { name: 'Chemical', descriptors: [d('Bitter', 'Pahit', 'Larutan kafein/kina'), d('Salty', 'Asin', 'Larutan garam'), d('Medicinal', 'Obat', 'Obat batuk'), d('Petroleum', 'Minyak bumi', 'Bensin (jarak aman)'), d('Skunky', 'Sigung', 'Bir basi'), d('Rubber', 'Karet', 'Karet gelang')] },
    ],
  },
]

export const CALIBRATION = [
  { item: 'Lemon', category: 'Fruity › Citrus', task: 'Cium kulit lalu cicipi air lemon encer. Bandingkan dengan acidity kopi Kenya/Ethiopia washed.' },
  { item: 'Orange', category: 'Fruity › Citrus', task: 'Bedakan citrus manis (orange) dengan citrus tajam (lemon).' },
  { item: 'Green apple', category: 'Fruity › Other Fruit / Malic', task: 'Gigit apel hijau: kenali acidity renyah (malic).' },
  { item: 'Honey', category: 'Sweet › Brown Sugar', task: 'Larutkan ½ sdt madu dalam 50 ml air hangat; cium dan cicipi.' },
  { item: 'Dark chocolate', category: 'Nutty / Cocoa › Cocoa', task: 'Lelehkan sepotong di lidah; perhatikan pahit, manis, dan body.' },
  { item: 'Almond', category: 'Nutty / Cocoa › Nutty', task: 'Kunyah almond sangrai; perhatikan aroma nutty di retronasal.' },
  { item: 'Jasmine tea', category: 'Floral › Floral', task: 'Seduh ringan; kenali floral yang halus dan volatil.' },
  { item: 'Black tea', category: 'Floral › Black Tea', task: 'Seduh 3 menit; kenali astringency dan aroma teh.' },
]
