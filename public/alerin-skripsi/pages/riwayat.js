'use strict';
/* Halaman riwayat. */
let rwFilterTab = 'all';
let rwSearchQuery = '';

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

function rwCleanText(txt) {
  if (typeof sanitizeRiwayatText === 'function') return sanitizeRiwayatText(txt);
  return String(txt || '').trim();
}

function rwRenderListHtml() {
  const all = Array.isArray(S.history) ? S.history : [];
  if (!all.length) {
    return `<div class="rw-empty">
      <p>Belum ada riwayat pengerjaan. Catatan hasil Mulai Skripsi dan Periksa Skripsi akan otomatis tersimpan di sini.</p>
    </div>`;
  }
  const list = rwFilteredItems();
  if (!list.length) {
    return `<div class="rw-empty">
      <p>Hasil tidak ditemukan.</p>
    </div>`;
  }
  return `<div class="rw-list">
    ${list
      .map(h => {
        const cat = historyCategory(h);
        const catLabel = cat === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
        const iconName = cat === 'periksa' ? 'document' : 'edit';
        const timeStr = rwFormatTime(h.time);
        return `
          <div class="rw-item">
            <div class="rw-item-icon" aria-hidden="true">
              ${I(iconName)}
            </div>
            <div class="rw-item-body">
              <div class="rw-item-content">
                <div class="rw-item-top">
                  <span class="rw-cat-pill">${catLabel}</span>
                  ${timeStr ? `<span class="rw-meta-time">${e(timeStr)}</span>` : ''}
                </div>
                <div class="rw-item-title">${e(rwCleanText(h.title))}</div>
                ${h.detail ? `<div class="rw-item-detail">${e(rwCleanText(h.detail))}</div>` : ''}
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

function riwayatPage() {
  const all = Array.isArray(S.history) ? S.history : [];
  const totalCount = all.length;
  const mulaiCount = all.filter(h => historyCategory(h) === 'mulai').length;
  const periksaCount = all.filter(h => historyCategory(h) === 'periksa').length;

  return `
    <div class="rw-page">
      <div class="rw-head">
        <h1 class="rw-title">Riwayat Penelitian</h1>
        <p class="rw-desc">Semua catatan hasil Mulai Skripsi dan Periksa Skripsi tersimpan permanen di sini.</p>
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

function rwBuildSectionsFallback(h) {
  if (Array.isArray(h?.sections) && h.sections.length) return h.sections;
  const fallback = [];
  if (h?.detail) fallback.push({ heading: 'Ringkasan Hasil', body: h.detail });
  return fallback.length ? fallback : [{ heading: 'Ringkasan Hasil', body: 'Catatan hasil tersimpan pada riwayat ini.' }];
}

function rwRenderSectionBodyHtml(body) {
  if (Array.isArray(body)) {
    return `<div class="rw-sec-lines">${body.map(line => `<p>${e(rwCleanText(line))}</p>`).join('')}</div>`;
  }
  const lines = String(body || '')
    .split(/\n+/)
    .map(s => s.trim())
    .filter(Boolean);
  return lines.map(line => `<p>${e(rwCleanText(line))}</p>`).join('');
}

function rwBuildPlainText(h) {
  if (!h) return '';
  const catLabel = historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
  const lines = [
    `[${catLabel}] ${rwCleanText(h.title)}`,
    rwFormatTime(h.time),
    '',
  ];
  const rTitle = rwCleanText(h.researchTitle || '');
  if (rTitle) lines.push(`Judul Penelitian: ${rTitle}`);
  const sources = Array.isArray(h.sources) ? h.sources.filter(Boolean) : [];
  if (sources.length) lines.push(`Sumber: ${sources.join(', ')}`);
  lines.push('', 'ISI HASIL TERSIMPAN', '');
  if (h.layout === 'two-col' && h.columns) {
    lines.push(h.columns.leftTitle || 'Masukan / Arahan Dosen');
    for (const it of h.columns.leftItems || []) {
      lines.push(`${rwCleanText(it.heading)}`, rwCleanText(it.body), '');
    }
    lines.push(h.columns.rightTitle || 'Saran Perbaikan (Saran Alerin)');
    for (const it of h.columns.rightItems || []) {
      lines.push(`${rwCleanText(it.heading)}`, rwCleanText(it.body), '');
    }
  } else {
    for (const sec of rwBuildSectionsFallback(h)) {
      lines.push(rwCleanText(sec.heading));
      if (Array.isArray(sec.body)) {
        sec.body.forEach(line => lines.push(rwCleanText(line)));
      } else {
        lines.push(rwCleanText(sec.body));
      }
      lines.push('');
    }
  }
  return lines.join('\n').trim();
}

async function rwDownloadDocx(h) {
  if (!h || h.noDocx) return;
  const loader =
    (typeof window !== 'undefined' && typeof window.ensureDocxLibrary === 'function' && window.ensureDocxLibrary) ||
    (typeof ensureDocxLibrary === 'function' && ensureDocxLibrary);
  const cleanTitle = (rwCleanText(h.title) || 'Hasil_Riwayat').slice(0, 42).replace(/[^a-zA-Z0-9]+/g, '_');
  if (!loader) {
    download(`${cleanTitle}.txt`, rwBuildPlainText(h), 'text/plain;charset=utf-8');
    return;
  }
  const docxLib = await loader();
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = docxLib;
  const children = [];

  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 80 },
      children: [new TextRun({ text: rwCleanText(h.title), font: 'Times New Roman', size: 28, bold: true })],
    }),
  );
  const tStr = rwFormatTime(h.time);
  if (tStr) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [new TextRun({ text: tStr, font: 'Times New Roman', size: 22, color: '64748B' })],
      }),
    );
  }
  if (h.researchTitle) {
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({ text: 'Judul Penelitian: ', font: 'Times New Roman', size: 24, bold: true }),
          new TextRun({ text: rwCleanText(h.researchTitle), font: 'Times New Roman', size: 24 }),
        ],
      }),
    );
  }
  const sources = Array.isArray(h.sources) ? h.sources.filter(Boolean) : [];
  if (sources.length) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new TextRun({ text: 'Sumber: ', font: 'Times New Roman', size: 24, bold: true }),
          new TextRun({ text: sources.join(', '), font: 'Times New Roman', size: 24 }),
        ],
      }),
    );
  }
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 120, after: 120 },
      children: [new TextRun({ text: 'Isi Hasil Tersimpan', font: 'Times New Roman', size: 26, bold: true })],
    }),
  );

  if (h.layout === 'two-col' && h.columns) {
    const pushCol = (heading, items) => {
      children.push(
        new Paragraph({
          spacing: { before: 140, after: 80 },
          children: [new TextRun({ text: rwCleanText(heading), font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      for (const it of items || []) {
        if (it.heading) {
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 40 },
              children: [new TextRun({ text: rwCleanText(it.heading), font: 'Times New Roman', size: 24, bold: true })],
            }),
          );
        }
        if (it.body) {
          children.push(
            new Paragraph({
              spacing: { after: 100 },
              children: [new TextRun({ text: rwCleanText(it.body), font: 'Times New Roman', size: 24 })],
            }),
          );
        }
      }
    };
    pushCol(h.columns.leftTitle || 'Masukan / Arahan Dosen', h.columns.leftItems);
    pushCol(h.columns.rightTitle || 'Saran Perbaikan (Saran Alerin)', h.columns.rightItems);
  } else {
    for (const sec of rwBuildSectionsFallback(h)) {
      children.push(
        new Paragraph({
          spacing: { before: 140, after: 60 },
          children: [new TextRun({ text: rwCleanText(sec.heading), font: 'Times New Roman', size: 24, bold: true })],
        }),
      );
      const bodyLines = Array.isArray(sec.body)
        ? sec.body
        : String(sec.body || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
      for (const line of bodyLines) {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [new TextRun({ text: rwCleanText(line), font: 'Times New Roman', size: 24 })],
          }),
        );
      }
    }
  }

  const blob = await Packer.toBlob(
    new Document({
      creator: 'Alerin Skripsi',
      title: rwCleanText(h.title),
      sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1700 } } }, children }],
    }),
  );
  await saveFile(`${cleanTitle}.docx`, blob, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

function openHistoryDetailModal(h) {
  if (!h) return;
  lastFocus = document.activeElement;
  modalDirty = false;
  const cat = historyCategory(h);
  const catLabel = cat === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
  const timeStr = rwFormatTime(h.time);
  const sources = Array.isArray(h.sources) ? h.sources.map(s => String(s || '').trim()).filter(Boolean) : [];
  const rTitle = rwCleanText(h.researchTitle || '');

  const contentHtml =
    h.layout === 'two-col' && h.columns
      ? `<div class="rw-two-col">
          <div class="rw-col-card">
            <h4 class="rw-col-title">${e(rwCleanText(h.columns.leftTitle || 'Masukan / Arahan Dosen'))}</h4>
            <div class="rw-col-items">
              ${(h.columns.leftItems || [])
                .map(
                  it => `<div class="rw-col-item">
                    ${it.heading ? `<div class="rw-col-item-head">${e(rwCleanText(it.heading))}</div>` : ''}
                    ${it.body ? `<p class="rw-col-item-body">${e(rwCleanText(it.body))}</p>` : ''}
                  </div>`,
                )
                .join('')}
            </div>
          </div>
          <div class="rw-col-card is-accent">
            <h4 class="rw-col-title">${e(rwCleanText(h.columns.rightTitle || 'Saran Perbaikan (Saran Alerin)'))}</h4>
            <div class="rw-col-items">
              ${(h.columns.rightItems || [])
                .map(
                  it => `<div class="rw-col-item">
                    ${it.heading ? `<div class="rw-col-item-head">${e(rwCleanText(it.heading))}</div>` : ''}
                    ${it.body ? `<p class="rw-col-item-body">${e(rwCleanText(it.body))}</p>` : ''}
                  </div>`,
                )
                .join('')}
            </div>
          </div>
        </div>`
      : `<div class="rw-one-col">
          ${rwBuildSectionsFallback(h)
            .map(
              sec => `<div class="rw-sec-block">
                <h4 class="rw-sec-heading">${e(rwCleanText(sec.heading))}</h4>
                <div class="rw-sec-body">${rwRenderSectionBodyHtml(sec.body)}</div>
              </div>`,
            )
            .join('')}
        </div>`;

  $('#overlay-root').innerHTML = `
    <div class="overlay rw-modal-overlay" data-overlay="true">
      <div class="rw-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="rw-modal-title">
        <div class="rw-modal-header">
          <div class="rw-modal-head-copy">
            <span class="rw-cat-pill">${catLabel}</span>
            <h2 id="rw-modal-title" class="rw-modal-title">${e(rwCleanText(h.title))}</h2>
            ${timeStr ? `<div class="rw-modal-time">${e(timeStr)}</div>` : ''}
          </div>
          <button type="button" class="rw-modal-close" data-action="close-modal" aria-label="Tutup jendela">
            ${I('close')}
          </button>
        </div>

        <div class="rw-modal-body">
          ${
            rTitle
              ? `<div class="rw-meta-box">
                  <div class="rw-meta-label">Judul Penelitian</div>
                  <div class="rw-meta-value">${e(rTitle)}</div>
                </div>`
              : ''
          }
          ${
            sources.length
              ? `<div class="rw-meta-box">
                  <div class="rw-meta-label">Sumber</div>
                  <div class="rw-source-chips">
                    ${sources.map(src => `<span class="rw-source-chip">${e(src)}</span>`).join('')}
                  </div>
                </div>`
              : ''
          }
          <div class="rw-saved-section">
            <h3 class="rw-saved-heading">Isi Hasil Tersimpan</h3>
            ${contentHtml}
          </div>
        </div>

        <div class="rw-modal-footer">
          <div class="rw-modal-foot-left">
            <button type="button" class="rw-foot-btn" data-action="rw-copy-detail:${e(h.id)}">Salin Hasil</button>
            ${
              h.noDocx
                ? ''
                : `<button type="button" class="rw-foot-btn" data-action="rw-download-docx:${e(h.id)}">Unduh (.docx)</button>`
            }
          </div>
          <div class="rw-modal-foot-right">
            <button type="button" class="rw-foot-btn-primary" data-action="close-modal">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    $('#overlay-root .rw-modal-close')?.focus({ preventScroll: true });
  });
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
    if (h) openHistoryDetailModal(h);
  },
  'rw-copy-detail': arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h) return;
    copyText(rwBuildPlainText(h));
  },
  'rw-download-docx': async arg => {
    const h = (S.history || []).find(x => x.id === arg);
    if (!h || h.noDocx) return;
    try {
      await rwDownloadDocx(h);
      toast('Hasil berhasil diunduh dalam format .docx.');
    } catch (err) {
      toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
    }
  },
});
