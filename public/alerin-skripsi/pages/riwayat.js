'use strict';
/* Halaman Riwayat & Pop-up Detail Riwayat (Baca-saja). */
let rwFilterTab = 'all';
let rwSearchQuery = '';
let rwSavedScrollState = null;

function captureRwScrollState() {
  const mainEl = document.querySelector('.main') || document.querySelector('.app-body');
  rwSavedScrollState = {
    winX: window.scrollX || 0,
    winY: window.scrollY || document.documentElement.scrollTop || 0,
    mainTop: mainEl ? mainEl.scrollTop : 0,
  };
}

function restoreRwScrollState() {
  if (!rwSavedScrollState) return;
  const saved = rwSavedScrollState;
  rwSavedScrollState = null;
  lastFocus = null;
  requestAnimationFrame(() => {
    window.scrollTo({ left: saved.winX, top: saved.winY, behavior: 'auto' });
    const mainEl = document.querySelector('.main') || document.querySelector('.app-body');
    if (mainEl) mainEl.scrollTop = saved.mainTop;
  });
}

if (typeof window !== 'undefined') {
  window.onRiwayatModalClosed = () => {
    restoreRwScrollState();
  };
}

function historyCategory(h) {
  if (h?.category === 'periksa' || h?.category === 'mulai') return h.category;
  const txt = `${h?.title || ''} ${h?.detail || ''}`;
  if (/Periksa Skripsi|Pemeriksaan|Penerapan Revisi|Temuan|Evaluasi|Hasil pemeriksaan/i.test(txt)) {
    return 'periksa';
  }
  return 'mulai';
}

function rwFormatTime(iso) {
  if (!iso) return '';
  const lt = localTime(iso);
  return lt ? `${lt} WIB` : '';
}

function rwFilteredItems() {
  const all = Array.isArray(S.history) ? S.history : [];
  const q = rwSearchQuery.trim().toLowerCase();
  return all.filter(h => {
    if (rwFilterTab !== 'all' && historyCategory(h) !== rwFilterTab) return false;
    if (!q) return true;
    const hay = `${h.title || ''} ${h.detail || ''} ${h.researchTitle || ''} ${historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi'}`.toLowerCase();
    return hay.includes(q);
  });
}

function rwItemIconSvg(cat) {
  if (cat === 'periksa') return I('document');
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m14.8 9.2-5.6 5.6L8 16l1.2-1.2 5.6-5.6a1.1 1.1 0 0 0 0-1.6 1.1 1.1 0 0 0-1.6 0Z"/></svg>';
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
        return `
          <div class="rw-item">
            <div class="rw-item-icon" aria-hidden="true">
              ${rwItemIconSvg(cat)}
            </div>
            <div class="rw-item-body">
              <div class="rw-item-content">
                <div class="rw-item-top">
                  <span class="rw-cat-pill">${catLabel}</span>
                  <span class="rw-meta-time">${e(rwFormatTime(h.time))}</span>
                </div>
                <div class="rw-item-title">${e(h.title)}</div>
                ${h.detail ? `<div class="rw-item-detail">${e(h.detail)}</div>` : ''}
              </div>
              <div class="rw-item-action">
                <button type="button" class="rw-btn-open" data-action="history-open:${e(h.id)}">Buka</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('')}
  </div>`;
}

function rwNormalizeHistoryDetail(h) {
  const cat = historyCategory(h);
  const badgeLabel = cat === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
  const researchTitle = String(h?.researchTitle || S.title || S.activeResearch?.title || S.draft?.topic || 'Penelitian Skripsi').trim();
  const sources = Array.isArray(h?.sources) ? h.sources.filter(Boolean) : [];
  const isCompare = h?.layout === 'compare' && (h?.leftColItems?.length || h?.rightColItems?.length);
  const noDownload =
    h?.downloadable === false ||
    h?.rwType === 'mulai-keputusan' ||
    h?.rwType === 'mulai-analisa' ||
    /^(Penetapan Judul Penelitian|Perubahan Judul Penelitian|Perubahan Metode Penelitian|Analisa Penuh Bab)/i.test(h?.title || '');

  const sections =
    Array.isArray(h?.sections) && h.sections.length
      ? h.sections
      : [
          {
            heading: h?.title || 'Ringkasan Catatan',
            paragraphs: [h?.detail || 'Catatan aktivitas tersimpan dari pengerjaan sebelumnya.'],
          },
        ];

  return {
    id: h?.id || '',
    cat,
    badgeLabel,
    title: h?.title || 'Detail Riwayat',
    timeText: rwFormatTime(h?.time),
    researchTitle,
    sources,
    isCompare,
    leftColTitle: h?.leftColTitle || 'Masukan / Arahan Dosen',
    leftColItems: Array.isArray(h?.leftColItems) ? h.leftColItems : [],
    rightColTitle: h?.rightColTitle || 'Saran Perbaikan (Saran Alerin)',
    rightColItems: Array.isArray(h?.rightColItems) ? h.rightColItems : [],
    afterSnippetHeading: h?.afterSnippetHeading || '',
    afterSnippetText: h?.afterSnippetText || '',
    sections,
    downloadable: !noDownload,
  };
}

function rwOpenHistoryModal(h) {
  if (!h) return;
  const d = rwNormalizeHistoryDetail(h);
  captureRwScrollState();
  lastFocus = document.activeElement;
  modalDirty = false;
  document.body.style.overflow = 'hidden';

  const bodyContentHtml = d.isCompare
    ? `
      <div class="rw-compare-grid">
        <div class="rw-col-card">
          <h4 class="rw-col-title">${e(d.leftColTitle)}</h4>
          <div class="rw-col-items">
            ${d.leftColItems
              .map(
                it => `
              <div class="rw-col-item">
                ${it.heading ? `<div class="rw-col-item-head">${e(it.heading)}</div>` : ''}
                ${it.text ? `<p class="rw-col-item-text">${e(it.text)}</p>` : ''}
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
        <div class="rw-col-card is-alerin">
          <h4 class="rw-col-title">${e(d.rightColTitle)}</h4>
          <div class="rw-col-items">
            ${d.rightColItems
              .map(
                it => `
              <div class="rw-col-item">
                ${it.heading ? `<div class="rw-col-item-head">${e(it.heading)}</div>` : ''}
                ${it.text ? `<p class="rw-col-item-text">${e(it.text)}</p>` : ''}
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
      </div>
      ${
        d.afterSnippetText
          ? `<div class="rw-detail-content-box rw-snippet-box">
              <div class="rw-sec-block">
                <h4 class="rw-sec-heading">${e(d.afterSnippetHeading || 'Cuplikan Draf Bab Setelah Diperbarui')}</h4>
                <p class="rw-sec-p">${e(d.afterSnippetText)}</p>
              </div>
            </div>`
          : ''
      }
    `
    : `
      <div class="rw-detail-content-box">
        ${d.sections
          .map(
            sec => `
          <div class="rw-sec-block">
            ${sec.heading ? `<h4 class="rw-sec-heading">${e(sec.heading)}</h4>` : ''}
            ${(sec.paragraphs || []).map(p => `<p class="rw-sec-p">${e(p).replace(/\n/g, '<br>')}</p>`).join('')}
            ${
              sec.bullets?.length
                ? `<ul class="rw-sec-list">${sec.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>`
                : ''
            }
          </div>
        `,
          )
          .join('')}
      </div>
    `;

  $('#overlay-root').innerHTML = `
    <div class="overlay rw-detail-overlay" data-overlay="true">
      <div class="rw-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="rw-modal-title">
        <div class="rw-detail-head">
          <div class="rw-detail-head-meta">
            <span class="rw-cat-pill">${e(d.badgeLabel)}</span>
            <h2 id="rw-modal-title" class="rw-detail-title">${e(d.title)}</h2>
            ${d.timeText ? `<div class="rw-detail-time">${e(d.timeText)}</div>` : ''}
          </div>
          <button type="button" class="rw-detail-close" data-action="rw-close-modal" aria-label="Tutup">
            ${I('close')}
          </button>
        </div>

        <div class="rw-detail-body">
          <div class="rw-detail-box">
            <div class="rw-detail-box-label">Judul Penelitian</div>
            <div class="rw-detail-box-value">${e(d.researchTitle)}</div>
          </div>

          ${
            d.sources.length
              ? `
            <div class="rw-detail-box">
              <div class="rw-detail-box-label">Sumber</div>
              <div class="rw-source-chips">
                ${d.sources.map(src => `<span class="rw-source-chip">${e(src)}</span>`).join('')}
              </div>
            </div>
          `
              : ''
          }

          <div class="rw-detail-section">
            <h3 class="rw-detail-section-title">Isi Hasil Tersimpan</h3>
            ${bodyContentHtml}
          </div>
        </div>

        <div class="rw-detail-foot">
          <div class="rw-detail-foot-left">
            <button type="button" class="rw-foot-btn" data-action="rw-copy-detail:${e(d.id)}">Salin Hasil</button>
            ${
              d.downloadable
                ? `<button type="button" class="rw-foot-btn" data-action="rw-download-detail:${e(d.id)}">Unduh (.docx)</button>`
                : ''
            }
          </div>
          <button type="button" class="rw-foot-close-btn" data-action="rw-close-modal">Tutup</button>
        </div>
      </div>
    </div>
  `;

  requestAnimationFrame(() => {
    $('#overlay-root .rw-detail-close')?.focus({ preventScroll: true });
  });
}

function rwPlainText(h) {
  const d = rwNormalizeHistoryDetail(h);
  const lines = [
    `[${d.badgeLabel}] ${d.title}`,
    d.timeText ? `Waktu: ${d.timeText}` : '',
    `Judul Penelitian: ${d.researchTitle}`,
    d.sources.length ? `Sumber: ${d.sources.join(', ')}` : '',
    '',
    'ISI HASIL TERSIMPAN',
    '',
  ].filter(v => v !== undefined);

  if (d.isCompare) {
    lines.push(d.leftColTitle.toUpperCase());
    for (const it of d.leftColItems) {
      if (it.heading) lines.push(it.heading);
      if (it.text) lines.push(it.text);
      lines.push('');
    }
    lines.push(d.rightColTitle.toUpperCase());
    for (const it of d.rightColItems) {
      if (it.heading) lines.push(it.heading);
      if (it.text) lines.push(it.text);
      lines.push('');
    }
    if (d.afterSnippetText) {
      lines.push(d.afterSnippetHeading || 'Cuplikan Draf Bab Setelah Diperbarui', d.afterSnippetText, '');
    }
  } else {
    for (const sec of d.sections) {
      if (sec.heading) lines.push(sec.heading);
      for (const p of sec.paragraphs || []) lines.push(p);
      for (const b of sec.bullets || []) lines.push(`• ${b}`);
      lines.push('');
    }
  }

  const disclaimer =
    typeof PA_MAIN_DISCLAIMER_TEXT === 'string'
      ? PA_MAIN_DISCLAIMER_TEXT
      : 'Alerin hanya memberikan contoh dan gambaran. Draf skripsi harus tetap dikembangkan dengan pikiran dan bahasamu sendiri, serta dikonsultasikan bersama dosen pembimbing sesuai pedoman skripsi yang berlaku.';
  lines.push('DISCLAIMER UTAMA ALERIN', disclaimer);
  return lines.join('\n').trim();
}

async function rwDownloadHistoryDocx(h) {
  const d = rwNormalizeHistoryDetail(h);
  if (!d.downloadable) return false;
  const docxLib =
    typeof ensureDocxLibrary === 'function'
      ? await ensureDocxLibrary()
      : await (async () => {
          await loadScript('vendor/docx.umd.js');
          return window.docx;
        })();
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = docxLib;

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [new TextRun({ text: d.badgeLabel.toUpperCase(), font: 'Times New Roman', size: 22, bold: true, color: '186DD8' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 120 },
      children: [new TextRun({ text: d.title, font: 'Times New Roman', size: 28, bold: true })],
    }),
    ...(d.timeText
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [new TextRun({ text: d.timeText, font: 'Times New Roman', size: 20, color: '64748B' })],
          }),
        ]
      : []),
    new Paragraph({
      spacing: { after: 140, line: 360 },
      children: [
        new TextRun({ text: 'Judul Penelitian: ', font: 'Times New Roman', size: 24, bold: true }),
        new TextRun({ text: d.researchTitle, font: 'Times New Roman', size: 24 }),
      ],
    }),
  ];

  if (d.sources.length) {
    children.push(
      new Paragraph({
        spacing: { after: 180, line: 360 },
        children: [
          new TextRun({ text: 'Sumber: ', font: 'Times New Roman', size: 24, bold: true }),
          new TextRun({ text: d.sources.join(', '), font: 'Times New Roman', size: 24 }),
        ],
      }),
    );
  }

  const pushHeading = txt =>
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 220, after: 100 },
        children: [new TextRun({ text: txt, font: 'Times New Roman', size: 24, bold: true })],
      }),
    );

  const pushBody = txt => {
    for (const line of String(txt || '').split(/\r?\n+/).filter(Boolean)) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120, line: 360 },
          children: [new TextRun({ text: line, font: 'Times New Roman', size: 24 })],
        }),
      );
    }
  };

  if (d.isCompare) {
    pushHeading(d.leftColTitle);
    for (const it of d.leftColItems) {
      if (it.heading) {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 40, line: 360 },
            children: [new TextRun({ text: it.heading, font: 'Times New Roman', size: 24, bold: true })],
          }),
        );
      }
      if (it.text) pushBody(it.text);
    }
    pushHeading(d.rightColTitle);
    for (const it of d.rightColItems) {
      if (it.heading) {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 40, line: 360 },
            children: [new TextRun({ text: it.heading, font: 'Times New Roman', size: 24, bold: true })],
          }),
        );
      }
      if (it.text) pushBody(it.text);
    }
    if (d.afterSnippetText) {
      pushHeading(d.afterSnippetHeading || 'Cuplikan Draf Bab Setelah Diperbarui');
      pushBody(d.afterSnippetText);
    }
  } else {
    for (const sec of d.sections) {
      if (sec.heading) pushHeading(sec.heading);
      for (const p of sec.paragraphs || []) pushBody(p);
      for (const b of sec.bullets || []) {
        children.push(
          new Paragraph({
            indent: { left: 480 },
            spacing: { after: 100, line: 360 },
            children: [new TextRun({ text: `• ${b}`, font: 'Times New Roman', size: 24 })],
          }),
        );
      }
    }
  }

  const disclaimer =
    typeof PA_MAIN_DISCLAIMER_TEXT === 'string'
      ? PA_MAIN_DISCLAIMER_TEXT
      : 'Alerin hanya memberikan contoh dan gambaran. Draf skripsi harus tetap dikembangkan dengan pikiran dan bahasamu sendiri, serta dikonsultasikan bersama dosen pembimbing sesuai pedoman skripsi yang berlaku.';

  pushHeading('Disclaimer Utama Alerin');
  pushBody(disclaimer);

  const safeTitle = String(d.title || 'Riwayat_Alerin').slice(0, 44).replace(/[^a-zA-Z0-9]+/g, '_');
  const filename = `${safeTitle}.docx`;
  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: d.title,
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  return await saveFile(filename, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

function riwayatPage() {
  const all = Array.isArray(S.history) ? S.history : [];
  const totalCount = all.length;
  const mulaiCount = all.filter(h => historyCategory(h) === 'mulai').length;
  const periksaCount = all.filter(h => historyCategory(h) === 'periksa').length;

  return `
    <div class="rw-page">
      <div class="rw-head">
        <h1 class="rw-title">Riwayat</h1>
        <p class="rw-desc">Arsip hasil Mulai Skripsi dan Periksa Skripsi tersimpan di sini.</p>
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
    } else {
      render();
    }
  },
  'history-open': arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    rwOpenHistoryModal(h);
  },
  'rw-close-modal': () => {
    closeModal(true);
  },
  'rw-copy-detail': arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    copyText(rwPlainText(h));
    toast('Hasil riwayat disalin ke papan klip.');
  },
  'rw-download-detail': async arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    try {
      const ok = await rwDownloadHistoryDocx(h);
      if (ok) toast('File Word (.docx) berhasil diunduh.');
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
    }
  },
});
