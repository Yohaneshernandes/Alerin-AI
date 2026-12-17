'use strict';
/* Halaman hasil-periksa. Revisi 18 November: tiap temuan tampil satu kali (di bagian 03), tanpa daftar ulang
   di ringkasan dan di bagian Mentor; Tambahkan ke Progres langsung menautkan tanpa pop up. */
function findingCard(f, i) {
  const t = f.taskId && S.tasks.find(x => x.id === f.taskId);
  /* Kartu di Progres Aktif dibuka dari halaman Progres Aktif (QC 17 November), jadi di sini hanya diantar ke sana. */
  const aksi = t
    ? `<p class="small linked">${I('check')} Ada di Progres Aktif · ${e(t.title)}</p>${B('Lihat di Progres Aktif', 'lihat-pekerjaan:' + t.id, 'text')}`
    : B('Tambahkan ke Progres', 'finding-add:' + f.id, 'primary', 'plus');
  return `<article class="repair-card ${f.severity === 'kritis' ? 'crit' : ''}"><div class="between"><span class="eyebrow">TEMUAN ${String(i + 1).padStart(2, '0')}</span>${f.severity === 'kritis' ? badge('Penting', 'amber') : ''}</div><h3>${e(f.title)}</h3><p>${e(f.fix)}</p><p class="small muted">Lokasi: ${e(f.location)}</p>${PARTS[f.part] ? `<p class="small muted">Subbagian: ${e(partLabel(f.part))}</p>` : ''}<p class="small"><strong>Mengapa:</strong> ${e(f.why)}</p>${aksi}</article>`;
}
/* Bahan yang dibaca, masing-masing dengan label sumbernya. */
function reviewBasis(r) {
  const item = (ico, judul, ket) =>
    `<div class="basis-item">${I(ico)}<div><strong>${judul}</strong><p class="small muted">${ket}</p></div></div>`;
  const rows = r.files.map(f =>
    item(f.ok ? 'file' : 'warning', e(f.name), (f.ok ? e(f.info) : 'Gagal dibaca · ' + e(f.info)) + ' · sumber: dokumen yang diunggah'),
  );
  if (r.pasted) rows.push(item('document', 'Teks yang ditempel', `${r.pasted.toLocaleString('id-ID')} karakter · sumber: informasi pengguna`));
  if (r.title) rows.push(item('edit', 'Judul penelitian', `${e(r.title)} · sumber: informasi pengguna`));
  const notes = [];
  if (r.textLen && r.textLen < 1500 && r.mode === 'bab' && r.chapter !== 'title' && !r.part)
    notes.push('Teksnya pendek, jadi kelengkapan struktur bab tidak diperiksa. Unggah bab lengkap untuk pemeriksaan struktur.');
  if (r.sections.length) notes.push(`<strong>Bagian yang terbaca:</strong> ${e(r.sections.join(', '))}`);
  else if (r.textLen) notes.push('Alerin belum mengenali judul subbagian di naskah ini.');
  if (r.focus) notes.push(`<strong>Yang kamu minta diperhatikan:</strong> ${e(r.focus)}`);
  return `<div class="review-basis">${rows.join('') || item('edit', 'Judul saja', 'Hanya judul yang diperiksa.')}</div>${notes.map(n => `<p class="small muted mt">${n}</p>`).join('')}`;
}
const HP_V2_ITEMS = [
  {
    id: 'bg',
    title: 'Latar belakang',
    review: [
      'Latar belakang sudah membahas penggunaan TikTok dan kebiasaan belajar mahasiswa secara umum. Namun, bagian ini belum menjelaskan apa yang belum dijawab oleh penelitian terdahulu.',
      'Akibatnya, alasan untuk meneliti hubungan durasi penggunaan TikTok dengan konsentrasi belajar mahasiswa semester akhir saat mengerjakan skripsi belum terlihat.',
    ],
    revision: [
      'Kajian terdahulu membahas hubungan penggunaan TikTok dengan kebiasaan belajar mahasiswa secara umum [sitasi].',
      'Penelitian ini berfokus pada hubungan durasi penggunaan TikTok dengan konsentrasi belajar mahasiswa semester akhir saat mengerjakan skripsi.',
    ],
  },
  {
    id: 'qm',
    title: 'Rumusan masalah',
    review: [
      'Pertanyaan masih terlalu luas. Rumusan masalah belum membatasi durasi penggunaan TikTok, konsentrasi belajar, dan kelompok mahasiswa yang akan diteliti.',
    ],
    revision: [
      'Apakah durasi penggunaan TikTok berhubungan dengan konsentrasi belajar mahasiswa semester akhir di Universitas X saat mengerjakan skripsi?',
    ],
  },
  {
    id: 'obj',
    title: 'Tujuan penelitian',
    review: [
      'Tujuan belum menyebutkan hubungan yang akan dianalisis. Variabel, kelompok mahasiswa, dan konteks pengerjaan skripsi perlu selaras dengan rumusan masalah.',
    ],
    revision: [
      'Penelitian ini bertujuan untuk menganalisis hubungan antara durasi penggunaan TikTok dan konsentrasi belajar mahasiswa semester akhir di Universitas X saat mengerjakan skripsi.',
    ],
  },
];

function hpFileMeta(r) {
  const fmt = r?.outputFormat === 'pdf' ? 'pdf' : r?.outputFormat === 'txt' ? 'txt' : 'docx';
  const map = {
    txt: { ext: 'txt', label: 'TXT', size: '8 KB' },
    docx: { ext: 'docx', label: 'DOCX', size: '24 KB' },
    pdf: { ext: 'pdf', label: 'PDF', size: '42 KB' },
  };
  const info = map[fmt] || map.docx;
  return {
    ...info,
    filename: `Bab I - Contoh - Hasil Perbaikan.${info.ext}`,
  };
}

function hasilPeriksaPage() {
  const r = latestReview();
  if (!r)
    return (
      pageHead('Hasil Periksa Skripsi', 'Belum ada pemeriksaan.') +
      pageEmpty('Belum ada hasil pemeriksaan', 'Pilih bab atau unggah naskah yang ingin diperiksa.', 'nav:periksa', 'Periksa Skripsi')
    );

  const rowsHtml = HP_V2_ITEMS.map(
    (item, idx) => `
      <div class="hp-v2-row">
        <div class="hp-v2-row-left">
          <span class="hp-v2-num" aria-hidden="true">${idx + 1}</span>
          <h3 class="hp-v2-item-title">${e(item.title)}</h3>
        </div>
        <div class="hp-v2-item-body">
          ${item.review.map(p => `<p>${e(p)}</p>`).join('')}
        </div>
      </div>
    `,
  ).join('');

  const syncIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>`;

  return `
    <div class="pk-page-v2 hp-v2-page">
      <div class="pk-page-head-v2 hp-v2-head">
        <h1 class="pk-page-title-v2">Periksa Skripsi</h1>
        <p class="pk-page-desc-v2">Dapatkan hasil pemeriksaan dan <br class="pk-mb-only">perbaikan untuk skripsimu.</p>
      </div>

      <section class="card hp-v2-card" aria-labelledby="hp-heading-review">
        <h2 id="hp-heading-review" class="hp-v2-card-title">Hasil Pemeriksaan</h2>
        <div class="hp-v2-list">${rowsHtml}</div>
      </section>

      <section class="card hp-v2-sync-card" aria-label="Lanjutkan Perbaikan di Progres Aktif">
        <div class="hp-v2-sync-copy">
          <div class="hp-v2-sync-title-row">
            <span class="hp-v2-sync-ico" aria-hidden="true">${syncIconSvg}</span>
            <h3 class="hp-v2-sync-title">Lanjutkan Perbaikan di Progres Aktif</h3>
          </div>
          <p class="hp-v2-sync-desc">Temuan yang perlu diperbaiki akan ditambahkan sebagai pekerjaan di Progres Aktif. <br class="pk-dt-only">Buka pekerjaan tersebut untuk melihat bagian yang perlu diperbaiki dan mulai kerjakan.</p>
        </div>
        <button type="button" class="btn primary hp-v2-sync-btn" data-action="hp-send-to-progres">Kirim ke Progres Aktif</button>
      </section>
    </div>
  `;
}
/* Tambahkan ke Progres: satu kartu per subbagian (keputusan 16 November).
   - Subbagian sudah punya kartu → temuan masuk ke kartu itu; kartu yang Selesai dibuka lagi dengan alasan
     "Temuan pemeriksaan baru".
   - Belum punya kartu → kartu baru untuk subbagian tersebut. */
function addFindingToProgress(fid) {
  const r = latestReview(),
    f = r?.findings.find(x => x.id === fid);
  if (!f || f.taskId) return;
  let t = S.tasks.find(x => x.part === f.part && x.status !== 'deferred');
  const ada = !!t;
  if (t) {
    if (t.status === 'done') {
      t.status = 'todo';
      t.reopenReason = 'Temuan pemeriksaan baru';
      t.completedAt = null;
      record('Pekerjaan dibuka lagi', t.title + ' · Temuan pemeriksaan baru');
    }
  } else
    t =
      PARTS[f.part] && !S.tasks.some(x => x.part === f.part)
        ? partTask(f.part, { title: 'Perbaiki: ' + f.title, source: 'periksa', reason: f.why, doing: f.fix })
        : plainTask({
            title: 'Perbaiki: ' + f.title,
            part: f.part,
            phase: partPhase(f.part),
            source: 'periksa',
            reason: f.why,
            doing: f.fix,
            deliverable: 'Bagian yang sudah kamu perbaiki sendiri.',
          });
  (t.findingIds ??= []).includes(f.id) || t.findingIds.push(f.id);
  f.taskId = t.id;
  record('Temuan masuk ke Progres Aktif', f.title + ' → ' + t.title);
  const same = reorderTasks(true, 'Ada temuan pemeriksaan baru');
  if (same) fillSlots();
  persist();
  render();
  toast(ada ? `Temuan masuk ke kartu “${t.title}”.` : `Kartu baru “${t.title}” dibuat di Progres Aktif.`);
}

Object.assign(ACTIONS, {
  'finding-add': arg => {
    addFindingToProgress(arg);
  },
  'hp-send-to-progres': () => {
    const r = latestReview();
    if (!r) {
      go('progres');
      return;
    }
    const unlinked = (r.findings || []).filter(f => !f.taskId);
    if (unlinked.length) {
      unlinked.forEach(f => {
        let t = S.tasks.find(x => x.part === f.part && x.status !== 'deferred');
        if (t) {
          if (t.status === 'done') {
            t.status = 'todo';
            t.reopenReason = 'Temuan pemeriksaan baru';
            t.completedAt = null;
          }
        } else {
          t =
            PARTS[f.part] && !S.tasks.some(x => x.part === f.part)
              ? partTask(f.part, { title: 'Perbaiki: ' + f.title, source: 'periksa', reason: f.why, doing: f.fix })
              : plainTask({
                  title: 'Perbaiki: ' + f.title,
                  part: f.part,
                  phase: partPhase(f.part),
                  source: 'periksa',
                  reason: f.why,
                  doing: f.fix,
                  deliverable: 'Bagian yang sudah kamu perbaiki sendiri.',
                });
        }
        (t.findingIds ??= []).includes(f.id) || t.findingIds.push(f.id);
        f.taskId = t.id;
      });
      record('Hasil pemeriksaan dikirim ke Progres Aktif', r.scope || 'Periksa Skripsi');
      reorderTasks(true, 'Ada temuan pemeriksaan baru');
      fillSlots();
      persist();
    }
    go('progres');
    toast(unlinked.length ? 'Hasil pemeriksaan dikirim ke Progres Aktif.' : 'Membuka Progres Aktif.');
  },
  'hp-copy-item': arg => {
    const item = HP_V2_ITEMS.find(x => x.id === arg);
    if (!item) return;
    copyText(item.revision.join('\n\n'));
  },
  'hp-download-file': () => {
    const r = latestReview();
    const file = hpFileMeta(r);
    const lines = [
      'PERIKSA & REVISI SKRIPSI — ALERIN SKRIPSI',
      '==========================================',
      '',
      ...HP_V2_ITEMS.flatMap((it, i) => [
        `${i + 1}. ${it.title.toUpperCase()}`,
        'Hasil Pemeriksaan:',
        ...it.review,
        '',
        'Hasil Perbaikan:',
        ...it.revision,
        '',
      ]),
    ];
    download(file.filename, lines.join('\n'), 'text/plain;charset=utf-8');
    toast(`Mengunduh ${file.filename}`);
  },
});
