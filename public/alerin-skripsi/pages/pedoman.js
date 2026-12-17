'use strict';
/* Halaman pedoman. */
function pedomanRelativeTime(iso) {
  if (!iso) return 'Terakhir diperbarui baru saja';
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 2) return 'Terakhir diperbarui baru saja';
  if (diffMin < 60) return `Terakhir diperbarui ${diffMin} menit lalu`;
  return `Terakhir diperbarui ${localTime(iso)}`;
}

function showPedomanUploadModal(status) {
  const isSuccess = status === 'success';
  const title = isSuccess ? 'Upload Berhasil' : 'Upload Gagal';
  const desc = isSuccess
    ? 'Pedoman Kampus Berhasil Diupload, Jika Ingin Mengubahnya, Klik <strong>Update Pedoman Kampus</strong>.'
    : 'File yang kamu kirimkan mungkin tidak terbaca sebagian atau tidak sesuai dengan format seharusnya. Coba <strong>upload ulang</strong>, ya..';
  const icon = isSuccess ? I('check') : I('close');

  const body = `
    <div class="pdm-status-wrap">
      <div class="pdm-status-ico ${isSuccess ? 'is-success' : 'is-error'}" aria-hidden="true">${icon}</div>
      <h2 id="modal-title" class="pdm-status-title">${e(title)}</h2>
      <p class="pdm-status-desc">${desc}</p>
      <button type="button" class="pdm-status-btn" data-action="close-modal">Mengerti</button>
    </div>
  `;
  modal(title, body, '', 'pdm-status-modal');
}

function pdmDeleteFileConfirmModal(id) {
  const f = (S.files || []).find(x => x.id === id);
  if (!f) return;
  const ext = (f.name.split('.').pop() || 'PDF').toUpperCase();
  const body = `
    <div class="pdm-del-confirm-body">
      <div class="pdm-del-file-chip">
        <span class="pdm-uploaded-file-ico" aria-hidden="true">${I('file')}</span>
        <div class="pdm-del-file-meta">
          <strong>${e(f.name)}</strong>
          <span>${e(ext)} • ${e(fileSize(f.size))}</span>
        </div>
      </div>
      <p class="pdm-del-confirm-desc">Apakah kamu yakin ingin menghapus file pedoman kampus ini? Acuan pedoman yang sedang digunakan akan dihapus dan tindakan ini tidak dapat dibatalkan.</p>
    </div>
  `;
  const foot = `
    <button type="button" class="pdm-del-btn-cancel" data-action="close-modal">Batal</button>
    <button type="button" class="pdm-del-btn-confirm" data-action="pdm-file-del-exec:${e(f.id)}">Hapus</button>
  `;
  modal('Hapus File?', body, foot, 'pdm-del-modal');
}

function pedomanPage() {
  const pedomanFiles = S.files.filter(f => f.context === 'pedoman');
  const activeFile = pedomanFiles.at(-1) || null;
  const hasFiles = !!activeFile;
  const fileExt = activeFile ? (activeFile.name.split('.').pop() || 'PDF').toUpperCase() : '';

  return `
    <div class="pdm-page">
      <div class="pdm-head">
        <h1 class="pdm-title">Pedoman kampus</h1>
        <p class="pdm-desc">Tambahkan pedoman terbaru program studimu sebagai acuan format dan ketentuan akademik.</p>
      </div>

      <div class="pdm-layout">
        <!-- Kartu Kiri Atas: Pedoman Penelitian -->
        <section class="pdm-card-main">
          <div class="pdm-card-header">
            <h2 class="pdm-card-title">Pedoman Penelitian</h2>
            ${
              hasFiles
                ? `<label class="pdm-update-pill" for="upload-pedoman">${I('refresh')}<span>Update Pedoman Kampus</span></label>`
                : `<span class="pdm-badge">Sangat disarankan</span>`
            }
          </div>

          ${
            hasFiles
              ? `
            <input class="native-input" id="upload-pedoman" type="file" data-file-context="pedoman" accept=".pdf,.docx,.doc">
            <div class="pdm-uploaded-box" data-file-list="pedoman">
              <div class="pdm-uploaded-top">
                <div class="pdm-uploaded-meta-left">
                  <span class="pdm-uploaded-badge">${I('check')}<span>Pedoman terunggah</span></span>
                  <span class="pdm-uploaded-type">${e(fileExt)} • ${e(fileSize(activeFile.size))}</span>
                </div>
                <span class="pdm-uploaded-time">${e(pedomanRelativeTime(activeFile.time))}</span>
              </div>

              <div class="pdm-uploaded-main">
                <div class="pdm-uploaded-file">
                  <span class="pdm-uploaded-file-ico" aria-hidden="true">${I('file')}</span>
                  <strong class="pdm-uploaded-name">${e(activeFile.name)}</strong>
                </div>
                <button type="button" class="pdm-del-btn" data-action="pdm-file-del-confirm:${e(activeFile.id)}">Hapus</button>
              </div>

              <p class="pdm-uploaded-desc">
                File ini sedang digunakan Alerin sebagai acuan format bab dan penyusunan saran skripsimu.
              </p>
            </div>
          `
              : `
            <label class="upload-zone pdm-upload-zone" for="upload-pedoman">
              <div class="pdm-upload-icon-circle" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                  <path d="M12 12v9"/>
                  <path d="m16 16-4-4-4 4"/>
                </svg>
              </div>
              <p class="pdm-upload-title">Unggah pedoman kampus</p>
              <p class="pdm-upload-format">PDF atau DOCX · Maksimal 30 MB</p>
              <p class="pdm-upload-hint">Klik untuk memilih atau letakkan di sini.</p>
              <input class="native-input" id="upload-pedoman" type="file" data-file-context="pedoman" accept=".pdf,.docx,.doc">
            </label>
            <div class="file-list" data-file-list="pedoman"></div>
          `
          }

          <p class="pdm-note">
            ${
              hasFiles
                ? 'Hanya 1 pedoman kampus saja yang bisa diupload. Jika kamu ingin mengganti dengan yang baru, gunakan tombol Update Pedoman Kampus.'
                : 'Berkas yang sudah diupload dapat dibuka kembali di fitur Data Penggunaan. Jika ingin diperbarui, hapus dulu berkas yang lama.'
            }
          </p>
        </section>

        <!-- Kartu Kanan: Gunakan acuan yang sesuai -->
        <aside class="pdm-card-side">
          <div class="pdm-side-header">
            <div class="pdm-side-icon-square" aria-hidden="true">
              ${I('book')}
            </div>
            <h3 class="pdm-side-title">Gunakan acuan yang sesuai</h3>
          </div>

          <div class="pdm-bullets">
            <div class="pdm-bullet-item">
              <span class="pdm-bullet-dot" aria-hidden="true"></span>
              <div class="pdm-bullet-text">Pastikan versi dan tahun pedoman sudah terupdate.</div>
            </div>
            <div class="pdm-bullet-item">
              <span class="pdm-bullet-dot" aria-hidden="true"></span>
              <div class="pdm-bullet-text">Jangan gunakan pedoman dari kampus yang tidak sesuai.</div>
            </div>
            <div class="pdm-bullet-item">
              <span class="pdm-bullet-dot" aria-hidden="true"></span>
              <div class="pdm-bullet-text">Konsultasikan pada pembimbing terkait format bab yang disarankan Alerin.</div>
            </div>
          </div>
        </aside>

        <!-- Kartu Kiri Bawah: Lanjutkan penyusunan skripsimu -->
        <section class="pdm-cta-card">
          <div class="pdm-cta-copy">
            <h3 class="pdm-cta-title">Lanjutkan penyusunan skripsimu</h3>
            <p class="pdm-cta-desc">Kembali ke halaman Mulai Skripsi untuk menyusun bab sesuai pedoman kampusmu.</p>
          </div>
          <button type="button" class="pdm-cta-btn" data-action="nav:mulai">
            <span>Menuju Mulai Skripsi</span>
            ${I('arrow')}
          </button>
        </section>
      </div>
    </div>
  `;
}

if (typeof ACTIONS !== 'undefined') {
  Object.assign(ACTIONS, {
    'pdm-file-del-confirm': arg => {
      pdmDeleteFileConfirmModal(arg);
    },
    'pdm-file-del-exec': arg => {
      const f = (S.files || []).find(x => x.id === arg);
      if (!f) {
        closeModal(true);
        return;
      }
      S.files = (S.files || []).filter(x => x.id !== arg);
      persist();
      closeModal(true);
      refreshFileLists(f.context);
      toast('File pedoman kampus berhasil dihapus.');
    },
  });
}
