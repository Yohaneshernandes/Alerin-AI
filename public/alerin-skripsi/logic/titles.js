'use strict';
/* Penyusun opsi judul dan kata kunci literatur. */
function literatureKeywords(b) {
  const base = trimDot(S.draftSample ? b.focus : S.draft.topic || b.title)
    .replace(/[:;,.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const loc = trimDot(S.draft.location || '').replace(/^(pada|di)\s+/i, '');
  const method = konteksMethodLabel();
  return [
    b.title,
    `${base}${loc ? ' ' + loc : ''}`.trim(),
    `${base} ${method === 'Belum ditentukan' ? 'studi terdahulu' : method === 'R&D' ? 'penelitian pengembangan' : method.toLowerCase()}`.trim(),
  ]
    .filter((v, i, a) => v && a.indexOf(v) === i)
    .slice(0, 3);
}
function relevantLiterature(index) {
  const b = currentBundle(index);
  if (!b) return;
  const isFilm = /film|seksual|sexual|pendidikan seks|media belajar/i.test(b.title + ' ' + b.focus);
  const list = isFilm ? ALERIN.literature.slice() : [];
  if ([1, 3].includes(+index)) list.sort((a, c) => (a.kind === 'film' ? -1 : c.kind === 'film' ? 1 : 0));
  const body = list.length
    ? `<p class="vl-lead">Tiga judul artikel yang relevan dengan judul penelitianmu. Salin judulnya untuk dicari di Alerin Jurnal.</p>
       <div class="vl-list">
         ${list
           .map(
             (a, i) => `
               <article class="vl-card">
                 <div class="vl-card-top">
                   <span class="vl-badge">Artikel ${i + 1}</span>
                   <button type="button" class="vl-copy-btn" data-action="copy-literature:${e(a.id)}">
                     ${I('copy')}
                     <span>Salin Judul Artikel</span>
                   </button>
                 </div>
                 <h3 class="vl-card-title">${e(a.title)}</h3>
                 <div class="vl-card-meta">${e(a.authors)} &middot; ${e(a.year)} &middot; ${e(a.journal)}</div>
                 <p class="vl-card-desc">${e(a.relevance)}</p>
                 <div class="vl-card-mobile-act">
                   <button type="button" class="vl-copy-btn" data-action="copy-literature:${e(a.id)}">
                     ${I('copy')}
                     <span>Salin Judul Artikel</span>
                   </button>
                 </div>
               </article>
             `,
           )
           .join('')}
       </div>`
    : `<p class="vl-lead">Belum ada judul artikel terverifikasi untuk konteks ini, sehingga Alerin tidak menampilkan judul yang dibuat-buat. Gunakan kata kunci berikut untuk mencari artikel pendukung di Alerin Jurnal.</p>
       <div class="vl-list">
         ${literatureKeywords(b)
           .map(
             (k, i) => `
               <article class="vl-card">
                 <div class="vl-card-top">
                   <span class="vl-badge">Kata Kunci ${i + 1}</span>
                   <button type="button" class="vl-copy-btn" data-action="copy-keyword:${i}:${index}">
                     ${I('copy')}
                     <span>Salin Kata Kunci</span>
                   </button>
                 </div>
                 <h3 class="vl-card-title">${e(k)}</h3>
                 <div class="vl-card-mobile-act">
                   <button type="button" class="vl-copy-btn" data-action="copy-keyword:${i}:${index}">
                     ${I('copy')}
                     <span>Salin Kata Kunci</span>
                   </button>
                 </div>
               </article>
             `,
           )
           .join('')}
       </div>`;
  const titleHtml = `
    <span class="oj-modal-title-wrap">
      <span class="oj-modal-title-ico" aria-hidden="true">${I('book')}</span>
      <span class="oj-modal-title-text">Validasi Literatur</span>
    </span>
  `;
  const contentHtml = `
    <div class="vl-wrap">
      <div class="vl-context-card">
        <span class="vl-context-pill">Judul yang ditinjau</span>
        <h3>${e(b.title)}</h3>
      </div>
      ${body}
      <div class="vl-note">
        <span class="vl-note-ico" aria-hidden="true">${I('info')}</span>
        <p>Artikel rekomendasi belum otomatis menjadi sitasi atau daftar pustaka penelitianmu. Tinjau relevansi dan isinya sebelum digunakan.</p>
      </div>
    </div>
  `;
  const footHtml = `
    <button type="button" class="vl-btn-back" data-action="close-modal">Kembali</button>
    <a class="vl-btn-primary" href="https://alerin.id/features/journal" target="_blank" rel="noopener noreferrer">
      ${I('external')}
      <span>Buka Alerin Jurnal</span>
    </a>
  `;
  modal(titleHtml, contentHtml, footHtml, 'vl-modal');
}
const LOWER_WORDS = new Set([
  'dan',
  'di',
  'ke',
  'dari',
  'pada',
  'dalam',
  'terhadap',
  'untuk',
  'bagi',
  'yang',
  'dengan',
  'oleh',
  'sebagai',
  'tentang',
  'atau',
  'serta',
  'kepada',
  'antara',
  'melalui',
  'atas',
  /* Kata sambung bahasa Inggris pada nama variabel, misalnya Electronic Word of Mouth. */
  'of',
  'and',
  'the',
  'in',
  'on',
  'for',
  'to',
  'with',
]);
function titleCase(s) {
  const words = String(s).replace(/\s+/g, ' ').trim().split(' ');
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (i > 0 && w.toLowerCase() === words[i - 1].toLowerCase()) continue;
    const lw = w.toLowerCase();
    out.push(
      i > 0 && LOWER_WORDS.has(lw) ? lw : /^[A-Z0-9]{2,}$/.test(w) ? w : lw.charAt(0).toUpperCase() + lw.slice(1),
    );
  }
  return out.join(' ');
}
/* Opsi judul mengikuti metode di Konteks. Hanya saat metode belum ditentukan Alerin menawarkan alternatif metode. */
function makeTitles(d) {
  const topic = trimDot(d.topic || d.phenomenon || 'topik penelitian'),
    loc = trimDot(d.location || '').replace(/^(pada|di|bagi)\s+/i, '');
  const subj = loc || 'Mahasiswa',
    m = konteksMethodLabel();
  const pm = topic.match(/^(?:pengaruh|hubungan|peran|dampak)\s+(.+?)\s+(?:terhadap|dengan|dalam)\s+(.+)$/i);
  const a = pm ? pm[1] : topic.replace(/^(?:pengaruh|hubungan|peran|dampak)\s+/i, ''),
    yv = pm ? pm[2] : '';
  const T = (t, l, desc) => [titleCase(t), l, desc];
  if (m === 'Kuantitatif')
    return [
      T(
        pm ? `${topic} pada ${subj}` : `Pengaruh ${topic} terhadap ${subj}`,
        'Paling realistis',
        'Menguji pengaruh dengan pendekatan kuantitatif sesuai metode di Konteks.',
      ),
      T(`Persepsi ${subj} terhadap ${a}`, 'Alternatif fokus', 'Mengukur persepsi subjek melalui survei kuantitatif.'),
      T(
        yv ? `Efektivitas ${a} dalam Meningkatkan ${yv} pada ${subj}` : `Efektivitas ${a} bagi ${subj}`,
        'Alternatif desain',
        'Tetap kuantitatif, dengan desain lain seperti eksperimen semu atau uji efektivitas.',
      ),
      T(
        `Analisis Faktor ${a} pada ${subj}`,
        'Alternatif variabel',
        'Memetakan faktor dominan yang paling memengaruhi objek penelitian secara kuantitatif.',
      ),
      T(
        `Hubungan ${a} dengan Tingkat Kepuasan ${subj}`,
        'Alternatif korelasi',
        'Menguji keterkaitan antarvariabel melalui instrumen kuesioner terstruktur.',
      ),
    ];
  if (m === 'Kualitatif')
    return [
      T(`Peran ${a}${yv ? ' dalam ' + yv : ''} bagi ${subj}`, 'Paling realistis', 'Menggali peran topik bagi subjek dengan pendekatan kualitatif sesuai Konteks.'),
      T(`Pemaknaan ${subj} terhadap ${a}`, 'Alternatif fokus', 'Fokus pada cara subjek memaknai topikmu.'),
      T(`Pengalaman ${subj} terkait ${a}`, 'Alternatif desain', 'Tetap kualitatif, dengan desain fenomenologi untuk menggali pengalaman.'),
      T(`Strategi Adaptasi ${subj} dalam Menghadapi ${a}`, 'Alternatif konteks', 'Menelaah pola respons dan strategi nyata yang dialami partisipan di lapangan.'),
      T(`Dinamika Implementasi ${a} pada ${subj}`, 'Alternatif studi kasus', 'Menggali proses, hambatan, dan faktor pendukung melalui studi kasus mendalam.'),
    ];
  if (m === 'Metode campuran')
    return [
      T(
        `${pm ? topic : 'Peran ' + topic} pada ${subj}: Pendekatan Metode Campuran`,
        'Paling realistis',
        'Memadukan pengukuran dan wawancara sesuai metode di Konteks.',
      ),
      T(`Persepsi dan Pengalaman ${subj} terhadap ${a}`, 'Alternatif fokus', 'Survei persepsi, lalu wawancara untuk memahami pengalaman.'),
      T(`Analisis ${a} pada ${subj}: Studi Explanatory Sequential`, 'Alternatif desain', 'Tetap metode campuran: kuantitatif lebih dahulu, lalu kualitatif menjelaskan hasilnya.'),
      T(`Evaluasi ${a} bagi ${subj}: Desain Exploratory Sequential`, 'Alternatif urutan', 'Memulai dengan eksplorasi kualitatif lalu memperkuat temuan melalui survei kuantitatif.'),
      T(`Efektivitas dan Pemaknaan ${a} pada ${subj}`, 'Alternatif integrasi', 'Menggabungkan data skor kinerja dan narasi wawancara dalam satu analisis terpadu.'),
    ];
  if (m === 'R&D')
    return [
      T(`Pengembangan ${a} bagi ${subj}`, 'Paling realistis', 'Mengembangkan produk sesuai metode R&D di Konteks.'),
      T(`Pengembangan dan Uji Kelayakan ${a} bagi ${subj}`, 'Alternatif fokus', 'Fokus pada kelayakan produk menurut ahli dan pengguna.'),
      T(`Efektivitas ${a} Hasil Pengembangan Model ADDIE bagi ${subj}`, 'Alternatif desain', 'Tetap R&D, dengan model ADDIE dan uji efektivitas.'),
      T(`Rancang Bangun ${a} Berbasis Kebutuhan ${subj} dengan Model 4D`, 'Alternatif model', 'Menggunakan alur Define, Design, Develop, Disseminate sesuai kebutuhan pengguna.'),
      T(`Validasi dan Uji Kepraktisan ${a} untuk ${subj}`, 'Alternatif evaluasi', 'Menekankan penilaian kepraktisan dan respons pengguna pada uji coba terbatas.'),
    ];
  const t1 = `Peran ${topic} bagi ${subj}`.replace(/^Peran peran/i, 'Peran');
  return [
    T(t1, 'Paling realistis', 'Sesuai topik dan subjek yang kamu ceritakan.'),
    T(`Pemaknaan ${subj} terhadap ${topic}`, 'Alternatif fokus', 'Fokus pada cara subjek memaknai topikmu.'),
    T(
      `Pengaruh ${a} terhadap ${subj}`,
      'Alternatif metode',
      'Metode di Konteks belum ditentukan. Opsi ini menguji hubungan dengan pendekatan kuantitatif.',
    ),
    T(
      `Implementasi dan Tantangan ${a} pada ${subj}`,
      'Alternatif deskriptif',
      'Menggambarkan penerapan di lapangan beserta kendala yang dihadapi subjek.',
    ),
    T(
      `Evaluasi Kesiapan ${subj} dalam Menerapkan ${a}`,
      'Alternatif evaluasi',
      'Menilai tingkat kesiapan, dukungan, dan faktor penentu keberhasilan pada subjek.',
    ),
  ];
}
const DEFAULT_OPTS = [
  [
    'Peran Algoritma Konten Video Pendek (tiktok/reels) dalam Fenomena Social Media Fatigue dan Pola Konsumsi Informasi Audiens Muda bagi Pengguna Aktif Tiktok dan Instagram Reels Usia 18–25 Tahun (mahasiswa atau Pekerja Awal) di Kota Malang',
    'Paling realistis',
    'Menggali peran topik bagi subjek dengan pendekatan kualitatif sesuai Konteks.',
    'Ketepatan rumusan dan dukungan sumber perlu dibahas dengan pembimbing.',
  ],
  [
    'Pemaknaan Pengguna Aktif Tiktok dan Instagram Reels Usia 18–25 Tahun (mahasiswa atau Pekerja Awal) di Kota Malang terhadap Algoritma Konten Video Pendek (tiktok/reels)',
    'Alternatif fokus',
    'Fokus pada cara subjek memaknai topikmu.',
    'Ketepatan rumusan dan dukungan sumber perlu dibahas dengan pembimbing.',
  ],
  [
    'Pengalaman Pengguna Aktif Tiktok dan Instagram Reels Usia 18–25 Tahun (mahasiswa atau Pekerja Awal) di Kota Malang Terkait Algoritma Konten Video Pendek (tiktok/reels)',
    'Alternatif desain',
    'Tetap kualitatif, dengan desain fenomenologi untuk menggali pengalaman.',
    'Ketepatan rumusan dan dukungan sumber perlu dibahas dengan pembimbing.',
  ],
  [
    'Strategi Regulasi Diri Pengguna Aktif Tiktok dan Instagram Reels Usia 18–25 Tahun di Kota Malang dalam Mengelola Social Media Fatigue',
    'Alternatif konteks',
    'Menelaah langkah pengendalian diri audiens muda dalam menghadapi kelelahan bermedia sosial.',
    'Ketepatan rumusan dan dukungan sumber perlu dibahas dengan pembimbing.',
  ],
  [
    'Dinamika Konsumsi Konten Video Pendek (tiktok/reels) dan Dampaknya terhadap Fokus Aktivitas Audiens Muda di Kota Malang',
    'Alternatif studi kasus',
    'Menggali keterkaitan intensitas tontonan video pendek dengan pola keseharian audiens.',
    'Ketepatan rumusan dan dukungan sumber perlu dibahas dengan pembimbing.',
  ],
];

function titleOptions() {
  const maxTitles = typeof limit === 'function' ? Number(limit().titles || 3) : 3;
  const isDefaultOrTest =
    !S.draft?.topic ||
    isAsal(S.draft.topic) ||
    /algoritma|video pendek|fatigue|reels/i.test(S.draft.topic) ||
    String(S.draft.topic).length < 5;
  if (isDefaultOrTest) {
    return DEFAULT_OPTS.slice(0, maxTitles);
  }
  if (S.draftSample) return ALERIN.titles.slice(0, maxTitles);
  return makeTitles(S.draft)
    .slice(0, maxTitles)
    .map(([t, l, d]) => [
      t,
      l,
      d,
      'Ketepatan rumusan dan dukungan sumber dibahas bersama pembimbing.',
    ]);
}
