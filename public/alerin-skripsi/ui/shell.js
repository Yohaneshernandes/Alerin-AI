'use strict';
/* Kerangka halaman: sidebar, kepala halaman, pencarian, notifikasi, pintasan Alerin Chat, dan panel uji. */
const SEARCH_ITEMS = [
  { group: 'Alur Utama', action: 'nav:beranda', icon: 'home', title: 'Beranda', desc: 'Ringkasan progres dan aktivitas terbaru', keys: 'home beranda awal' },
  { group: 'Alur Utama', action: 'nav:mulai', icon: 'compass', title: 'Mulai Skripsi', desc: 'Tentukan judul, topik, dan susun bab', keys: 'mulai topik judul bab latar belakang' },
  { group: 'Alur Utama', action: 'nav:periksa', icon: 'check', title: 'Periksa Skripsi', desc: 'Evaluasi draf dan catat arahan dosen', keys: 'periksa evaluasi revisi naskah sempro sidang' },
  { group: 'Alur Utama', action: 'nav:progres', icon: 'checklist', title: 'Progres Aktif', desc: 'Pantau hasil susunan dan unduh draf', keys: 'progres aktif hasil selesai unduh' },
  { group: 'Alur Utama', action: 'nav:peta', icon: 'map', title: 'Timeline Skripsi', desc: 'Lihat urutan bab dan target bimbingan', keys: 'timeline peta jalur milestone target' },
  { group: 'Alur Utama', action: 'nav:pustaka', icon: 'book', title: 'Daftar Pustaka', desc: 'Kelola sumber referensi dan sitasi', keys: 'daftar pustaka sumber referensi sitasi' },
  { group: 'Pendukung & Akun', action: 'calendar', icon: 'calendar', title: 'Kalender Alerin', desc: 'Jadwal target dan pengingat bimbingan', keys: 'kalender agenda jadwal deadline' },
  { group: 'Pendukung & Akun', action: 'nav:pedoman', icon: 'shield', title: 'Pedoman Skripsi', desc: 'Unggah panduan penyusunan program studi', keys: 'pedoman panduan skripsi kampus format' },
  { group: 'Pendukung & Akun', action: 'nav:mentor', icon: 'people', title: 'Dukungan Mentor', desc: 'Konsultasi bimbingan bersama mentor', keys: 'mentor bimbingan konsultasi dosen' },
  { group: 'Pendukung & Akun', action: 'nav:riwayat', icon: 'history', title: 'Riwayat', desc: 'Arsip pengerjaan dan catatan aktivitas', keys: 'riwayat penelitian arsip catatan' },
  { group: 'Pendukung & Akun', action: 'nav:profil', icon: 'user', title: 'Data Akun & Personalisasi', desc: 'Profil mahasiswa, prodi, dan preferensi', keys: 'akun profil prodi nama personalisasi' },
  { group: 'Pendukung & Akun', action: 'nav:pengaturan', icon: 'settings', title: 'Data Penggunaan', desc: 'Kelola penyimpanan berkas dan reset data', keys: 'pengaturan data penggunaan reset ekspor' },
  { group: 'Pendukung & Akun', action: 'nav:paket', icon: 'layers', title: 'Paket Alerin Skripsi', desc: 'Informasi paket aktif dan batas kuota', keys: 'paket plus pro kuota harga', searchOnly: true },
  { group: 'Pendukung & Akun', action: 'nav:batasan', icon: 'info', title: 'Ketentuan Penggunaan', desc: 'Aturan penggunaan fitur Alerin Skripsi', keys: 'ketentuan aturan batasan privasi', searchOnly: true },
];
function skHighlightText(text, q) {
  const raw = String(text || '');
  const clean = String(q || '').trim();
  if (!clean) return e(raw);
  const re = new RegExp(`(${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return raw
    .split(re)
    .map((part, idx) => (idx % 2 === 1 ? `<mark class="sk-search-hl">${e(part)}</mark>` : e(part)))
    .join('');
}
function searchModal() {
  modal(
    'Cari Fitur Skripsi',
    `<div class="sk-search-modal-body">
      <div class="sk-search-input-wrap" id="command-search-wrap">
        <span class="sk-search-ico" aria-hidden="true">${I('search')}</span>
        <input id="command-search" data-nocap="1" aria-label="Cari halaman atau fitur" placeholder="Cari fitur (mis. Mulai, Progres, Pedoman)..." autocomplete="off">
        <button type="button" class="sk-search-clear" id="command-search-clear" data-action="search-clear" aria-label="Hapus pencarian" title="Hapus pencarian">${I('close')}</button>
        <span class="sk-search-kbd" aria-hidden="true">Esc</span>
      </div>
      <div class="sk-search-results" id="command-results">${searchResults('')}</div>
    </div>`,
    '',
    'sk-search-modal',
  );
}
function searchResults(q) {
  const needle = String(q || '').trim().toLowerCase();
  const matches = SEARCH_ITEMS.filter(item => {
    if (!needle) return !item.searchOnly;
    return (
      item.title.toLowerCase().includes(needle) ||
      item.desc.toLowerCase().includes(needle) ||
      item.keys.toLowerCase().includes(needle)
    );
  });
  if (!matches.length) {
    return `<div class="sk-search-empty">
      <div class="sk-search-empty-ico" aria-hidden="true">${I('search')}</div>
      <p class="sk-search-empty-title">Fitur tidak ditemukan</p>
      <p class="sk-search-empty-desc">Coba kata kunci lain seperti <strong>Mulai</strong>, <strong>Periksa</strong>, <strong>Progres</strong>, atau <strong>Pedoman</strong>.</p>
      <button type="button" class="sk-search-empty-reset" data-action="search-clear">Tampilkan semua fitur</button>
    </div>`;
  }
  const groups = ['Alur Utama', 'Pendukung & Akun'];
  return groups
    .map(groupName => {
      const groupItems = matches.filter(x => x.group === groupName);
      if (!groupItems.length) return '';
      return `<div class="sk-search-group">
        <div class="sk-search-group-label">${e(groupName)}</div>
        <div class="sk-search-group-list">
          ${groupItems
            .map(
              item => `<button type="button" class="sk-search-item" data-action="${e(item.action)}">
                <span class="sk-search-item-ico" aria-hidden="true">${I(item.icon)}</span>
                <span class="sk-search-item-copy">
                  <span class="sk-search-item-title">${skHighlightText(item.title, needle)}</span>
                  <span class="sk-search-item-desc">${skHighlightText(item.desc, needle)}</span>
                </span>
                <span class="sk-search-item-chev" aria-hidden="true">${I('chevronRight')}</span>
              </button>`,
            )
            .join('')}
        </div>
      </div>`;
    })
    .join('');
}
const NAV = [
  ['beranda', 'Beranda', 'home'],
  ['mulai', 'Mulai Skripsi', 'compass'],
  ['periksa', 'Periksa Skripsi', 'document'],
  ['progres', 'Progres Aktif', 'checklist'],
  ['peta', 'Timeline Skripsi', 'map'],
  ['pustaka', 'Daftar Pustaka', 'book'],
];
const NAV_HELP = [
  ['mentor', 'Dukungan Mentor', 'people'],
];
function resolveProfilePlanRaw() {
  let berandaRaw = '';
  try {
    berandaRaw =
      localStorage.getItem('alerin_user_package') ||
      localStorage.getItem('alerin_user_plan') ||
      localStorage.getItem('alerin_profile_plan') ||
      '';
  } catch {}
  return String(berandaRaw || S.plan || 'Pro').trim();
}
function profileTierMeta() {
  const rawPlan = resolveProfilePlanRaw();
  const lowerPlan = rawPlan.toLowerCase();
  const tierIcon = lowerPlan.includes('pro+')
    ? '/assets/badge-pro-plus.png?v=1'
    : lowerPlan.includes('pro')
      ? '/assets/badge-pro-crown.png?v=2'
      : lowerPlan.includes('plus')
        ? '/assets/badge-plus-star.png?v=2'
        : '';
  const tierLabel = lowerPlan.includes('pro+')
    ? 'Pro+'
    : lowerPlan.includes('pro')
      ? 'Pro'
      : lowerPlan.includes('plus')
        ? 'Plus'
        : lowerPlan.includes('gratis') || lowerPlan.includes('free')
          ? 'Gratis'
          : rawPlan || 'Gratis';
  return { tierIcon, tierLabel };
}
if (typeof window !== 'undefined' && !window._skProfilePlanSyncBound) {
  window._skProfilePlanSyncBound = true;
  const handlePlanOrProfileSync = evt => {
    if (!evt || ['alerin_user_package', 'alerin_user_plan', 'alerin_profile_plan', 'alerin_user_package_duration', 'alerin-upgrade-state', 'alerin-registration-profile'].includes(evt.key)) {
      if (typeof resolveActivePlanName === 'function' && typeof S !== 'undefined' && S) {
        S.plan = resolveActivePlanName();
      }
      if ((!evt || evt.key === 'alerin-registration-profile') && typeof syncProfileFromParent === 'function' && S?.profile) {
        syncProfileFromParent(S.profile);
      }
      if (typeof render === 'function') render();
    }
  };
  window.addEventListener('storage', handlePlanOrProfileSync);
  window.addEventListener('focus', () => {
    if (typeof resolveActivePlanName === 'function' && typeof S !== 'undefined' && S) {
      const nextPlan = resolveActivePlanName();
      if (S.plan !== nextPlan) {
        S.plan = nextPlan;
        if (typeof render === 'function') render();
      }
    }
  });
}
function shell(content) {
  const unread = notifUnread();
  const { tierIcon, tierLabel } = profileTierMeta();
  const isActive = r =>
    route === r ||
    (r === 'progres' && route === 'ditunda') ||
    (r === 'mulai' && route === 'hasil-awal') ||
    (r === 'periksa' && route === 'hasil-periksa');
  const navButton = ([r, label, ico]) =>
    `<button class="nav-btn ${isActive(r) ? 'active' : ''}" data-action="nav:${r}" ${isActive(r) ? 'aria-current="page"' : ''} aria-label="${label}">${I(ico)}<span>${label}</span><span class="sidebar-tooltip">${label}</span></button>`;
  return `<button class="sidebar-scrim" data-action="sidebar" aria-label="Tutup navigasi"></button>
    <aside class="sidebar" aria-label="Navigasi penelitian"><div class="brand"><button type="button" class="brand-icon-box" data-action="brand-toggle" aria-label="Buka sidebar" title="Buka sidebar">${I('sidebar')}<span class="sidebar-tooltip">Buka sidebar</span></button><a class="sidebar-brand-logo" href="/?tab=fitur" data-action="back-to-alerin" onclick="if(window.parent && window.parent !== window){window.parent.postMessage('backToAlerin','*');event.preventDefault();}else{window.location.href='/?tab=fitur';event.preventDefault();}" title="Kembali ke Beranda Alerin" aria-label="Kembali ke Beranda Alerin"><span class="sidebar-back-circle" aria-hidden="true">${I('back')}</span></a><div class="brand-name" data-action="nav:beranda" role="button" tabindex="0" title="Alerin Skripsi · Beranda"><img src="assets/alerin-skripsi-wordmark.png?v=1" alt="Alerin Skripsi" class="brand-wordmark" draggable="false"></div><div class="brand-actions"><button class="brand-action-btn" data-action="search" aria-label="Cari halaman atau fitur" title="Cari · Ctrl K">${I('search')}</button><button class="brand-action-btn sidebar-toggle" data-action="sidebar" aria-label="Tutup sidebar" title="Tutup atau ringkas sidebar">${I('sidebar')}</button></div></div><nav class="nav-group" aria-label="Navigasi utama">${NAV.map(navButton).join('')}</nav><div class="nav-sep"></div><div class="nav-label">BANTUAN TERHUBUNG</div><nav class="nav-group" aria-label="Bantuan terhubung">${NAV_HELP.map(navButton).join('')}</nav><div class="sidebar-bottom"><div class="plan-box"><p class="plan-upgrade-desc">Akses lebih banyak penggunaan dengan <span class="plan-upgrade-highlight">Alerin Pro</span></p><button type="button" class="plan-btn" data-action="open-plan-modal" title="Upgrade Sekarang"><span>Upgrade Sekarang</span></button></div></div></aside>
    <div class="app-body"><header class="topbar"><button class="icon-btn mobile-menu" data-action="sidebar" aria-label="Buka navigasi" aria-expanded="false">${I('menu')}</button>${route === 'periksa' ? `<button type="button" class="btn topbar-riwayat-btn" data-action="open-periksa-history" aria-label="Riwayat Periksa Skripsi" title="Riwayat Periksa Skripsi">${I('history')}<span>Riwayat</span></button>` : ''}${route === 'mulai' || route === 'hasil-awal' ? `<button type="button" class="btn topbar-riwayat-btn" data-action="mulai-cara-pakai" aria-label="Cara Pakai Mulai Skripsi" title="Cara Pakai Mulai Skripsi">${I('help')}<span>Cara Pakai</span></button>` : ''}${route === 'mulai' && typeof mulaiView === 'function' && mulaiView() === 'saran' ? `<button type="button" class="btn topbar-riwayat-btn topbar-back-btn" data-action="guide-view:guide" aria-label="Kembali ke Input Bab" title="Kembali ke Input Bab">${I('back')}<span>Kembali</span></button>` : ''}${route === 'hasil-periksa' ? `<button type="button" class="btn topbar-riwayat-btn topbar-back-btn" data-action="periksa-back-fresh" aria-label="Kembali" title="Kembali">${I('back')}<span>Kembali</span></button>` : ''}<div class="header-actions"><button type="button" class="btn notification-button" data-action="notifs" aria-label="Buka notifikasi${unread ? ': ' + unread + ' baru' : ''}"><span class="notif-bell-wrap">${I('bell')}${unread > 0 ? '<span class="notif-dot" aria-hidden="true"></span>' : ''}</span><span class="notif-text">Notifikasi</span></button><div class="header-divider"></div><button class="profile-button" data-action="profile-menu" aria-label="Buka menu profil" aria-expanded="${menuOpen}"><span class="avatar"><img src="assets/avatar-default.svg?v=20261210b" alt="${e(S.profile.name || 'Naya')}" class="avatar-img"></span><span class="profile-info"><span class="profile-name-row"><span class="profile-name">${e(S.profile.name || 'Naya')}</span><span class="profile-badge"><span>${e(tierLabel)}</span>${tierIcon ? `<img src="${tierIcon}" alt="${e(tierLabel)}" class="profile-badge-ico" width="11" height="11">` : ''}</span></span><span class="profile-sub">${e(typeof resolveProfileSubtitle === 'function' ? resolveProfileSubtitle() : (typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile.major || 'Manajemen'))}</span></span><span class="profile-chevron">${I('down')}</span></button></div></header><main id="main" class="main" tabindex="-1">${content}</main></div><button class="chat-fab" data-action="chat" aria-label="${chatOpen ? 'Tutup' : 'Buka'} pintasan Alerin Chat" aria-expanded="${chatOpen}" title="Alerin Chat">${chatOpen ? I('close') : '<img src="/assets/alerin-logo-only.png" alt="Alerin Chat" class="chat-fab-logo">'}</button>${chatOpen ? chatPanel() : ''}${menuOpen ? profileMenu() : ''}${ujiPanel()}`;
}
function aboutModal() {
  modal(
    'Tentang Alerin Skripsi',
    `<div class="flex mb"><img src="assets/alerin.svg" alt="" width="36" height="40"><div><h3>Ruang penelitian yang terhubung.</h3><p class="small">Revisi QC · 15 November 2026</p></div></div><p>Beranda, Mulai Skripsi, Periksa Skripsi, Progres Aktif, Timeline Skripsi, Daftar Pustaka, dan Dukungan Mentor memakai satu data penelitian yang sama di perangkat ini.</p><h3 class="mt">Yang dapat dicoba</h3><p>Konfirmasi posisi penelitian, perbarui kondisi, susun opsi judul, periksa bab atau kesiapan sempro dan sidang, ubah temuan menjadi pekerjaan, atur target, dan rapikan daftar pustaka.</p><h3 class="mt">Cakupan prototipe</h3><p>Analisis AI, transkripsi, pembayaran, sinkronisasi antarperangkat, Kalender Alerin Induk, dan pengiriman otomatis ke mentor belum terhubung. Hasil yang ditandai Contoh adalah contoh, bukan analisis naskahmu.</p><div class="mt">${note('Situs publik tidak membagikan isian atau unggahan antarpengunjung. Tiap peramban menyimpan datanya sendiri.')}</div>`,
    B('Mengerti', 'close-modal', 'primary'),
  );
}
function profileMenu() {
  const { tierIcon, tierLabel } = profileTierMeta();
  const userName = e(S.profile.name || 'Naya');
  const userSub = e(typeof resolveProfileSubtitle === 'function' ? resolveProfileSubtitle() : (typeof resolveUserMajor === 'function' ? resolveUserMajor() : S.profile.major || 'Manajemen'));
  return `<div class="profile-menu" role="menu">
    <div class="profile-menu-mobile-head">
      <span class="pm-avatar"><img src="assets/avatar-default.svg?v=20261210b" alt="${userName}" class="pm-avatar-img"></span>
      <div class="pm-info">
        <div class="pm-name-row">
          <span class="pm-name">${userName}</span>
          <span class="pm-badge"><span>${e(tierLabel)}</span>${tierIcon ? `<img src="${tierIcon}" alt="${e(tierLabel)}" class="pm-badge-ico" width="11" height="11">` : ''}</span>
        </div>
        <p class="pm-sub">${userSub}</p>
      </div>
    </div>
    <div class="profile-menu-items">${[
      ['pedoman', 'Pedoman Skripsi', 'shield'],
      ['riwayat', 'Riwayat', 'clock'],
      ['pengaturan', 'Data Penggunaan', 'settings'],
      ['batasan', 'Ketentuan Penggunaan', 'info'],
    ]
      .map(([r, t, i]) => `<button role="menuitem" data-action="nav:${r}">${I(i)}<span>${t}</span></button>`)
      .join('')}</div>
  </div>`;
}
const UJI = /uji=1/.test(location.search + location.hash);
function ujiPanel() {
  if (!UJI) return '';
  return `<details class="uji-panel"><summary>Panel uji</summary><div class="uji-body"><label>Kondisi<select data-uji="kondisi"><option value="">(kosong)</option>${KONDISI.map(k => `<option value="${k.id}" ${S.profile.kondisi === k.id ? 'selected' : ''}>${k.label}</option>`).join('')}</select></label>${[
    ['arahan', 'Arahan dosen tertunda'],
    ['temuan', 'Temuan kritis'],
    ['prioritas', 'Kartu Prioritas Utama'],
    ['target3', 'Target tinggal 3 hari'],
    ['selisih', 'Selisih tahap'],
    ['gagal', 'Progres Aktif gagal dimuat'],
    ['baru', 'Pengguna baru dari personalisasi'],
  ]
    .map(([k, l]) => `<button class="btn small" data-action="uji:${k}">${l}</button>`)
    .join(
      '',
    )}<button class="btn small" data-action="uji:kosong">Data akun kosong</button><button class="btn small" data-action="uji:contoh">Isi Ceritakan dengan contoh</button><button class="btn small" data-action="uji:naskah">Muat naskah contoh di Periksa</button><button class="btn small danger" data-action="uji:reset">Hapus semua data uji</button></div></details>`;
}
/* Notifikasi: satu daftar terpadu tanpa tab Umum/Sistem */
let notifSimulatedEmpty = false;

const NOTIF_ICONS = {
  target: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>',
  alarm: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2" /><path d="M5 3 2 6" /><path d="m22 6-3-3" /><path d="M6.38 18.7 4 21" /><path d="M17.64 18.67 20 21" /></svg>',
  quiz: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>',
  book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" /><path d="M6 6h10" /><path d="M6 10h10" /></svg>',
  bulb: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" /></svg>',
  trending: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>',
  shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>'
};

function petaTargetNotifSources() {
  const todayStr = typeof isoToday === 'function' ? isoToday() : new Date().toISOString().slice(0, 10);
  const items = [];

  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('alerin_calendar_events') : null;
    const map = raw ? JSON.parse(raw) : {};
    if (map && typeof map === 'object') {
      for (const [dateKey, arr] of Object.entries(map)) {
        if (!Array.isArray(arr) || dateKey < todayStr) continue;
        arr.forEach(ev => {
          const label = String(ev?.label || '').trim();
          if (ev && ev.showInPeta === true && label) {
            items.push({
              id: `peta-cal-${dateKey}|${ev.time || ''}|${label}`,
              date: dateKey,
              time: ev.time || '',
              label,
            });
          }
        });
      }
    }
  } catch {}

  const customTargets = typeof ensureTargetsList === 'function' ? ensureTargetsList() : [];
  for (const t of customTargets) {
    const label = String(t?.text || '').trim();
    if (t?.date && t.date >= todayStr && label) {
      items.push({
        id: `peta-tg-${t.id || `${t.date}|${label}`}`,
        date: t.date,
        time: '',
        label,
      });
    }
  }

  for (const ag of S.agendas || []) {
    const label = String(ag?.title || '').trim();
    if (ag?.date && ag.date >= todayStr && !ag.log && !ag.done && !ag.sample && ag.kind !== 'alerin' && label) {
      items.push({
        id: `peta-ag-${ag.id || `${ag.date}|${label}`}`,
        date: ag.date,
        time: ag.time || '',
        label,
      });
    }
  }

  return items.sort((a, b) => a.date.localeCompare(b.date) || String(a.time || '').localeCompare(String(b.time || '')));
}

function notifTimeMeta(dateStr, timeStr) {
  const dLeft = typeof daysLeft === 'function' ? daysLeft(dateStr) : 0;
  let pillTime = '';
  if (dLeft === 0) {
    const m = String(timeStr || '').trim().match(/^(\d{1,2})[:.](\d{2})$/);
    if (m && dateStr) {
      const targetMs = new Date(`${dateStr}T${m[1].padStart(2, '0')}:${m[2]}:00+07:00`).getTime();
      const diffMin = Math.round((targetMs - Date.now()) / 60000);
      if (diffMin > 0 && diffMin < 60) pillTime = `${diffMin} menit lagi`;
      else if (diffMin >= 60) pillTime = `${Math.max(1, Math.round(diffMin / 60))} jam lagi`;
      else pillTime = 'Hari ini';
    } else {
      pillTime = 'Hari ini';
    }
  } else if (dLeft === 1) {
    pillTime = 'Besok';
  } else if (dLeft > 1) {
    pillTime = `${dLeft} hari lagi`;
  } else {
    pillTime = `Lewat ${Math.abs(dLeft)} hari`;
  }

  const datePart =
    dLeft === 0
      ? 'Hari ini'
      : typeof dateNumeric === 'function'
        ? dateNumeric(dateStr)
        : dateStr;
  const clockPart =
    timeStr && typeof formatClockTime === 'function'
      ? ` · ${formatClockTime(timeStr)} WIB`
      : '';
  const whenLine = `${datePart}${clockPart}`;

  const reminder =
    dLeft < 0
      ? 'Jadwal target sudah lewat, segera cek dan perbarui progresmu ya.'
      : dLeft === 0
        ? 'Waktunya sudah dekat, pastikan semuanya siap ya.'
        : dLeft === 1
          ? 'Jadwalmu besok, jangan sampai kelewat ya.'
          : 'Waktunya masih longgar, enak buat mulai dicicil pelan-pelan.';

  return { pillTime, whenLine, reminder };
}

function notifItems() {
  const read = S.notificationReads || [];
  const targets = petaTargetNotifSources();
  return targets.map(t => {
    const { pillTime, whenLine, reminder } = notifTimeMeta(t.date, t.time);
    return {
      id: t.id,
      icon: NOTIF_ICONS.target,
      time: pillTime,
      when: whenLine,
      title: t.label,
      detail: reminder,
      action: 'peta-target-focus',
      unread: !read.includes(t.id),
    };
  });
}

const notifUnread = () => notifSimulatedEmpty ? 0 : notifItems().filter(n => !(S.notificationReads || []).includes(n.id)).length;

function notifsModal() {
  lastFocus = document.activeElement;
  modalDirty = false;
  document.body.style.overflow = 'hidden';
  const currentList = notifSimulatedEmpty ? [] : notifItems();
  const read = S.notificationReads || [];
  const unreadCount = currentList.filter(n => !read.includes(n.id)).length;

  $('#overlay-root').innerHTML = `
    <div class="overlay notif-overlay" data-overlay="true">
      <div class="notif-modal-card">
        <div class="notif-modal-header">
          <div class="notif-header-left">
            <button type="button" class="notif-bell-btn ${notifSimulatedEmpty ? 'simulated-empty' : ''}" data-action="notif-toggle-empty" title="${notifSimulatedEmpty ? 'Tampilkan notifikasi' : 'Simulasikan tidak ada notifikasi'}">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>
            <h3 class="notif-modal-title">Notifikasi</h3>
          </div>
          <div class="notif-header-right">
            <button type="button" class="notif-mark-read-btn" data-action="notif-read" ${unreadCount === 0 || notifSimulatedEmpty || currentList.length === 0 ? 'disabled' : ''}>
              Tandai dibaca
            </button>
            <button type="button" class="notif-close-icon-btn" data-action="close-modal" aria-label="Tutup notifikasi">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div class="notif-modal-body">
          ${currentList.length === 0 ? `
            <div class="notif-empty-state">
              <div class="notif-empty-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <h4 class="notif-empty-title">Belum ada notifikasi</h4>
              <p class="notif-empty-desc">Belum ada pengingat target yang masuk. Tambah jadwal di Kalender biar nggak kelewat.</p>
              <button type="button" class="notif-empty-cta" data-action="peta-target-focus">Atur Target di Timeline</button>
            </div>
          ` : `
            <div class="notif-items-grid">
              ${currentList.map(n => {
                const isUnread = !read.includes(n.id);
                return `
                <button type="button" class="notif-item-card${isUnread ? ' is-unread' : ''}" data-action="notif-open:${e(n.id)}" data-target-action="${e(n.action || 'peta-target-focus')}">
                  <div class="notif-item-icon">
                    ${n.icon}
                    ${isUnread ? '<span class="notif-unread-dot" aria-label="Belum dibaca"></span>' : ''}
                  </div>
                  <div class="notif-item-main">
                    <div class="notif-item-top">
                      <span class="notif-item-pill">${e(n.time)}</span>
                      <span class="notif-item-when">${e(n.when)}</span>
                    </div>
                    <h4 class="notif-item-title">${e(n.title)}</h4>
                    <p class="notif-item-desc">${e(n.detail || n.desc || '')}</p>
                  </div>
                  <div class="notif-item-arrow" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </div>
                </button>
              `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}
/* Alerin Chat di Alerin Skripsi hanya pintasan ke Alerin Chat utama. Tidak ada percakapan di halaman ini. */
const ALERIN_CHAT_URL = 'https://alerin.id/';
function chatPanel() {
  const judul = S.title ? `judul penelitianmu <strong>“${e(S.title)}”</strong>` : 'Judul penelitianmu belum dipilih';
  const bubbleSvg =
    '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  return `
    <aside class="chat-panel chat-shortcut" aria-label="Pintasan Alerin Chat">
      <div class="chat-head">
        <img src="assets/alerin.svg" alt="Alerin">
        <div class="chat-head-copy">
          <strong>Alerin Chat</strong>
        </div>
        <button type="button" class="icon-btn chat-close-btn" data-action="chat" aria-label="Tutup pintasan Alerin Chat">${I('close')}</button>
      </div>
      <div class="chat-shortcut-body">
        <div class="chat-shortcut-copy">
          <p>Kamu sedang di fitur <strong>${e(pageNames[route] || 'Beranda')}</strong>,<br>${judul}.</p>
          <p>Ada yang dibingungkan? Diskusikan bersama <strong>Alerin Chat</strong>.</p>
        </div>
        <a class="btn primary chat-shortcut-link" href="${ALERIN_CHAT_URL}" onclick="if(window.parent && window.parent !== window){window.parent.postMessage({type:'openAlerinChat'},'*');window.parent.postMessage('backToAlerin','*');event.preventDefault();}else{window.open('${ALERIN_CHAT_URL}','_blank');event.preventDefault();}" target="_blank" rel="noopener">${bubbleSvg}<span>Buka Alerin Chat</span></a>
      </div>
    </aside>
  `;
}
function ujiAction(k) {
  const sample = initialState(false);
  if (k === 'arahan') {
    S.revisions.unshift({
      ...sample.revisions[0],
      id: 'rv-uji' + Date.now().toString(36),
      taskId: null,
      date: isoToday(),
    });
  }
  if (k === 'temuan') {
    S.reviews.unshift({
      id: 'rv-uji',
      date: new Date().toISOString(),
      mode: 'bab',
      chapter: '3',
      scope: 'Bab III · Metode Penelitian',
      title: S.title || ALERIN.title,
      files: [],
      pasted: 600,
      sections: ['Pendekatan dan Desain', 'Teknik Analisis'],
      textLen: 600,
      findings: findIssues(
        'Penelitian ini memakai pendekatan kualitatif. Data dianalisis dengan regresi linear berganda. Data tahun 2030 menunjukkan sebanyak 72% mahasiswa menonton film.',
        { chapters: [], title: '' },
      ),
    });
  }
  if (k === 'prioritas') {
    partTask('questions', { title: 'Perjelas rumusan masalah' });
    reorderTasks(false);
  }
  if (k === 'target3') {
    S.target = { date: addDaysIso(3), text: 'Kirim draf Bab I ke pembimbing' };
  }
  if (k === 'selisih') {
    S.profile.kondisi = 'proposal';
    S.reviews.unshift({
      id: 'rv-sel',
      date: new Date().toISOString(),
      mode: 'bab',
      chapter: '4',
      scope: 'Bab IV · Hasil dan Pembahasan',
      title: S.title,
      files: [],
      pasted: 300,
      sections: [],
      textLen: 300,
      findings: [],
    });
  }
  if (k === 'kosong') {
    const keep = S.settings;
    S = initialState(true);
    S.settings = keep;
    S.profile.kondisi = '';
    delete S.profile.personalisasi;
  }
  if (k === 'baru') {
    const keep = S.settings;
    S = initialState(true);
    S.settings = keep;
  }
  if (k === 'gagal') ujiProgresGagal = !ujiProgresGagal;
  if (k === 'contoh') {
    const kk = kondisiOf(S.profile.kondisi) || kondisiOf('judul');
    S.profile.kondisi = kk.id;
    S.home = {
      k: kk.id,
      step: 'tell',
      ans: {
        minat: 'Film dan pendidikan kesehatan remaja',
        topic: 'Film sebagai media pendidikan kesehatan',
        location: 'Mahasiswa di Kota Malang',
        phenomenon:
          'Banyak mahasiswa mencari informasi kesehatan reproduksi dari film karena topik ini jarang dibahas di rumah.',
        idea: 'Teori konstruktivisme; kualitatif dengan wawancara mendalam',
        title: ALERIN.title,
        written: 'Latar belakang sudah ada. Rumusan masalah masih kasar.',
        method: 'Kualitatif, wawancara mendalam',
        source: 'Mahasiswa dari empat kampus di Kota Malang',
        part: 'Bab IV, bagian pembahasan',
        text: 'Samakan rumusan masalah di Bab I dengan kesimpulan di Bab V.',
        focus: 'Menjelaskan alasan memilih metode kualitatif.',
      },
    };
  }
  if (k === 'naskah') {
    ensurePeriksa();
    S.periksa.mode = 'bab';
    S.periksa.chapter = '3';
    S.periksa.text =
      'BAB III METODE PENELITIAN\nPendekatan Penelitian\nPenelitian ini menggunakan pendekatan kualitatif dengan wawancara mendalam kepada mahasiswa di Kota Malang. Data tahun 2030 menunjukkan sebanyak 72% mahasiswa menonton film edukasi.\nTeknik Analisis Data\nData dianalisis menggunakan regresi linear berganda untuk melihat pengaruh film terhadap pengetahuan mahasiswa. Uji reliabilitas menghasilkan alpha 0,852 yang lebih besar dari r tabel 0,098.';
    go('periksa');
  }
  if (k === 'reset') {
    localStorage.removeItem(KEY);
    localStorage.removeItem(ARSIP);
    S = initialState(true);
  }
  synchronizeResearch();
  persist();
  render();
  toast('Panel uji: ' + k);
}

Object.assign(ACTIONS, {
  about: () => aboutModal(),
  'back-to-alerin': () => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage('backToAlerin', '*');
    } else {
      window.location.href = '/?tab=fitur';
    }
  },
  'brand-toggle': () => {
    if (document.body.classList.contains('collapsed')) {
      ACTIONS.sidebar();
    } else {
      ACTIONS.nav('beranda');
    }
  },
  sidebar: () => {
    if (matchMedia('(max-width:768px)').matches) {
      const open = document.body.classList.toggle('sidebar-open');
      $('.mobile-menu')?.setAttribute('aria-expanded', String(open));
      if (open) $('.sidebar-toggle')?.focus({ preventScroll: true });
      else $('.mobile-menu')?.focus({ preventScroll: true });
    } else {
      S.collapsed = !S.collapsed;
      persist();
      document.body.classList.toggle('collapsed', S.collapsed);
    }
  },
  'profile-menu': () => {
    menuOpen = !menuOpen;
    render();
  },
  'close-modal': () => {
    if (!modalBusy) closeModal();
  },
  'resume-modal': () => {
    if (suspendedOverlay) {
      $('#overlay-root').replaceChildren(suspendedOverlay);
      suspendedOverlay = null;
      modalDirty = true;
    }
  },
  'discard-modal': () => {
    suspendedOverlay = null;
    closeModal(true);
  },
  search: () => {
    searchModal();
  },
  'search-clear': () => {
    const inp = $('#command-search');
    const res = $('#command-results');
    const wrap = $('#command-search-wrap');
    if (inp) {
      inp.value = '';
      inp.focus();
    }
    if (wrap) wrap.classList.remove('has-query');
    if (res) res.innerHTML = searchResults('');
  },
  'open-file': async arg => {
    const f = S.files.find(x => x.id === arg);
    if (!f) return;
    try {
      const blob = await fileStore('get', arg);
      if (!blob) {
        toast('Isi berkas tidak tersedia di peramban ini. Unggah ulang berkasnya.', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      let preview = '';
      if (['jpg', 'jpeg', 'png'].includes(ext)) {
        preview = `<div class="pk-preview-box"><img src="${url}" alt="${e(f.name)}" class="pk-preview-img"></div>`;
      } else if (['mp3', 'm4a'].includes(ext)) {
        preview = `<div class="pk-preview-box"><audio controls src="${url}" class="pk-preview-audio"></audio></div>`;
      } else if (ext === 'txt') {
        const txt = await blob.text();
        preview = `<pre class="pk-preview-text">${e(txt)}</pre>`;
      }
      modal(
        'Preview Lampiran',
        `<h3>${e(f.name)}</h3><p class="mt">${fileSize(f.size)} · ditambahkan ${e(localTime(f.time))} WIB</p>${preview}<div class="mt">${note('Berkas asli dapat dibuka atau diunduh.')}</div>`,
        B('Tutup', 'close-modal') +
          `<a class="btn" href="${url}" download="${e(f.name)}">${I('download')}Unduh berkas</a><a class="btn primary" href="${url}" target="_blank" rel="noopener">${I('external')}Buka berkas</a>`,
      );
    } catch {
      toast('Berkas belum dapat dibuka. Coba unggah ulang.', 'error');
    }
  },
  chat: () => {
    chatOpen = !chatOpen;
    render();
    if (chatOpen) $('.chat-shortcut-link')?.focus();
  },
  nav: arg => {
    if (unsaved) persist();
    menuOpen = false;
    if (arg === 'paket') {
      planModal();
      return;
    }
    if (arg === 'periksa' && typeof window !== 'undefined') {
      window.pkProgresSuggest = null;
    }
    if (arg === 'progres' && progressTab === 'revisi') progressTab = 'aktif';
    if (arg === 'mulai') {
      if (typeof openMulaiLastProgress === 'function') {
        openMulaiLastProgress();
        if (matchMedia('(max-width:768px)').matches) document.body.classList.remove('sidebar-open');
        return;
      }
      ensureGuide();
      S.guide.view = 'konteks';
    }
    go(safeRoute(arg));
    if (matchMedia('(max-width:768px)').matches) document.body.classList.remove('sidebar-open');
  },
  notifs: () => {
    notifsModal();
  },
  'notif-open': (id, btn) => {
    if (id) {
      S.notificationReads = [...new Set([...(S.notificationReads || []), id])];
      persist();
    }
    const targetAction = btn?.getAttribute('data-target-action') || 'peta-target-focus';
    closeModal(true);
    if (targetAction && targetAction !== 'close-modal') runAction(targetAction, btn);
    else render();
  },
  'notif-toggle-empty': () => {
    notifSimulatedEmpty = !notifSimulatedEmpty;
    notifsModal();
    render();
  },
  'notif-read': () => {
    S.notificationReads = [...new Set([...(S.notificationReads || []), ...notifItems().map(n => n.id)])];
    persist();
    notifsModal();
    render();
    toast('Notifikasi ditandai dibaca.');
  },
  'copy-field': arg => {
    copyText($('#' + arg)?.value || '');
  },
  'file-del': arg => {
    const f = S.files.find(x => x.id === arg);
    if (!f) return;
    const ext = (f.name.split('.').pop() || 'FILE').toUpperCase();
    const metaText = [ext, f.size ? fileSize(f.size) : ''].filter(Boolean).join(' • ');
    const body = `
      <div class="pdm-del-confirm-body">
        <div class="pdm-del-file-chip">
          <span class="pdm-uploaded-file-ico" aria-hidden="true">${I('file')}</span>
          <div class="pdm-del-file-meta">
            <strong>${e(f.name)}</strong>
            <span>${e(metaText)}</span>
          </div>
        </div>
        <p class="pdm-del-confirm-desc">Apakah kamu yakin ingin menghapus berkas ini dari daftar? Tindakan ini tidak dapat dibatalkan.</p>
      </div>
    `;
    const foot = `
      <button type="button" class="pdm-del-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="pdm-del-btn-confirm" data-action="file-del-exec:${e(f.id)}">Hapus</button>
    `;
    modal('Hapus Berkas?', body, foot, 'pdm-del-modal');
  },
  'file-del-exec': arg => {
    const f = S.files.find(x => x.id === arg);
    if (!f) {
      closeModal(true);
      return;
    }
    S.files = S.files.filter(x => x.id !== arg);
    try {
      fileStore('delete', arg).catch(() => {});
    } catch {}
    persist();
    closeModal(true);
    refreshFileLists(f.context);
    toast('Berkas dihapus dari daftar.');
  },
  'soon-sidang': () => {
    toast('Simulasi Sidang segera hadir untuk paket Premium.');
  },
  uji: arg => {
    ujiAction(arg);
  },
});
