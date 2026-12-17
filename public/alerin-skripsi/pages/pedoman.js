'use strict';
/* Halaman pedoman. */
function pedomanPage() {
  const hasFiles = S.files.some(f => f.context === 'pedoman');
  const uploadLabel = hasFiles ? 'Update pedoman kampus' : 'Unggah pedoman kampus';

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
            <span class="pdm-badge">Sangat disarankan</span>
          </div>

          <label class="upload-zone pdm-upload-zone" for="upload-pedoman">
            <div class="pdm-upload-icon-circle" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                <path d="M12 12v9"/>
                <path d="m16 16-4-4-4 4"/>
              </svg>
            </div>
            <p class="pdm-upload-title">${e(uploadLabel)}</p>
            <p class="pdm-upload-format">PDF atau DOCX · Maksimal 30 MB</p>
            <p class="pdm-upload-hint">Klik untuk memilih atau letakkan di sini.</p>
            <input class="native-input" id="upload-pedoman" type="file" data-file-context="pedoman" accept=".pdf,.docx,.doc" multiple>
          </label>

          ${fileList('pedoman')}

          <p class="pdm-note">
            Berkas yang sudah diupload dapat dibuka kembali di fitur Data Penggunaan. Jika ingin diperbarui, hapus dulu berkas yang lama.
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
