'use strict';
/* Halaman Riwayat & Modal Detail Hasil Tersimpan. */
let rwFilterTab = 'all';
let rwSearchQuery = '';

function rwIsDisallowedEntry(h) {
  const title = String(h?.title || '').trim();
  const detail = String(h?.detail || '').trim();
  if (/^(?:Perubahan Metode Penelitian|Metode diperbarui|Pekerjaan ditambahkan|Berkas ditambahkan)$/i.test(title)) return true;
  if (/Perubahan Metode Penelitian/i.test(title) || /^Metode diperbarui$/i.test(title)) return true;
  if (/^Metode diperbarui\b/i.test(detail) && !h?.snapshot) return true;
  return false;
}

function rwVisibleHistory() {
  const raw = Array.isArray(S?.history) ? S.history : [];
  return raw.filter(h => h && !rwIsDisallowedEntry(h));
}

function historyRoute(h) {
  if (h?.route) return h.route;
  const t = h?.title || '';
  if (/Judul dipilih|Judul diganti|Penyusunan Judul/.test(t)) return 'hasil-awal:titles';
  if (/Rancangan penelitian disusun|Arah penelitian awal/.test(t)) return 'hasil-awal:design';
  if (/Draf penelitian|Bab I .*Latar Belakang|Bab II .*Tinjauan|Konteks skripsi|Struktur dibuka/.test(t)) return 'mulai';
  if (/Pemeriksaan|Pratinjau kondisi/.test(t)) return 'hasil-periksa';
  if (/Kondisi penelitian disimpan|Kondisi terbaru/.test(t)) return 'periksa';
  if (/Prioritas|Pekerjaan|Koreksi Alerin|Catatan bukti|Bukti pekerjaan|Tinjauan Alerin/.test(t)) return 'progres';
  if (/Agenda|Saran timeline|Target/.test(t)) return 'peta';
  if (/Daftar Pustaka|Daftar pustaka|Naskah|Sumber/.test(t)) return 'pustaka';
  if (/Mentor/.test(t)) return 'mentor';
  if (/Personalisasi|Semester/.test(t)) return 'profil';
  if (/Data contoh|Paket/.test(t)) return 'pengaturan';
  return 'mulai';
}

function historyCategory(h) {
  if (h?.category === 'periksa' || h?.category === 'mulai') return h.category;
  const txt = `${h?.title || ''} ${h?.detail || ''}`;
  if (/Periksa Skripsi|Pemeriksaan|Temuan|Evaluasi|Pratinjau kondisi|Kondisi penelitian|Hasil pemeriksaan|Hasil Perbaikan|Penerapan Revisi/i.test(txt)) {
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
  const all = rwVisibleHistory();
  const q = rwSearchQuery.trim().toLowerCase();
  return all.filter(h => {
    if (rwFilterTab !== 'all' && historyCategory(h) !== rwFilterTab) return false;
    if (!q) return true;
    const hay = `${h.title || ''} ${h.detail || ''} ${h.snapshot?.researchTitle || ''} ${historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi'}`.toLowerCase();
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
                  <span class="rw-meta-time">${e(rwFormatTime(h.time))}</span>
                </div>
                <div class="rw-item-title">${e(h.title)}</div>
                ${h.detail ? `<div class="rw-item-detail">${e(h.detail)}</div>` : ''}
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
  if (typeof syncSelesaiToRiwayat === 'function') {
    syncSelesaiToRiwayat({ persistOnAdd: true });
  }
  const all = rwVisibleHistory();
  const totalCount = all.length;
  const mulaiCount = all.filter(h => historyCategory(h) === 'mulai').length;
  const periksaCount = all.filter(h => historyCategory(h) === 'periksa').length;

  return `
    <div class="rw-page">
      <div class="rw-head">
        <h1 class="rw-title">Riwayat</h1>
        <p class="rw-desc">Semua catatan hasil penyusunan dan perbaikan skripsimu tersimpan di sini.</p>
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

function rwRenderCoverSnapshotHtml(snap) {
  const cover = snap.cover || {};
  const outlineGroups = Array.isArray(snap.outlineGroups) ? snap.outlineGroups : [];
  const analysis = Array.isArray(snap.analysis) ? snap.analysis : [];

  return `
    <div class="rw-saved-box">
      <div class="rw-saved-block">
        <div class="rw-saved-heading">Halaman Sampul (Tanpa NIM)</div>
        <div class="rw-cover-card-mini">
          <div class="rw-cover-mini-type">${e(cover.docType || 'SKRIPSI')}</div>
          <div class="rw-cover-mini-title">${e(String(cover.title || '').toUpperCase())}</div>
          <div class="rw-cover-mini-author">Disusun oleh: <strong>${e(cover.name || 'Mahasiswa')}</strong></div>
          <div class="rw-cover-mini-meta">${e([cover.major, cover.faculty, cover.campus, cover.year].filter(Boolean).join(' · '))}</div>
        </div>
      </div>

      ${
        outlineGroups.length
          ? `<div class="rw-saved-block">
              <div class="rw-saved-heading">Outline</div>
              <div class="rw-outline-list">
                ${outlineGroups
                  .map(
                    ([chTitle, subs]) => `
                  <div class="rw-outline-ch">
                    <div class="rw-outline-ch-title">${e(chTitle)}</div>
                    ${
                      Array.isArray(subs) && subs.length
                        ? `<ul class="rw-outline-subs">${subs
                            .map(([st, sd]) => `<li><strong>${e(st)}</strong>${sd ? ` — ${e(sd)}` : ''}</li>`)
                            .join('')}</ul>`
                        : ''
                    }
                  </div>
                `,
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }

      ${
        analysis.length
          ? `<div class="rw-saved-block">
              <div class="rw-saved-heading">Analisa &amp; Saran Alerin</div>
              <ul class="rw-analysis-list">
                ${analysis.map(a => `<li><strong>${e(a.label)}:</strong> ${e(a.text)}</li>`).join('')}
              </ul>
            </div>`
          : ''
      }
    </div>
  `;
}

function rwRenderChapterBlocksHtml(ch) {
  if (!ch) return '';
  const subs = Array.isArray(ch.subs) ? ch.subs : [];
  return subs
    .map(
      sub => `
      <div class="rw-saved-block">
        <div class="rw-saved-heading">${e(sub.num)} ${e(sub.name)}</div>
        ${
          sub.draftText
            ? String(sub.draftText)
                .split(/\r?\n+/)
                .map(line => line.trim())
                .filter(Boolean)
                .map(line => `<p class="rw-saved-para">${e(line)}</p>`)
                .join('')
            : ''
        }
        ${
          Array.isArray(sub.fieldPoints) && sub.fieldPoints.length
            ? sub.fieldPoints
                .map(pt => `<p class="rw-saved-para"><strong>${e(pt.label)}:</strong> ${e(pt.value)}</p>`)
                .join('')
            : ''
        }
        ${
          !sub.draftText && !(Array.isArray(sub.fieldPoints) && sub.fieldPoints.length)
            ? `<p class="rw-saved-para rw-saved-empty-line">[Bagian ${e(sub.num)} ${e(sub.name)}]</p>`
            : ''
        }
      </div>
    `,
    )
    .join('');
}

function rwRenderBabSnapshotHtml(snap) {
  const ch = snap.chapter;
  const analysis = Array.isArray(snap.analysis) ? snap.analysis : [];
  return `
    <div class="rw-saved-box">
      ${ch ? `<div class="rw-saved-ch-banner">BAB ${e(ch.roman)} · ${e(ch.title)}</div>` : ''}
      ${rwRenderChapterBlocksHtml(ch)}
      ${
        analysis.length
          ? `<div class="rw-saved-block">
              <div class="rw-saved-heading">Analisa &amp; Saran Alerin</div>
              <ul class="rw-analysis-list">
                ${analysis.map(a => `<li><strong>${e(a.label)}:</strong> ${e(a.text)}</li>`).join('')}
              </ul>
            </div>`
          : ''
      }
    </div>
  `;
}

function rwRenderCombinedSnapshotHtml(snap) {
  const cover = snap.cover || {};
  const chapters = Array.isArray(snap.chapters) ? snap.chapters : [];
  return `
    <div class="rw-saved-box">
      ${
        snap.includeCover
          ? `<div class="rw-saved-block">
              <div class="rw-saved-heading">Halaman Sampul (Tanpa NIM)</div>
              <div class="rw-cover-card-mini">
                <div class="rw-cover-mini-type">${e(cover.docType || 'SKRIPSI')}</div>
                <div class="rw-cover-mini-title">${e(String(cover.title || '').toUpperCase())}</div>
                <div class="rw-cover-mini-author">Disusun oleh: <strong>${e(cover.name || 'Mahasiswa')}</strong></div>
                <div class="rw-cover-mini-meta">${e([cover.major, cover.faculty, cover.campus, cover.year].filter(Boolean).join(' · '))}</div>
              </div>
            </div>`
          : ''
      }
      ${chapters
        .map(
          ch => `
        <div class="rw-saved-ch-section">
          <div class="rw-saved-ch-banner">BAB ${e(ch.roman)} · ${e(ch.title)}</div>
          ${rwRenderChapterBlocksHtml(ch)}
        </div>
      `,
        )
        .join('')}
      ${
        snap.disclaimerText
          ? `<div class="rw-saved-block">
              <div class="rw-saved-heading">Catatan Penting</div>
              <p class="rw-saved-para">${e(snap.disclaimerText)}</p>
            </div>`
          : ''
      }
    </div>
  `;
}

function rwRenderPeriksaSnapshotHtml(snap) {
  const left = snap.leftCol || { title: 'Masukan', items: [] };
  const right = snap.rightCol || { title: 'Hasil Perbaikan', items: [] };
  const draftBlocks = Array.isArray(snap.draftSection?.blocks) ? snap.draftSection.blocks : [];

  return `
    <div class="rw-compare-grid">
      <div class="rw-compare-col">
        <div class="rw-compare-col-title">${e(left.title)}</div>
        <div class="rw-compare-col-items">
          ${(left.items || [])
            .map(
              it => `
            <div class="rw-compare-item">
              ${it.heading ? `<div class="rw-compare-item-head">${e(it.heading)}</div>` : ''}
              <p class="rw-compare-item-text">${e(it.text || '')}</p>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>

      <div class="rw-compare-col is-blue">
        <div class="rw-compare-col-title">${e(right.title)}</div>
        <div class="rw-compare-col-items">
          ${(right.items || [])
            .map(
              it => `
            <div class="rw-compare-item">
              ${it.heading ? `<div class="rw-compare-item-head">${e(it.heading)}</div>` : ''}
              <p class="rw-compare-item-text">${e(it.text || '')}</p>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    </div>

    ${
      draftBlocks.length
        ? `<div class="rw-saved-box rw-periksa-draft-box">
            <div class="rw-saved-ch-banner">${e(snap.draftSection?.title || 'Draf Bab')}</div>
            ${draftBlocks
              .map(
                blk => `
              <div class="rw-saved-block">
                <div class="rw-saved-heading">${e(blk.subTitle || blk.heading || '')}</div>
                ${(blk.paragraphs || []).map(p => `<p class="rw-saved-para">${e(p)}</p>`).join('')}
              </div>
            `,
              )
              .join('')}
          </div>`
        : ''
    }
  `;
}

function openRiwayatDetailModal(h) {
  if (!h) return;
  lastFocus = document.activeElement;
  modalDirty = false;
  document.body.style.overflow = 'hidden';

  const cat = historyCategory(h);
  const catLabel = cat === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
  const snap = h.snapshot || null;
  const researchTitle = snap?.researchTitle || S?.title || S?.activeResearch?.title || 'Penelitian Skripsi';
  const sources = Array.isArray(snap?.sources) ? snap.sources.filter(Boolean) : [];
  const hasDocx = Boolean(snap?.docxPayload);

  let contentHtml = '';
  if (!snap) {
    contentHtml = `
      <div class="rw-saved-box">
        <div class="rw-saved-block">
          <div class="rw-saved-heading">${e(h.title)}</div>
          <p class="rw-saved-para">${e(h.detail || 'Catatan aktivitas tersimpan.')}</p>
        </div>
      </div>
    `;
  } else if (snap.layout === '2col') {
    contentHtml = rwRenderPeriksaSnapshotHtml(snap);
  } else if (snap.kind === 'mulai-cover') {
    contentHtml = rwRenderCoverSnapshotHtml(snap);
  } else if (snap.kind === 'mulai-combined') {
    contentHtml = rwRenderCombinedSnapshotHtml(snap);
  } else {
    contentHtml = rwRenderBabSnapshotHtml(snap);
  }

  const isWide = snap?.layout === '2col';

  $('#overlay-root').innerHTML = `
    <div class="overlay rw-modal-overlay" data-overlay="true">
      <div class="rw-modal-card${isWide ? ' is-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="rw-modal-title">
        <div class="rw-modal-header">
          <div class="rw-modal-head-copy">
            <div class="rw-modal-meta-row">
              <span class="rw-modal-cat-pill">${e(catLabel)}</span>
              <span class="rw-modal-time">${e(rwFormatTime(h.time))}</span>
            </div>
            <h2 id="rw-modal-title" class="rw-modal-title">${e(h.title)}</h2>
          </div>
          <button type="button" class="rw-modal-close" data-action="close-modal" aria-label="Tutup detail riwayat">
            ${I('close')}
          </button>
        </div>

        <div class="rw-modal-body">
          <div class="rw-meta-box">
            <div class="rw-meta-label">Judul Penelitian</div>
            <div class="rw-meta-value">${e(researchTitle)}</div>
          </div>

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

          <div class="rw-saved-section-label">Isi Hasil Tersimpan</div>
          ${contentHtml}
        </div>

        <div class="rw-modal-footer">
          <div class="rw-modal-foot-left">
            <button type="button" class="rw-foot-btn" data-action="rw-copy-snapshot:${e(h.id)}">Salin Hasil</button>
            ${hasDocx ? `<button type="button" class="rw-foot-btn" data-action="rw-download-snapshot:${e(h.id)}">Unduh (.docx)</button>` : ''}
          </div>
          <button type="button" class="rw-foot-primary" data-action="close-modal">Tutup</button>
        </div>
      </div>
    </div>
  `;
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
    const h = rwVisibleHistory().find(x => x.id === arg);
    if (!h) return;
    openRiwayatDetailModal(h);
  },
  'rw-copy-snapshot': arg => {
    const h = rwVisibleHistory().find(x => x.id === arg);
    if (!h) return;
    const text = h.snapshot?.plainText || [h.title, h.detail].filter(Boolean).join('\n');
    copyText(text);
    toast('Hasil riwayat berhasil disalin.');
  },
  'rw-download-snapshot': async arg => {
    const h = rwVisibleHistory().find(x => x.id === arg);
    if (!h) return;
    if (typeof downloadFrozenSnapshotDocx === 'function' && h.snapshot?.docxPayload) {
      try {
        const ok = await downloadFrozenSnapshotDocx(h);
        if (ok) toast('File .docx berhasil diunduh (0 kredit).');
      } catch (err) {
        toast(err?.message || 'Gagal mengunduh file .docx.', 'error');
      }
      return;
    }
    toast('Konten .docx tidak tersedia untuk catatan ini.', 'warn');
  },
});
