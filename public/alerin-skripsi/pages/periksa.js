'use strict';
/* Halaman periksa. */
/* Satu pilihan cakupan (Revisi 18 November): Judul, satu bab mengikuti Susunan bab kampusmu di Konteks Skripsi,
   atau naskah utuh (keseluruhan, kesiapan seminar proposal, kesiapan sidang). Mode dan jenis kesiapan diturunkan
   dari pilihan ini, jadi data pemeriksaan tetap memakai mode, prep, dan chapter seperti sebelumnya. */
const NASKAH_MIN = 1500;
const PREP_SCOPE = { 'prep-sempro': 'sempro', 'prep-sidang': 'sidang' };
const scopeGroups = () => [
  ['Judul', [['title', 'Judul Penelitian']]],
  ['Per bab', CHAPTERS.map((c, i) => [String(i + 1), `Bab ${c[0]} · ${c[1]}`])],
  [
    'Naskah utuh',
    [
      ['all', `Keseluruhan naskah (Bab I–${lastRoman()})`],
      ['prep-sempro', `Kesiapan Sempro (Bab I–${proposalRoman()})`],
      ['prep-sidang', `Kesiapan Sidang (Bab I–${lastRoman()})`],
    ],
  ],
];
const chapterOpts = () => scopeGroups().flatMap(g => g[1]);
/* Rapikan cakupan sebelum dipakai. Data lama (mode prep + nomor bab) dipindah sekali ke pilihan kesiapan. */
function periksaScope() {
  const p = ensurePeriksa();
  if (!p.scopeV) {
    if (p.mode === 'prep') p.chapter = p.prep === 'sidang' ? 'prep-sidang' : 'prep-sempro';
    p.scopeV = 2;
  }
  if (!chapterOpts().some(o => o[0] === p.chapter)) {
    /* Susunan bab bisa berganti (5 atau 6 bab); bab yang tidak ada lagi kembali ke Bab I. */
    p.chapter = '1';
    p.part = '';
  }
  p.mode = PREP_SCOPE[p.chapter] ? 'prep' : 'bab';
  if (p.mode === 'prep') p.prep = PREP_SCOPE[p.chapter];
  if (p.part && !(PARTS[p.part] && /^\d+$/.test(p.chapter) && PARTS[p.part].chapter === +p.chapter)) p.part = '';
  return p;
}
const isPeriksaDesktop = () => typeof matchMedia === 'function' && matchMedia('(min-width: 761px)').matches;
const DESKTOP_TEXT_PLACEHOLDER =
  'Misalnya, perjelas kesenjangan penelitian di bagian latar belakang, perbaiki sitasi, atau tambahkan catatan arahan dosen...';
const MOBILE_TEXT_PLACEHOLDER = 'Tulis progres skripsimu di sini, jika tidak ada file yang diupload.';

let pkAudioEl = null;
let pkAudioId = '';
let pkAudioUrl = '';

function formatPkAudioSec(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const s = Math.floor(sec);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function formatPkSize(bytes) {
  const b = Number(bytes || 0);
  if (b >= 1048576) return `${(b / 1048576).toFixed(1)} MB`;
  if (b >= 1024) return `${Math.round(b / 1024)} KB`;
  return `${b} B`;
}

function pkFileBadgeSvg(ext) {
  if (ext === 'pdf') {
    return `<span class="pk-dt-fbadge is-pdf" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z"/><path d="M14 2v5h5"/><path d="M9 14h2.2a1.3 1.3 0 0 1 0 2.6H9V14Z"/></svg></span>`;
  }
  if (ext === 'docx' || ext === 'doc') {
    return `<span class="pk-dt-fbadge is-docx" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg></span>`;
  }
  if (['jpg', 'jpeg', 'png'].includes(ext)) {
    return `<span class="pk-dt-fbadge is-img" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></span>`;
  }
  if (['mp3', 'm4a'].includes(ext)) {
    return `<span class="pk-dt-fbadge is-audio" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span>`;
  }
  return `<span class="pk-dt-fbadge is-txt" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/></svg></span>`;
}

function periksaFileList(list) {
  if (!list || !list.length) return '<div class="file-list pk-file-list" data-file-list="periksa"></div>';
  const dtRows = list
    .map(f => {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      const isAudio = ['mp3', 'm4a'].includes(ext);
      if (isAudio) {
        const isPlaying = pkAudioId === f.id && pkAudioEl && !pkAudioEl.paused;
        const durText = f.duration ? ` (${formatPkAudioSec(f.duration)})` : '';
        return `
          <div class="pk-dt-frow is-audio-row" data-pk-file-id="${e(f.id)}">
            <div class="pk-dt-fleft">
              ${pkFileBadgeSvg(ext)}
              <span class="pk-dt-fname">${e(f.name)}<span class="pk-dt-fdur" data-audio-total="${e(f.id)}">${durText}</span></span>
            </div>
            <div class="pk-dt-audio-controls">
              <button type="button" class="pk-audio-play-btn${isPlaying ? ' is-playing' : ''}" data-action="pk-audio-toggle:${e(f.id)}" aria-label="${isPlaying ? 'Jeda' : 'Putar'} ${e(f.name)}">
                ${
                  isPlaying
                    ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
                    : '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>'
                }
              </button>
              <input type="range" class="pk-audio-range" min="0" max="100" value="0" data-audio-seek="${e(f.id)}" aria-label="Posisi audio ${e(f.name)}">
              <span class="pk-audio-time" data-audio-curr="${e(f.id)}">00:00</span>
              <button type="button" class="pk-dt-trash-btn" data-action="file-del:${e(f.id)}" aria-label="Hapus ${e(f.name)}">${I('trash')}</button>
            </div>
          </div>
        `;
      }
      return `
        <div class="pk-dt-frow" data-pk-file-id="${e(f.id)}">
          <div class="pk-dt-fleft">
            ${pkFileBadgeSvg(ext)}
            <span class="pk-dt-fname">${e(f.name)}</span>
          </div>
          <div class="pk-dt-factions">
            <span class="pk-dt-fsize">${formatPkSize(f.size)}</span>
            <button type="button" class="pk-dt-preview-btn" data-action="open-file:${e(f.id)}">Lihat Preview</button>
            <button type="button" class="pk-dt-trash-btn" data-action="file-del:${e(f.id)}" aria-label="Hapus ${e(f.name)}">${I('trash')}</button>
          </div>
        </div>
      `;
    })
    .join('');

  const mbRows = list
    .map(
      f =>
        `<div class="file-row">${I('file')}<div class="file-copy"><strong>${e(f.name)}</strong><small>${fileSize(f.size)} · ${e(localTime(f.time))} · Tersimpan, belum dianalisis</small></div>${B('Buka', 'open-file:' + f.id, 'small')}<button class="icon-btn" data-action="file-del:${f.id}" aria-label="Hapus ${e(f.name)}">${I('close')}</button></div>`,
    )
    .join('');

  return `
    <div class="file-list pk-file-list" data-file-list="periksa">
      <div class="pk-dt-filelist-wrap pk-dt-only">
        <div class="pk-dt-filelist-title">File Terunggah (${list.length} file):</div>
        <div class="pk-dt-filelist-card">${dtRows}</div>
      </div>
      <div class="pk-mb-filelist-wrap pk-mb-only">${mbRows}</div>
    </div>
  `;
}

function periksaPage() {
  const p = periksaScope();
  const ch = /^\d+$/.test(p.chapter) ? CHAPTERS[+p.chapter - 1] : null,
    titleOnly = p.chapter === 'title',
    whole = p.chapter === 'all' || p.mode === 'prep',
    last = latestReview();

  const titleLength = String(p.title || '').length;
  const focusLength = String(p.focus || '').length;
  const textLength = String(p.text || '').length;
  const hasPeriksaFile = S.files.some(f => f.context === 'periksa');
  const outFmt = p.outputFormat || 'docx';
  const textPh = isPeriksaDesktop() ? DESKTOP_TEXT_PLACEHOLDER : MOBILE_TEXT_PLACEHOLDER;

  return `
    <div class="pk-page-v2">
      <div class="pk-page-head-v2">
        <div class="pk-breadcrumb pk-dt-only">
          <button type="button" class="pk-bc-link" data-action="nav:beranda">Beranda</button>
          <span class="pk-bc-sep" aria-hidden="true">/</span>
          <span class="pk-bc-curr">Periksa &amp; Revisi Skripsi</span>
        </div>
        <h1 class="pk-page-title-v2">
          <span class="pk-dt-only">Periksa &amp; Revisi Skripsi</span>
          <span class="pk-mb-only">Periksa Penyusunan Skripsimu</span>
        </h1>
        <p class="pk-page-desc-v2">
          <span class="pk-dt-only">Unggah naskahmu dan tambahkan arahan dosen jika ada.</span>
          <span class="pk-mb-only">Cek judul, bab tertentu, atau periksa keseluruhan naskah sebelum sempro atau sidang.</span>
        </p>
      </div>

      <div class="pk-dt-layout">
        <section class="card pk-card-v2">
          <!-- Bagian 1: Pilih Bagian Skripsi -->
          <div class="pk-section-v2">
            <div class="pk-section-head-v2">
              <h2 class="pk-section-title-v2">
                <span class="pk-dt-only">Pilih Bagian Skripsi</span>
                <span class="pk-mb-only">Pilih bagian yang diperiksa</span>
              </h2>
            </div>

            <div class="pk-dropdown-row-v2">
              <!-- Dropdown 1 -->
              <div class="field pk-field-v2">
                <label for="periksa-chapter" class="pk-label-v2">
                  <span class="pk-dt-only">Bagian Skripsi</span>
                  <span class="pk-mb-only">Bagian yang ingin diperiksa</span>
                </label>
                <div class="pk-select-wrap-v2">
                  <select id="periksa-chapter" data-periksa="chapter" class="pk-select-v2">
                    ${scopeGroups()
                      .map(
                        ([g, opts]) =>
                          `<optgroup label="${g}">${opts
                            .map(
                              ([v, l]) =>
                                `<option value="${v}" ${p.chapter === v ? 'selected' : ''}>${e(l)}</option>`,
                            )
                            .join('')}</optgroup>`,
                      )
                      .join('')}
                  </select>
                  <div class="pk-select-arrow-v2">${I('down')}</div>
                </div>
              </div>

              <!-- Dropdown 2 -->
              <div class="field pk-field-v2">
                <div class="pk-label-row-v2">
                  <label for="periksa-part" class="pk-label-v2">
                    <span class="pk-dt-only">Subbagian (Opsional)</span>
                    <span class="pk-mb-only">Subbagian</span>
                  </label>
                  <span class="pk-optional-badge-v2 pk-mb-only">Opsional</span>
                </div>
                <div class="pk-select-wrap-v2">
                  <select id="periksa-part" data-periksa="part" class="pk-select-v2" ${ch ? '' : 'disabled'}>
                    <option value="">${ch ? `Seluruh Bab ${ch[0]}` : 'Pilih bab untuk memilih subbagian'}</option>
                    ${ch
                      ? ch[2]
                          .filter(x => partApplies(x[0]))
                          .map(
                            x =>
                              `<option value="${x[0]}" ${p.part === x[0] ? 'selected' : ''}>${e(x[1])}</option>`,
                          )
                          .join('')
                      : ''}
                  </select>
                  <div class="pk-select-arrow-v2">${I('down')}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="pk-divider-v2 pk-mb-only"></div>

          <!-- Bagian 2: Bahan pemeriksaan (Urutan Desktop vs Mobile diatur via CSS order) -->
          <div class="pk-section-v2 pk-section-materials">
            <div class="pk-section-head-v2 pk-mb-only">
              <h2 class="pk-section-title-v2">Tambahkan bahan pemeriksaan</h2>
              <p class="pk-section-desc-v2">Tambahkan bahan yang ingin ditinjau.</p>
            </div>

            <!-- Upload Block -->
            <div class="pk-upload-block">
              <div class="pk-dt-upload-head pk-dt-only">
                <h2 class="pk-dt-upload-heading">Unggah File untuk Diperiksa Alerin</h2>
                <p class="pk-dt-upload-sub">Format yang didukung: DOCX, PDF, TXT, M4A, MP3, JPG/JPEG, dan PNG (Maks. ${limit().mb} MB)</p>
              </div>
              <label class="upload-zone pk-upload-zone-v2" for="upload-periksa">
                <span class="pk-dt-upload-inline pk-dt-only">
                  <svg class="pk-dt-cloud-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                    <path d="M12 12v9"/>
                    <path d="m16 16-4-4-4 4"/>
                  </svg>
                  <span class="pk-dt-upload-text">Unggah dokumen, rekaman audio, atau gambar di sini</span>
                </span>
                <div class="pk-upload-icon-circle-v2 pk-mb-only">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#0070BA" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5.83333 13.3333C4.13372 13.3352 2.70485 12.0581 2.51676 10.3689C2.32867 8.67971 3.4416 7.11952 5.1 6.7475C4.61776 4.49845 6.0522 2.28099 8.30125 1.79875C10.5503 1.31651 12.7678 2.75095 13.25 5H13.3333C15.474 4.99785 17.268 6.61812 17.4831 8.74792C17.6982 10.8777 16.2645 12.824 14.1667 13.25M12.5 10.8333L10 8.33333M10 8.33333L7.5 10.8333M10 8.33333V18.3333"/>
                  </svg>
                </div>
                <strong class="pk-upload-title-v2 pk-mb-only">Unggah file di sini</strong>
                <small class="pk-upload-desc-v2 pk-mb-only">PDF, DOCX, atau TXT</small>
                <small class="pk-upload-cta-v2 pk-mb-only">Maks. ${limit().mb} MB</small>
                <input class="native-input" id="upload-periksa" type="file" data-file-context="periksa" accept=".docx,.pdf,.txt,.m4a,.mp3,.jpg,.jpeg,.png" multiple>
              </label>
              ${fileList('periksa')}
            </div>

            <!-- Title Field (Mobile only) -->
            <div class="field pk-field-v2 pk-title-field-wrap pk-mb-only">
              <div class="pk-label-row-v2">
                <label for="periksa-title" class="pk-label-v2">Judul penelitian <span class="pk-required-star-v2">*</span></label>
                <span class="pk-counter-v2" data-count="periksa-title">${titleLength}/220</span>
              </div>
              <textarea id="periksa-title" maxlength="220" data-periksa="title" class="pk-textarea-v2" placeholder="Tuliskan judul penelitianmu" rows="3">${e(p.title)}</textarea>
            </div>

            <!-- Main Text Field (Desktop & Mobile) -->
            <div class="field pk-field-v2 pk-text-field-wrap">
              <div class="pk-label-row-v2">
                <div class="pk-label-left-v2">
                  <label for="periksa-text" class="pk-label-v2">
                    <span class="pk-dt-only">Tambahkan teks untuk bahan pemeriksaan <span class="pk-dt-opt">(Opsional)</span></span>
                    <span class="pk-mb-only">Tulis progres skripsimu di sini<span class="pk-required-star-v2" data-periksa-req="star" ${hasPeriksaFile || titleOnly ? 'hidden' : ''}>*</span></span>
                  </label>
                  <span class="pk-optional-sub-v2 pk-mb-only" data-periksa-req="sub">${hasPeriksaFile || titleOnly ? '· Opsional' : '· Wajib jika tidak ada file'}</span>
                </div>
                <span class="pk-counter-v2 pk-dt-only" data-count="periksa-text" data-format="id">${textLength.toLocaleString('id-ID')}/20.000</span>
                <span class="pk-counter-v2 pk-mb-only" data-count="periksa-text">${textLength}/20000</span>
              </div>
              <textarea id="periksa-text" maxlength="20000" data-periksa="text" class="pk-textarea-v2" placeholder="${e(textPh)}" rows="4">${e(p.text)}</textarea>
            </div>

            <!-- Focus Field (Mobile only) -->
            <div class="field pk-field-v2 pk-focus-field-wrap pk-mb-only">
              <div class="pk-label-row-v2">
                <div class="pk-label-left-v2">
                  <label for="periksa-focus" class="pk-label-v2">Bagian yang menjadi fokus utama</label>
                  <span class="pk-optional-sub-v2">· Opsional</span>
                </div>
                <span class="pk-counter-v2" data-count="periksa-focus">${focusLength}/400</span>
              </div>
              <textarea id="periksa-focus" maxlength="400" data-periksa="focus" class="pk-textarea-v2" placeholder="Misalnya: kesesuaian instrumen dan variabel penelitian." rows="3">${e(p.focus)}</textarea>
            </div>
          </div>

          <!-- Desktop Bottom Output & Submit Row -->
          <div class="pk-dt-bottom-row pk-dt-only">
            <div class="pk-dt-output-col">
              <div class="pk-dt-output-label-row">
                <label for="periksa-output" class="pk-dt-output-label">Hasil Akhir Sesuai Kebutuhan</label>
                <button type="button" class="pk-dt-info-btn" data-action="pk-output-info" aria-label="Informasi pilihan hasil akhir" title="Pilih catatan saja atau sertakan file perbaikan dalam format DOCX atau PDF.">
                  ${I('info')}
                </button>
              </div>
              <div class="pk-select-wrap-v2">
                <select id="periksa-output" data-periksa="outputFormat" class="pk-select-v2 pk-dt-output-select">
                  <option value="docx" ${outFmt === 'docx' ? 'selected' : ''}>Catatan Hasil dengan file perbaikan (.docx)</option>
                  <option value="notes" ${outFmt === 'notes' ? 'selected' : ''}>Catatan Hasil saja</option>
                  <option value="pdf" ${outFmt === 'pdf' ? 'selected' : ''}>Catatan Hasil dengan file perbaikan (.pdf)</option>
                </select>
                <div class="pk-select-arrow-v2">${I('down')}</div>
              </div>
            </div>
            <div class="pk-dt-submit-col">
              <button type="button" class="btn primary pk-dt-submit-btn" data-action="run-periksa">Periksa &amp; Perbaiki</button>
            </div>
          </div>

          <!-- Mobile Actions & Disclaimer -->
          <div class="pk-actions-section-v2 pk-mb-only">
            <div class="pk-btn-wrap-v2">
              <button class="btn primary pk-submit-btn-v2" data-action="run-periksa">
                <span>Periksa Sekarang</span>
                ${I('arrow')}
              </button>
              ${last ? `<button class="btn text pk-last-btn-v2" data-action="nav:hasil-periksa">Buka Hasil Terakhir</button>` : ''}
            </div>

            <div class="pk-disclaimer-banner-v2">
              <div class="pk-disclaimer-icon-v2">${I('warning')}</div>
              <div class="pk-disclaimer-text-v2">Alerin Skripsi hanya menganalisis dan menemukan kesalahan, perbaikannya tetap kamu tulis sendiri.</div>
            </div>
          </div>
        </section>

        <!-- Right Guide Card (Desktop Only) -->
        <aside class="pk-guide-card pk-dt-only" aria-label="Cara Pakai Periksa & Revisi">
          <h2 class="pk-guide-title">Cara Pakai Periksa &amp; Revisi</h2>
          <ol class="pk-guide-steps">
            <li class="pk-guide-step">
              <span class="pk-guide-num" aria-hidden="true">1</span>
              <div class="pk-guide-copy">
                <strong>Pilih Bagian Skripsi</strong>
                <p>Tentukan bab atau subbab yang ingin dicek (Latar Belakang, Rumusan Masalah, dll.).</p>
              </div>
            </li>
            <li class="pk-guide-step">
              <span class="pk-guide-num" aria-hidden="true">2</span>
              <div class="pk-guide-copy">
                <strong>Isi Catatan atau Unggah File</strong>
                <p>Tulis catatan pemeriksaan, atau unggah dokumen, foto, maupun audio sebagai bahan cek.</p>
              </div>
            </li>
            <li class="pk-guide-step">
              <span class="pk-guide-num" aria-hidden="true">3</span>
              <div class="pk-guide-copy">
                <strong>Tentukan Bentuk Hasil</strong>
                <p>Pilih Hanya Catatan atau Catatan + File Perbaikan, lalu klik Periksa &amp; Perbaiki.</p>
              </div>
            </li>
          </ol>
        </aside>
      </div>
    </div>
  `;
}

if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    const ta = document.getElementById('periksa-text');
    if (ta) ta.placeholder = isPeriksaDesktop() ? DESKTOP_TEXT_PLACEHOLDER : MOBILE_TEXT_PLACEHOLDER;
  });
  document.addEventListener('input', ev => {
    const el = ev.target;
    const seekId = el?.dataset?.audioSeek;
    if (!seekId || !pkAudioEl || pkAudioId !== seekId || !pkAudioEl.duration) return;
    const pct = Number(el.value || 0) / 100;
    pkAudioEl.currentTime = pct * pkAudioEl.duration;
  });
}
async function readPeriksaFiles() {
  const res = [];
  let text = '';
  for (const f of S.files.filter(x => x.context === 'periksa')) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (['jpg', 'jpeg', 'png'].includes(ext)) {
      text += `\n[Lampiran gambar: ${f.name}]`;
      res.push({ name: f.name, ok: true, info: `Lampiran gambar · ${formatPkSize(f.size)}` });
      continue;
    }
    if (['mp3', 'm4a'].includes(ext)) {
      text += `\n[Rekaman audio arahan dosen: ${f.name}]`;
      res.push({ name: f.name, ok: true, info: `Rekaman audio · ${formatPkSize(f.size)}` });
      continue;
    }
    try {
      const blob = await fileStore('get', f.id);
      if (!blob) throw Error('Isi berkas tidak tersedia di peramban ini.');
      const file = new File([blob], f.name);
      const r = await extractDocument(file);
      const len = r.text.replace(/\s/g, '').length;
      if (len < 40) throw Error('Teks tidak terbaca. Berkas mungkin hasil pindai.');
      text += '\n' + r.text;
      res.push({
        name: f.name,
        ok: true,
        info: `${r.pages ? r.pages + ' halaman · ' : ''}${len.toLocaleString('id-ID')} karakter terbaca`,
      });
    } catch (err) {
      res.push({ name: f.name, ok: false, info: err.message || 'Format belum bisa dibaca.' });
    }
  }
  return { text, files: res };
}
/* Temuan berbasis kalimat (tahun data, klaim tanpa sumber) masuk ke subbagian tempat kalimat itu berada,
   bukan selalu ke Bab I · Latar Belakang. Urutan: subbagian yang dipilih → judul subbagian terdekat di atas
   kalimat (dalam bab yang dipilih) → subbagian pertama bab yang dipilih. */
function placeFindings(findings, text, p) {
  const flat = text.replace(/\s+/g, ' '),
    bab = /^\d+$/.test(p.chapter) ? +p.chapter : 0;
  const fits = id => PARTS[id] && partApplies(id) && (!bab || PARTS[id].chapter === bab);
  const first = bab ? CHAPTERS[bab - 1]?.[2].find(x => partApplies(x[0]))?.[0] || '' : '';
  for (const f of findings) {
    if (f.part !== 'background' || !String(f.location).startsWith('“…')) continue;
    if (p.part && fits(p.part)) {
      f.part = p.part;
      continue;
    }
    const at = flat.indexOf(f.location.replace(/^“…|…”$/g, ''));
    let best = -1,
      near = '';
    if (at >= 0)
      for (const [id, re] of Object.entries(SECTION_RE)) {
        if (!fits(id)) continue;
        for (const m of flat.matchAll(new RegExp(re.source, 'gi')))
          if (m.index <= at + 30 && m.index > best) {
            best = m.index;
            near = id;
          }
      }
    f.part = near || first || f.part;
  }
  return findings;
}
async function runPeriksa() {
  const p = periksaScope();
  clearErrors();
  const desktop = isPeriksaDesktop();
  p.title = ($('#periksa-title')?.value ?? p.title ?? '').trim();
  p.text = ($('#periksa-text')?.value ?? p.text ?? '').trim();
  p.focus = ($('#periksa-focus')?.value ?? p.focus ?? '').trim();
  if ($('#periksa-output')) p.outputFormat = $('#periksa-output').value || p.outputFormat || 'docx';
  const titleOnly = p.chapter === 'title',
    whole = p.chapter === 'all' || p.mode === 'prep',
    hasFile = S.files.some(f => f.context === 'periksa');
  let ok = true;
  if (!desktop) {
    if (!p.title) ok = fieldError('periksa-title', 'Kolom ini perlu diisi dulu.');
    else if (isAsal(p.title))
      ok = fieldError('periksa-title', 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
    if (!ok) $('#periksa-title')?.closest('details')?.setAttribute('open', '');
  } else if (!p.title) {
    p.title = S.title || 'Naskah Skripsi';
  }
  /* Semua cakupan selain Judul butuh bahan, termasuk kesiapan seminar dan sidang. */
  if (!titleOnly && !hasFile && p.text.length < 80) {
    ok = false;
    $('details.paste')?.setAttribute('open', '');
    fieldError(
      'periksa-text',
      p.text ? 'Teksnya terlalu pendek untuk diperiksa. Tulis minimal satu paragraf.' : 'Unggah file atau tulis teks bahan pemeriksaan terlebih dahulu.',
    );
  } else if (!titleOnly && p.text && isAsal(p.text.slice(0, 200))) {
    $('details.paste')?.setAttribute('open', '');
    ok = fieldError('periksa-text', 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
  }
  if (!ok) return focusFirstError();
  let kurang = null;
  await processing(
    [
      {
        title: 'Memeriksa kelengkapan bahan',
        subtitle: 'Mohon tunggu sebentar, Alerin sedang meninjau kesesuaian bahan penelitianmu.',
      },
      {
        title: 'Menganalisis alur dan struktur bab',
        subtitle: 'Mencocokkan keterkaitan antarbagian dan fokus pemeriksaan yang kamu pilih.',
      },
      {
        title: 'Mengidentifikasi bagian yang perlu diperbaiki',
        subtitle: 'Menandai ketidaksesuaian argumen, metode, dan kelengkapan penjelasan.',
      },
      {
        title: 'Menyusun hasil pemeriksaan',
        subtitle: 'Hampir selesai, menyiapkan ringkasan temuan untuk segera kamu tinjau.',
      },
    ],
    async () => {
    const read = titleOnly ? { text: '', files: [] } : await readPeriksaFiles();
    const text = (read.text + '\n' + (titleOnly ? '' : p.text)).trim();
    /* Naskah utuh yang terlalu pendek tidak dinilai: hasilnya akan tampak "siap" padahal belum terbaca. */
    const len = text.replace(/\s/g, '').length;
    if (whole && len < NASKAH_MIN) {
      kurang = { len, gagal: read.files.find(f => !f.ok) };
      return;
    }
    const prep = p.mode === 'prep' ? p.prep : '';
    const chapters =
      prep === 'sempro'
        ? proposalChapters()
        : prep === 'sidang' || p.chapter === 'all'
          ? CHAPTERS.map((c, i) => i + 1)
          : titleOnly
            ? []
            : [+p.chapter];
    const partName = p.mode === 'bab' && p.part && PARTS[p.part] ? PARTS[p.part].name : '';
    const scope =
      prep === 'sempro'
        ? 'Kesiapan seminar proposal'
        : prep === 'sidang'
          ? 'Kesiapan sidang skripsi'
          : titleOnly
            ? 'Judul penelitian'
            : p.chapter === 'all'
              ? 'Keseluruhan naskah'
              : (chapterOpts().find(x => x[0] === p.chapter) || ['', 'Bab ' + p.chapter])[1] + (partName ? ' · ' + partName : '');
    const findings = placeFindings(
      findIssues(text, {
        chapters: p.part && p.mode === 'bab' ? [] : chapters,
        title: p.title,
        titleOnly,
        prep,
        method: methodKind(),
      }),
      text,
      p,
    );
    /* Subbagian yang terbaca sudah tampil di Dasar Pemeriksaan, jadi tidak diulang sebagai "sudah kuat". */
    const strengths = findStrengths(text, { title: p.title, titleOnly }, findings).filter(([j]) => j !== 'Subbagian sudah terbaca');
    const sections = Object.entries(SECTION_RE)
      .filter(([id, re]) => re.test(text) && PARTS[id])
      .map(([id]) => PARTS[id].name);
    const r = {
      id: 'rv-' + Date.now().toString(36),
      date: new Date().toISOString(),
      mode: p.mode,
      prep,
      chapter: p.chapter,
      part: p.part,
      title: p.title,
      focus: p.focus,
      outputFormat: p.outputFormat || 'docx',
      scope,
      files: read.files,
      pasted: titleOnly ? 0 : p.text.length,
      sections,
      findings,
      strengths,
      textLen: text.length,
    };
    S.reviews = [r, ...(S.reviews || [])].slice(0, 12);
    S.activeReviewId = r.id;
    S.reviewReady = true;
    /* Pemeriksaan baru menjawab catatan "judul aktif berubah". */
    S.needsReview = false;
    if (p.title && !S.title) S.review.title = p.title;
    record('Pemeriksaan selesai', `${scope} · ${findings.length} hal perlu diperbaiki, ${strengths.length} sudah kuat`);
    synchronizeResearch();
    persist();
    go('hasil-periksa');
  });
  if (kurang) {
    closeModal(true);
    persist();
    $('details.paste')?.setAttribute('open', '');
    const label = chapterOpts().find(o => o[0] === p.chapter)?.[1] || 'Naskah utuh';
    fieldError(
      'periksa-text',
      `Naskah yang terbaca baru ${kurang.len.toLocaleString('id-ID')} karakter. ${label} perlu naskah utuh, minimal ${NASKAH_MIN.toLocaleString('id-ID')} karakter. Unggah naskah lengkap, atau pilih satu bab.` +
        (kurang.gagal ? ` Berkas ${kurang.gagal.name} gagal dibaca: ${kurang.gagal.info}` : ''),
    );
    focusFirstError();
  }
}

function periksaHistoryModal() {
  const list = S.reviews || [];
  const activeId = latestReview()?.id || '';
  const body = list.length
    ? `<div class="pk-history-list">${list
        .map(r => {
          const isCurrent = r.id === activeId;
          const findingsCount = (r.findings || []).length;
          const strengthsCount = (r.strengths || []).filter(([j]) => j !== 'Subbagian sudah terbaca').length;
          return `
            <div class="pk-history-item${isCurrent ? ' is-current' : ''}">
              <div class="pk-history-top">
                <span class="pill blue">${e(r.scope || 'Periksa Skripsi')}</span>
                ${isCurrent ? '<span class="pill green">Terakhir dibuka</span>' : ''}
              </div>
              <div class="pk-history-title">${e(r.title || 'Tanpa judul penelitian')}</div>
              <div class="pk-history-meta">
                <span>${e(localTime(r.date))} WIB</span>
                <span>·</span>
                <span>${findingsCount} temuan</span>
                <span>·</span>
                <span>${strengthsCount} poin kuat</span>
              </div>
              <div class="pk-history-actions">
                <button type="button" class="btn primary small" data-action="open-review-item:${e(r.id)}">Buka Hasil</button>
              </div>
            </div>
          `;
        })
        .join('')}</div>`
    : `<div class="pk-history-empty">
        <div class="pk-history-empty-ico">${I('history')}</div>
        <strong>Belum ada riwayat pemeriksaan</strong>
        <p>Jalankan <strong>Periksa Sekarang</strong> untuk menyimpan dan melihat riwayat pemeriksaan skripsimu di sini.</p>
      </div>`;

  modal('Riwayat Periksa Skripsi', body, B('Tutup', 'close-modal', 'soft'), true);
}

function stopPkAudio() {
  if (pkAudioEl) {
    pkAudioEl.pause();
    pkAudioEl = null;
  }
  if (pkAudioUrl) {
    URL.revokeObjectURL(pkAudioUrl);
    pkAudioUrl = '';
  }
  pkAudioId = '';
}

function updatePkAudioRowUI(fileId, playing, currSec, durSec) {
  const btn = document.querySelector(`[data-action="pk-audio-toggle:${fileId}"]`);
  if (btn) {
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-label', playing ? 'Jeda audio' : 'Putar audio');
    btn.innerHTML = playing
      ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
      : '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>';
  }
  const timeEl = document.querySelector(`[data-audio-curr="${fileId}"]`);
  if (timeEl && typeof currSec === 'number') timeEl.textContent = formatPkAudioSec(currSec);
  const rangeEl = document.querySelector(`[data-audio-seek="${fileId}"]`);
  if (rangeEl && typeof currSec === 'number' && typeof durSec === 'number' && durSec > 0) {
    rangeEl.value = String(Math.round((currSec / durSec) * 100));
  }
  const totalEl = document.querySelector(`[data-audio-total="${fileId}"]`);
  if (totalEl && typeof durSec === 'number' && durSec > 0) {
    totalEl.textContent = ` (${formatPkAudioSec(durSec)})`;
  }
}

Object.assign(ACTIONS, {
  'pk-output-info': () => {
    modal(
      'Bentuk Hasil Pemeriksaan',
      `<div class="pk-output-info-body">
        <p><strong>Catatan Hasil dengan file perbaikan (.docx / .pdf):</strong> Menampilkan daftar temuan beserta file naskah yang sudah dilengkapi saran perbaikan langsung.</p>
        <p><strong>Catatan Hasil saja:</strong> Menampilkan ringkasan temuan, poin kuat, dan arahan revisi per bagian tanpa mengunduh file perbaikan.</p>
      </div>`,
      B('Mengerti', 'close-modal', 'primary'),
    );
  },
  'pk-audio-toggle': async arg => {
    if (!arg) return;
    if (pkAudioId === arg && pkAudioEl) {
      if (pkAudioEl.paused) {
        try {
          await pkAudioEl.play();
          updatePkAudioRowUI(arg, true, pkAudioEl.currentTime, pkAudioEl.duration);
        } catch {
          toast('Gagal memutar audio.', 'error');
        }
      } else {
        pkAudioEl.pause();
        updatePkAudioRowUI(arg, false, pkAudioEl.currentTime, pkAudioEl.duration);
      }
      return;
    }
    const prevId = pkAudioId;
    stopPkAudio();
    if (prevId) updatePkAudioRowUI(prevId, false, 0);
    try {
      const blob = await fileStore('get', arg);
      if (!blob) {
        toast('Rekaman audio tidak tersedia di peramban ini.', 'error');
        return;
      }
      pkAudioUrl = URL.createObjectURL(blob);
      pkAudioEl = new Audio(pkAudioUrl);
      pkAudioId = arg;
      pkAudioEl.addEventListener('loadedmetadata', () => {
        if (!pkAudioEl) return;
        const meta = S.files.find(x => x.id === arg);
        if (meta && Number.isFinite(pkAudioEl.duration)) meta.duration = pkAudioEl.duration;
        updatePkAudioRowUI(arg, !pkAudioEl.paused, pkAudioEl.currentTime, pkAudioEl.duration);
      });
      pkAudioEl.addEventListener('timeupdate', () => {
        if (!pkAudioEl) return;
        updatePkAudioRowUI(arg, !pkAudioEl.paused, pkAudioEl.currentTime, pkAudioEl.duration);
      });
      pkAudioEl.addEventListener('ended', () => {
        updatePkAudioRowUI(arg, false, 0, pkAudioEl?.duration);
      });
      await pkAudioEl.play();
      updatePkAudioRowUI(arg, true, 0, pkAudioEl.duration);
    } catch {
      stopPkAudio();
      toast('Format audio belum dapat diputar langsung di peramban ini.', 'error');
    }
  },
  'open-periksa-history': () => {
    periksaHistoryModal();
  },
  'open-review-item': arg => {
    const match = (S.reviews || []).find(x => x.id === arg);
    if (!match) return;
    S.activeReviewId = match.id;
    S.reviewReady = true;
    persist();
    closeModal(true);
    go('hasil-periksa');
  },
  /* Dari notifikasi "Judul aktif berubah": periksa judul aktif yang baru. */
  'periksa-judul': () => {
    const p = ensurePeriksa();
    p.chapter = 'title';
    p.part = '';
    p.title = S.title || p.title;
    const notifId = 'title-review:' + (S.activeTitle?.id || S.title || 'current');
    if (!S.notificationReads) S.notificationReads = [];
    if (!S.notificationReads.includes(notifId)) S.notificationReads.push(notifId);
    persist();
    go('periksa');
  },
  'periksa-bab': arg => {
    const p = ensurePeriksa();
    p.chapter = arg;
    p.part = '';
    persist();
    go('periksa');
  },
  'run-periksa': async () => {
    await runPeriksa();
  },
  'periksa-ulang': () => {
    const r = latestReview(),
      p = periksaScope();
    if (r) {
      p.chapter = r.mode === 'prep' ? (r.prep === 'sidang' ? 'prep-sidang' : 'prep-sempro') : r.chapter || p.chapter;
      p.part = r.part || '';
    }
    persist();
    go('periksa');
    toast('Ganti berkas lama dengan naskah terbarumu, lalu periksa lagi.');
  },
});
