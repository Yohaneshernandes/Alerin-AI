'use strict';
/* Halaman & Modal paket Alerin Skripsi. */

const SKRIPSI_PLAN_PRICES = {
  '7d': {
    plus: { amount: 'Rp35.000', suffix: '/7 hari' },
    pro: { amount: 'Rp47.000', suffix: '/7 hari' },
  },
  '30d': {
    plus: { amount: 'Rp79.000', suffix: '/bulan' },
    pro: { amount: 'Rp107.000', suffix: '/bulan' },
  },
};

function renderPlanPriceMarkup(planKey, dur) {
  if (planKey === 'gratis') {
    return '<span class="b18-plan-price-amount">Gratis</span>';
  }
  const priceObj = (SKRIPSI_PLAN_PRICES[dur] || SKRIPSI_PLAN_PRICES['30d'])[planKey];
  return `<span class="b18-plan-price-amount">${priceObj.amount}</span><span class="b18-plan-price-suffix">${priceObj.suffix}</span>`;
}

function planModal() {
  lastFocus = document.activeElement;
  modalDirty = false;
  const initialTab = 'gratis';
  const initialDuration = '30d';
  $('#overlay-root').innerHTML = `
    <div class="overlay b18-plan-overlay" data-overlay="true">
      <div class="b18-plan-dialog" role="dialog" aria-modal="true" aria-labelledby="plan-modal-title" data-active-tab="${initialTab}" data-duration="${initialDuration}">
        <button type="button" class="b18-plan-close-btn" data-action="close-modal" aria-label="Tutup jendela">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div class="b18-plan-content">
          <header class="b18-plan-header">
            <span class="b18-plan-eyebrow">PAKET ALERIN SKRIPSI</span>
            <h2 id="plan-modal-title" class="b18-plan-title">Ruang yang sesuai dengan<br class="b18-mobile-br"> kebutuhanmu.</h2>
            <p class="b18-plan-subtitle">
              Semua paket membuka alur utama. Kedalaman penjelasan, kapasitas, dan jatah penggunaan menyesuaikan kebutuhan penelitian.
            </p>
          </header>

          <div class="b18-plan-body">
            <div class="b18-plan-duration-tabs" role="tablist" aria-label="Pilih durasi paket">
              <button type="button" class="b18-plan-duration-btn ${initialDuration === '7d' ? 'active' : ''}" data-action="select-plan-duration:7d" data-duration-tab="7d" role="tab" aria-selected="${initialDuration === '7d'}">
                7 Hari
              </button>
              <button type="button" class="b18-plan-duration-btn ${initialDuration === '30d' ? 'active' : ''}" data-action="select-plan-duration:30d" data-duration-tab="30d" role="tab" aria-selected="${initialDuration === '30d'}">
                1 Bulan
              </button>
            </div>

            <!-- Mobile-only Tabs (tersembunyi di desktop) -->
            <div class="b18-plan-tabs" role="tablist" aria-label="Pilih Paket">
              <button type="button" class="b18-plan-tab-btn ${initialTab === 'gratis' ? 'active' : ''}" data-action="select-plan-tab:gratis" data-tab="gratis" role="tab" aria-selected="${initialTab === 'gratis'}">
                <span>Gratis</span>
                <span class="b18-plan-tab-dot"></span>
              </button>
              <button type="button" class="b18-plan-tab-btn ${initialTab === 'plus' ? 'active' : ''}" data-action="select-plan-tab:plus" data-tab="plus" role="tab" aria-selected="${initialTab === 'plus'}">
                <span>Plus</span>
                <span class="b18-plan-tab-dot"></span>
              </button>
              <button type="button" class="b18-plan-tab-btn ${initialTab === 'pro' ? 'active' : ''}" data-action="select-plan-tab:pro" data-tab="pro" role="tab" aria-selected="${initialTab === 'pro'}">
                <span>Pro</span>
                <span class="b18-plan-tab-dot"></span>
              </button>
            </div>

            <div class="b18-plan-grid">
              <!-- Card 1: Gratis -->
              <div class="b18-plan-card b18-plan-card-gratis" data-plan="gratis">
                <div class="b18-plan-card-top">
                  <span class="b18-plan-card-eyebrow">LANGKAH PERTAMA</span>
                  <h3 class="b18-plan-card-name">Gratis</h3>
                  <p class="b18-plan-card-desc">Kenali arah dan cara kerja Alerin.</p>
                  <div class="b18-plan-price-row" data-plan-price="gratis">${renderPlanPriceMarkup('gratis', initialDuration)}</div>
                </div>

                <div class="b18-plan-divider"></div>

                <ul class="b18-plan-features">
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>3 opsi judul</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Ringkasan dasar</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pemeriksaan utama: 1/hari · 2/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pembaruan AI: 1/hari · 2/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pemrosesan berkas: 1/hari · 3/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Berkas hingga 5 MB</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Koleksi 5 sumber</span>
                  </li>
                </ul>

                <div class="b18-plan-card-action">
                  <div class="b18-plan-btn-current">
                    <span>Paket Anda Saat Ini</span>
                  </div>
                </div>
              </div>

              <!-- Card 2: Plus -->
              <div class="b18-plan-card b18-plan-card-plus" data-plan="plus">
                <div class="b18-plan-card-top">
                  <span class="b18-plan-card-eyebrow">PROGRES RUTIN</span>
                  <h3 class="b18-plan-card-name">Plus</h3>
                  <p class="b18-plan-card-desc">Lebih leluasa untuk pemeriksaan berkala.</p>
                  <div class="b18-plan-price-row" data-plan-price="plus">${renderPlanPriceMarkup('plus', initialDuration)}</div>
                </div>

                <div class="b18-plan-divider"></div>

                <ul class="b18-plan-features">
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>3 opsi judul</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Penjelasan keterkaitan</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pemeriksaan utama: 2/hari · 6/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pembaruan AI: 2/hari · 8/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pemrosesan berkas: 6/hari · 10/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Berkas hingga 15 MB</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Koleksi 20 sumber</span>
                  </li>
                </ul>

                <div class="b18-plan-card-action">
                  <button type="button" class="b18-plan-btn-upgrade" data-action="upgrade-plan:Plus">
                    <span>Upgrade Paket</span>
                  </button>
                </div>
              </div>

              <!-- Card 3: Pro -->
              <div class="b18-plan-card b18-plan-card-pro" data-plan="pro">
                <div class="b18-plan-card-top">
                  <span class="b18-plan-card-eyebrow b18-plan-card-eyebrow-pro">RISET LEBIH INTENSIF</span>
                  <h3 class="b18-plan-card-name">Pro</h3>
                  <p class="b18-plan-card-desc">Cakupan lebih dalam untuk revisi dan<br>hubungan antarbab.</p>
                  <div class="b18-plan-price-row" data-plan-price="pro">${renderPlanPriceMarkup('pro', initialDuration)}</div>
                </div>

                <div class="b18-plan-divider b18-plan-divider-pro"></div>

                <ul class="b18-plan-features">
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>5 opsi judul</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Analisis risiko dan konsekuensi</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pemeriksaan utama: 3/hari · 10/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pembaruan AI: 4/hari · 16/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Pemrosesan berkas: 10/hari · 18/minggu</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Berkas hingga 30 MB</span>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Koleksi 50 sumber</span>
                  </li>
                </ul>

                <div class="b18-plan-card-action">
                  <button type="button" class="b18-plan-btn-upgrade" data-action="upgrade-plan:Pro">
                    <span>Upgrade Paket</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    $('#overlay-root .b18-plan-close-btn')?.focus({ preventScroll: true });
  });
}

function paketPage() {
  requestAnimationFrame(() => planModal());
  return berandaPage();
}

Object.assign(ACTIONS, {
  'select-plan-tab': (arg, btn) => {
    const dialog = $('#overlay-root .b18-plan-dialog');
    if (!dialog) return;
    const tab = String(arg || 'gratis').toLowerCase();
    dialog.setAttribute('data-active-tab', tab);
    dialog.querySelectorAll('.b18-plan-tab-btn').forEach(b => {
      const isMatch = b.getAttribute('data-tab') === tab;
      b.classList.toggle('active', isMatch);
      b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
  },
  'select-plan-duration': arg => {
    const dialog = $('#overlay-root .b18-plan-dialog');
    if (!dialog) return;
    const dur = arg === '7d' ? '7d' : '30d';
    dialog.setAttribute('data-duration', dur);
    dialog.querySelectorAll('.b18-plan-duration-btn').forEach(b => {
      const isMatch = b.getAttribute('data-duration-tab') === dur;
      b.classList.toggle('active', isMatch);
      b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    ['plus', 'pro'].forEach(planKey => {
      const el = dialog.querySelector(`[data-plan-price="${planKey}"]`);
      if (el) el.innerHTML = renderPlanPriceMarkup(planKey, dur);
    });
  },
  'open-plan-modal': () => planModal(),
  'plan-modal': () => planModal(),
  'upgrade-plan': arg => {
    const tier = String(arg).toLowerCase() === 'pro' ? 'pro' : 'plus';
    const dialog = $('#overlay-root .b18-plan-dialog');
    const duration = dialog?.getAttribute('data-duration') === '7d' ? '7d' : '30d';
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'openUpgrade', feature: 'skripsi', tier, duration, checkout: true }, '*');
      closeModal(true);
      return;
    }
    if (!ALERIN.planLimits[arg]) return;
    S.plan = arg;
    record('Paket diubah', arg + ' · pratinjau tanpa transaksi');
    persist();
    closeModal(true);
    render();
    toast('Paket berhasil diubah ke ' + arg + '!');
  },
  'set-plan': arg => {
    modal(
      'Pratinjau paket ' + e(arg),
      `<p>Paket ${e(arg)} menampilkan ${ALERIN.planLimits[arg].titles} opsi judul, batas berkas ${ALERIN.planLimits[arg].mb} MB, dan kapasitas ${ALERIN.planLimits[arg].refs} sumber.</p><div class="mt">${note('Ini hanya perubahan tampilan referensi. Tidak ada transaksi, perubahan langganan asli, atau penghapusan data.')}</div>`,
      B('Batal', 'close-modal') + B('Terapkan pratinjau ' + arg, 'confirm-plan:' + arg, 'primary', 'check'),
    );
  },
  'confirm-plan': arg => {
    if (!ALERIN.planLimits[arg]) return;
    S.plan = arg;
    record('Tampilan paket diubah', arg + ' · pratinjau tanpa transaksi');
    persist();
    closeModal(true);
    render();
    toast('Pratinjau paket ' + arg + ' diterapkan.');
  },
});
