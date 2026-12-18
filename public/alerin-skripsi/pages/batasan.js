'use strict';
/* Halaman batasan. */
function batasanPage() {
  const priorities = [
    ['Pedoman kampus terbaru', 'Menentukan ketentuan formal yang berlaku pada program studi.'],
    ['Arahan pembimbing', 'Menentukan keputusan sesuai konteks, selaras dengan pedoman dan integritas akademik.'],
    ['Referensi ilmiah tepercaya', 'Menjadi rujukan untuk menilai ketepatan teori, metode, dan analisis penelitian.'],
    ['Rekomendasi Alerin', 'Memberi pilihan dan pertanyaan untuk ditinjau. Tidak menjadi keputusan resmi kampus.'],
  ];

  const principles = [
    [
      'people',
      'Pendamping, bukan pengganti pembimbing',
      'Alerin membantu memahami, merancang, dan meninjau pekerjaanmu sendiri. Rancangan, outline, dan kerangka berpikir merupakan usulan yang perlu kamu kembangkan.',
    ],
    [
      'document',
      'Setiap klaim memiliki dasar',
      'Dokumen diunggah tidak otomatis berarti seluruh isinya sudah terbaca. Informasi pengguna, cuplikan sumber, dan hasil pemeriksaan harus dibedakan.',
    ],
    [
      'checklist',
      'Bukti dan keputusan dicatat terpisah',
      'Kelengkapan hasil pemeriksaan tidak sama dengan persetujuan pembimbing, bukti izin, atau kelulusan.',
    ],
    [
      'shield',
      'Integritas penelitian',
      'Alerin tidak membuat data, responden, kutipan, hasil statistik, atau referensi fiktif. Pemeriksaan hasil analisis berbeda dari mengolah ulang data mentah.',
    ],
    [
      'info',
      'Data pada referensi ini',
      'Interaksi dan berkas disimpan pada peramban perangkatmu. Analisis AI, sinkronisasi akun, pembayaran, dan pengiriman kepada mentor belum terhubung.',
    ],
  ];

  return `
    <div class="bts-page">
      <div class="bts-head">
        <span class="bts-eyebrow">PROFIL</span>
        <h1 class="bts-title">Batasan Alerin</h1>
        <p class="bts-desc">Kenali ruang bantuan Alerin agar keputusan akademik tetap dapat dipertanggungjawabkan.</p>
      </div>

      <div class="bts-layout">
        <section class="bts-card bts-card-priority">
          <div class="bts-card-head">
            <div class="bts-card-ico" aria-hidden="true">${I('layers')}</div>
            <div class="bts-card-head-text">
              <h2>Urutan Acuan Keputusan Akademik</h2>
              <p>Prioritas rujukan saat menyusun dan memeriksa skripsi.</p>
            </div>
          </div>

          <div class="bts-steps">
            ${priorities
              .map(
                ([title, desc], i) => `
                  <div class="bts-step-item${i === 0 ? ' is-primary' : ''}">
                    <span class="bts-step-num">${i + 1}</span>
                    <div class="bts-step-body">
                      <div class="bts-step-top">
                        <h3>${e(title)}</h3>
                        ${i === 0 ? '<span class="bts-step-badge">Prioritas Utama</span>' : ''}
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
            <p>Rekomendasi Alerin menjadi bahan pertimbangan awal; keputusan akhir tetap mengikuti pedoman kampus dan arahan pembimbing.</p>
          </div>
        </section>

        <section class="bts-card bts-card-principles">
          <div class="bts-card-head">
            <div class="bts-card-ico" aria-hidden="true">${I('shield')}</div>
            <div class="bts-card-head-text">
              <h2>Prinsip Penggunaan &amp; Batasan</h2>
              <p>Hal penting yang perlu diperhatikan saat memakai Alerin.</p>
            </div>
          </div>

          <div class="bts-principles-list">
            ${principles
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
