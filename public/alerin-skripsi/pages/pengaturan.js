'use strict';
/* Halaman Data Penggunaan. */

const CFG_MAX_FILES = 50;
let cfgFilesOpen = false;
let cfgDemoFiles = [
  {
    id: 'demo-doc-1',
    context: 'periksa',
    name: 'Draft_Bab1_Pendahuluan.docx',
    size: 1245184,
    time: Date.now() - 3 * 3600 * 1000,
    isDemo: true,
  },
  {
    id: 'demo-doc-2',
    context: 'pedoman',
    name: 'Pedoman_Penulisan_Skripsi.pdf',
    size: 2840576,
    time: Date.now() - 24 * 3600 * 1000,
    isDemo: true,
  },
  {
    id: 'demo-img-1',
    context: 'periksa',
    name: 'Foto_Catatan_Bimbingan.jpg',
    size: 684032,
    time: Date.now() - 6 * 3600 * 1000,
    isDemo: true,
  },
  {
    id: 'demo-aud-1',
    context: 'revisi6',
    name: 'Rekaman_Bimbingan_Dosen.mp3',
    size: 4215808,
    time: Date.now() - 48 * 3600 * 1000,
    isDemo: true,
  },
];

function cfgFileCategory(name = '') {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
    return {
      label: 'Foto',
      toneClass: 'is-photo',
      svg: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/></svg>`,
    };
  }
  if (['mp3', 'm4a', 'wav', 'ogg', 'aac'].includes(ext)) {
    return {
      label: 'Audio',
      toneClass: 'is-audio',
      svg: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`,
    };
  }
  return {
    label: 'Dokumen',
    toneClass: 'is-doc',
    svg: I('document'),
  };
}

function cfgFileOrigin(context = '') {
  if (context === 'pedoman') return 'Pedoman Skripsi';
  if (context === 'periksa') return 'Periksa Skripsi';
  if (context === 'revisi6') return 'Progres Aktif';
  return 'Alerin Skripsi';
}

function cfgGetAllFiles() {
  const uploaded = Array.isArray(S.files) ? S.files : [];
  return [...uploaded, ...cfgDemoFiles];
}

function cfgRenderSavedFilesDrawer(files) {
  const count = files.length;
  const pct = Math.min(100, Math.round((count / CFG_MAX_FILES) * 100));
  const totalBytes = files.reduce((sum, f) => sum + (Number(f.size) || 0), 0);
  const remaining = Math.max(0, CFG_MAX_FILES - count);

  const listHtml = count
    ? `<div class="cfg-file-list">
        ${files
          .map(f => {
            const cat = cfgFileCategory(f.name);
            const origin = cfgFileOrigin(f.context);
            return `
              <div class="cfg-file-row">
                <div class="cfg-file-left">
                  <span class="cfg-file-ico ${cat.toneClass}" aria-hidden="true">${cat.svg}</span>
                  <div class="cfg-file-info">
                    <div class="cfg-file-name">${e(f.name)}</div>
                    <div class="cfg-file-meta">
                      <span class="cfg-file-cat ${cat.toneClass}">${cat.label}</span>
                      <span class="cfg-file-sep" aria-hidden="true">•</span>
                      <span>${e(origin)}</span>
                      <span class="cfg-file-sep" aria-hidden="true">•</span>
                      <span>${fileSize(f.size)}</span>
                    </div>
                  </div>
                </div>
                <div class="cfg-file-actions">
                  <button
                    type="button"
                    class="cfg-file-del-btn"
                    data-action="cfg-file-del-confirm:${e(f.id)}"
                    aria-label="Hapus ${e(f.name)}"
                    title="Hapus berkas"
                  >
                    ${I('trash')}
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>`
    : `<div class="cfg-files-empty">
        <div class="cfg-files-empty-ico" aria-hidden="true">${I('file')}</div>
        <div class="cfg-files-empty-title">Belum ada berkas tersimpan</div>
        <div class="cfg-files-empty-sub">Dokumen, foto, atau rekaman audio yang kamu unggah di Alerin Skripsi akan tampil di sini.</div>
      </div>`;

  return `
    <div class="cfg-files-drawer">
      <div class="cfg-storage-box">
        <div class="cfg-storage-top">
          <div class="cfg-storage-label">Kapasitas Penyimpanan Berkas</div>
          <div class="cfg-storage-count"><strong>${count}</strong> / ${CFG_MAX_FILES} file</div>
        </div>
        <div class="cfg-storage-bar" role="progressbar" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${CFG_MAX_FILES}" aria-label="Penggunaan penyimpanan berkas">
          <div class="cfg-storage-fill" style="width:${pct}%"></div>
        </div>
        <div class="cfg-storage-foot">
          <span>${fileSize(totalBytes)} terpakai</span>
          <span>${remaining} slot berkas tersisa</span>
        </div>
      </div>
      ${listHtml}
    </div>
  `;
}

function pengaturanPage() {
  const archived = hasArchive();
  const savedFiles = cfgGetAllFiles();

  return `
    <div class="cfg-page">
      <div class="cfg-head">
        <h1 class="cfg-title">Data Penggunaan</h1>
        <p class="cfg-desc">Kelola salinan data penelitian, berkas lokal, dan cadangan arsip pada perangkat ini.</p>
      </div>

      <!-- Kartu Utama: Data di perangkat ini -->
      <section class="cfg-card">
        <div class="cfg-card-head">
          <h2 class="cfg-card-title">Data di perangkat ini</h2>
          <p class="cfg-card-sub">Perubahan penelitianmu tersimpan otomatis pada penyimpanan peramban perangkat ini.</p>
        </div>

        <div class="cfg-action-list">
          <!-- Mulai Penelitian Baru -->
          <div class="cfg-action-item">
            <div class="cfg-action-left">
              <span class="cfg-row-ico is-slate" aria-hidden="true">${I('refresh')}</span>
              <div class="cfg-row-info">
                <div class="cfg-row-label">Mulai Penelitian Baru</div>
                <div class="cfg-row-desc">Alerin mengarsipkan isian, progres, dan catatan bimbingan dari penelitian saat ini. Setelah itu, ruang penelitian baru dibuka dari awal. Penelitian sebelumnya dapat dibuka kembali melalui Pulihkan data.</div>
              </div>
            </div>
            <div class="cfg-row-ctrl">
              <button type="button" class="cfg-btn cfg-btn-danger" data-action="reset-empty">
                ${I('refresh')}
                <span>Mulai baru</span>
              </button>
            </div>
          </div>

          <!-- Pulihkan Data -->
          <div class="cfg-action-item">
            <div class="cfg-action-left">
              <span class="cfg-row-ico is-slate" aria-hidden="true">${I('history')}</span>
              <div class="cfg-row-info">
                <div class="cfg-row-label">Pulihkan Data</div>
                <div class="cfg-row-desc">Alerin membuka kembali penelitian dari arsip beserta isian, dan progres. Data dari arsip akan tampil sebagai penelitian yang sedang dikerjakan.</div>
              </div>
            </div>
            <div class="cfg-row-ctrl">
              ${
                archived
                  ? `<button type="button" class="cfg-btn cfg-btn-default" data-action="restore-backup">
                      ${I('history')}
                      <span>Pulihkan</span>
                    </button>`
                  : `<button type="button" class="cfg-btn cfg-btn-disabled" data-action="restore-backup" aria-disabled="true">
                      ${I('history')}
                      <span>Pulihkan</span>
                    </button>`
              }
            </div>
          </div>

          <!-- Berkas Tersimpan -->
          <div class="cfg-action-item cfg-files-block${cfgFilesOpen ? ' is-open' : ''}">
            <div class="cfg-files-header">
              <div class="cfg-action-left">
                <span class="cfg-row-ico is-slate" aria-hidden="true">${I('file')}</span>
                <div class="cfg-row-info">
                  <div class="cfg-row-label">Berkas Tersimpan</div>
                  <div class="cfg-row-desc">Dokumen dan foto yang disimpan sebagai lampiran di Alerin Skripsi muncul dalam satu daftar. Jika berkas dihapus, lampiran di fitur asal ikut terhapus dan catatan terkait tetap tersedia.</div>
                </div>
              </div>
              <div class="cfg-row-ctrl">
                <button
                  type="button"
                  class="cfg-btn cfg-btn-default cfg-files-toggle-btn${cfgFilesOpen ? ' is-open' : ''}"
                  data-action="cfg-toggle-files"
                  aria-expanded="${cfgFilesOpen ? 'true' : 'false'}"
                >
                  ${I(cfgFilesOpen ? 'up' : 'down')}
                  <span>${cfgFilesOpen ? 'Tutup' : 'Lihat'}</span>
                </button>
              </div>
            </div>
            ${cfgFilesOpen ? cfgRenderSavedFilesDrawer(savedFiles) : ''}
          </div>
        </div>
      </section>
    </div>
  `;
}

const hasArchive = () => !!localStorage.getItem(ARSIP);
const isEmptyState = () =>
  !S.title && !S.tasks.length && !S.revisions.length && (!S.profile.kondisi || S.profile.personalisasi?.contoh) && !S.position && !(S.reviews || []).length && !S.draftReady;
/* Arsipkan data aktif. Contoh dan data kosong tidak menimpa arsip data pengguna yang sudah ada. */
function archiveCurrent() {
  if ((S.sample || isEmptyState()) && hasArchive()) return;
  if (isEmptyState()) return;
  localStorage.setItem(ARSIP, JSON.stringify(S));
}
function replaceState(next) {
  const { settings, collapsed } = S;
  S = next;
  S.settings = settings;
  S.collapsed = collapsed;
  synchronizeResearch();
  persist();
  closeModal(true);
  go('beranda');
  render();
}

Object.assign(ACTIONS, {
  'isi-contoh': () => {
    try {
      archiveCurrent();
    } catch {
      toast('Arsip belum tersimpan. Data aktif tidak diubah.', 'error');
      return;
    }
    replaceState(initialState(false));
    toast('Contoh penelitian dimuat. Data sebelumnya bisa dipulihkan di Data Penggunaan.', '', 6000);
  },
  'export-all': () => {
    download('Data_Penelitian_Alerin.json', JSON.stringify(S, null, 2), 'application/json');
    toast('Salinan data siap diunduh; berkas asli diunduh terpisah.');
  },
  'reset-empty': () => {
    const taskCount = Array.isArray(S.tasks) ? S.tasks.length : 0;
    const biblioCount = Array.isArray(S.biblio?.items) ? S.biblio.items.length : 0;
    const metaParts = [];
    if (taskCount > 0) metaParts.push(`${taskCount} progres`);
    if (biblioCount > 0) metaParts.push(`${biblioCount} referensi`);
    const metaText = metaParts.length ? metaParts.join(' · ') : 'Ruang penelitian aktif';

    const titleHtml = `
      <span class="cfg-m-title-wrap">
        <span class="cfg-m-title-ico is-slate" aria-hidden="true">${I('refresh')}</span>
        <span class="cfg-m-title-text">Mulai penelitian baru?</span>
      </span>
    `;
    const bodyHtml = `
      <div class="cfg-m-body">
        <p class="cfg-m-lead">Kondisi penelitianmu saat ini akan diarsipkan secara otomatis sebelum ruang kerja baru dibuka dari awal.</p>
        <div class="cfg-m-summary">
          <div class="cfg-m-summary-kicker">Disimpan ke Arsip</div>
          <div class="cfg-m-summary-title">${e(S.title || 'Penelitian tanpa judul')}</div>
          <div class="cfg-m-summary-meta">${e(metaText)}</div>
        </div>
        <div class="cfg-m-note">
          ${I('info')}
          <span>Kamu tetap bisa mengembalikan penelitian ini kapan saja lewat menu <strong>Pulihkan Data</strong>.</span>
        </div>
      </div>
    `;
    const footHtml = `
      <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-primary" data-action="confirm-reset">Arsipkan &amp; Mulai Baru</button>
    `;
    modal(titleHtml, bodyHtml, footHtml, 'cfg-confirm-modal');
  },
  'restore-backup': () => {
    let backup;
    try {
      backup = JSON.parse(localStorage.getItem(ARSIP));
    } catch {}
    if (!backup) {
      toast('Belum ada arsip. Arsip dibuat saat kamu menekan Mulai Baru atau Isi Contoh.', 'error');
      return;
    }
    const taskCount = Array.isArray(backup.tasks) ? backup.tasks.length : 0;
    const biblioCount = Array.isArray(backup.biblio?.items) ? backup.biblio.items.length : 0;
    const metaParts = [];
    if (taskCount > 0) metaParts.push(`${taskCount} progres`);
    if (biblioCount > 0) metaParts.push(`${biblioCount} referensi`);
    const metaText = metaParts.length ? metaParts.join(' · ') : 'Tersimpan di perangkat ini';

    const titleHtml = `
      <span class="cfg-m-title-wrap">
        <span class="cfg-m-title-ico is-slate" aria-hidden="true">${I('history')}</span>
        <span class="cfg-m-title-text">Pulihkan data dari arsip?</span>
      </span>
    `;
    const bodyHtml = `
      <div class="cfg-m-body">
        <p class="cfg-m-lead">Penelitian dari arsip akan dibuka kembali sebagai ruang kerjamu yang aktif sekarang.</p>
        <div class="cfg-m-summary">
          <div class="cfg-m-summary-kicker">Arsip yang Dipulihkan</div>
          <div class="cfg-m-summary-title">${e(backup.title || 'Penelitian tanpa judul')}</div>
          <div class="cfg-m-summary-meta">${e(metaText)}</div>
        </div>
        <div class="cfg-m-note">
          ${I('info')}
          <span>Penelitian yang sedang tampil saat ini akan otomatis diamankan sebagai arsip pengganti.</span>
        </div>
      </div>
    `;
    const footHtml = `
      <button type="button" class="cfg-m-btn cfg-m-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="cfg-m-btn cfg-m-btn-primary" data-action="confirm-backup">Pulihkan Data</button>
    `;
    modal(titleHtml, bodyHtml, footHtml, 'cfg-confirm-modal');
  },
  'confirm-backup': () => {
    const old = readStored(ARSIP);
    if (!old) return;
    try {
      localStorage.setItem(ARSIP, JSON.stringify(S));
    } catch {
      toast('Data belum dapat dipulihkan. Ruang penyimpanan perangkat penuh.', 'error');
      return;
    }
    S = { ...old, settings: S.settings, collapsed: S.collapsed };
    normalizeState();
    synchronizeResearch();
    persist();
    closeModal(true);
    go('beranda');
    render();
    toast('Data sebelumnya sudah dipulihkan.');
  },
  'confirm-reset': () => {
    try {
      archiveCurrent();
    } catch {
      toast('Arsip belum tersimpan. Data aktif tidak dihapus.', 'error');
      return;
    }
    replaceState(initialState(true));
    toast('Data lama diarsipkan. Kamu mulai dari kosong.');
  },
  'cfg-toggle-files': () => {
    cfgFilesOpen = !cfgFilesOpen;
    render();
  },
  'cfg-file-del-confirm': id => {
    const file = cfgGetAllFiles().find(f => f.id === id);
    if (!file) return;
    const cat = cfgFileCategory(file.name);
    const body = `
      <div class="pdm-del-confirm-body">
        <div class="pdm-del-file-chip">
          <div class="cfg-file-ico ${cat.toneClass}" aria-hidden="true">${cat.svg}</div>
          <div class="pdm-del-file-meta">
            <strong>${e(file.name)}</strong>
            <span>${cat.label} • ${e(cfgFileOrigin(file.context))} • ${fileSize(file.size)}</span>
          </div>
        </div>
        <p class="pdm-del-confirm-desc">Apakah kamu yakin ingin menghapus berkas ini? Lampiran di fitur asal akan ikut terhapus, sementara catatan terkait tetap tersedia.</p>
      </div>
    `;
    const foot = `
      <button type="button" class="pdm-del-btn-cancel" data-action="close-modal">Batal</button>
      <button type="button" class="pdm-del-btn-confirm" data-action="cfg-file-del-exec:${e(file.id)}">Hapus</button>
    `;
    modal('Hapus Berkas?', body, foot, 'pdm-del-modal');
  },
  'cfg-file-del-exec': id => {
    const inReal = Array.isArray(S.files) && S.files.some(f => f.id === id);
    if (inReal) {
      S.files = S.files.filter(f => f.id !== id);
      if (S.pedoman?.fileId === id) {
        S.pedoman = { name: '', size: 0, text: '', savedAt: '', fileId: '' };
      }
      try {
        fileStore('delete', id).catch(() => {});
      } catch {}
      persist();
    } else {
      cfgDemoFiles = cfgDemoFiles.filter(f => f.id !== id);
    }
    closeModal(true);
    render();
    toast('Berkas berhasil dihapus.');
  },
});
