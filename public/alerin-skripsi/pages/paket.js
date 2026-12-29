'use strict';
/* Halaman & Modal paket Alerin Skripsi. */

const SKRIPSI_PLAN_PRICES = {
  '7d': {
    plus: { amount: 'Rp32.000', suffix: '/7 hari' },
    pro: { amount: 'Rp52.000', suffix: '/7 hari' },
  },
  '30d': {
    plus: { amount: 'Rp42.000', suffix: '/bulan' },
    pro: { amount: 'Rp62.000', suffix: '/bulan' },
  },
};

const SKRIPSI_PLAN_RANK = { gratis: 0, plus: 1, pro: 2 };

const SKRIPSI_PLAN_TIERS = [
  {
    key: 'gratis',
    name: 'Gratis',
    upgradeArg: 'Gratis',
    desc: 'Baru mau mulai? Kenali cara kerja Alerin untuk menyusun langkah awal skripsimu.',
    features: [
      'Kuota dasar untuk mencoba penyusunan dan pemeriksaan skripsi',
      'Rekomendasi hingga 3 opsi judul penelitian',
      'Unggah dokumen hingga 5 MB dan foto hingga 2 MB (maks. 2 berkas)',
      'Unggah pedoman skripsi aktif hingga 5 MB (1 berkas PDF)',
      'Kapasitas penyimpanan hingga 5 sumber referensi Daftar Pustaka',
      'Analisis dasar dan gambaran awal penyusunan skripsi',
    ],
  },
  {
    key: 'plus',
    name: 'Plus',
    upgradeArg: 'Plus',
    desc: 'Pusing saat skripsian? Alerin siap mendampingi langkah awal hingga sidang skripsi.',
    features: [
      'Kuota penyusunan dan pemeriksaan skripsi lebih besar',
      'Rekomendasi hingga 4 opsi judul penelitian',
      'Unggah dokumen & rekaman audio hingga 15 MB, foto hingga 5 MB (maks. 5 berkas)',
      'Durasi rekaman suara hingga 20 menit (kuota 4 berkas/7 hari atau 8 berkas/bulan)',
      'Kapasitas penyimpanan hingga 20 sumber referensi Daftar Pustaka',
      'Analisis dan gambaran penyusunan skripsi lebih mendalam',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    upgradeArg: 'Pro',
    desc: 'Optimalkan seluruh tahapan skripsimu dengan akses lebih luas, analisis mendalam, dan arahan penelitian yang komprehensif.',
    features: [
      'Akses penyusunan, pemeriksaan, dan revisi skripsi paling leluasa hingga persiapan sidang',
      'Rekomendasi hingga 5 opsi judul penelitian',
      'Unggah dokumen & rekaman audio hingga 30 MB, foto hingga 10 MB (maks. 10 berkas)',
      'Durasi rekaman suara hingga 40 menit (kuota 6 berkas/7 hari atau 10 berkas/bulan)',
      'Kapasitas penyimpanan terbesar hingga 50 sumber referensi Daftar Pustaka',
      'Analisis setiap bab dan gambaran penyusunan skripsi lebih menyeluruh sesuai kebutuhan',
    ],
  },
];

const PLAN_CHECK_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

/** Menormalisasi label paket langganan ke key kartu ('gratis' | 'plus' | 'pro'). */
function normalizePlanKey(raw) {
  const lower = String(raw || '').trim().toLowerCase();
  if (!lower) return '';
  if (lower.includes('pro')) return 'pro';
  if (lower.includes('plus')) return 'plus';
  if (lower.includes('gratis') || lower.includes('free')) return 'gratis';
  return '';
}

/** Mengambil paket langganan aktif pengguna dari Beranda (fallback ke state Alerin Skripsi). */
function resolveActivePlanKey() {
  try {
    const berandaRaw =
      localStorage.getItem('alerin_user_package') ||
      localStorage.getItem('alerin_user_plan') ||
      localStorage.getItem('alerin_profile_plan') ||
      '';
    const fromBeranda = normalizePlanKey(berandaRaw);
    if (fromBeranda) return fromBeranda;
  } catch {}
  const fromState = typeof S !== 'undefined' && S ? normalizePlanKey(S.plan) : '';
  return fromState || 'plus';
}

function renderPlanPriceMarkup(planKey, dur) {
  if (planKey === 'gratis') {
    return '<span class="b18-plan-price-amount">Gratis</span>';
  }
  const priceObj = (SKRIPSI_PLAN_PRICES[dur] || SKRIPSI_PLAN_PRICES['30d'])[planKey];
  return `<span class="b18-plan-price-amount">${priceObj.amount}</span><span class="b18-plan-price-suffix">${priceObj.suffix}</span>`;
}

function renderPlanActionButton(tier, activeKey) {
  if (tier.key === activeKey) {
    return '<div class="b18-plan-btn-current"><span>Paket Anda Saat Ini</span></div>';
  }
  const tierRank = SKRIPSI_PLAN_RANK[tier.key] ?? 0;
  const activeRank = SKRIPSI_PLAN_RANK[activeKey] ?? 0;
  if (tierRank > activeRank) {
    return `<button type="button" class="b18-plan-btn-upgrade" data-action="upgrade-plan:${tier.upgradeArg}"><span>Upgrade Paket</span></button>`;
  }
  return '';
}

function renderPlanCard(tier, activeKey, initialDuration) {
  const featuresHtml = tier.features
    .map(
      text => `
                  <li>
                    ${PLAN_CHECK_ICON}
                    <span>${text}</span>
                  </li>`,
    )
    .join('');
  const actionHtml = renderPlanActionButton(tier, activeKey);

  return `
              <div class="b18-plan-card b18-plan-card-${tier.key}" data-plan="${tier.key}">
                <div class="b18-plan-card-top">
                  <h3 class="b18-plan-card-name">${tier.name}</h3>
                  <p class="b18-plan-card-desc">${tier.desc}</p>
                  <div class="b18-plan-price-row" data-plan-price="${tier.key}">${renderPlanPriceMarkup(tier.key, initialDuration)}</div>
                </div>

                <div class="b18-plan-divider"></div>

                <ul class="b18-plan-features">${featuresHtml}
                </ul>
${actionHtml ? `
                <div class="b18-plan-card-action">
                  ${actionHtml}
                </div>` : ''}
              </div>`;
}

function planModal() {
  lastFocus = document.activeElement;
  modalDirty = false;
  const activePlan = resolveActivePlanKey();
  const initialTab = activePlan;
  const initialDuration = '30d';
  const tabsHtml = SKRIPSI_PLAN_TIERS.map(
    tier => `
              <button type="button" class="b18-plan-tab-btn ${initialTab === tier.key ? 'active' : ''}" data-action="select-plan-tab:${tier.key}" data-tab="${tier.key}" role="tab" aria-selected="${initialTab === tier.key}">
                <span>${tier.name}</span>
                <span class="b18-plan-tab-dot"></span>
              </button>`,
  ).join('');
  const cardsHtml = SKRIPSI_PLAN_TIERS.map(tier =>
    renderPlanCard(tier, activePlan, initialDuration),
  ).join('');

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
            <h2 id="plan-modal-title" class="b18-plan-eyebrow">PILIH PAKET</h2>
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
            <div class="b18-plan-tabs" role="tablist" aria-label="Pilih Paket">${tabsHtml}
            </div>

            <div class="b18-plan-grid">${cardsHtml}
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
  'select-plan-tab': arg => {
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
    try {
      const low = String(arg).toLowerCase();
      localStorage.setItem('alerin_user_package', low);
      localStorage.setItem('alerin_user_plan', low);
      localStorage.setItem('alerin_profile_plan', low);
    } catch {}
    record('Tampilan paket diubah', arg + ' · pratinjau tanpa transaksi');
    persist();
    closeModal(true);
    render();
    toast('Pratinjau paket ' + arg + ' diterapkan.');
  },
});
