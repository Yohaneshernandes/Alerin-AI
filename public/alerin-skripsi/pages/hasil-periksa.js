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
const HP_CHAPTER_CORE_PARTS = {
  1: ['background', 'questions', 'objectives'],
  2: ['theory', 'prior', 'framework'],
  3: ['design', 'population', 'collection', 'analysis'],
  4: ['data', 'results', 'discussion'],
  5: ['conclusion', 'recommendations', 'limitations'],
};

function hpTrimText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function buildHasilPeriksaItems(r) {
  if (!r) return [];
  const files = Array.isArray(r.files) ? r.files : [];
  const okDocs = files.filter(f => f.ok && f.kind !== 'image' && f.kind !== 'audio');
  const mediaFiles = files.filter(f => f.ok && (f.kind === 'image' || f.kind === 'audio'));
  const failedDocs = files.filter(f => !f.ok);
  const findings = Array.isArray(r.findings) ? r.findings : [];
  const detected = Array.isArray(r.detectedParts) ? r.detectedParts : [];
  const noteText = String(r.noteText || '').trim();
  const docNames = okDocs.map(f => f.name).join(', ');

  if (r.chapter === 'title') {
    const titleFindings = findings.filter(f => f.part === 'background' || !f.part);
    const review = titleFindings.length
      ? [
          `Pada judul “${r.title || 'Judul penelitian'}”, ditemukan catatan: ${titleFindings.map(f => `${f.title} (${f.why})`).join(' ')}`,
          titleFindings.map(f => f.fix).join(' '),
        ]
      : [
          `Judul “${r.title || 'Judul penelitian'}” sudah diperiksa. Panjang kata dan penanda subjek/konteks penelitian terlihat cukup jelas.`,
          'Pastikan seluruh variabel atau fokus utama pada judul juga tercermin di rumusan masalah dan metode.',
        ];
    return [{ id: 'title', part: 'background', title: 'Judul Penelitian', review }];
  }

  const items = [];
  const byPart = new Map();
  for (const f of findings) {
    const key = f.part || 'background';
    if (!byPart.has(key)) byPart.set(key, []);
    byPart.get(key).push(f);
  }

  if (failedDocs.length && !okDocs.length && !noteText) {
    items.push({
      id: 'unreadable-file',
      title: failedDocs.length === 1 ? failedDocs[0].name : 'Berkas Terunggah',
      review: [
        `Berkas ${failedDocs.map(f => `${f.name} (${f.info})`).join('; ')} belum dapat dibaca teksnya oleh sistem.`,
        'Unggah ulang file berformat DOCX atau PDF yang teksnya dapat diseleksi, atau tuliskan isi/catatan pada kolom Catatan Pemeriksaan.',
      ],
    });
  }

  if (mediaFiles.length) {
    const imgs = mediaFiles.filter(f => f.kind === 'image');
    const audios = mediaFiles.filter(f => f.kind === 'audio');
    const labelParts = [];
    if (imgs.length) labelParts.push(`lampiran gambar (${imgs.map(f => f.name).join(', ')})`);
    if (audios.length) labelParts.push(`rekaman audio (${audios.map(f => f.name).join(', ')})`);
    items.push({
      id: 'media-attachments',
      title: imgs.length && !audios.length ? 'Lampiran Gambar' : audios.length && !imgs.length ? 'Rekaman Audio' : 'Lampiran Media',
      review: [
        `Bahan pemeriksaan mencakup ${labelParts.join(' dan ')} untuk cakupan ${r.scope || 'Periksa Skripsi'}.`,
        noteText
          ? `Catatan pemeriksaanmu (“${hpTrimText(noteText, 130)}”) telah dipadukan untuk meninjau bagian terkait.`
          : 'Tambahkan catatan pemeriksaan singkat jika ada bagian spesifik pada gambar atau rekaman audio yang ingin difokuskan.',
      ],
    });
  }

  let partIds = [];
  const detectedIds = detected.map(d => d.id).filter(id => PARTS[id]);
  const findingPartIds = [...byPart.keys()].filter(id => PARTS[id]);

  if (r.part && PARTS[r.part]) {
    partIds = [r.part];
  } else if (detectedIds.length) {
    const chNum = /^\d+$/.test(String(r.chapter || '')) ? +r.chapter : 0;
    const inChosenChapter = chNum ? detectedIds.filter(id => PARTS[id]?.chapter === chNum) : [];
    // Jika berkas yang diunggah memuat subbagian dari bab tertentu, ikuti struktur isi berkas yang sebenarnya terbaca.
    partIds = inChosenChapter.length ? inChosenChapter : detectedIds;
  } else if (/^\d+$/.test(String(r.chapter || '')) && CHAPTERS[+r.chapter - 1]) {
    const chNum = +r.chapter;
    const core = (HP_CHAPTER_CORE_PARTS[chNum] || CHAPTERS[chNum - 1][2].map(x => x[0])).filter(id => partApplies(id));
    partIds = core.length ? core : CHAPTERS[chNum - 1][2].map(x => x[0]).slice(0, 3);
  } else {
    partIds = ['background', 'theory', 'design', 'results', 'conclusion'].filter(id => PARTS[id] && partApplies(id));
  }

  for (const pid of findingPartIds) {
    if (!partIds.includes(pid)) partIds.push(pid);
  }

  const showParts = !(failedDocs.length && !okDocs.length && !noteText && !findings.length);
  if (showParts) {
    for (const partId of partIds) {
      const partMeta = PARTS[partId];
      if (!partMeta) continue;
      const partFindings = byPart.get(partId) || [];
      const det = detected.find(d => d.id === partId);
      const sourcePrefix = docNames ? `Pada berkas ${docNames}, ` : '';
      let review;

      if (partFindings.length) {
        const primary = partFindings[0];
        const locSnippet =
          primary.location && String(primary.location).startsWith('“') ? ` Potongan terkait: ${primary.location}.` : '';
        const extra =
          partFindings.length > 1
            ? ` Selain itu, perlu diperhatikan: ${partFindings
                .slice(1)
                .map(f => `${f.title} (${f.why})`)
                .join(' ')}`
            : '';
        review = [
          `${sourcePrefix}bagian ${partMeta.name.toLowerCase()} mencatat temuan “${primary.title}”. ${primary.why}${locSnippet}${extra}`,
          partFindings.map(f => f.fix).join(' '),
        ];
      } else if (det) {
        const excerptNote = det.excerpt ? ` (“${hpTrimText(det.excerpt, 130)}”)` : '';
        const citNote = r.citationCount
          ? `${r.citationCount} sitasi terdeteksi pada bahan pemeriksaan`
          : 'belum ditemukan penanda sitasi eksplisit pada potongan teks ini';
        const methodNote =
          r.methodDetected && r.methodDetected !== 'Belum ditentukan'
            ? ` dengan indikasi pendekatan ${r.methodDetected.toLowerCase()}.`
            : '.';
        review = [
          `${sourcePrefix}subbagian ${partMeta.name} terbaca di naskah${excerptNote}. Secara umum, ${citNote}${methodNote}`,
          STEP_BY_PART[partId] || `Pastikan isi ${partMeta.name.toLowerCase()} tetap selaras dengan ${r.scope || 'cakupan penelitian'}.`,
        ];
      } else if (okDocs.length) {
        const lenInfo = r.wordCount
          ? `${r.wordCount.toLocaleString('id-ID')} kata`
          : `${(r.textLen || 0).toLocaleString('id-ID')} karakter`;
        const excerptSentence = r.docExcerpt
          ? ` Isi berkas yang terbaca diawali dengan pembahasan: “${hpTrimText(r.docExcerpt, 125)}”.`
          : '';
        review = [
          `Berkas ${docNames} sudah terbaca (${lenInfo}), namun judul subbagian ${partMeta.name} belum terdeteksi secara eksplisit di dalam dokumen.${excerptSentence}`,
          STEP_BY_PART[partId] || `Tambahkan atau pertegas bagian ${partMeta.name.toLowerCase()} agar sesuai struktur ${r.scope || 'skripsi'}.`,
        ];
      } else if (noteText) {
        review = [
          `Berdasarkan catatan pemeriksaan (“${hpTrimText(noteText, 130)}”), bagian ${partMeta.name} ditinjau untuk cakupan ${r.scope || 'Periksa Skripsi'}.`,
          STEP_BY_PART[partId] || `Pastikan isi ${partMeta.name.toLowerCase()} menjawab fokus yang ingin diperiksa.`,
        ];
      } else {
        review = [
          `Bagian ${partMeta.name} diperiksa sesuai cakupan ${r.scope || 'Periksa Skripsi'}.`,
          STEP_BY_PART[partId] || `Lengkapi komponen utama ${partMeta.name.toLowerCase()} dan selaraskan dengan bagian lainnya.`,
        ];
      }

      items.push({
        id: partId,
        part: partId,
        title: partMeta.name,
        review,
      });
    }
  }

  if (noteText && (okDocs.length || mediaFiles.length)) {
    items.push({
      id: 'catatan-pemeriksaan',
      title: 'Catatan Pemeriksaan',
      review: [
        `Arahan yang kamu sertakan: “${hpTrimText(noteText, 160)}”.`,
        findings.length
          ? `Hasil pemeriksaan memprioritaskan ${findings.length} temuan terkait pada cakupan ${r.scope || 'Periksa Skripsi'} agar selaras dengan catatan tersebut.`
          : `Pemeriksaan pada ${docNames || 'lampiran terunggah'} telah disesuaikan dengan catatan yang kamu tuliskan.`,
      ],
    });
  }

  return items;
}

function hpFileMeta(r) {
  const fmt = r?.outputFormat === 'pdf' ? 'pdf' : r?.outputFormat === 'txt' ? 'txt' : 'docx';
  const map = {
    txt: { ext: 'txt', label: 'TXT', size: '8 KB' },
    docx: { ext: 'docx', label: 'DOCX', size: '24 KB' },
    pdf: { ext: 'pdf', label: 'PDF', size: '42 KB' },
  };
  const info = map[fmt] || map.docx;
  const rawBase =
    (r?.files?.[0]?.name || r?.scope || 'Skripsi')
      .replace(/\.[^.]+$/, '')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .trim() || 'Skripsi';
  return {
    ...info,
    filename: `${rawBase} - Hasil Pemeriksaan.${info.ext}`,
  };
}

function hasilPeriksaPage() {
  const r = latestReview();
  if (!r)
    return (
      pageHead('Hasil Periksa Skripsi', 'Belum ada pemeriksaan.') +
      pageEmpty('Belum ada hasil pemeriksaan', 'Pilih bab atau unggah naskah yang ingin diperiksa.', 'nav:periksa', 'Periksa Skripsi')
    );

  const items = buildHasilPeriksaItems(r);
  const rowsHtml = items
    .map(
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
    )
    .join('');

  const syncIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>`;
  const alreadyInProgres =
    Boolean(r.sentToProgres) ||
    Boolean(S.hasilOpenedFromProgres) ||
    (Array.isArray(r.findings) && r.findings.length > 0 && r.findings.every(f => Boolean(f.taskId)));
  const syncCardHtml = alreadyInProgres
    ? ''
    : `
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
    `;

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

      ${syncCardHtml}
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
    if (!r.inspectionId) r.inspectionId = r.id;
    const dupSent = (S.reviews || []).find(
      x => x && x.sentToProgres && (x.inspectionId || x.id) === r.inspectionId,
    );
    if (dupSent) {
      const targetCardId = 'rv:' + dupSent.id;
      const targetRecap =
        typeof buildProgresRecapItems === 'function'
          ? buildProgresRecapItems().find(item => item.id === targetCardId)
          : null;
      if (typeof progressTab !== 'undefined') progressTab = targetRecap?.isDone ? 'selesai' : 'sedang';
      if (typeof paFilter !== 'undefined') paFilter = 'all';
      if (typeof paSelectedId !== 'undefined') paSelectedId = targetCardId;
      if (typeof paMobileOpenId !== 'undefined') paMobileOpenId = targetCardId;
      persist();
      go('progres');
      toast('Hasil pemeriksaan sudah terkirim ke Progres Aktif.');
      return;
    }
    const chNum = /^\d+$/.test(String(r.chapter || '')) ? +r.chapter : 0;
    const hasMulaiBab =
      chNum > 0 &&
      typeof hasMulaiBabProgressCard === 'function'
        ? hasMulaiBabProgressCard(chNum)
        : chNum > 0 &&
          ((CHAPTERS[chNum - 1]?.[2] || []).some(([pid]) => Boolean(S.guide?.saved?.[pid])) ||
            (S.tasks || []).some(t => t.source === 'mulai' && t.part && PARTS[t.part]?.chapter === chNum));
    r.hadMulaiBabAtSend = Boolean(hasMulaiBab);
    r.sentBabCount = CHAPTERS.length;
    r.sentSusunanKey = typeof susunanId === 'function' ? susunanId() : 'umum';
    r.sentTitle = String(r.title || S.title || '').trim();
    r.sentAt = new Date().toISOString();
    let added = 0;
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
        added++;
      });
    } else {
      const partItems = buildHasilPeriksaItems(r).filter(item => item.part && PARTS[item.part]);
      partItems.forEach(item => {
        let t = S.tasks.find(x => x.part === item.part && x.status !== 'deferred');
        if (!t) {
          partTask(item.part, {
            title: 'Tinjau: ' + item.title,
            source: 'periksa',
            reason: item.review[0] || `Hasil pemeriksaan untuk ${item.title}.`,
            doing: item.review[1] || STEP_BY_PART[item.part] || `Periksa kembali bagian ${item.title.toLowerCase()}.`,
          });
          added++;
        }
      });
    }
    r.sentToProgres = true;
    S.periksaSentToProgres = true;
    if (added) {
      record('Hasil pemeriksaan dikirim ke Progres Aktif', r.scope || 'Periksa Skripsi');
      reorderTasks(true, 'Ada temuan pemeriksaan baru');
      fillSlots();
    }
    const targetCardId = 'rv:' + r.id;
    const targetRecap =
      typeof buildProgresRecapItems === 'function'
        ? buildProgresRecapItems().find(item => item.id === targetCardId)
        : null;
    if (typeof progressTab !== 'undefined') progressTab = targetRecap?.isDone ? 'selesai' : 'sedang';
    if (typeof paFilter !== 'undefined') paFilter = 'all';
    if (typeof paSelectMode !== 'undefined') paSelectMode = false;
    if (typeof paCheckedIds !== 'undefined') paCheckedIds = [];
    if (typeof paUsedSelectAll !== 'undefined') paUsedSelectAll = false;
    if (typeof paSelectedId !== 'undefined') paSelectedId = targetCardId;
    if (typeof paMobileOpenId !== 'undefined') paMobileOpenId = targetCardId;
    persist();
    go('progres');
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        document.querySelector('.pa-list-card.is-active, .pa-list-card.is-mobile-open')?.scrollIntoView?.({
          block: 'nearest',
          behavior: S.settings?.motion ? 'smooth' : 'auto',
        });
      });
    }
    toast('Hasil pemeriksaan dikirim ke Progres Aktif.');
  },
  'hp-copy-item': arg => {
    const r = latestReview();
    const item = buildHasilPeriksaItems(r).find(x => x.id === arg);
    if (!item) return;
    copyText(item.review.join('\n\n'));
  },
  'hp-download-file': () => {
    const r = latestReview();
    const items = buildHasilPeriksaItems(r);
    const file = hpFileMeta(r);
    const lines = [
      'HASIL PEMERIKSAAN SKRIPSI - ALERIN SKRIPSI',
      '==========================================',
      ...(r?.scope ? [`Cakupan: ${r.scope}`] : []),
      ...(r?.files?.length ? [`Berkas: ${r.files.map(f => f.name).join(', ')}`] : []),
      '',
      ...items.flatMap((it, i) => [
        `${i + 1}. ${it.title.toUpperCase()}`,
        'Hasil Pemeriksaan:',
        ...it.review,
        '',
      ]),
    ];
    download(file.filename, lines.join('\n'), 'text/plain;charset=utf-8');
    toast(`Mengunduh ${file.filename}`);
  },
});
