'use strict';
/* Halaman Ketentuan Penggunaan. */
function batasanPage() {
  const capabilities = [
    [
      'Menyusun kerangka & contoh awal skripsi',
      'Mencari arah topik, memberikan gambaran opsi judul dan kerangka penelitian, serta memberikan contoh paragraf awal sebagai titik awal penelitian untuk kamu kembangkan sendiri.',
    ],
    [
      'Memeriksa draf & merapikan revisi dosen',
      'Mengecek keselarasan antar bab, kejelasan bahasa akademik, dan menerjemahkan catatan atau rekaman arahan dosen menjadi saran perbaikan yang terstruktur.',
    ],
    [
      'Menyesuaikan acuan dengan pedoman kampus',
      'Membaca pedoman penulisan resmi dari kampusmu agar saran struktur bab dan hasil pemeriksaan Alerin lebih selaras dengan ketentuan yang berlaku.',
    ],
    [
      'Memantau progres & menyiapkan rujukan',
      'Merekap hasil penyusunan di Progres Aktif, memetakan tahapan penelitian di Peta Skripsi, serta mencatat referensi untuk kamu verifikasi kembali.',
    ],
    [
      'Memberikan gambaran perjalanan penyusunan skripsi dari awal hingga selesai.',
      'Merekap perjalanan penyusunan skripsi pengguna dari awal hingga selesai.',
    ],
  ];

  const restrictions = [
    [
      'people',
      'Alerin tidak bisa menjamin ACC dosen atau kelulusan sidang',
      'Alerin adalah pendamping penyusunan, bukan pengganti dosen pembimbing maupun penentu keputusan akademik. Kelengkapan progres atau hasil pemeriksaan di Alerin bukan berarti dapat persetujuan (ACC) pembimbing maupun kelulusan sidang.',
    ],
    [
      'document',
      'Bukan layanan pembuat skripsi jadi',
      'Seluruh rancangan, outline, contoh paragraf, dan saran perbaikan yang diberikan Alerin merupakan contoh dan gambaran awal, bukan naskah jadi yang siap kumpul. Kamu wajib mengolah, mengembangkan, dan mempertanggungjawabkannya dengan pikiran serta tulisan sesuai bahasamu sendiri.',
    ],
    [
      'checklist',
      'Tidak membuat data, hasil statistik, atau referensi fiktif',
      'Alerin tidak menghasilkan data lapangan, responden, hasil pengolahan data mentah, maupun kutipan fiktif. Setiap angka, temuan, dan sumber pustaka wajib kamu cek ulang ke sumber aslinya.',
    ],
    [
      'file',
      'Tidak menjamin pembacaan dokumen dan format 100% presisi',
      'Dokumen pindaian (scan), tabel rumit, atau rekaman audio yang kurang jelas mungkin saja hanya terbaca sebagian (Alerin akan memberi konfirmasi). Tata letak akhir (margin, nomor halaman, daftar isi, dan sitasi) tetap perlu kamu periksa dan sesuaikan di Microsoft Word/platform sejenis.',
    ],
    [
      'shield',
      'Tanggung jawab privasi & integritas akademik',
      'Hindari mengunggah data pribadi sensitif milik responden atau pihak lain tanpa izin. Keputusan akhir penggunaan materi sepenuhnya menjadi tanggung jawab pengguna sesuai aturan integritas akademik kampus masing-masing.',
    ],
  ];

  return `
    <div class="bts-page">
      <div class="bts-head">
        <h1 class="bts-title">Ketentuan Penggunaan</h1>
        <p class="bts-desc">Pahami apa yang dapat kamu lakukan di Alerin Skripsi, batasan layanan, serta tanggung jawab akademikmu sebagai penulis.</p>
      </div>

      <div class="bts-layout">
        <section class="bts-card bts-card-priority">
          <div class="bts-card-head">
            <div class="bts-card-ico" aria-hidden="true">${I('layers')}</div>
            <div class="bts-card-head-text">
              <h2>Yang Dapat Kamu Lakukan di Alerin</h2>
              <p>Ruang lingkup bantuan Alerin dalam proses penyusunan skripsimu.</p>
            </div>
          </div>

          <div class="bts-steps">
            ${capabilities
              .map(
                ([title, desc], i) => `
                  <div class="bts-step-item">
                    <span class="bts-step-num">${i + 1}</span>
                    <div class="bts-step-body">
                      <div class="bts-step-top">
                        <h3>${e(title)}</h3>
                      </div>
                      <p>${e(desc)}</p>
                    </div>
                  </div>
                `,
              )
              .join('')}
          </div>

          <div class="bts-callout">
            <span class="bts-callout-ico" aria-hidden="true">${I('info')}</span>
            <div class="bts-callout-body">
              <strong class="bts-callout-title">DISCLAIMER!</strong>
              <p>Alerin hanya memberikan contoh dan gambaran. Draf skripsi harus tetap dikembangkan dengan pikiran dan bahasamu sendiri, serta dikonsultasikan bersama dosen pembimbing sesuai pedoman kampus yang berlaku.</p>
            </div>
          </div>
        </section>

        <section class="bts-card bts-card-principles">
          <div class="bts-card-head">
            <div class="bts-card-ico" aria-hidden="true">${I('shield')}</div>
            <div class="bts-card-head-text">
              <h2>Yang Tidak Bisa Kamu Lakukan di Alerin</h2>
              <p>Hal penting yang perlu kamu pahami sebelum menggunakan hasil dari Alerin.</p>
            </div>
          </div>

          <div class="bts-principles-list">
            ${restrictions
              .map(
                ([ico, title, desc]) => `
                  <article class="bts-principle-item">
                    <div class="bts-principle-ico" aria-hidden="true">${I(ico)}</div>
                    <div class="bts-principle-body">
                      <h3>${e(title)}</h3>
                      <p>${e(desc)}</p>
                    </div>
                  </article>
                `,
              )
              .join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}
