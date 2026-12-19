'use strict';
/* Halaman Data Penggunaan. */
function pengaturanPage() {
  const archived = hasArchive();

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
          <!-- Unduh salinan data -->
          <div class="cfg-action-item">
            <div class="cfg-action-left">
              <span class="cfg-row-ico is-blue" aria-hidden="true">${I('download')}</span>
              <div class="cfg-row-info">
                <div class="cfg-row-label">Unduh salinan data</div>
                <div class="cfg-row-desc">Mencakup isian, pekerjaan, arahan dosen, dan daftar lampiran. Isi berkas asli diunduh terpisah.</div>
              </div>
            </div>
            <div class="cfg-row-ctrl">
              <button type="button" class="cfg-btn cfg-btn-primary-soft" data-action="export-all">
                ${I('download')}
                <span>Unduh data</span>
              </button>
            </div>
          </div>

          <!-- Mulai dengan ruang kosong -->
          <div class="cfg-action-item">
            <div class="cfg-action-left">
              <span class="cfg-row-ico is-danger" aria-hidden="true">${I('refresh')}</span>
              <div class="cfg-row-info">
                <div class="cfg-row-label">Mulai dengan ruang kosong</div>
                <div class="cfg-row-desc">Arsipkan kondisi saat ini lalu mulai penelitian baru. Salinan lokal dapat dipulihkan.</div>
              </div>
            </div>
            <div class="cfg-row-ctrl">
              <button type="button" class="cfg-btn cfg-btn-danger" data-action="reset-empty">
                ${I('refresh')}
                <span>Mulai baru</span>
              </button>
            </div>
          </div>

          <!-- Pulihkan data sebelumnya -->
          <div class="cfg-action-item">
            <div class="cfg-action-left">
              <span class="cfg-row-ico is-slate" aria-hidden="true">${I('history')}</span>
              <div class="cfg-row-info">
                <div class="cfg-row-label">Pulihkan data sebelumnya</div>
                <div class="cfg-row-desc ${archived ? '' : 'cfg-desc-muted'}">
                  ${
                    archived
                      ? 'Kembalikan arsip yang dibuat saat memilih mulai baru atau mengisi contoh.'
                      : 'Belum ada arsip. Arsip dibuat saat kamu memilih mulai baru atau mengisi contoh.'
                  }
                </div>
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
    modal(
      'Mulai baru?',
      `<p>Data sekarang diarsipkan dulu. Setelah itu kamu mulai lagi tanpa judul dan pekerjaan.</p><p class="small muted">Arsip bisa dikembalikan lewat Pulihkan data sebelumnya.</p>`,
      B('Batal', 'close-modal') + B('Arsipkan dan Mulai Baru', 'confirm-reset', 'primary'),
    );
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
    modal(
      'Pulihkan data sebelumnya?',
      `<p>Data berjudul <strong>${e(backup.title || 'Tanpa judul')}</strong> akan dikembalikan. Data yang sekarang tampil disimpan sebagai arsip.</p>`,
      B('Batal', 'close-modal') + B('Pulihkan', 'confirm-backup', 'primary'),
    );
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
});
