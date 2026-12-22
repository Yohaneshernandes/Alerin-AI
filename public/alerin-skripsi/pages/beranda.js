'use strict';
/* Beranda (Revisi 18 November).
   Tiga informasi dipisah: posisi penelitian yang tersimpan, bahan yang terakhir diperiksa, dan kondisi pengerjaan.
   Kartu Prioritas Saat Ini membaca sumber data yang sama dengan Progres Aktif (activeTasks), dengan satu tombol utama
   "Kerjakan" yang membuka ruang kerja kartu itu di Progres Aktif. Arahan dosen yang belum menjadi Prioritas Utama tampil
   sebagai pemberitahuan terpisah dan tidak menggantikan prioritas. */
let calPreviewMonth = '';
/* Ruang kerja yang dibuka setelah pindah ke Progres Aktif lewat tombol Kerjakan. Tidak ikut disimpan. */
let pendingTaskOpen = null;
/* Panel uji: simulasi data Progres Aktif gagal dimuat. Tidak ikut disimpan. */
let ujiProgresGagal = false;
/* Accordion Pintasan Fitur khusus tampilan Mobile (default: kartu pertama terbuka). */
let mobileExpandedBerandaCard = 'mulai';
/* Kalender Alerin Induk belum terhubung di prototipe. Beranda tidak mengklaim pengingat sudah dikirim. */
const KALENDER_INDUK_TERHUBUNG = false;
/* Kondisi pengerjaan. Terpisah dari posisi penelitian: mengubahnya tidak memindahkan tahap. */
const SITUASI = [
  { id: 'lancar', label: 'Berjalan lancar', ket: 'Tidak ada kendala saat ini.' },
  { id: 'bingung', label: 'Bingung langkah selanjutnya', ket: 'Periksa Skripsi membantu menentukan langkah berikutnya.' },
  { id: 'menunggu', label: 'Menunggu dosen atau pihak lain', ket: 'Lihat pekerjaan yang aman dikerjakan sambil menunggu.' },
  { id: 'kesulitan', label: 'Kesulitan materi, metode, atau data', ket: 'Bawa ringkasan penelitianmu ke Dukungan Mentor.' },
  { id: 'tidaksempat', label: 'Tidak sempat', ket: 'Buat satu target kecil yang bisa ditautkan ke pekerjaan aktif.' },
];
const situasiOf = id => SITUASI.find(x => x.id === id);

const DESKTOP_BERANDA_ICONS = {
  compass: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  document: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  edit: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`,
  book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  checkCircle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>`,
  squarePen: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/></svg>`,
  arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
};

const DESKTOP_BERANDA_CARDS = [
  {
    spanClass: 'bd-card-wide',
    icon: 'compass',
    title: 'Mulai Perjalanan Skripsimu',
    desc: 'Bingung mulai dari mana? Susun topik, judul, hingga kerangka penyusunan skripsi dengan arahan bertahap yang rapi dan terstruktur.',
    advantages: [
      'Dapatkan hingga 5 Rekomendasi Judul Skripsi',
      'Penyusunan Skripsi dari Bab I sampai selesai',
      'Panduan format skripsi sesuai dengan pedoman kampusmu',
      'Atasi kebingungan terkait struktur penyusunan skripsi',
    ],
    cta: 'Mulai Sekarang',
    route: 'mulai',
  },
  {
    spanClass: 'bd-card-narrow',
    icon: 'document',
    title: 'Periksa Penyusunan Skripsi di Sini',
    desc: 'Sudah punya draf yang ditulis? Unggah hasilnya untuk melihat bagian mana yang perlu diperbaiki beserta saran perbaikannya.',
    advantages: [
      'Analisis mendalam untuk bagian yang perlu dibenahi.',
      'Sinkronisasi materi mulai pendahuluan hingga simpulan.',
      'Pengecekan format penulisan sesuai pedoman kampus.',
      'Rekomendasi hasil perbaikan yang lebih relevan.',
    ],
    cta: 'Periksa Skripsimu',
    route: 'periksa',
  },
  {
    spanClass: 'bd-card-wide',
    icon: 'book',
    title: 'Kelola Referensi Penelitian',
    desc: 'Butuh sumber pendukung atau bingung format sitasi? Temukan referensi relevan dan rapikan daftar pustakamu sesuai pedoman kampus.',
    advantages: [
      'Bantuan penulisan sitasi sesuai format APA 7, IEEE, Harvard, dll.',
      'Dukungan fitur Cari Jurnal untuk lengkapi referensi penelitianmu.',
      'Kelola referensi penelitianmu dalam satu tempat.',
      'Sinkronisasi daftar pustaka yang sudah ditulis di skripsi.',
    ],
    cta: 'Kelola Referensi',
    route: 'pustaka',
  },
];

function formatRelativeChangeLabel(isoStr, isSample = false) {
  if (!isoStr) return isSample ? 'Kemarin' : 'Hari ini';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isSample ? 'Kemarin' : 'Hari ini';
  const today = isoToday();
  const targetDay = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  if (targetDay === today) return 'Hari ini';
  const yesterday = addDaysIso(-1);
  if (targetDay === yesterday) return 'Kemarin';
  return dateLong(targetDay);
}

function desktopProgressSummary(item) {
  if (item && (item.kind === 'mulai' || item.kind === 'periksa')) {
    const pill = item.kind === 'periksa' ? 'Periksa Skripsi' : 'Mulai Skripsi';
    const title = item.detailTitle || item.title || 'Progres Skripsi Aktif';
    const pct = typeof item.pct === 'number' ? item.pct : item.isDone ? 100 : 50;
    const statusLabel = item.isCoverTask
      ? item.badgeRight || 'Menunggu Tinjauan'
      : item.badgeRight
        ? `${item.badgeRight} · Sedang Dikerjakan`
        : 'Sedang Dikerjakan';
    const lastModified = formatRelativeChangeLabel(item.updatedAt || '');
    let note = item.keselarasan || item.prioritySummary || 'Lanjutkan penyusunan tahap ini.';
    if (item.isCoverTask && item.subtitle) {
      note = `Judul aktif: ${item.subtitle}`;
    } else if (Array.isArray(item.points) && item.points.length) {
      const pt = item.points[0];
      note = pt.tag ? `${pt.tag}: ${pt.text}` : pt.text;
    }
    return {
      pill,
      title,
      pct,
      statusLabel,
      lastModified,
      note: String(note || '').trim(),
    };
  }

  const t = item;
  const allTasks = Array.isArray(S.tasks) ? S.tasks : [];
  const doneCount = allTasks.filter(x => x.status === 'done').length;
  const totalCrit = Array.isArray(t.criteria) ? t.criteria.length : 0;
  const doneCrit = Array.isArray(t.checks) ? t.checks.filter(Boolean).length : 0;
  const hasWork = taskHasWork(t);

  let taskFrac = 0.25;
  if (totalCrit > 0 && doneCrit > 0) taskFrac = doneCrit / totalCrit;
  else if (hasWork || t.sample) taskFrac = 0.65;

  const pct =
    allTasks.length > 1 && doneCount > 0
      ? Math.min(95, Math.max(10, Math.round(((doneCount + taskFrac) / allTasks.length) * 100)))
      : Math.round(taskFrac * 100);

  let pill = 'Mulai Skripsi';
  if (t.source === 'revisi' || t.kind === 'rev' || (typeof taskRevs === 'function' && taskRevs(t).length)) {
    pill = 'Revisi Dosen';
  } else if (t.source === 'periksa' || (t.findingIds || []).length) {
    pill = 'Periksa Skripsi';
  }

  const rawState = taskState(t)?.[1] || 'Sedang dikerjakan';
  const statusLabel = /^sedang dikerjakan$/i.test(rawState) || /^belum dimulai$/i.test(rawState)
    ? 'Sedang Dikerjakan'
    : rawState;

  const savedStamp =
    t.updatedAt ||
    (t.part && S.guide?.saved?.[t.part]) ||
    S.history?.[0]?.time ||
    '';
  const lastModified = formatRelativeChangeLabel(savedStamp, Boolean(t.sample));
  const noteRaw = t.doing || t.reason || S.konteks?.kendala || 'Lanjutkan penyusunan tahap ini.';

  return {
    pill,
    title: t.title || 'Progres Skripsi Aktif',
    pct,
    statusLabel,
    lastModified,
    note: String(noteRaw || '').trim(),
  };
}

function berandaDesktopProgressCardHtml(item) {
  const info = desktopProgressSummary(item);
  const ctaAction =
    item && (item.kind === 'mulai' || item.kind === 'periksa')
      ? `pa-open:${e(item.id)}`
      : item?.id
        ? `home-work:${e(item.id)}`
        : 'nav:progres';
  return `
    <section class="bd-active-card" aria-label="Progres aktif: ${e(info.title)}">
      <div class="bd-active-head">
        <div class="bd-active-pill">${e(info.pill)}</div>
        <div class="bd-active-updated-pill">Terakhir diperbarui: ${e(info.lastModified)}</div>
      </div>
      <h2 class="bd-active-title">${e(info.title)}</h2>
      <div class="bd-progress-meta">
        <span class="bd-progress-pct">${info.pct}% Selesai</span>
        <span class="bd-progress-status">${e(info.statusLabel)}</span>
      </div>
      <div class="bd-progress-track" role="progressbar" aria-valuenow="${info.pct}" aria-valuemin="0" aria-valuemax="100">
        <div class="bd-progress-fill" style="width:${info.pct}%"></div>
      </div>
      <div class="bd-active-footer">
        <p class="bd-active-note bd-active-note-mobile">Terakhir diubah: ${e(info.lastModified)} &bull; Catatan: ${e(info.note)}</p>
        <div class="bd-active-note-box">
          <span class="bd-active-note-ico">${DESKTOP_BERANDA_ICONS.squarePen}</span>
          <p class="bd-active-note-text">${item && (item.kind === 'mulai' || item.kind === 'periksa') ? e(info.note) : `Hal yang Dikerjakan: ${e(info.note)}`}</p>
        </div>
        <button type="button" class="bd-active-cta" data-action="${ctaAction}">
          <span>Lihat di Progres Aktif</span>
          ${DESKTOP_BERANDA_ICONS.arrowRight}
        </button>
      </div>
    </section>
  `;
}

function berandaDesktopActiveSection(items) {
  const orderedTasks = Array.isArray(items) ? items : [];
  if (!orderedTasks.length) return '';

  const isMulti = orderedTasks.length >= 2;
  const canNavigateMore = orderedTasks.length > 2;
  const visibleTasks = orderedTasks.slice(0, 2);

  const cardsBlock = isMulti
    ? `
      <div class="bd-active-grid">
        ${visibleTasks.map(berandaDesktopProgressCardHtml).join('')}
      </div>
      <div class="bd-active-more-wrap">
        ${
          canNavigateMore
            ? `<button type="button" class="bd-active-more-btn" data-action="nav:progres"><span>Lihat Progres Selengkapnya (${orderedTasks.length})</span>${DESKTOP_BERANDA_ICONS.arrowRight}</button>`
            : `<button type="button" class="bd-active-more-btn is-disabled" disabled aria-disabled="true"><span>Lihat Progres Selengkapnya</span>${DESKTOP_BERANDA_ICONS.arrowRight}</button>`
        }
      </div>
    `
    : berandaDesktopProgressCardHtml(orderedTasks[0]);

  return `
    <div class="bd-active-progress-wrap">
      ${cardsBlock}
      <div class="bd-divider-row" aria-hidden="true">
        <span class="bd-divider-line"></span>
        <span class="bd-divider-text">FITUR UTAMA ALERIN SKRIPSI</span>
        <span class="bd-divider-line"></span>
      </div>
    </div>
  `;
}

function bdCardIllustration(route) {
  if (route === 'periksa') {
    return `
      <div class="bd-card-illus bd-illus-periksa" aria-hidden="true">
        <div class="bd-illus-upload">
          <div class="bd-illus-upload-ico">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9.5 14.5 2.5-2.5 2.5 2.5"/></svg>
          </div>
          <span>Unggah Draf · PDF / DOCX</span>
        </div>
        <div class="bd-illus-checks">
          <div class="bd-illus-check-row">
            <span class="bd-illus-box is-checked"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>
            <span class="bd-illus-lines"><span class="bd-illus-line w-lg"></span><span class="bd-illus-line w-sm"></span></span>
            <span class="bd-illus-status is-ok"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>
          </div>
          <div class="bd-illus-check-row">
            <span class="bd-illus-box is-checked"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>
            <span class="bd-illus-lines"><span class="bd-illus-line w-md"></span><span class="bd-illus-line w-lg"></span></span>
            <span class="bd-illus-status is-ok"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>
          </div>
          <div class="bd-illus-check-row">
            <span class="bd-illus-doc-ico"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>
            <span class="bd-illus-lines"><span class="bd-illus-line w-sm"></span><span class="bd-illus-line w-md"></span></span>
            <span class="bd-illus-status-group">
              <span class="bd-illus-status is-warn"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></span>
              <span class="bd-illus-status is-ok"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>
            </span>
          </div>
        </div>
      </div>
    `;
  }
  if (route === 'mulai') {
    return `
      <div class="bd-card-illus bd-illus-mulai" aria-hidden="true">
        <div class="bd-illus-nodes-labels is-top">
          <span class="bd-illus-tag"><span class="bd-illus-line w-lg"></span><span class="bd-illus-line w-sm"></span></span>
          <span class="bd-illus-tag is-mid"><span class="bd-illus-line w-md"></span><span class="bd-illus-line w-xs"></span></span>
        </div>
        <div class="bd-illus-track">
          <span class="bd-illus-dot is-done"></span>
          <span class="bd-illus-dot is-done"></span>
          <span class="bd-illus-dot is-ring"></span>
          <span class="bd-illus-dot"></span>
        </div>
        <div class="bd-illus-nodes-labels is-bottom">
          <span class="bd-illus-tag"><span class="bd-illus-line w-md"></span><span class="bd-illus-line w-xs"></span></span>
          <span class="bd-illus-tag"><span class="bd-illus-line w-lg"></span><span class="bd-illus-line w-sm"></span></span>
        </div>
      </div>
    `;
  }
  if (route === 'pustaka') {
    return `
      <div class="bd-card-illus bd-illus-pustaka" aria-hidden="true">
        <div class="bd-illus-chips">
          <span class="bd-illus-chip is-active">APA 7</span>
          <span class="bd-illus-chip">IEEE</span>
          <span class="bd-illus-chip">Harvard</span>
        </div>
        <div class="bd-illus-search-bar">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <span class="bd-illus-search-txt">Referensi Penelitian</span>
          <span class="bd-illus-kbd">&#8984; K</span>
        </div>
      </div>
    `;
  }
  if (route === 'revisi') {
    return `
      <div class="bd-card-illus bd-illus-revisi" aria-hidden="true">
        <div class="bd-illus-mini-card">
          <div class="bd-illus-mini-row"><span class="bd-illus-mini-box is-checked"></span><span class="bd-illus-line w-md"></span></div>
          <div class="bd-illus-mini-row"><span class="bd-illus-mini-box is-checked"></span><span class="bd-illus-line w-sm"></span></div>
          <div class="bd-illus-mini-row"><span class="bd-illus-mini-box"></span><span class="bd-illus-line w-lg"></span></div>
        </div>
        <span class="bd-illus-connector"></span>
        <div class="bd-illus-mini-timeline">
          <div class="bd-illus-mini-lbl is-top"><span class="bd-illus-line w-sm"></span></div>
          <div class="bd-illus-track">
            <span class="bd-illus-dot is-done"></span>
            <span class="bd-illus-dot is-ring"></span>
            <span class="bd-illus-dot is-done"></span>
          </div>
          <div class="bd-illus-mini-lbl is-bottom"><span class="bd-illus-line w-md"></span><span class="bd-illus-line w-xs"></span></div>
        </div>
      </div>
    `;
  }
  return '';
}

function berandaView() {
  const userName = e(S.profile.name || 'Naya');
  const recapTabs = typeof progressLists === 'function' ? progressLists() : null;
  const activeItems = recapTabs ? recapTabs.sedang || [] : activeTasks();
  const hasActiveProgress = activeItems.length > 0;
  const subCopyDesktop = hasActiveProgress
    ? 'Draf skripsimu sudah tersimpan. Yuk, lanjutkan progres atau pilih langkah baru hari ini.'
    : 'Mau mulai perjalanan skripsimu dari mana hari ini? Pilih bantuan yang paling kamu butuhkan';

  const cardsHtml = DESKTOP_BERANDA_CARDS.map(card => {
    const isExpanded = mobileExpandedBerandaCard === card.route;
    return `
      <section class="bd-card bd-card-${card.route} ${card.spanClass} ${isExpanded ? 'is-mobile-expanded' : ''}" data-route="${card.route}">
        <div class="bd-card-main">
          <div class="bd-card-head" data-action="toggle-bd-card:${card.route}" role="button" tabindex="0" aria-expanded="${isExpanded}">
            <div class="bd-card-icon">${DESKTOP_BERANDA_ICONS[card.icon]}</div>
            <h2 class="bd-card-title">${card.title}</h2>
            <span class="bd-card-chevron" aria-hidden="true">${DESKTOP_BERANDA_ICONS.chevronDown}</span>
          </div>
          <p class="bd-card-desc">${card.desc}</p>
          <div class="bd-adv-block">
            ${card.advantagesTitle ? `<div class="bd-adv-heading">${card.advantagesTitle}</div>` : ''}
            <ul class="bd-adv-list">
              ${card.advantages
                .map(
                  adv => `
                    <li class="bd-adv-item">
                      <span class="bd-adv-ico">${DESKTOP_BERANDA_ICONS.checkCircle}</span>
                      <span>${adv}</span>
                    </li>
                  `,
                )
                .join('')}
            </ul>
          </div>
        </div>
        <div class="bd-card-side">
          ${bdCardIllustration(card.route)}
          <button type="button" class="bd-cta-btn" data-action="nav:${card.route}">
            <span>${card.cta}</span>
            ${DESKTOP_BERANDA_ICONS.arrowRight}
          </button>
        </div>
      </section>
    `;
  }).join('');

  return `
    <div class="bd-desktop-wrap">
      <div class="bd-hero-head">
        <h1>Halo<span class="bd-mobile-comma">,</span> <button type="button" class="b18-naya-trigger" data-action="open-skripsi-limit" aria-label="Informasi batas penggunaan Alerin Skripsi" title="Lihat informasi batas penggunaan Alerin Skripsi" style="all:inherit;display:inline;cursor:pointer;font:inherit;color:inherit;margin:0;padding:0;border:0;background:transparent;">${userName}</button>.</h1>
        <p class="bd-hero-sub">${subCopyDesktop}</p>
      </div>
      ${hasActiveProgress ? berandaDesktopActiveSection(activeItems) : ''}
      <div class="bd-bento-grid">${cardsHtml}</div>
    </div>
  `;
}

function berandaPage() {
  return `<div class="beranda-desktop-view">${berandaView()}</div>`;
}

/* ---------- Prioritas Saat Ini ---------- */
/* Jenis isi kartu: task (Prioritas Utama Progres Aktif), confirm (validasi tahap dari personalisasi),
   no-position (belum ada posisi), no-task (posisi ada, belum ada pekerjaan aktif), error (Progres gagal dimuat). */
function homePriority() {
  try {
    if (ujiProgresGagal || !Array.isArray(S.tasks)) throw new Error('Progres Aktif tidak terbaca');
    syncQueue();
    const act = activeTasks(),
      top = primaryTask();
    if (top) return { kind: 'task', t: top, act, queue: S.tasks.filter(t => t.status === 'queued').length };
  } catch {
    return { kind: 'error' };
  }
  const st = stageInfo(),
    k = kondisiOf(S.profile.kondisi);
  if (!st.confirmed) return k && k.stage !== null ? { kind: 'confirm', k } : { kind: 'no-position', k };
  return { kind: 'no-task', st, rec: homeRecommendation(st.idx) };
}
/* Saran akses saat belum ada pekerjaan aktif: tahap awal ke Mulai Skripsi, selebihnya ke Periksa Skripsi. */
function homeRecommendation(i) {
  if (i === null || i < 3)
    return {
      route: 'mulai',
      text: S.title
        ? 'Lanjutkan penyusunan bagian berikutnya lewat Mulai Skripsi. Bagian yang kamu mulai langsung masuk Progres Aktif.'
        : 'Mulai dari Mulai Skripsi: ceritakan idemu, lalu pilih judul. Setelah itu pekerjaan pertamamu masuk Progres Aktif.',
    };
  return {
    route: 'periksa',
    text: 'Periksa bagian yang sudah kamu tulis lewat Periksa Skripsi. Temuan yang kamu pilih bisa dijadikan pekerjaan di Progres Aktif.',
  };
}
/* Potong teks panjang di batas kata supaya cuplikan arahan tetap terbaca. */
function clip(v, n) {
  const t = String(v || '');
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1),
    sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:]+$/, '') + '…';
}
const activeTitle = () =>
  S.title ? `<div class="home-title"><strong class="home-title-label">Judul penelitian aktif:</strong><p>${e(S.title)}</p></div>` : '';
function priorityCard(p) {
  const head = (extra = '') =>
    `<div class="b18-priority-top">
      <div class="b18-priority-label-wrap">
        <div class="b18-priority-pulse-dot">
          <span class="b18-pulse-ring"></span>
          <span class="b18-pulse-core"></span>
        </div>
        <span class="b18-eyebrow">TAHAP PENELITIAN SAAT INI</span>
      </div>
      ${extra}
    </div>`;
  if (p.kind === 'error')
    return `<section class="card next-step-card b18-priority b18-error" role="alert">${head(badge('Gagal dimuat', 'amber'))}<div class="b18-priority-body"><h2 id="home-priority-title">Progres Aktif belum dapat dimuat</h2><div class="b18-priority-banner"><div class="b18-priority-banner-text">Data pekerjaan di perangkat ini belum terbaca, jadi prioritas belum bisa ditampilkan. Posisi penelitian dan target tetap aman.</div></div><div class="actions b18-main-action">${B('Coba Lagi', 'home-retry', 'primary', 'refresh')}</div></div></section>`;
  if (p.kind === 'confirm') {
    const k = p.k,
      pz = S.profile.personalisasi || {};
    const rows = [
      ['Topik Riset', pz.topik],
      ['Judul Sementara', pz.judul],
    ].filter(r => r[1]);
    const stageNum = k.stage !== null && k.stage !== undefined ? k.stage + 1 : 1;
    const num = String(stageNum).padStart(2, '0');
    return `
      <section class="card next-step-card b18-priority b18-confirm" aria-labelledby="home-priority-title">
        <div class="b18-priority-top">
          <div class="b18-priority-label-wrap">
            <div class="b18-priority-pulse-dot">
              <span class="b18-pulse-ring"></span>
              <span class="b18-pulse-core"></span>
            </div>
            <span class="b18-eyebrow">TAHAP PENELITIAN SAAT INI</span>
          </div>
          <span class="b18-confirm-badge">Perlu konfirmasi</span>
        </div>
        <div class="b18-priority-body">
          <div class="b18-confirm-head">
            <h2 id="home-priority-title">Apa Kamu Sedang di Tahap Ini?</h2>
          </div>
          <div class="b18-stage-box">
            <div class="b18-stage-top">
              <div class="b18-stage-badge">${num}</div>
              <div class="b18-stage-info">
                <strong>Tahap ${e(stageName(k.stage))}</strong>
                <span>Personalisasi dari sistem: ${e(k.ket || k.label)}</span>
              </div>
            </div>
            ${rows.length ? `
              <div class="b18-pz-table">
                ${rows.map(([h, v], idx) => `
                  <div class="b18-pz-row">
                    <div class="b18-pz-label">${e(h)}</div>
                    <div class="b18-pz-val ${idx === 1 ? 'b18-pz-val-title' : ''}">${e(v)}</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
            ${pz.contoh ? `
              <div class="b18-stage-note">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style="flex-shrink:0;">
                  <circle cx="8" cy="8" r="6" stroke="#3B82F6" stroke-width="1.3"></circle>
                  <line x1="8" y1="7" x2="8" y2="11.5" stroke="#3B82F6" stroke-width="1.3" stroke-linecap="round"></line>
                  <circle cx="8" cy="4.7" r="0.75" fill="#3B82F6"></circle>
                </svg>
                <span>Contoh data personalisasi dari profil awal. Judul dapat diubah sewaktu-waktu di pengaturan proposal.</span>
              </div>
            ` : ''}
          </div>
          <p class="b18-footnote">Jawabanmu disimpan sebagai posisi penelitian aktif saat ini. Tahap sebelumnya tidak otomatis ditandai selesai tanpa persetujuanmu.</p>
          <div class="actions b18-main-action b18-confirm-actions">
            <button type="button" class="b18-btn-confirm" data-action="pos-confirm">
              <span>Ya, Konfirmasi Tahap Ini</span>
            </button>
            <button type="button" class="b18-btn-other" data-action="pos-edit">
              <span>Pilih Tahap Lain</span>
            </button>
          </div>
        </div>
      </section>
    `;
  }
  if (p.kind === 'no-position' || p.kind === 'no-task')
    return `
      <section class="card next-step-card b18-priority b18-empty" aria-labelledby="home-priority-title">
        ${head('<span class="b18-status-pill">Belum ada pekerjaan</span>')}
        <div class="b18-priority-body">
          <div class="b18-priority-title-wrap">
            <h2 id="home-priority-title">Belum ada tahap penelitian</h2>
          </div>
          <div class="b18-priority-banner b18-banner-v2">
            <div class="b18-banner-inner">
              <div class="b18-priority-banner-text">Ceritakan idemu, lalu pilih judul. Setelah itu pekerjaan pertamamu akan masuk ke Progres Aktif.</div>
            </div>
            <button type="button" class="btn primary b18-btn-mulai" data-action="nav:mulai">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
              </svg>
              <span>Mulai Skripsi</span>
            </button>
          </div>
          <div class="b18-priority-note">Prioritas akan muncul di sini setelah ada pekerjaan di Progress Aktif.</div>
          ${activeTitle()}
        </div>
      </section>
    `;
  /* Prioritas Utama dari Progres Aktif. */
  const t = p.t,
    st = taskState(t),
    revs = taskPendingRevs(t),
    rv = revs[0],
    critList = Array.isArray(t.criteria)
      ? t.criteria.filter(Boolean)
      : t.criteria
        ? [String(t.criteria)]
        : [],
    bannerCopy = t.doing || t.reason || '';
  const arahan = rv
    ? `<div class="b18-direction"><span class="small muted">Arahan dosen · Bimbingan ${dateLong(rv.date)}${revs.length > 1 ? ` · ${revs.length - 1} arahan lain` : ''}</span><p>“${e(clip(rv.text, 200))}”</p><span class="small"><strong>Status:</strong> ${e(REV_PHASE[revPhase(rv)][0])}</span></div>`
    : '';
  const listIco = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>`;
  return `
    <section class="card next-step-card b18-priority" aria-labelledby="home-priority-title">
      ${head(badge(st[1], st[0] === 'warn' ? 'amber' : 'blue'))}
      <div class="b18-priority-body">
        <div class="b18-priority-title-wrap">
          <h2 id="home-priority-title">${e(t.title)}</h2>
        </div>
        <div class="b18-priority-banner b18-banner-v2">
          <div class="b18-banner-inner">
            ${bannerCopy ? `<div class="b18-quote-wrap"><div class="b18-priority-banner-text">${e(bannerCopy)}</div></div>` : ''}
          </div>
          <button type="button" class="btn primary b18-btn-mulai" data-action="home-work:${t.id}">
            <span>Kerjakan Sekarang</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
        ${critList.length ? `<div class="b18-criteria-block"><strong class="b18-criteria-title">Indikator Pekerjaan Selesai:</strong><ul class="b18-criteria-list">${critList.map(c => `<li><span>${e(c)}</span></li>`).join('')}</ul></div>` : ''}
        ${arahan}
        <div class="b18-slot-pills">
          <span class="b18-slot-pill">${listIco}<span>${p.act.length}/3 Slot Progres Aktif Terisi</span></span>
          ${p.queue ? `<span class="b18-slot-pill">${listIco}<span>${p.queue} Pekerjaan di Antrean</span></span>` : ''}
        </div>
        ${activeTitle()}
      </div>
    </section>
  `;
}

/* ---------- Terakhir diperiksa · kondisi ---------- */
function homeStrip(p) {
  const k = kondisiOf(S.profile.kondisi),
    r = latestReview(),
    sit = situasiOf(S.situation?.id);

  let checkedTitle = 'Belum Ada Bahan Diperiksa';
  let checkedDesc = 'Hasil periksa skripsi otomatis tampil di sini setelah draft diunggah.';
  let checkedAction = '';
  let checkedBtnText = '';
  let checkedIsPlaceholder = true;

  if (r) {
    const open = openFindings().length,
      n = r.findings.length;
    checkedTitle = r.scope;
    checkedDesc = `${localTime(r.date)} WIB · ${n ? n + ' temuan' : 'belum ada temuan'}${open ? ` · ${open} belum jadi pekerjaan` : ''}`;
    checkedAction = 'nav:hasil-periksa';
    checkedBtnText = 'Lihat Hasil';
    checkedIsPlaceholder = false;
  }

  let kondTitle = 'Belum Diperbarui';
  let kondDesc = 'Ceritakan kendala dengan dosen pembimbing atau Mentor.';
  let kondIsPlaceholder = true;

  if (sit) {
    kondTitle = sit.label;
    kondDesc = 'diperbarui ' + dateLong(String(S.situation.date || '').slice(0, 10));
    kondIsPlaceholder = false;
  } else if (k?.id === 'terhenti') {
    kondTitle = 'Progres terhenti';
    kondDesc = 'menurut personalisasi · pilih kendalanya';
    kondIsPlaceholder = false;
  }

  const stripArrow = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
  const checkIco = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="9 12 11 14 15 10"></polyline></svg>`;
  const kondisiIco = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;

  return `
    <section class="b18-strip-v2" aria-label="Ringkasan penelitian">
      <div class="b18-strip-card">
        <div class="b18-strip-card-content">
          <div class="b18-strip-top-row">
            <span class="b18-strip-eyebrow">TERAKHIR DIPERIKSA</span>
            <span class="b18-strip-ico" aria-hidden="true">${checkIco}</span>
          </div>
          <strong class="b18-strip-title ${checkedIsPlaceholder ? 'b18-placeholder' : ''}">${e(checkedTitle)}</strong>
          <span class="b18-strip-desc">${e(checkedDesc)}</span>
        </div>
        ${
          checkedBtnText
            ? `<div class="b18-strip-card-action">
          <button type="button" class="btn text b18-btn-strip-link" data-action="${checkedAction}">
            <span>${e(checkedBtnText)}</span>${stripArrow}
          </button>
        </div>`
            : ''
        }
      </div>

      <div class="b18-strip-card">
        <div class="b18-strip-card-content">
          <div class="b18-strip-top-row">
            <span class="b18-strip-eyebrow">KONDISI BIMBINGAN</span>
            <span class="b18-strip-ico" aria-hidden="true">${kondisiIco}</span>
          </div>
          <strong class="b18-strip-title ${kondIsPlaceholder ? 'b18-placeholder' : ''}">${e(kondTitle)}</strong>
          <span class="b18-strip-desc">${e(kondDesc)}</span>
        </div>
        <div class="b18-strip-card-action">
          <button type="button" class="btn text b18-btn-strip-link" data-action="situasi-pick">
            <span>Perbarui Kondisi</span>${stripArrow}
          </button>
        </div>
      </div>
    </section>
  `;
}

/* ---------- Pemberitahuan arahan dosen ---------- */
function directionNotice(p) {
  const topId = p.kind === 'task' ? p.t.id : null,
    list = pendingRevisions().filter(r => !topId || r.taskId !== topId);
  if (!list.length || p.kind === 'error') return '';
  const r = list[0],
    t = revTask(r),
    where = !t
      ? 'belum ditautkan ke pekerjaan'
      : activeTasks().some(x => x.id === t.id)
        ? `tertaut ke “${t.title}”`
        : `tertaut ke “${t.title}” di antrean`;
  const head = list.length > 1 ? `${list.length} arahan dosen belum ditindaklanjuti` : 'Ada arahan dosen yang menunggu';
  const infoIco = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
  const arrowIco = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
  return `<section class="b18-notice" aria-label="Pemberitahuan arahan dosen"><span class="b18-notice-ico" aria-hidden="true">${infoIco}</span><div class="b18-notice-body"><strong>${head}</strong><p class="small">${e(r.topic || 'Arahan dosen')} · Bimbingan ${dateLong(r.date)} · ${e(REV_PHASE[revPhase(r)][0])}, ${e(where)}. ${topId ? 'Belum menjadi Prioritas Utama.' : ''}</p></div><button type="button" class="btn b18-notice-btn" data-action="nav:revisi"><span>Lihat Arahan</span>${arrowIco}</button></section>`;
}

/* ---------- Akses lain ---------- */
function homeShortcuts(p) {
  return `
    <div class="home-shortcuts b18-home-shortcuts" aria-label="Akses lain">
      <button type="button" class="home-shortcut b18-shortcut-btn" data-action="nav:periksa">
        <div class="b18-shortcut-left">
          <div class="b18-shortcut-icon-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <div class="b18-shortcut-text">
            <strong>Periksa Skripsi</strong>
            <p>Gunakan fitur ini jika kamu ingin memeriksa hasil skripsi saat ini.</p>
          </div>
        </div>
        <div class="b18-shortcut-arrow">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </div>
      </button>

      <button type="button" class="home-shortcut b18-shortcut-btn" data-action="nav:revisi">
        <div class="b18-shortcut-left">
          <div class="b18-shortcut-icon-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </div>
          <div class="b18-shortcut-text">
            <strong>Revisi Dosen</strong>
            <p>Gunakan fitur ini, jika kamu memiliki revisi atau arahan dari Dosen</p>
          </div>
        </div>
        <div class="b18-shortcut-arrow">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </div>
      </button>
    </div>
  `;
}

/* ---------- Target terdekat (Beranda dan Peta Skripsi) ---------- */
function targetCard() {
  const list = typeof targetsUpcoming === 'function' ? targetsUpcoming(5) : [];
  const primaryUrg = list.length ? urgency(list[0].date) : { cls: '', label: '' };
  let body = '';

  if (!list.length) {
    body = `
      <div class="b18-target-empty-wrap">
        <div class="b18-target-icon-box">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        </div>
        <div class="b18-target-empty-title">Belum Ada Target Terdekat</div>
        <p class="b18-target-empty-desc">Tentukan tenggat bab atau jadwal bimbingan<br>untuk mendapatkan pengingat rutin.</p>
      </div>
    `;
  } else {
    body = `
      <div class="b18-targets-list-wrap">
        ${list
          .map((tg, idx) => {
            const urg = urgency(tg.date);
            const left = typeof daysLeft === 'function' ? daysLeft(tg.date) : 7;
            const pct = left <= 0 ? 100 : Math.max(18, Math.min(100, Math.round(100 - Math.min(left, 30) * 2.5)));
            const d = new Date(tg.date + 'T12:00:00');
            const ag = tg.source === 'agenda' ? (S.agendas || []).find(x => x.id === tg.id) : null;
            const phase = ag && ag.phase !== undefined && ag.phase !== null && ag.phase !== '' ? +ag.phase : null;
            const linked = tg.source === 'target' && S.target?.taskId ? S.tasks.find(x => x.id === S.target.taskId) : null;
            const editAct = tg.source === 'agenda' ? (route === 'beranda' ? 'home-agenda:' : 'cal-edit:') + tg.id : 'target';
            const monthShort = d.toLocaleDateString('id-ID', { month: 'short', timeZone: 'Asia/Jakarta' }).toUpperCase();
            const yr2 = String(d.getFullYear()).slice(-2);

            return `
              <div class="b18-target-row-item ${idx > 0 ? 'mt-divider' : ''}">
                <div class="calendar-date b18-target-main-row">
                  <div class="date-square">
                    <span>${monthShort} ${yr2}</span>
                    <strong>${d.getDate()}</strong>
                  </div>
                  <div class="b18-target-info-col">
                    <strong class="b18-target-item-title">${e(tg.text)}</strong>
                    <p class="small">
                      ${tg.source === 'agenda' ? 'Agenda · ' : ''}${dateLong(tg.date)}${tg.time ? ' · ' + e(tg.time) + ' WIB' : ''}
                    </p>
                    ${phase !== null ? `<p class="small muted">Tahap ${e(stageName(phase))}</p>` : ''}
                    ${linked ? `<p class="small b18-target-link">${I('link')}<span>Terkait: ${e(linked.title)}${linked.status === 'done' ? ' · sudah selesai' : ''}</span></p>` : ''}
                  </div>
                  <button type="button" class="btn-icon-subtle b18-target-edit-btn" data-action="${editAct}" title="Ubah ${e(tg.text)}" aria-label="Ubah ${e(tg.text)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                </div>
                ${
                  urg.label
                    ? `<div class="b18-target-progress-block">
                  <div class="b18-target-bar-track"><div class="b18-target-bar-fill" style="width:${pct}%"></div></div>
                  <div class="b18-target-rem-row">
                    <span class="b18-target-rem-label">Sisa waktu</span>
                    <strong class="b18-target-rem-val ${urg.cls}">${e(urg.label)}</strong>
                  </div>
                </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  return `
    <section class="card target-card b18-target-card ${primaryUrg.cls}">
      <div class="b18-target-head">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#125AB5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <h3>Target Terdekat${list.length > 1 ? ` (${list.length})` : ''}</h3>
      </div>
      ${body}
      <div class="actions b18-target-actions">
        <button type="button" class="btn b18-btn-add-target" data-action="target-suggest">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Tambah Target</span>
        </button>
        <button type="button" class="btn b18-btn-cal" data-action="${route === 'beranda' ? 'cal-preview' : 'calendar'}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
          </svg>
          <span>Alerin Kalender</span>
        </button>
      </div>
    </section>
  `;
}
/* Pratinjau Kalender Alerin Induk (QC 14 November). Satu-satunya akses kalender di Beranda. */
function calPreviewModal() {
  calPreviewMonth = calPreviewMonth || isoToday().slice(0, 7);
  const today = isoToday(),
    [y, m] = calPreviewMonth.split('-').map(Number),
    start = new Date(y, m - 1, 1),
    days = new Date(y, m, 0).getDate(),
    pad = (start.getDay() + 6) % 7;
  const events = (S.agendas || [])
    .filter(a => a.date?.startsWith(calPreviewMonth))
    .map(a => ({
      title: a.title,
      date: a.date,
      time: a.time,
      status: a.log ? 'Catatan' : a.done ? 'Selesai' : a.date < today ? 'Sudah lewat' : 'Terjadwal',
    }));
  if (S.target?.date?.startsWith(calPreviewMonth) && S.target.text)
    events.push({ title: S.target.text, date: S.target.date, status: 'Target terdekat' });
  events.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const label = start.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  modal(
    'Kalender Alerin',
    `<p class="small muted">Pratinjau kalender Alerin Induk ${KALENDER_INDUK_TERHUBUNG ? badge('Terhubung', 'green') : badge('Belum terhubung', 'amber')}</p><div class="between qc14-calendar-heading"><h3>${e(label)}</h3><div class="actions">${B('', 'cal-preview-month:-1', '', 'chevronLeft', 'aria-label="Bulan sebelumnya"')}${B('Bulan Ini', 'cal-preview-month:0', 'text')}${B('', 'cal-preview-month:1', '', 'chevronRight', 'aria-label="Bulan berikutnya"')}</div></div><div class="qc14-calendar-grid">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => `<strong class="qc14-day-label">${d}</strong>`).join('')}${Array.from({ length: pad }, () => '<span></span>').join('')}${Array.from(
      { length: days },
      (_, i) => {
        const date = calPreviewMonth + '-' + String(i + 1).padStart(2, '0'),
          count = events.filter(a => a.date === date).length;
        return `<div class="qc14-calendar-day ${date === today ? 'today' : ''}" aria-label="${e(dateLong(date))} · ${count} agenda"><strong>${i + 1}</strong>${count ? `<span class="qc14-agenda-dot" title="${count} agenda"></span>` : ''}</div>`;
      },
    ).join(
      '',
    )}</div><div class="qc14-calendar-agenda"><h3>Agenda bulan ini</h3>${events.length ? events.map(a => `<article><strong>${e(a.title)}</strong><p>${e(dateLong(a.date))}${a.time ? ' · ' + e(a.time) + ' WIB' : ''} · ${a.status}</p></article>`).join('') : '<p class="muted mt">Belum ada agenda pada bulan ini.</p>'}</div><p class="small muted mt">Pratinjau memakai agenda di perangkat ini. Sinkronisasi ke Kalender Alerin Induk belum terhubung, jadi belum ada pengingat yang dikirim dari kalender induk.</p>`,
    B('Tutup', 'close-modal') +
      `<a class="btn primary" href="https://alerin.id/" target="_blank" rel="noopener noreferrer">Menuju Kalender Alerin ${I('external')}</a>`,
    true,
  );
}

/* ---------- Formulir posisi dan kondisi ---------- */
let activeModalTahap = 1;

function selectTahapItem(stageNum) {
  activeModalTahap = stageNum;
  const cards = document.querySelectorAll('.tahap-opt-card');
  cards.forEach(card => {
    const isSel = card.getAttribute('data-stage') === String(stageNum);
    card.classList.toggle('selected', isSel);
    card.setAttribute('aria-checked', isSel ? 'true' : 'false');
    const radio = card.querySelector('.tahap-radio');
    if (radio) {
      radio.classList.toggle('selected', isSel);
      radio.innerHTML = isSel ? '<span class="tahap-radio-dot"></span>' : '';
    }
  });
}

const STAGE_CHOICES = [
  { stage: -1, title: 'Baru Memulai · Persiapan', subtitle: 'Di personalisasi: Belum mulai', persoId: 'belum', deskOrder: 1 },
  { stage: 0, title: 'Penentuan Topik atau Judul', subtitle: 'Di personalisasi: Mencari topik/judul', persoId: 'judul', deskOrder: 3 },
  { stage: 1, title: 'Penyusunan Proposal', subtitle: 'Di personalisasi: Penyusunan proposal', persoId: 'proposal', deskOrder: 2 },
  { stage: 2, title: 'Persiapan Instrumen dan Izin', subtitle: 'Tidak ada di pilihan personalisasi', persoId: null, deskOrder: 4 },
  { stage: 3, title: 'Persiapan Seminar Proposal', subtitle: 'Di personalisasi: Persiapan sempro', persoId: 'sempro', deskOrder: 5 },
  { stage: 4, title: 'Seminar Proposal dan Revisi', subtitle: 'Tidak ada di pilihan personalisasi', persoId: null, deskOrder: 6 },
  { stage: 5, title: 'Pengumpulan Data', subtitle: 'Di personalisasi: Pengumpulan data', persoId: 'data', deskOrder: 7 },
  { stage: 6, title: 'Pengolahan dan Analisis Data', subtitle: 'Di personalisasi: Pengumpulan data', persoId: null, deskOrder: 8 },
  { stage: 7, title: 'Penyusunan Bab Akhir', subtitle: 'Di personalisasi: Penyusunan bab akhir', persoId: 'babakhir', deskOrder: 9 },
  { stage: 8, title: 'Finalisasi dan Review', subtitle: 'Di personalisasi: Review dan revisi', persoId: 'review', deskOrder: 10 },
  { stage: 9, title: 'Persiapan dan Pelaksanaan Sidang', subtitle: 'Di personalisasi: Persiapan sidang', persoId: 'sidang', deskOrder: 11 },
  { stage: 10, title: 'Revisi Akhir', subtitle: 'Tidak ada di pilihan personalisasi', persoId: null, deskOrder: 12 },
];

function positionModal() {
  const p = positionOf();
  const curStage = p && Number.isInteger(p.stage) ? p.stage : (stageInfo().akun ?? 1);
  activeModalTahap = curStage;

  lastFocus = document.activeElement;
  modalDirty = false;

  const userKondisi = kondisiOf(S.profile?.kondisi);

  const cardsHtml = STAGE_CHOICES.map(item => {
    const isSelected = item.stage === curStage;
    const isPerso = (item.persoId && item.persoId === S.profile?.kondisi) ||
                    (userKondisi && Number.isInteger(userKondisi.stage) && userKondisi.stage === item.stage);

    return `
      <div class="tahap-opt-card ${isSelected ? 'selected' : ''}" data-action="tahap-select:${item.stage}" data-stage="${item.stage}" role="radio" aria-checked="${isSelected ? 'true' : 'false'}" tabindex="0" style="--desk-order: ${item.deskOrder};">
        <div class="tahap-radio-wrapper">
          <div class="tahap-radio ${isSelected ? 'selected' : ''}">
            ${isSelected ? '<span class="tahap-radio-dot"></span>' : ''}
          </div>
        </div>
        <div class="tahap-opt-content">
          <div class="tahap-opt-title">${e(item.title)}</div>
          <div class="tahap-opt-subtitle">${e(item.subtitle)}</div>
          ${isPerso ? `
            <div class="tahap-perso-badge">
              <span>Sesuai personalisasimu</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  $('#overlay-root').innerHTML = `
    <div class="overlay tahap-modal-overlay" data-overlay="true">
      <div class="tahap-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="tahap-modal-title">
        
        <!-- Header -->
        <div class="tahap-modal-header">
          <div class="tahap-modal-header-text">
            <h2 id="tahap-modal-title" class="tahap-modal-title">Pilih tahap penelitian</h2>
            <p class="tahap-modal-subtitle">Pilih tahap skripsimu saat ini. Daftar ini disesuaikan dengan Peta Skripsi, lengkap dengan label personalisasi alerin.id di bawahnya.</p>
          </div>
          <button type="button" class="tahap-modal-close" data-action="close-modal" aria-label="Tutup jendela">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="tahap-modal-body">
          <div class="tahap-cards-list">
            ${cardsHtml}
          </div>

          <!-- Notice Box -->
          <div class="tahap-notice-box">
            <div class="tahap-notice-icon-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            </div>
            <div class="tahap-notice-text">
              Mengubah tahap tidak menandai tahap sebelumnya selesai. Status tiap tahap di Peta Skripsi tetap mengikuti pekerjaan dan bukti. Hasil Periksa Skripsi juga tidak mengubah tahapmu.
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="tahap-modal-footer">
          <button type="button" class="tahap-btn-cancel" data-action="close-modal">Batal</button>
          <button type="button" class="tahap-btn-save" data-action="tahap-save">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              <polyline points="17 21 17 13 7 13 7 21"></polyline>
              <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            <span>Simpan Tahap</span>
          </button>
        </div>

      </div>
    </div>
  `;

  document.body.style.overflow = 'hidden';
}
function savePosition(stage, from) {
  S.position = { stage, date: new Date().toISOString(), from };
  record(from === 'personalisasi' ? 'Posisi penelitian dikonfirmasi' : 'Posisi penelitian diperbarui', positionLabel(stage) + (from === 'personalisasi' ? ' · dari personalisasi' : ''));
  synchronizeResearch();
  persist();
  closeModal(true);
  render();
  toast('Posisi tersimpan: ' + positionLabel(stage) + '.');
}
function situasiModal() {
  const cur = S.situation?.id || '',
    st = stageInfo();
  modal(
    'Perbarui kondisi',
    `<p class="small muted">Kondisi pengerjaan dicatat terpisah dari posisi penelitian. ${st.confirmed ? 'Posisimu tetap ' + e(positionLabel(st.idx)) + '.' : 'Posisimu belum dikonfirmasi.'}</p><div class="stuck-grid b18-situasi">${SITUASI.map(
      s =>
        `<button type="button" class="stuck-option ${cur === s.id ? 'featured' : ''}" data-action="situasi-set:${s.id}" ${cur === s.id ? 'aria-current="true"' : ''}><strong>${s.label}</strong><span>${s.ket}</span>${I('arrow')}</button>`,
    ).join('')}</div>`,
    B('Batal', 'close-modal'),
    true,
  );
}
/* Rekomendasi pekerjaan paralel saat menunggu dosen. Pekerjaan baru dibuat setelah pengguna menyetujui. */
function parallelSuggestion() {
  const i = stageInfo().idx ?? S.phase ?? 0;
  return i <= 2
    ? {
        title: 'Rapikan daftar pustaka Bab I–II',
        doing: 'Masukkan sumber yang sudah kamu baca ke Daftar Pustaka dan cek kelengkapannya.',
        why: 'Daftar pustaka bisa dirapikan tanpa menunggu tanggapan dosen, dan nanti dipakai di semua bab.',
        part: 'prior',
      }
    : i <= 6
      ? {
          title: 'Siapkan instrumen pengumpulan data',
          doing: 'Cocokkan pertanyaan instrumen dengan setiap rumusan masalah.',
          why: 'Instrumen bisa disiapkan sambil menunggu, karena isinya mengikuti rumusan masalah yang sudah ada.',
          part: 'collection',
        }
      : {
          title: 'Susun keterbatasan penelitian',
          doing: 'Catat keterbatasan yang benar-benar kamu alami selama penelitian.',
          why: 'Keterbatasan penelitian ditulis dari pengalamanmu sendiri, jadi tidak bergantung pada tanggapan dosen.',
          part: 'limitations',
        };
}
function parallelModal() {
  const ps = parallelSuggestion(),
    existing = S.tasks.find(x => x.part === ps.part && x.status !== 'done'),
    n = activeTasks().length;
  const box = `<div class="b18-rec-box"><span class="eyebrow">REKOMENDASI ALERIN</span><h3>${e(existing ? existing.title : ps.title)}</h3><p class="small">${e(existing ? existing.doing || ps.doing : ps.doing)}</p></div><h4 class="mt">Alasannya</h4><p class="small">${e(ps.why)}</p>`;
  if (existing)
    return modal(
      'Kerjakan sambil menunggu',
      box + `<div class="mt">${note(`Pekerjaan ini sudah ada di Progres Aktif (${e(taskState(existing)[1])}). Alerin tidak membuat pekerjaan baru.`)}</div>`,
      B('Tutup', 'close-modal') + B('Lihat di Progres Aktif', 'home-focus:' + existing.id, 'primary', 'arrow'),
    );
  const where =
    n >= 3
      ? note('Tiga slot Progres Aktif sudah terisi. Kalau kamu setuju, pekerjaan ini masuk Antrean dan naik otomatis saat ada slot kosong. Prioritas Utama tidak berubah.', 'amber')
      : n === 0
        ? note('Progres Aktif masih kosong. Kalau kamu setuju, pekerjaan ini menjadi Prioritas Utama.')
        : note('Kalau kamu setuju, pekerjaan ini mengisi slot kosong di Progres Aktif sebagai Pekerjaan Paralel. Prioritas Utama tidak berubah.');
  modal(
    'Kerjakan sambil menunggu',
    box + `<div class="mt">${where}</div><p class="small muted mt">Belum ada pekerjaan yang dibuat sebelum kamu menekan Tambahkan ke Antrean.</p>`,
    B('Nanti saja', 'close-modal') + B('Tambahkan ke Antrean', 'home-parallel-add', 'primary', 'plus'),
  );
}
function smallTarget() {
  const d = new Date(isoToday() + 'T12:00:00');
  const add = (7 - d.getDay()) % 7 || 7;
  d.setDate(d.getDate() + add);
  const t = activeTasks()[0];
  return {
    date: d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }),
    text: t ? `Selesaikan satu langkah dari “${t.title}”` : 'Selesaikan satu bagian kecil skripsimu minggu ini',
    taskId: t?.id || '',
    link: true,
    title: 'Target kecil minggu ini',
  };
}
function mentorFromHome() {
  const st = stageInfo(),
    t = activeTasks()[0],
    where = st.confirmed ? positionLabel(st.idx) : 'skripsiku';
  if (!String(S.mentorNote || '').trim())
    S.mentorNote = `Saya kesulitan di materi, metode, atau data pada ${where}.${t ? ' Pekerjaan yang sedang saya kerjakan: ' + t.title + '.' : ''} Mohon arahan mentor.`;
  record('Kendala dibawa ke Dukungan Mentor', where);
  persist();
  go('mentor');
  toast(st.confirmed ? `Ringkasan untuk mentor memakai posisi terbaru: ${positionLabel(st.idx)}.` : 'Ringkasan untuk mentor siap. Posisi penelitianmu belum dikonfirmasi.', '', 6000);
}

/* ---------- Personalisasi (dipakai Profil) ---------- */
function conditionChooser() {
  const now = S.profile.kondisi || '';
  return `<section class="card condition-card"><div class="section-head"><div><span class="eyebrow">PERSONALISASI</span><h2>Sekarang, skripsimu sampai di mana?</h2><p>Pilih satu kondisi. Pilihan ini disimpan sebagai data personalisasi.</p></div></div><div class="condition-grid">${KONDISI.map((k, i) => `<button data-action="kondisi-set:${k.id}" class="condition-choice ${now === k.id ? 'selected' : ''}" ${now === k.id ? 'aria-current="true"' : ''}><span>${String(i + 1).padStart(2, '0')}</span><strong>${k.label}</strong></button>`).join('')}</div><p class="small muted mt">Posisi penelitian tetap dikonfirmasi terpisah di Beranda.</p></section>`;
}

Object.assign(ACTIONS, {
  'kondisi-pick': () => {
    modal('Kondisi Skripsimu', conditionChooser(), B('Kembali', 'close-modal'), true);
  },
  'kondisi-set': id => {
    const k = kondisiOf(id);
    if (!k) return;
    S.profile.kondisi = id;
    if (S.profile.personalisasi) S.profile.personalisasi.contoh = false;
    record('Kondisi skripsi diperbarui', k.label + ' · personalisasi');
    synchronizeResearch();
    persist();
    closeModal(true);
    if (route !== 'beranda') go('beranda');
    else render();
    toast('Kondisi tersimpan: ' + k.label + '.');
  },
  /* Dari Arah penelitian awal setelah judul dipilih: pengguna menyetujui pindah ke tahap kondisi itu. */
  'kondisi-up': arg => {
    const k = kondisiOf(arg);
    if (!k) return;
    S.profile.kondisi = arg;
    if (k.stage !== null) S.position = { stage: k.stage, date: new Date().toISOString(), from: 'pengguna' };
    record('Posisi penelitian diperbarui', positionLabel(k.stage) + ' · setelah judul dipilih');
    synchronizeResearch();
    persist();
    closeModal(true);
    render();
    toast('Posisi diperbarui: ' + positionLabel(k.stage) + '.');
  },
  'home-work': id => {
    const t = S.tasks.find(x => x.id === id);
    if (!t || ['done', 'deferred'].includes(t.status)) {
      render();
      return toast('Pekerjaan ini sudah tidak aktif. Prioritas di Beranda diperbarui.', 'error');
    }
    pendingTaskOpen = id;
    focusTaskInProgres(id);
  },
  'home-focus': id => {
    focusTaskInProgres(id);
  },
  'home-retry': () => {
    const was = ujiProgresGagal;
    ujiProgresGagal = false;
    render();
    if (Array.isArray(S.tasks)) toast(was ? 'Progres Aktif berhasil dimuat ulang.' : 'Progres Aktif dimuat ulang.');
    else toast('Progres Aktif masih belum dapat dimuat. Unduh salinan data di Data Penggunaan, lalu hubungi Admin.', 'error', 6500);
  },
  'toggle-bd-card': (routeName, btn) => {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    const next = mobileExpandedBerandaCard === routeName ? '' : routeName;
    mobileExpandedBerandaCard = next;
    const grid = btn?.closest('.bd-bento-grid');
    if (grid) {
      grid.querySelectorAll('.bd-card').forEach(el => {
        const r = el.getAttribute('data-route') || '';
        const expanded = r === next;
        el.classList.toggle('is-mobile-expanded', expanded);
        el.querySelector('.bd-card-head')?.setAttribute('aria-expanded', String(expanded));
      });
      return;
    }
    render();
  },
  'pos-edit': () => {
    positionModal();
  },
  'tahap-select': arg => {
    selectTahapItem(+arg);
  },
  'tahap-save': () => {
    savePosition(activeModalTahap, 'pengguna');
  },
  'pos-save': () => {
    savePosition(activeModalTahap, 'pengguna');
  },
  'pos-confirm': () => {
    const k = kondisiOf(S.profile.kondisi);
    if (!k || k.stage === null) return positionModal();
    savePosition(k.stage, 'personalisasi');
  },
  'situasi-pick': () => {
    situasiModal();
  },
  'situasi-set': id => {
    const s = situasiOf(id);
    if (!s) return;
    S.situation = { id, date: new Date().toISOString() };
    record('Kondisi pengerjaan diperbarui', s.label);
    persist();
    closeModal(true);
    render();
    if (id === 'lancar') return toast('Kondisi tersimpan: ' + s.label + '.');
    if (id === 'bingung')
      return modal(
        'Tentukan langkah lewat pemeriksaan',
        `<p>Saat bingung menentukan langkah berikutnya, mulai dari pemeriksaan.</p><p class="mt">Periksa Skripsi membaca bahan yang sudah ada (judul saja sudah cukup), lalu menunjukkan bagian yang perlu diperbaiki. Temuan itu bisa kamu jadikan pekerjaan di Progres Aktif, sehingga langkah berikutnya jelas.</p><p class="small muted mt">Hasil pemeriksaan tidak mengubah posisi penelitianmu.</p>`,
        B('Nanti saja', 'close-modal') + B('Buka Periksa Skripsi', 'nav:periksa', 'primary', 'document'),
      );
    if (id === 'menunggu') return parallelModal();
    if (id === 'kesulitan') return mentorFromHome();
    if (id === 'tidaksempat') return targetModal(smallTarget());
  },
  'home-parallel-add': () => {
    const ps = parallelSuggestion();
    if (S.tasks.some(x => x.part === ps.part && x.status !== 'done')) return parallelModal();
    const full = activeTasks().length >= 3;
    const t = partTask(ps.part, { title: ps.title, doing: ps.doing, reason: ps.why, kind: 'parallel', source: 'beranda' });
    if (!t) return toast('Pekerjaan belum bisa ditambahkan. Coba lagi, ya.', 'error');
    /* Ditaruh di akhir urutan tanpa menyusun ulang, supaya Prioritas Utama tidak berubah diam-diam. */
    syncQueue();
    persist();
    closeModal(true);
    render();
    toast(full ? `“${t.title}” masuk Antrean Progres Aktif.` : `“${t.title}” masuk Progres Aktif.`, '', 6000);
  },
  'home-agenda': id => {
    const a = (S.agendas || []).find(x => x.id === id);
    if (!a) return render();
    agendaFrom = 'beranda';
    agendaModal(a.date, a);
  },
  'target-suggest': () => {
    const st = stageInfo(),
      k = st.confirmed ? KONDISI.filter(x => x.stage !== null && x.stage <= st.idx).at(-1) : kondisiOf(S.profile.kondisi);
    targetModal({ fresh: true, placeholder: k?.target || 'Selesaikan draf Bab I' });
  },
  'cal-preview': () => {
    calPreviewMonth = isoToday().slice(0, 7);
    calPreviewModal();
  },
  'cal-preview-month': arg => {
    const [y, m] = (calPreviewMonth || isoToday().slice(0, 7)).split('-').map(Number),
      d = new Date(y, m - 1 + Number(arg), 1);
    calPreviewMonth =
      Number(arg) === 0 ? isoToday().slice(0, 7) : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    calPreviewModal();
  },
});
