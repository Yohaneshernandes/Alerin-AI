'use strict';
/* Subbagian skripsi dan susunan babnya (Umum 5 bab atau templat 6 bab dari Konteks Skripsi). */
function detectMethod(text) {
  const t = String(text || '').toLowerCase();
  if (/campuran|mixed|kombinasi|sequential/.test(t)) return 'Metode campuran';
  if (/kuantitatif|survei|survey|kuesioner|regresi|korelasi|eksperimen|statistik/.test(t)) return 'Kuantitatif';
  if (/kualitatif|wawancara|fenomenologi|etnografi|studi kasus|naratif|observasi/.test(t)) return 'Kualitatif';
  if (/r ?& ?d|research and development|pengembangan/.test(t)) return 'Lainnya';
  return 'Belum ditentukan';
}
const CHAPTERS = [
  [
    'I',
    'Pendahuluan',
    [
      ['background', 'Latar Belakang', ['Topik penelitian', 'Fenomena', 'Masalah', 'Data awal|optional']],
      ['questions', 'Rumusan Masalah', ['Variabel atau fokus penelitian', 'Pertanyaan penelitian']],
      ['objectives', 'Tujuan', ['Tujuan umum', 'Tujuan khusus']],
      ['benefits', 'Manfaat', ['Manfaat teoritis', 'Manfaat praktis']],
      ['boundaries', 'Batasan Penelitian', ['Cakupan penelitian', 'Hal di luar cakupan|optional']],
    ],
  ],
  [
    'II',
    'Tinjauan Pustaka',
    [
      ['theory', 'Landasan Teori', ['Konsep atau variabel', 'Teori', 'Sumber referensi|optional']],
      ['prior', 'Penelitian Terdahulu', ['Artikel yang digunakan', 'Temuan yang dibandingkan|optional', 'Perbedaan penelitian']],
      ['framework', 'Kerangka Berpikir', ['Konsep penelitian', 'Alur hubungan variabel', 'Dasar teori']],
      ['hypothesis', 'Hipotesis', ['Hipotesis 1', 'Hipotesis 2|optional']],
    ],
  ],
  [
    'III',
    'Metode Penelitian',
    [
      ['design', 'Pendekatan dan Desain', ['Pendekatan penelitian', 'Desain penelitian']],
      ['location', 'Lokasi dan Waktu', ['Lokasi penelitian', 'Waktu penelitian']],
      ['population', 'Populasi dan Sampel', ['Populasi', 'Sampel', 'Teknik pengumpulan data']],
      ['participants', 'Informan atau Partisipan', ['Karakteristik informan', 'Kriteria pemilihan']],
      ['collection', 'Pengumpulan Data dan Instrumen', ['Jenis dan sumber data', 'Instrumen penelitian']],
      ['quality', 'Keabsahan Data dan Etika', ['Teknik pengujian keabsahan data', 'Ketentuan etika penelitian|optional']],
      ['analysis', 'Teknik Analisis', ['Metode analisis', 'Tahapan analisis', 'Perangkat analisis']],
    ],
  ],
  [
    'IV',
    'Hasil dan Pembahasan',
    [
      ['data', 'Gambaran Data', ['Paparan data', 'Karakteristik responden atau informan', 'Deskripsi data']],
      ['results', 'Hasil', ['Hasil pengolahan data', 'Temuan penelitian', 'Hasil pengujian|optional']],
      ['discussion', 'Pembahasan', ['Kaitan dengan teori', 'Penelitian yang dibandingkan']],
    ],
  ],
  [
    'V',
    'Penutup',
    [
      ['conclusion', 'Kesimpulan', ['Temuan utama', 'Jawaban rumusan masalah']],
      ['recommendations', 'Saran', ['Rekomendasi berdasarkan hasil penelitian']],
      ['limitations', 'Keterbatasan', ['Kendala penelitian', 'Keterbatasan metode', 'Ruang lingkup']],
    ],
  ],
];
const PARTS = Object.fromEntries(
  CHAPTERS.flatMap((c, i) =>
    c[2].map(p => [p[0], { id: p[0], name: p[1], fields: p[2], chapter: i + 1, roman: c[0], chapterName: c[1] }]),
  ),
);
const PART_ORDER = CHAPTERS.flatMap(c => c[2].map(p => p[0]));
/* Subbagian proposal (sampai Teknik Analisis) tidak bergantung pada nomor bab. */
const PROPOSAL_PARTS = new Set(CHAPTERS.slice(0, 3).flatMap(c => c[2].map(p => p[0])));
const PART_DEF = Object.fromEntries(CHAPTERS.flatMap(c => c[2].map(p => [p[0], p])));
const DATA_FIELDS_UMUM = ['Paparan data', 'Karakteristik responden atau informan', 'Deskripsi data'];
const DATA_FIELDS_6BAB = ['Gambaran umum objek penelitian', 'Deskripsi Data penelitian'];
const RESULTS_FIELDS_UMUM = ['Hasil pengolahan data', 'Temuan penelitian', 'Hasil pengujian|optional'];
const RESULTS_FIELDS_6BAB = ['Hasil analisis data', 'Temuan penelitian', 'Hasil pengujian|optional'];
const DISCUSSION_FIELDS_UMUM = ['Kaitan dengan teori', 'Penelitian yang dibandingkan'];
const DISCUSSION_FIELDS_6BAB = ['Pembahasan temuan', 'Kaitan dengan teori', 'Penelitian yang dibandingkan'];
/* Susunan bab kampus (QC 17 November). Isi subbagian tetap; yang berubah hanya letak babnya. */
const SUSUNAN = {
  umum: {
    label: 'Umum · 5 bab',
    bab: [
      ['Pendahuluan', ['background', 'questions', 'objectives', 'benefits', 'boundaries']],
      ['Tinjauan Pustaka', ['theory', 'prior', 'framework', 'hypothesis']],
      ['Metode Penelitian', ['design', 'location', 'population', 'participants', 'collection', 'quality', 'analysis']],
      ['Hasil dan Pembahasan', ['data', 'results', 'discussion']],
      ['Penutup', ['conclusion', 'recommendations', 'limitations']],
    ],
  },
  hasil6: {
    label: '6 bab · Hasil dan Pembahasan terpisah',
    bab: [
      ['Pendahuluan', ['background', 'questions', 'objectives', 'benefits', 'boundaries']],
      ['Tinjauan Pustaka', ['theory', 'prior', 'framework', 'hypothesis']],
      ['Metode Penelitian', ['design', 'location', 'population', 'participants', 'collection', 'quality', 'analysis']],
      ['Hasil Penelitian', ['data', 'results']],
      ['Pembahasan', ['discussion']],
      ['Penutup', ['conclusion', 'recommendations', 'limitations']],
    ],
  },
  konsep6: {
    label: '6 bab · Kerangka Konseptual terpisah',
    bab: [
      ['Pendahuluan', ['background', 'questions', 'objectives', 'benefits', 'boundaries']],
      ['Tinjauan Pustaka', ['theory', 'prior']],
      ['Kerangka Konseptual dan Hipotesis', ['framework', 'hypothesis']],
      ['Metode Penelitian', ['design', 'location', 'population', 'participants', 'collection', 'quality', 'analysis']],
      ['Hasil dan Pembahasan', ['data', 'results', 'discussion']],
      ['Penutup', ['conclusion', 'recommendations', 'limitations']],
    ],
  },
};
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const susunanId = () => (SUSUNAN[S?.konteks?.susunan] ? S.konteks.susunan : 'umum');
/* Menata ulang CHAPTERS dan nomor bab setiap subbagian sesuai susunan yang dipilih. Dipanggil setiap render. */
function applySusunan() {
  const sid = susunanId(),
    sus = SUSUNAN[sid],
    isSix = sid === 'hasil6' || sid === 'konsep6',
    noHyp = typeof S !== 'undefined' && methodKind() === 'kualitatif';
  if (PART_DEF.data) {
    PART_DEF.data[2] = isSix ? DATA_FIELDS_6BAB : DATA_FIELDS_UMUM;
    if (PARTS.data) PARTS.data.fields = PART_DEF.data[2];
  }
  if (PART_DEF.results) {
    PART_DEF.results[2] = isSix ? RESULTS_FIELDS_6BAB : RESULTS_FIELDS_UMUM;
    if (PARTS.results) PARTS.results.fields = PART_DEF.results[2];
  }
  if (PART_DEF.discussion) {
    PART_DEF.discussion[2] = isSix ? DISCUSSION_FIELDS_6BAB : DISCUSSION_FIELDS_UMUM;
    if (PARTS.discussion) PARTS.discussion.fields = PART_DEF.discussion[2];
  }
  const next = sus.bab.map(([name, ids], i) => [
    ROMAWI[i],
    name === 'Kerangka Konseptual dan Hipotesis' && noHyp ? 'Kerangka Konseptual' : name,
    ids.map(id => PART_DEF[id]),
  ]);
  CHAPTERS.length = 0;
  CHAPTERS.push(...next);
  CHAPTERS.forEach((c, i) =>
    c[2].forEach(d => Object.assign(PARTS[d[0]], { chapter: i + 1, roman: c[0], chapterName: c[1] })),
  );
}
/* Bab yang termasuk proposal (seluruh subbagiannya subbagian proposal). */
const proposalChapters = () => CHAPTERS.map((c, i) => i + 1).filter(n => CHAPTERS[n - 1][2].every(d => PROPOSAL_PARTS.has(d[0])));
const lastRoman = () => CHAPTERS[CHAPTERS.length - 1][0];
const proposalRoman = () => CHAPTERS[proposalChapters().slice(-1)[0] - 1][0];
const partLabel = id => (PARTS[id] ? `Bab ${PARTS[id].roman} · ${PARTS[id].name}` : '');
const partPhase = id => (PARTS[id] ? (PROPOSAL_PARTS.has(id) ? 1 : 7) : 1);
function methodKind() {
  const m = (S.profile.method || S.review?.method || detectMethod(S.draft?.idea || '') || '').toLowerCase();
  return /campuran|mixed/.test(m)
    ? 'campuran'
    : /kuantitatif/.test(m)
      ? 'kuantitatif'
      : /kualitatif/.test(m)
        ? 'kualitatif'
        : '';
}
/* Metode dari Konteks menjadi acuan rancangan, outline, dan opsi judul. Isian ide hanya cadangan. */
function konteksMethodLabel() {
  const m = (S.konteks?.method || S.profile?.method || '').toLowerCase();
  if (/r&d|pengembangan/.test(m)) return 'R&D';
  if (/campuran|mixed/.test(m)) return 'Metode campuran';
  if (/kuantitatif/.test(m)) return 'Kuantitatif';
  if (/kualitatif/.test(m)) return 'Kualitatif';
  return detectMethod(S.draft?.idea || '') === 'Lainnya' ? 'R&D' : detectMethod(S.draft?.idea || '');
}
function partApplies(id) {
  const k = methodKind();
  if (id === 'hypothesis') return k === 'kuantitatif' || k === 'campuran';
  return true;
}
const STEP_BY_PART = {
  questions: 'Tulis ulang rumusan masalah agar menyebut subjek, fenomena, dan fokus yang diteliti.',
  background: 'Susun ulang latar belakang: fenomena, data pendukung, lalu masalah yang diteliti.',
  objectives: 'Buat satu tujuan untuk setiap rumusan masalah.',
  benefits: 'Pisahkan manfaat teoretis dan praktis, lalu sebut pihak yang memakai hasilnya.',
  boundaries: 'Tuliskan cakupan penelitian dan hal yang tidak dibahas.',
  theory: 'Lengkapi definisi konsep dengan sumber yang bisa ditelusuri.',
  prior: 'Tambahkan penelitian terdahulu yang relevan, lalu jelaskan perbedaannya.',
  framework: 'Gambarkan alur hubungan konsep dengan dasar teorinya.',
  hypothesis: 'Tuliskan hipotesis dari kerangka berpikir dan arah dugaannya.',
  design: 'Jelaskan pendekatan dan desain, serta alasan memilihnya.',
  location: 'Tuliskan lokasi, periode, dan alasan pemilihannya.',
  population: 'Jelaskan populasi, kriteria, dan cara memilih sampel.',
  participants: 'Jelaskan kriteria informan dan cara merekrutnya.',
  quality: 'Jelaskan cara menjaga kualitas data dan izin penelitian.',
  collection: 'Cocokkan instrumen dengan data yang dibutuhkan setiap rumusan masalah.',
  analysis: 'Cocokkan teknik analisis dengan pertanyaan dan bentuk data.',
  data: 'Tuliskan sumber, periode, dan jumlah data yang benar-benar dianalisis.',
  results: 'Petakan setiap hasil ke pertanyaan penelitian dan lokasi buktinya.',
  discussion: 'Hubungkan temuan dengan teori dan penelitian terdahulu.',
  conclusion: 'Jawab setiap rumusan masalah dengan satu poin kesimpulan.',
  limitations: 'Tuliskan keterbatasan yang benar-benar terjadi dan dampaknya.',
  recommendations: 'Turunkan saran dari temuan dan keterbatasan.',
};
function splitTheoryMethod(text) {
  const parts = String(text || '')
      .split(/[;,\n]+/)
      .map(x => x.trim())
      .filter(Boolean),
    re =
      /kualitatif|kuantitatif|campuran|mixed|r&d|wawancara|kuesioner|angket|observasi|regresi|survei|eksperimen|studi kasus|etnografi|fenomenologi/i;
  return { method: parts.filter(p => re.test(p)).join('; '), theory: parts.filter(p => !re.test(p)).join('; ') };
}
function partStatus(id) {
  const t = S.tasks.find(x => x.part === id);
  if (t?.status === 'done') return ['done', 'Selesai'];
  if (t) return ['work', 'Di Progres Aktif'];
  if (S.guide.saved[id]) return ['saved', 'Tersimpan'];
  return ['', ''];
}
function nextPart(id) {
  const list = PART_ORDER.filter(partApplies);
  const i = list.indexOf(id);
  return list[i + 1] || null;
}
function partFilled(id) {
  const p = PARTS[id],
    v = S.guide?.fields?.[id] || {};
  const req = p.fields.map((f, i) => [f, i]).filter(([f]) => !f.includes('|optional'));
  const kosong = req.filter(([, i]) => !String(v['f' + i] || '').trim());
  const empty = kosong.map(([f]) => f.split('|')[0]);
  const text = req.map(([, i]) => v['f' + i] || '').join(' ');
  return {
    empty,
    emptyIdx: kosong.map(([, i]) => i),
    ok: !empty.length && text.replace(/\s/g, '').length >= 20 && !isAsal(text),
  };
}
