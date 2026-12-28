'use strict';
/* Halaman riwayat: arsip hasil Mulai Skripsi & Periksa Skripsi dalam dialog baca-saja. */
let rwFilterTab = 'all';
let rwSearchQuery = '';
let rwSavedScrollY = 0;

function historyCategory(h) {
  if (h?.category === 'periksa' || h?.category === 'mulai') return h.category;
  const txt = `${h?.title || ''} ${h?.detail || ''}`;
  if (/Periksa Skripsi|Pemeriksaan|Penerapan Revisi|Arahan Dosen/i.test(txt)) return 'periksa';
  return 'mulai';
}

function rwFormatTime(iso) {
  if (!iso) return '';
  const lt = typeof localTime === 'function' ? localTime(iso) : '';
  return lt ? `${lt} WIB` : '';
}

function rwIsDownloadable(h) {
  if (!h) return false;
  if (['keputusan', 'analisa-bab'].includes(h.kind)) return false;
  if (typeof h.downloadable === 'boolean') return h.downloadable;
  return true;
}

function rwFilteredItems() {
  const all = (Array.isArray(S.history) ? S.history : []).filter(h =>
    typeof isAllowedRiwayatItem === 'function' ? isAllowedRiwayatItem(h) : true,
  );
  const q = rwSearchQuery.trim().toLowerCase();
  return all.filter(h => {
    if (rwFilterTab !== 'all' && historyCategory(h) !== rwFilterTab) return false;
    if (!q) return true;
    const hay = [
      h.title || '',
      h.detail || '',
      h.researchTitle || '',
      ...(Array.isArray(h.sources) ? h.sources : []),
      historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi',
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

function rwRenderListHtml() {
  const list = rwFilteredItems();
  if (!list.length) {
    return `<div class="rw-empty">
      <p>${
        rwSearchQuery.trim()
          ? 'Belum ada riwayat yang cocok dengan kata kunci pencarianmu.'
          : 'Belum ada catatan riwayat pada kategori ini.'
      }</p>
    </div>`;
  }
  return `<div class="rw-list">
    ${list
      .map(h => {
        const cat = historyCategory(h);
        const catLabel = cat === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
        const iconName = cat === 'periksa' ? 'document' : 'compass';
        return `
          <div class="rw-item">
            <div class="rw-item-icon" aria-hidden="true">
              ${I(iconName)}
            </div>
            <div class="rw-item-body">
              <div class="rw-item-content">
                <div class="rw-item-top">
                  <span class="rw-cat-pill">${catLabel}</span>
                  <div class="rw-item-title">${e(h.title)}</div>
                </div>
                ${h.detail ? `<div class="rw-item-detail">${e(h.detail)}</div>` : ''}
                <div class="rw-item-meta">
                  <span class="rw-meta-time">${e(rwFormatTime(h.time))}</span>
                </div>
              </div>
              <div class="rw-item-action">
                <button type="button" class="rw-btn-open" data-action="history-open:${e(h.id)}">
                  <span>Buka</span>
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('')}
  </div>`;
}

function rwUpdateTabCounts() {
  const all = (Array.isArray(S.history) ? S.history : []).filter(h =>
    typeof isAllowedRiwayatItem === 'function' ? isAllowedRiwayatItem(h) : true,
  );
  const totalCount = all.length;
  const mulaiCount = all.filter(h => historyCategory(h) === 'mulai').length;
  const periksaCount = all.filter(h => historyCategory(h) === 'periksa').length;
  const map = { all: totalCount, mulai: mulaiCount, periksa: periksaCount };
  $$('.rw-tab').forEach(btn => {
    const key = String(btn.dataset.action || '').replace('rw-filter:', '');
    const cnt = btn.querySelector('.rw-tab-count');
    if (cnt && Object.hasOwn(map, key)) cnt.textContent = String(map[key]);
  });
}

function riwayatPage() {
  const all = (Array.isArray(S.history) ? S.history : []).filter(h =>
    typeof isAllowedRiwayatItem === 'function' ? isAllowedRiwayatItem(h) : true,
  );
  const totalCount = all.length;
  const mulaiCount = all.filter(h => historyCategory(h) === 'mulai').length;
  const periksaCount = all.filter(h => historyCategory(h) === 'periksa').length;

  return `
    <div class="rw-page">
      <div class="rw-head">
        <h1 class="rw-title">Riwayat</h1>
        <p class="rw-desc">Semua catatan hasil penyusunan dan pemeriksaan skripsimu tersimpan di sini.</p>
      </div>

      <section class="rw-card">
        <div class="rw-toolbar">
          <div class="rw-tabs" role="tablist" aria-label="Filter riwayat">
            <button type="button" role="tab" aria-selected="${rwFilterTab === 'all'}" class="rw-tab ${rwFilterTab === 'all' ? 'is-active' : ''}" data-action="rw-filter:all">
              <span>Semua Riwayat</span>
              <span class="rw-tab-count">${totalCount}</span>
            </button>
            <button type="button" role="tab" aria-selected="${rwFilterTab === 'mulai'}" class="rw-tab ${rwFilterTab === 'mulai' ? 'is-active' : ''}" data-action="rw-filter:mulai">
              <span><span class="rw-tab-prefix">Riwayat </span>Mulai Skripsi</span>
              <span class="rw-tab-count">${mulaiCount}</span>
            </button>
            <button type="button" role="tab" aria-selected="${rwFilterTab === 'periksa'}" class="rw-tab ${rwFilterTab === 'periksa' ? 'is-active' : ''}" data-action="rw-filter:periksa">
              <span><span class="rw-tab-prefix">Riwayat </span>Periksa Skripsi</span>
              <span class="rw-tab-count">${periksaCount}</span>
            </button>
          </div>

          <label class="rw-search" for="rw-search-input">
            <span class="rw-search-ico" aria-hidden="true">${I('search')}</span>
            <input id="rw-search-input" type="search" value="${e(rwSearchQuery)}" placeholder="Cari riwayat..." autocomplete="off" aria-label="Cari riwayat">
          </label>
        </div>

        <div id="rw-list-container">
          ${rwRenderListHtml()}
        </div>
      </section>
    </div>
  `;
}

function rwPlainText(h) {
  if (!h) return '';
  const catLabel = historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
  const lines = [
    `[${catLabel}] ${h.title}`,
    rwFormatTime(h.time),
    '',
    `Judul Penelitian: ${h.researchTitle || 'Belum ditentukan'}`,
  ];
  if (Array.isArray(h.sources) && h.sources.length) {
    lines.push(`Sumber: ${h.sources.join(', ')}`);
  }
  lines.push('', 'ISI HASIL TERSIMPAN');

  if (h.category === 'periksa' && h.columns) {
    const leftTitle = h.columns.leftTitle || 'Masukan / Arahan Dosen';
    const rightTitle = h.columns.rightTitle || 'Saran Perbaikan (Saran Alerin)';
    lines.push('', `--- ${leftTitle} ---`);
    for (const it of h.columns.items || []) {
      lines.push(`${it.heading}`, String(it.left || ''), '');
    }
    lines.push(`--- ${rightTitle} ---`);
    for (const it of h.columns.items || []) {
      lines.push(`${it.heading}`, String(it.right || ''), '');
    }
    if (h.columns.snippetText) {
      lines.push(`--- ${h.columns.snippetTitle || 'Cuplikan Draf Bab Setelah Diperbarui'} ---`, h.columns.snippetText, '');
    }
  } else {
    for (const sec of h.sections || []) {
      lines.push('', sec.heading);
      if (sec.text) lines.push(sec.text);
      if (Array.isArray(sec.bullets)) {
        for (const b of sec.bullets) lines.push(`• ${b}`);
      }
    }
    if (!h.sections?.length && h.detail) {
      lines.push('', h.detail);
    }
  }

  const disclaimer =
    typeof PA_MAIN_DISCLAIMER_TEXT === 'string'
      ? PA_MAIN_DISCLAIMER_TEXT
      : 'Alerin hanya memberikan contoh dan gambaran. Draf skripsi harus tetap dikembangkan dengan pikiran dan bahasamu sendiri, serta dikonsultasikan bersama dosen pembimbing sesuai pedoman skripsi yang berlaku.';
  lines.push('', 'Disclaimer Alerin:', disclaimer);
  return lines.join('\n').trim();
}

async function rwDownloadDocx(h) {
  if (!h || !rwIsDownloadable(h)) return;
  const docxLib =
    typeof ensureDocxLibrary === 'function'
      ? await ensureDocxLibrary()
      : (() => {
          if (typeof docx !== 'undefined') return docx;
          throw new Error('Pustaka DOCX belum tersedia.');
        })();
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = docxLib;

  const baseName = (h.downloadLabel || h.title || 'Riwayat_Alerin')
    .slice(0, 46)
    .replace(/[^a-zA-Z0-9\s_-]+/g, '')
    .trim()
    .replace(/\s+/g, '_');
  const filename = `${baseName || 'Hasil_Alerin_Skripsi'}.docx`;
  const catLabel = historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';

  const children = [
    new Paragraph({
      spacing: { after: 60 },
      children: [new TextRun({ text: catLabel.toUpperCase(), font: 'Times New Roman', size: 20, bold: true, color: '186DD8' })],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 80 },
      children: [new TextRun({ text: String(h.title || ''), font: 'Times New Roman', size: 28, bold: true })],
    }),
    new Paragraph({
      spacing: { after: 180 },
      children: [new TextRun({ text: rwFormatTime(h.time), font: 'Times New Roman', size: 20, color: '64748B' })],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({ text: 'Judul Penelitian: ', font: 'Times New Roman', size: 24, bold: true }),
        new TextRun({ text: String(h.researchTitle || 'Belum ditentukan'), font: 'Times New Roman', size: 24 }),
      ],
    }),
  ];

  if (Array.isArray(h.sources) && h.sources.length) {
    children.push(
      new Paragraph({
        spacing: { after: 180 },
        children: [
          new TextRun({ text: 'Sumber: ', font: 'Times New Roman', size: 24, bold: true }),
          new TextRun({ text: h.sources.join(', '), font: 'Times New Roman', size: 24 }),
        ],
      }),
    );
  }

  const pushParagraphLines = (text, opts = {}) => {
    const lines = String(text || '')
      .split(/\r?\n+/)
      .map(l => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120, line: 340 },
          ...(opts.indent ? { indent: { left: opts.indent } } : {}),
          children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
        }),
      );
    }
  };

  if (h.category === 'periksa' && h.columns) {
    const leftTitle = h.columns.leftTitle || 'Masukan / Arahan Dosen';
    const rightTitle = h.columns.rightTitle || 'Saran Perbaikan (Saran Alerin)';
    for (const it of h.columns.items || []) {
      children.push(
        new Paragraph({
          spacing: { before: 180, after: 80 },
          children: [new TextRun({ text: String(it.heading || ''), font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [new TextRun({ text: `${leftTitle}:`, font: 'Times New Roman', size: 22, bold: true, color: '475569' })],
        }),
      );
      pushParagraphLines(it.left);
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [new TextRun({ text: `${rightTitle}:`, font: 'Times New Roman', size: 22, bold: true, color: '186DD8' })],
        }),
      );
      pushParagraphLines(it.right);
    }
    if (h.columns.snippetText) {
      children.push(
        new Paragraph({
          spacing: { before: 200, after: 80 },
          children: [
            new TextRun({
              text: String(h.columns.snippetTitle || 'Cuplikan Draf Bab Setelah Diperbarui'),
              font: 'Times New Roman',
              size: 24,
              bold: true,
            }),
          ],
        }),
      );
      pushParagraphLines(h.columns.snippetText);
    }
  } else {
    for (const sec of h.sections || []) {
      children.push(
        new Paragraph({
          spacing: { before: 180, after: 80 },
          children: [new TextRun({ text: String(sec.heading || ''), font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      if (sec.text) pushParagraphLines(sec.text);
      if (Array.isArray(sec.bullets)) {
        for (const b of sec.bullets) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              indent: { left: 420 },
              spacing: { after: 90, line: 340 },
              children: [new TextRun({ text: `• ${b}`, font: 'Times New Roman', size: 24 })],
            }),
          );
        }
      }
    }
  }

  const disclaimer =
    typeof PA_MAIN_DISCLAIMER_TEXT === 'string'
      ? PA_MAIN_DISCLAIMER_TEXT
      : 'Alerin hanya memberikan contoh dan gambaran. Draf skripsi harus tetap dikembangkan dengan pikiran dan bahasamu sendiri, serta dikonsultasikan bersama dosen pembimbing sesuai pedoman skripsi yang berlaku.';

  children.push(
    new Paragraph({
      spacing: { before: 320, after: 60 },
      children: [new TextRun({ text: 'Catatan & Disclaimer Alerin Skripsi', font: 'Times New Roman', size: 22, bold: true, color: '475569' })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { after: 120, line: 320 },
      children: [new TextRun({ text: disclaimer, font: 'Times New Roman', size: 20, italics: true, color: '64748B' })],
    }),
  );

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: `${h.title} - ${h.researchTitle || 'Alerin Skripsi'}`,
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  const ok = await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  if (ok) toast('Dokumen Word (.docx) berhasil diunduh (0 kredit).');
}

function rwRenderSectionsHtml(sections) {
  if (!Array.isArray(sections) || !sections.length) return '';
  return sections
    .map(sec => {
      const paras = sec.text
        ? String(sec.text)
            .split(/\r?\n+/)
            .map(l => l.trim())
            .filter(Boolean)
            .map(l => `<p class="rw-m-sec-p">${e(l)}</p>`)
            .join('')
        : '';
      const bullets =
        Array.isArray(sec.bullets) && sec.bullets.length
          ? `<ul class="rw-m-sec-list">${sec.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>`
          : '';
      return `
        <div class="rw-m-sec">
          <h4 class="rw-m-sec-title">${e(sec.heading)}</h4>
          ${paras}
          ${bullets}
        </div>
      `;
    })
    .join('');
}

function rwDetailModal(h) {
  if (!h) return;
  rwSavedScrollY = typeof window !== 'undefined' ? window.scrollY || window.pageYOffset || 0 : 0;
  lastFocus = document.activeElement;
  modalDirty = false;
  document.body.style.overflow = 'hidden';

  const cat = historyCategory(h);
  const badgeLabel = cat === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
  const downloadable = rwIsDownloadable(h);
  const hasSources = Array.isArray(h.sources) && h.sources.length > 0;
  const isTwoCol = cat === 'periksa' && h.columns && Array.isArray(h.columns.items);

  const storedContentHtml = isTwoCol
    ? `
      <div class="rw-m-cols">
        <div class="rw-m-col-card">
          <h4 class="rw-m-col-title">${e(h.columns.leftTitle || 'Masukan / Arahan Dosen')}</h4>
          <div class="rw-m-col-items">
            ${(h.columns.items || [])
              .map(
                it => `
              <div class="rw-m-col-item">
                <div class="rw-m-col-item-head">${e(it.heading)}</div>
                <p class="rw-m-col-item-text">${e(it.left)}</p>
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
        <div class="rw-m-col-card is-alerin">
          <h4 class="rw-m-col-title">${e(h.columns.rightTitle || 'Saran Perbaikan (Saran Alerin)')}</h4>
          <div class="rw-m-col-items">
            ${(h.columns.items || [])
              .map(
                it => `
              <div class="rw-m-col-item">
                <div class="rw-m-col-item-head">${e(it.heading)}</div>
                <p class="rw-m-col-item-text">${e(it.right)}</p>
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
      </div>
      ${
        h.columns.snippetText
          ? `
        <div class="rw-m-content-card rw-m-snippet-card">
          <div class="rw-m-sec">
            <h4 class="rw-m-sec-title">${e(h.columns.snippetTitle || 'Cuplikan Draf Bab Setelah Diperbarui')}</h4>
            ${String(h.columns.snippetText)
              .split(/\r?\n+/)
              .map(l => l.trim())
              .filter(Boolean)
              .map(l => `<p class="rw-m-sec-p">${e(l)}</p>`)
              .join('')}
          </div>
        </div>
      `
          : ''
      }
    `
    : `
      <div class="rw-m-content-card">
        ${rwRenderSectionsHtml(h.sections?.length ? h.sections : [{ heading: 'Ringkasan Hasil', text: h.detail || 'Tersimpan di Riwayat.' }])}
      </div>
    `;

  $('#overlay-root').innerHTML = `
    <div class="overlay rw-detail-overlay" data-overlay="true">
      <div class="modal rw-detail-modal" role="dialog" aria-modal="true" aria-labelledby="rw-modal-title">
        <div class="rw-m-header">
          <div class="rw-m-head-left">
            <span class="rw-m-badge ${cat === 'periksa' ? 'is-periksa' : 'is-mulai'}">${e(badgeLabel)}</span>
            <h2 id="rw-modal-title" class="rw-m-title">${e(h.title)}</h2>
            <div class="rw-m-time">${e(rwFormatTime(h.time))}</div>
          </div>
          <button type="button" class="rw-m-close" data-action="rw-close-modal" aria-label="Tutup jendela">${I('close')}</button>
        </div>

        <div class="rw-m-body">
          <div class="rw-m-box">
            <div class="rw-m-box-label">Judul Penelitian</div>
            <div class="rw-m-box-val">${e(h.researchTitle || S.title || 'Belum ditentukan')}</div>
          </div>

          ${
            hasSources
              ? `
            <div class="rw-m-box">
              <div class="rw-m-box-label">Sumber</div>
              <div class="rw-m-sources">
                ${h.sources.map(src => `<span class="rw-m-source-chip">${e(src)}</span>`).join('')}
              </div>
            </div>
          `
              : ''
          }

          <div class="rw-m-section-wrap">
            <div class="rw-m-section-label">Isi Hasil Tersimpan</div>
            ${storedContentHtml}
          </div>
        </div>

        <div class="rw-m-footer">
          <div class="rw-m-foot-left">
            <button type="button" class="rw-m-btn-sec" data-action="rw-copy:${e(h.id)}">Salin Hasil</button>
            ${
              downloadable
                ? `<button type="button" class="rw-m-btn-sec" data-action="rw-download-docx:${e(h.id)}">Unduh (.docx)</button>`
                : ''
            }
          </div>
          <button type="button" class="rw-m-btn-close" data-action="rw-close-modal">Tutup</button>
        </div>
      </div>
    </div>
  `;
  requestAnimationFrame(() => {
    $('#overlay-root .rw-m-close')?.focus({ preventScroll: true });
  });
}

function rwCloseDetailModal() {
  const y = rwSavedScrollY;
  closeModal(true);
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    requestAnimationFrame(() => window.scrollTo(0, y));
  }
}

document.addEventListener('input', ev => {
  if (ev.target?.id !== 'rw-search-input') return;
  rwSearchQuery = ev.target.value || '';
  const container = $('#rw-list-container');
  if (container) container.innerHTML = rwRenderListHtml();
});

Object.assign(ACTIONS, {
  'rw-filter': arg => {
    rwFilterTab = ['all', 'mulai', 'periksa'].includes(arg) ? arg : 'all';
    const container = $('#rw-list-container');
    if (container) {
      $$('.rw-tab').forEach(btn => {
        const active = btn.dataset.action === `rw-filter:${rwFilterTab}`;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      container.innerHTML = rwRenderListHtml();
      rwUpdateTabCounts();
    } else {
      render();
    }
  },
  'history-open': arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    rwDetailModal(h);
  },
  'rw-close-modal': () => {
    rwCloseDetailModal();
  },
  'rw-copy': async arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    await copyText(rwPlainText(h));
  },
  'rw-download-docx': async arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    try {
      await rwDownloadDocx(h);
    } catch (err) {
      toast(err?.message || 'Gagal menyiapkan dokumen Word (.docx).', 'error');
    }
  },
});

function rwActivePedomanSources() {
  return (S.files || []).filter(f => f.context === 'pedoman').map(f => f.name);
}

function rwShortText(txt, maxLen = 64) {
  const s = String(txt || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen).trim() + '…';
}

function logRiwayatRancanganJudul() {
  if (typeof recordRiwayat !== 'function') return;
  const d = S.draft || {};
  const opts = typeof titleOptions === 'function' ? titleOptions() : [];
  const bundle0 = typeof currentBundle === 'function' ? currentBundle(0) : null;
  const designRowsList = bundle0?.design || ALERIN.design || [];
  const shortTopic = rwShortText(d.topic || d.phenomenon || 'Arah Penelitian', 54);

  const optionLines = opts.map((opt, idx) => {
    const b = typeof currentBundle === 'function' ? currentBundle(idx) : null;
    const kw = b && typeof literatureKeywords === 'function' ? literatureKeywords(b).join(', ') : '';
    const fwCount = b?.framework?.length || 0;
    const outSummary = b?.outline ? b.outline.map(([ch]) => ch).join('; ') : 'Bab I–III';
    return `${idx + 1}. ${opt[0]} (${opt[1]})${kw ? ` · Kata kunci literatur: ${kw}` : ''}${fwCount ? ` · Kerangka Berpikir (${fwCount} simpul)` : ''} · Outline: ${outSummary}`;
  });

  recordRiwayat({
    category: 'mulai',
    kind: 'rancangan-judul',
    title: `Rancangan & Opsi Judul: ${shortTopic}`,
    detail: `Ringkasan isian, ${designRowsList.length} bagian Rancangan Penelitian, dan ${opts.length} Opsi Judul`,
    researchTitle: S.title || d.topic || 'Belum ditetapkan (Tahap Perancangan)',
    sources: rwActivePedomanSources(),
    downloadable: true,
    downloadLabel: `Rancangan_Opsi_Judul_${shortTopic}`,
    sections: [
      {
        heading: 'Ringkasan Isian Awal',
        bullets: [
          `Bidang / Topik: ${d.topic || '-'}`,
          `Fenomena: ${d.phenomenon || '-'}`,
          `Objek / Subjek / Lokasi: ${d.location || '-'}`,
          `Gagasan Teori & Metode: ${d.idea || '-'}`,
        ],
      },
      {
        heading: `Rancangan Penelitian (${designRowsList.length} Bagian)`,
        bullets: designRowsList.map(([k, v]) => `${k}: ${v}`),
      },
      {
        heading: `Opsi Judul (${opts.length} Pilihan), Validasi Literatur, Kerangka Berpikir & Outline`,
        bullets: optionLines,
      },
    ],
  });
}

function logRiwayatKeputusan({ mode = 'set-title', before = '', after = '' } = {}) {
  if (typeof recordRiwayat !== 'function') return;
  const title =
    mode === 'change-method'
      ? 'Perubahan Metode Penelitian'
      : mode === 'change-title'
        ? 'Perubahan Judul Penelitian'
        : 'Penetapan Judul Penelitian';

  const bundle = typeof currentBundle === 'function' ? currentBundle(S.activeResearch?.index || 0) : null;
  const outlineSummary = bundle?.outline
    ? bundle.outline.map(([ch, subs]) => `${ch} (${subs.map(s => s[0]).join(', ')})`)
    : CHAPTERS.slice(0, 3).map(ch => `Bab ${ch[0]}: ${ch[1]}`);

  const sections = [];
  if (mode === 'set-title') {
    sections.push({ heading: 'Judul aktif yang ditetapkan', text: after || S.title || '-' });
    sections.push({ heading: 'Outline ringkas', bullets: outlineSummary });
  } else if (mode === 'change-title') {
    sections.push({ heading: 'Sebelum', text: before || '-' });
    sections.push({ heading: 'Sesudah', text: after || '-' });
    sections.push({ heading: 'Outline ringkas', bullets: outlineSummary });
  } else {
    sections.push({ heading: 'Sebelum', text: before || 'Belum ditentukan' });
    sections.push({ heading: 'Sesudah', text: after || '-' });
    sections.push({
      heading: 'Susunan Bab Menyesuaikan Metode',
      bullets: CHAPTERS.slice(0, 3).map(ch => `Bab ${ch[0]}: ${ch[1]}`),
    });
  }

  recordRiwayat({
    category: 'mulai',
    kind: 'keputusan',
    title,
    detail:
      mode === 'set-title'
        ? after || S.title || ''
        : `Sebelum: ${rwShortText(before, 36)} → Sesudah: ${rwShortText(after, 36)}`,
    researchTitle: S.title || after || 'Belum ditetapkan',
    sources: rwActivePedomanSources(),
    downloadable: false,
    sections,
  });
}

function logRiwayatPenyusunanBab(partIds) {
  if (typeof recordRiwayat !== 'function') return;
  const ids = (Array.isArray(partIds) ? partIds : [partIds]).filter(id => id && PARTS[id]);
  if (!ids.length) return;
  const firstPart = PARTS[ids[0]];
  const chNum = firstPart.chapter || 1;
  const roman = firstPart.roman || CHAPTERS[chNum - 1]?.[0] || String(chNum);
  const subLabels = ids.map(id => (typeof mulaiSubbabLabel === 'function' ? mulaiSubbabLabel(id, PARTS[id].name) : PARTS[id].name));
  const subTitleJoined =
    subLabels.length <= 2 ? subLabels.join(' & ') : `${subLabels.slice(0, -1).join(', ')}, dan ${subLabels[subLabels.length - 1]}`;

  const draftFiles = (S.files || [])
    .filter(f => f.context === 'home-draft' || f.context === 'pedoman')
    .map(f => f.name);

  const overviewLines = [];
  const exampleLines = [];
  const missingBullets = [];
  const biblioBullets = [];

  for (const id of ids) {
    const p = PARTS[id];
    const lbl = typeof mulaiSubbabLabel === 'function' ? mulaiSubbabLabel(id, p.name) : p.name;
    const fObj = S.guide?.fields?.[id] || {};
    const stepOverview = STEP_BY_PART?.[id] || `Susun ${lbl.toLowerCase()} sesuai arah penelitian.`;
    overviewLines.push(`${lbl}: ${stepOverview}`);

    if (fObj.draft && String(fObj.draft).trim()) {
      exampleLines.push(`${lbl}: ${String(fObj.draft).trim()}`);
    } else {
      const filledVals = (p.fields || [])
        .map((fd, fi) => {
          const fl = String(fd).split('|')[0];
          const fv = String(fObj['f' + fi] || '').trim();
          return fv ? `${fl}: ${fv}` : '';
        })
        .filter(Boolean);
      if (filledVals.length) {
        exampleLines.push(`${lbl} — ${filledVals.join(' | ')}`);
      }
    }

    (p.fields || []).forEach((fd, fi) => {
      const [fl, opt] = String(fd).split('|');
      if (!opt && !String(fObj['f' + fi] || '').trim()) {
        missingBullets.push(`${lbl}: lengkapi ${fl}`);
      }
    });
  }

  if (!missingBullets.length) {
    missingBullets.push('Isian utama sudah dilengkapi. Pastikan seluruh klaim penting memiliki sumber kutipan yang jelas sebelum bimbingan.');
  }

  const savedBiblio = (S.biblio?.items || []).slice(0, 4);
  for (const b of savedBiblio) {
    const author = b.authors || 'Penulis';
    const yr = b.year || '';
    const ttl = b.title || '';
    const doi = b.doi ? ` (${b.doi})` : '';
    biblioBullets.push(`${author}${yr ? ` (${yr})` : ''}. ${ttl}${doi}`);
  }
  if (!biblioBullets.length && Array.isArray(ALERIN.literature)) {
    ALERIN.literature.slice(0, 2).forEach(lit => {
      biblioBullets.push(`${lit.authors} (${lit.year}). ${lit.title}. ${lit.journal}. ${lit.url}`);
    });
  }

  recordRiwayat({
    category: 'mulai',
    kind: 'penyusunan-bab',
    title: `Penyusunan Bab ${roman}: ${subTitleJoined}`,
    detail: 'Gambaran penyusunan, contoh penulisan, bahan pelengkap, dan referensi',
    researchTitle: S.title || S.activeResearch?.title || ensureKonteks?.().title || S.draft?.topic || 'Belum ditentukan',
    sources: draftFiles,
    downloadable: true,
    downloadLabel: `Penyusunan_Bab_${roman}_${subTitleJoined}`,
    sections: [
      { heading: 'Gambaran Penyusunan', text: overviewLines.join('\n\n') },
      { heading: 'Contoh Penulisan', text: exampleLines.join('\n\n') || 'Disusun berdasarkan isian bahan penelitianmu.' },
      { heading: 'Bahan yang Perlu Kamu Lengkapi', bullets: missingBullets },
      { heading: 'Referensi / DOI yang Dikutip', bullets: biblioBullets },
    ],
  });
}

function logRiwayatPerbaikanUlang(item, noteText, revisedText) {
  if (typeof recordRiwayat !== 'function' || !item) return;
  const map = typeof ensureProgresMeta === 'function' ? ensureProgresMeta() : {};
  const curMeta = map[item.id] || {};
  const revSeq = Number(curMeta.revSeq || 0) + 1;
  curMeta.revSeq = revSeq;
  map[item.id] = curMeta;

  let subName = item.subtitle || item.title;
  if (item.isMulaiBab && item.chapterNum) {
    const pid = typeof paPickChapterTargetPartId === 'function' ? paPickChapterTargetPartId(item.chapterNum, noteText) : '';
    subName = pid && PARTS[pid] ? (typeof mulaiSubbabLabel === 'function' ? mulaiSubbabLabel(pid, PARTS[pid].name) : PARTS[pid].name) : `Bab ${item.roman}`;
  } else if (item.isCoverTask) {
    subName = 'Judul & Sampul Skripsi';
  }

  const title = item.isCoverTask
    ? `Perbaikan Ulang Penyusunan Judul (Revisi ${revSeq})`
    : `Perbaikan Ulang Bab ${item.roman || item.chapterNum || ''}: ${subName} (Revisi ${revSeq})`;

  recordRiwayat({
    category: item.kind === 'periksa' ? 'periksa' : 'mulai',
    kind: 'perbaikan-ulang',
    title,
    detail: rwShortText(noteText, 90),
    researchTitle: S.title || item.subtitle || 'Belum ditentukan',
    sources: rwActivePedomanSources(),
    downloadable: true,
    downloadLabel: title,
    sections: [
      { heading: 'Ringkasan Arahan Pengguna', text: String(noteText || '').trim() },
      { heading: 'Teks Hasil Perbaikan', text: String(revisedText || '').trim() },
    ],
  });
}

function logRiwayatAnalisaBabIfComplete(chNum) {
  if (typeof recordRiwayat !== 'function' || !chNum) return;
  const ch = CHAPTERS[chNum - 1];
  if (!ch) return;
  const chParts = ch[2].filter(x => partApplies(x[0]));
  if (!chParts.length) return;
  const allSaved = chParts.every(([pid]) => Boolean(S.guide?.saved?.[pid]));
  if (!allSaved) return;

  const roman = ch[0];
  const savedTimestamps = chParts.map(([pid]) => S.guide?.saved?.[pid] || '').join('|');
  const activeTitle = S.title || S.activeResearch?.title || S.draft?.topic || '';
  const versionKey = `analisa-bab:${chNum}:${savedTimestamps}:${activeTitle}`;

  recordRiwayat({
    category: 'mulai',
    kind: 'analisa-bab',
    title: `Analisa Penuh Bab ${roman}`,
    detail: `Analisa keselarasan penuh ${chParts.length} subbab Bab ${roman} dan saran bimbingan`,
    researchTitle: activeTitle || 'Belum ditentukan',
    sources: rwActivePedomanSources(),
    downloadable: false,
    versionKey,
    sections: [
      {
        heading: `Keselarasan Bab ${roman} (${ch[1]})`,
        text: `Seluruh subbagian utama Bab ${roman} (${chParts.length}/${chParts.length} subbab) telah tersusun dan diselaraskan dengan fokus penelitian${activeTitle ? ` “${activeTitle}”` : ''}.`,
      },
      {
        heading: `Subbab yang Tercakup (${chParts.length}/${chParts.length})`,
        bullets: chParts.map(([pid, pName]) => (typeof mulaiSubbabLabel === 'function' ? mulaiSubbabLabel(pid, pName) : pName)),
      },
      {
        heading: 'Saran Alerin untuk Bimbingan',
        text: `Tinjau keterkaitan logika antarparagraf pada Bab ${roman}, pastikan seluruh rujukan dan sitasi sudah akurat, lalu bawa draf Bab ${roman} ke sesi bimbingan dosen pembimbing.`,
      },
    ],
  });
}

function logRiwayatNaskahGabungan(ms) {
  if (typeof recordRiwayat !== 'function' || !ms) return;
  const isFull = ms.kind === 'naskah';
  const lastRoman = ms.chapters?.at(-1)?.roman || CHAPTERS.at(-1)?.[0] || 'V';
  const title = isFull ? `Keseluruhan Naskah (Bab I–${lastRoman})` : 'Draf Proposal Skripsi (Bab I–III)';
  const partList = [
    'Halaman Sampul (tanpa NIM)',
    ...(ms.chapters || []).map(ch => `Bab ${ch.roman} · ${ch.title}`),
  ];
  const fullText = typeof paCombinedDraftPlainText === 'function' ? paCombinedDraftPlainText(ms) : '';
  const digest = String(fullText.length) + ':' + (ms.chapters || []).map(c => c.subs.map(s => s.draftText?.length || 0).join(',')).join('|');
  const versionKey = `naskah-gabungan:${ms.kind}:${digest}`;

  recordRiwayat({
    category: 'mulai',
    kind: 'naskah-gabungan',
    title,
    detail: partList.map(p => p.split(' · ')[0]).join(', '),
    researchTitle: ms.cover?.title || S.title || 'Belum ditentukan',
    sources: rwActivePedomanSources(),
    downloadable: true,
    downloadLabel: title,
    versionKey,
    sections: [
      { heading: 'Bagian yang Tergabung', bullets: partList },
      { heading: 'Teks Lengkap Versi Saat Ini', text: fullText || 'Naskah gabungan siap digunakan.' },
      {
        heading: 'Catatan Tata Letak Word',
        text: 'Format Word bersih tanpa NIM (Times New Roman 12 pt, spasi 1,5, margin kiri 4 cm dan atas/bawah/kanan 3 cm), disertai Disclaimer Utama Alerin di bagian akhir.',
      },
    ],
  });
}

function logRiwayatHasilPeriksa(r) {
  if (typeof recordRiwayat !== 'function' || !r) return;
  const chRoman = /^\d+$/.test(String(r.chapter || '')) && CHAPTERS[+r.chapter - 1] ? `Bab ${CHAPTERS[+r.chapter - 1][0]}` : '';
  const scopeShort = chRoman || r.scope || 'Naskah Skripsi';
  const focusShort = r.focus ? rwShortText(r.focus, 40) : r.noteText ? 'Arahan Dosen' : 'Evaluasi Naskah';
  const title = `Pemeriksaan ${scopeShort}: ${focusShort}`;
  const hpItems = typeof buildHasilPeriksaItems === 'function' ? buildHasilPeriksaItems(r) : [];
  const fileNames = (r.files || []).map(f => f.name).filter(Boolean);

  const colItems = hpItems.map((it, idx) => ({
    heading: `${idx + 1}. ${it.title}`,
    left: String(it.review?.[0] || `Temuan pemeriksaan pada bagian ${it.title}.`),
    right: String(it.review?.[1] || 'Lengkapi dan selaraskan bagian ini sesuai arahan.'),
  }));
  if (!colItems.length) {
    colItems.push({
      heading: `1. ${scopeShort}`,
      left: r.noteText || 'Pemeriksaan naskah dijalankan.',
      right: 'Tinjau saran perbaikan dari Alerin untuk penyempurnaan bagian terkait.',
    });
  }

  const findingsCount = Array.isArray(r.findings) ? r.findings.length : colItems.length;
  recordRiwayat({
    category: 'periksa',
    kind: 'hasil-periksa',
    title,
    detail: `${findingsCount} temuan${fileNames.length ? ` dari ${fileNames.join(', ')}` : ''}`,
    researchTitle: r.title || S.title || 'Belum ditentukan',
    sources: fileNames,
    downloadable: true,
    downloadLabel: title,
    columns: {
      leftTitle: 'Masukan / Arahan Dosen',
      rightTitle: 'Saran Perbaikan (Saran Alerin)',
      items: colItems,
    },
  });
}

function logRiwayatPenerapanRevisi(item, beforeText, afterText, snippetText) {
  if (typeof recordRiwayat !== 'function' || !item) return;
  const targetLabel = item.roman ? `Bab ${item.roman}` : item.scopeText || 'Naskah Skripsi';
  const title = `Penerapan Revisi ke ${targetLabel}`;
  const r = (S.reviews || []).find(x => x.id === item.sourceId);
  const fileNames = (r?.files || []).map(f => f.name).filter(Boolean);

  const points = Array.isArray(item.points) ? item.points : [];
  const colItems = points.length
    ? points.slice(0, 4).map((pt, idx) => ({
        heading: `${idx + 1}. ${pt.tag || `Poin ${idx + 1}`}`,
        left: pt.text || String(beforeText || '').trim(),
        right: `Diterapkan pada draf ${targetLabel} sesuai rekomendasi perbaikan Alerin.`,
      }))
    : [
        {
          heading: `1. ${targetLabel}`,
          left: String(beforeText || 'Draf sebelum penerapan revisi.').trim(),
          right: String(afterText || 'Revisi telah diterapkan pada draf bab.').trim(),
        },
      ];

  recordRiwayat({
    category: 'periksa',
    kind: 'penerapan-revisi',
    title,
    detail: `${colItems.length} perbaikan diterapkan pada ${targetLabel}`,
    researchTitle: r?.title || item.subtitle || S.title || 'Belum ditentukan',
    sources: fileNames,
    downloadable: true,
    downloadLabel: title,
    columns: {
      leftTitle: 'Sebelum',
      rightTitle: 'Sesudah Diterapkan',
      items: colItems,
      snippetTitle: 'Cuplikan Draf Bab Setelah Diperbarui',
      snippetText: String(snippetText || afterText || '').trim(),
    },
  });
}

