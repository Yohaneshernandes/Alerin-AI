'use strict';
/* Halaman riwayat. */
let rwFilterTab = 'all';
let rwSearchQuery = '';

function historyRoute(h) {
  if (h?.route) return h.route;
  const t = h?.title || '';
  if (/Judul dipilih|Judul diganti|Penyusunan Judul/.test(t)) return 'hasil-awal:titles';
  if (/Rancangan penelitian disusun|Arah penelitian awal/.test(t)) return 'hasil-awal:design';
  if (/Draf penelitian|Bab I — Latar Belakang|Bab II — Tinjauan|Konteks skripsi|Struktur dibuka/.test(t)) return 'mulai';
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
  if (/Periksa Skripsi|Pemeriksaan|Temuan|Evaluasi|Pratinjau kondisi|Kondisi penelitian|Hasil pemeriksaan/i.test(txt)) {
    return 'periksa';
  }
  return 'mulai';
}

function rwFormatTime(iso) {
  if (!iso) return '';
  try {
    return (
      new Date(iso).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
      }) + ' WIB'
    );
  } catch {
    return localTime(iso) + ' WIB';
  }
}

function rwFilteredItems() {
  const all = Array.isArray(S.history) ? S.history : [];
  const q = rwSearchQuery.trim().toLowerCase();
  return all.filter(h => {
    if (rwFilterTab !== 'all' && historyCategory(h) !== rwFilterTab) return false;
    if (!q) return true;
    const hay = `${h.title || ''} ${h.detail || ''} ${historyCategory(h) === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi'}`.toLowerCase();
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
        const iconName = cat === 'periksa' ? 'document' : 'clock';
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
                  <span class="rw-meta-time">
                    <span class="rw-meta-ico" aria-hidden="true">${I('clock')}</span>
                    ${e(rwFormatTime(h.time))}
                  </span>
                </div>
              </div>
              <div class="rw-item-action">
                <button type="button" class="rw-btn-open" data-action="history-open:${e(h.id)}">
                  ${I('external')}
                  <span>Buka Hasil</span>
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
        <p class="rw-desc">Semua catatan aktivitasmu di Alerin Skripsi, tersimpan di sini.</p>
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
  'export-history': () => {
    download(
      'Riwayat_Penelitian_Alerin.txt',
      (S.history || []).map(h => `${rwFormatTime(h.time)}\n${h.title}\n${h.detail}`).join('\n\n') || 'Belum ada catatan baru.',
    );
    toast('Riwayat siap diunduh.');
  },
  'history-open': arg => {
    const h = (S.history || []).find(x => x.id === arg);
    const r = h && historyRoute(h);
    if (!r) return;
    const [page, tab] = r.split(':');
    if (page === 'hasil-awal' && !S.draftReady) {
      lastDraftResult();
      return;
    }
    if (page === 'hasil-periksa' && !S.reviewReady) {
      go('periksa');
      return;
    }
    if (page === 'hasil-awal') outputTab = tab || 'design';
    if (page === 'progres') progressTab = 'aktif';
    go(safeRoute(page));
  },
});
