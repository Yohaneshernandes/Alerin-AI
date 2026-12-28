'use strict';
/* Halaman periksa. */
/* Satu pilihan cakupan (Revisi 18 November): Judul, satu bab mengikuti Susunan bab kampusmu di Konteks Skripsi,
   atau naskah utuh (keseluruhan, kesiapan seminar proposal, kesiapan sidang). Mode dan jenis kesiapan diturunkan
   dari pilihan ini, jadi data pemeriksaan tetap memakai mode, prep, dan chapter seperti sebelumnya. */
const NASKAH_MIN = 1500;
const PREP_SCOPE = { 'prep-sempro': 'sempro', 'prep-sidang': 'sidang' };
const chapterOpts = () => [
  ['1', 'Bab I · Pendahuluan'],
  ['2', 'Bab II · Tinjauan Pustaka'],
  ['3', 'Bab III · Metodologi'],
  ['4', 'Bab IV · Hasil & Pembahasan'],
  ['5', 'Bab V · Penutup'],
  ['proposal', 'Keseluruhan Proposal'],
  ['all', 'Keseluruhan naskah'],
];
const BAB1_PERIKSA_PARTS = new Set(['background', 'questions', 'objectives']);
const periksaChapterParts = ch =>
  !ch
    ? []
    : ch[0] === 'I'
      ? ch[2].filter(x => BAB1_PERIKSA_PARTS.has(x[0]) && partApplies(x[0]))
      : ch[2].filter(x => partApplies(x[0]));
/* Rapikan cakupan sebelum dipakai. Data lama dipindah aman ke pilihan yang aktif. */
function periksaScope() {
  const p = ensurePeriksa();
  if (!p.scopeV) {
    if (p.mode === 'prep') p.chapter = 'all';
    p.scopeV = 3;
  }
  if (!chapterOpts().some(o => o[0] === p.chapter)) {
    p.chapter = '1';
    p.part = '';
  }
  p.mode = 'bab';
  const ch = /^\d+$/.test(p.chapter) ? CHAPTERS[+p.chapter - 1] : null;
  if (p.part && !periksaChapterParts(ch).some(x => x[0] === p.part)) p.part = '';
  return p;
}
const DESKTOP_TEXT_PLACEHOLDER =
  'Contoh: Periksa apakah rumusan masalah sudah sesuai dengan tujuan penelitian. Jika ada arahan dosen, sertakan di sini.';

let pkAudioEl = null;
let pkAudioId = '';
let pkAudioUrl = '';

function resetPeriksaFormState() {
  stopPkAudio();
  if (typeof window !== 'undefined') window.pkProgresSuggest = null;
  S.periksa = {
    mode: 'bab',
    chapter: '1',
    part: '',
    prep: 'sempro',
    text: '',
    focus: '',
    title: S.title || '',
    outputFormat: 'txt',
    scopeV: 3,
  };
  S.files = (S.files || []).filter(f => f.context !== 'periksa');
  if (typeof document !== 'undefined') {
    const fileInput = document.getElementById('upload-periksa');
    if (fileInput) fileInput.value = '';
  }
}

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
              <button type="button" class="pk-dt-trash-btn" data-action="pk-file-del-confirm:${e(f.id)}" aria-label="Hapus ${e(f.name)}">${I('trash')}</button>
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
            <button type="button" class="pk-dt-preview-btn" data-action="pk-preview-file:${e(f.id)}">Lihat Preview</button>
            <button type="button" class="pk-dt-trash-btn" data-action="pk-file-del-confirm:${e(f.id)}" aria-label="Hapus ${e(f.name)}">${I('trash')}</button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="file-list pk-file-list" data-file-list="periksa">
      <div class="pk-dt-filelist-wrap">
        <div class="pk-dt-filelist-title">File Terunggah (${list.length} file):</div>
        <div class="pk-dt-filelist-card">${dtRows}</div>
      </div>
    </div>
  `;
}

function pkSuggestBannerHtml() {
  const sg = typeof window !== 'undefined' ? window.pkProgresSuggest : null;
  if (!sg) return '';
  const descHtml = sg.isCoverTask
    ? 'Kamu baru saja meninjau <strong>Penyusunan Judul &amp; Sampul</strong>, silakan periksa rancangan atau draf skripsimu dan temukan saran pengembangan dari Alerin.'
    : `Kamu baru saja mengerjakan <strong>${e(sg.scopeLabel || 'Bab I · Pendahuluan (Seluruh Bab I)')}</strong>, silakan periksa hasil skripsimu dan temukan saran pengembangan dari Alerin.`;
  return `
    <div class="pk-progres-suggest" role="status" aria-live="polite">
      <div class="pk-ps-ico" aria-hidden="true">${I('info')}</div>
      <div class="pk-ps-body">
        <div class="pk-ps-top">
          <span class="pk-ps-ico-inline" aria-hidden="true">${I('info')}</span>
          <span class="pk-ps-badge">${e(sg.badge || 'Saran Pemeriksaan')}</span>
          <span class="pk-ps-source">${e(sg.source || 'Dari Progres Aktif')}</span>
        </div>
        <p class="pk-ps-desc">${descHtml}</p>
      </div>
      <button type="button" class="pk-ps-close" data-action="pk-suggest-dismiss" aria-label="Tutup saran" title="Tutup">
        ${I('close')}
      </button>
    </div>
  `;
}

function periksaPage() {
  const p = periksaScope();
  const ch = /^\d+$/.test(p.chapter) ? CHAPTERS[+p.chapter - 1] : null;
  const textLength = String(p.text || '').length;

  return `
    <div class="pk-page-v2">
      <div class="pk-page-head-v2">
        <h1 class="pk-page-title-v2">Periksa Skripsi</h1>
        <p class="pk-page-desc-v2">Dapatkan hasil pemeriksaan dan <br class="pk-mb-only">perbaikan untuk skripsimu.</p>
      </div>

      ${typeof mulaiPedomanBannerHtml === 'function' ? mulaiPedomanBannerHtml() : ''}

      ${pkSuggestBannerHtml()}

      <div class="pk-dt-layout">
        <section class="card pk-card-v2">
          <!-- Bagian 1: Pilih Bagian Skripsi -->
          <div class="pk-section-v2">
            <div class="pk-section-head-v2">
              <h2 class="pk-section-title-v2">Pilih Bagian Skripsi</h2>
            </div>

            <div class="pk-dropdown-row-v2">
              <div class="field pk-field-v2">
                <label for="periksa-chapter" class="pk-label-v2">Bagian Utama</label>
                <div class="pk-select-wrap-v2">
                  <select id="periksa-chapter" data-periksa="chapter" class="pk-select-v2">
                    ${chapterOpts()
                      .map(([v, l]) => `<option value="${v}" ${p.chapter === v ? 'selected' : ''}>${e(l)}</option>`)
                      .join('')}
                  </select>
                  <div class="pk-select-arrow-v2">${I('down')}</div>
                </div>
              </div>

              <div class="field pk-field-v2">
                <div class="pk-label-row-v2">
                  <label for="periksa-part" class="pk-label-v2">Subbagian <span class="ml-opt-pill">Opsional</span></label>
                </div>
                <div class="pk-select-wrap-v2">
                  <select id="periksa-part" data-periksa="part" class="pk-select-v2" ${ch ? '' : 'disabled'}>
                    <option value="">${ch ? `Seluruh Bab ${ch[0]}` : 'Pilih bab untuk memilih subbagian'}</option>
                    ${periksaChapterParts(ch)
                      .map(x => `<option value="${x[0]}" ${p.part === x[0] ? 'selected' : ''}>${e(x[1])}</option>`)
                      .join('')}
                  </select>
                  <div class="pk-select-arrow-v2">${I('down')}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Bagian 2: Teks Bahan Pemeriksaan -->
          <div class="pk-section-v2 pk-section-materials">
            <div class="field pk-field-v2 pk-text-field-wrap">
              <div class="pk-label-row-v2">
                <div class="pk-label-left-v2 pk-text-label-left"><label for="periksa-text" class="pk-label-v2">Tambahkan Catatan Pemeriksaan</label><span class="pk-info-tip-wrap"><button type="button" class="pk-dt-info-btn pk-info-tip-btn" data-action="pk-text-info-toggle" aria-label="Informasi pengisian teks bahan pemeriksaan" aria-describedby="pk-text-tooltip" aria-expanded="false">${I('info')}</button><span id="pk-text-tooltip" class="pk-info-popover" role="tooltip">Wajib diisi jika kamu tidak melampirkan file untuk diperiksa.</span></span></div>
                <span class="pk-counter-v2 pk-dt-only" data-count="periksa-text" data-format="id">${textLength.toLocaleString('id-ID')}/20.000</span>
              </div>
              <div class="pk-textarea-box">
                <textarea id="periksa-text" maxlength="20000" data-periksa="text" class="pk-textarea-v2" placeholder="${e(DESKTOP_TEXT_PLACEHOLDER)}" rows="3">${e(p.text)}</textarea>
                <span class="pk-counter-v2 pk-textarea-inner-count pk-mb-only" data-count="periksa-text" data-format="id">${textLength.toLocaleString('id-ID')}/20.000</span>
              </div>
            </div>

            <!-- Upload File -->
            <div class="pk-upload-block">
              <div class="pk-dt-upload-head">
                <h2 class="pk-dt-upload-heading">Unggah File untuk Diperiksa Alerin</h2>
              </div>
              <label class="upload-zone pk-upload-zone-v2" for="upload-periksa">
                <span class="pk-dt-upload-inline pk-dt-only">
                  <svg class="pk-dt-cloud-ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                    <path d="M12 12v9"/>
                    <path d="m16 16-4-4-4 4"/>
                  </svg>
                  <span class="pk-dt-upload-text">Unggah dokumen, rekaman audio, atau gambar di sini</span>
                  <span class="pk-dt-upload-formats">DOCX, PDF, TXT, M4A, MP3, JPG/JPEG, dan PNG (Maks. ${limit().mb} MB)</span>
                </span>
                <span class="pk-mb-upload-stack pk-mb-only">
                  <svg class="pk-mb-cloud-ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#186DD8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                    <path d="M12 12v9"/>
                    <path d="m16 16-4-4-4 4"/>
                  </svg>
                  <span class="pk-mb-upload-title">Unggah dokumen, rekaman audio, atau gambar di sini</span>
                  <span class="pk-mb-upload-sub">DOCX, PDF, TXT, M4A, MP3, JPG/JPEG, dan PNG<br>(Maks. ${limit().mb} MB)</span>
                </span>
                <input class="native-input" id="upload-periksa" type="file" data-file-context="periksa" accept=".docx,.pdf,.txt,.m4a,.mp3,.jpg,.jpeg,.png" multiple>
              </label>
              ${fileList('periksa')}
              <div id="periksa-submit-err-slot" class="pk-submit-err-slot" aria-live="polite"></div>
            </div>
          </div>

          <!-- Tombol Aksi -->
          <div class="pk-dt-bottom-row" id="pk-submit-row">
            <div class="pk-dt-submit-col">
              <button type="button" class="btn primary pk-dt-submit-btn" data-action="run-periksa">Periksa &amp; Perbaiki</button>
            </div>
          </div>
        </section>

        <!-- Cara Pakai Periksa & Revisi -->
        <aside class="pk-guide-card" aria-label="Cara Pakai Periksa & Revisi">
          <h2 class="pk-guide-title">Cara Pakai Periksa &amp; Revisi</h2>
          <ol class="pk-guide-steps">
            <li class="pk-guide-step">
              <span class="pk-guide-num" aria-hidden="true">1</span>
              <div class="pk-guide-copy">
                <strong>Pilih Bagian Skripsi</strong>
                <p>Tentukan bab atau subbab yang ingin diperiksa dan diperbaiki.</p>
              </div>
            </li>
            <li class="pk-guide-step">
              <span class="pk-guide-num" aria-hidden="true">2</span>
              <div class="pk-guide-copy">
                <strong>Isi Catatan Pemeriksaan</strong>
                <p>Tulis catatan apa saja yang ingin diperbaiki atau revisinya.</p>
              </div>
            </li>
            <li class="pk-guide-step">
              <span class="pk-guide-num" aria-hidden="true">3</span>
              <div class="pk-guide-copy">
                <strong>Unggah File</strong>
                <p>Unggah dokumen, foto, maupun audio sebagai bahan pemeriksaan.</p>
              </div>
            </li>
          </ol>
        </aside>
      </div>
    </div>
  `;
}

if (typeof window !== 'undefined') {
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el?.id === 'periksa-text') {
      const slot = document.getElementById('periksa-submit-err-slot');
      if (slot) slot.innerHTML = '';
      el.closest('.pk-text-field-wrap')?.classList.remove('invalid');
      document.querySelector('.pk-upload-block')?.classList.remove('invalid');
    }
    const seekId = el?.dataset?.audioSeek;
    if (!seekId || !pkAudioEl || pkAudioId !== seekId || !pkAudioEl.duration) return;
    const pct = Number(el.value || 0) / 100;
    pkAudioEl.currentTime = pct * pkAudioEl.duration;
  });
  document.addEventListener('change', ev => {
    if (ev.target?.id === 'upload-periksa' && ev.target.files?.length) {
      const slot = document.getElementById('periksa-submit-err-slot');
      if (slot) slot.innerHTML = '';
      document.querySelector('.pk-text-field-wrap')?.classList.remove('invalid');
    }
  });
  document.addEventListener('click', ev => {
    if (!ev.target.closest('.pk-info-tip-wrap')) {
      document.querySelectorAll('.pk-info-tip-wrap.is-open').forEach(wrap => {
        wrap.classList.remove('is-open');
        wrap.querySelector('.pk-info-tip-btn')?.setAttribute('aria-expanded', 'false');
      });
    }
  });
}
function extractPeriksaDetectedParts(text) {
  const src = String(text || '');
  if (!src.trim()) return [];
  const matches = [];
  for (const ch of CHAPTERS) {
    for (const [id, name] of ch[2]) {
      if (!partApplies(id) || !SECTION_RE[id]) continue;
      const re = new RegExp(SECTION_RE[id].source, 'i');
      const m = re.exec(src);
      if (!m) continue;
      matches.push({ id, name: PARTS[id]?.name || name, index: m.index, bodyStart: m.index + m[0].length });
    }
  }
  matches.sort((a, b) => a.index - b.index);
  return matches.map((cur, idx) => {
    const nextStart = idx + 1 < matches.length ? matches[idx + 1].index : src.length;
    const sliceEnd = Math.min(nextStart, cur.bodyStart + 240);
    const excerpt = src
      .slice(cur.bodyStart, sliceEnd)
      .replace(/^[\s:.\-–—]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
    return { id: cur.id, name: cur.name, excerpt };
  });
}

async function readPeriksaFiles() {
  const res = [];
  let text = '';
  let docText = '';
  for (const f of S.files.filter(x => x.context === 'periksa')) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (['jpg', 'jpeg', 'png'].includes(ext)) {
      text += `\n[Lampiran gambar: ${f.name}]`;
      res.push({ name: f.name, ok: true, kind: 'image', info: `Lampiran gambar · ${formatPkSize(f.size)}` });
      continue;
    }
    if (['mp3', 'm4a'].includes(ext)) {
      text += `\n[Rekaman audio arahan dosen: ${f.name}]`;
      res.push({ name: f.name, ok: true, kind: 'audio', info: `Rekaman audio · ${formatPkSize(f.size)}` });
      continue;
    }
    try {
      const blob = await fileStore('get', f.id);
      if (!blob) throw Error('Isi berkas tidak tersedia di peramban ini.');
      const file = new File([blob], f.name);
      const r = await extractDocument(file);
      const len = r.text.replace(/\s/g, '').length;
      const minReadable = ext === 'pdf' ? 30 : 12;
      if (len < minReadable) throw Error('Teks tidak terbaca. Berkas mungkin hasil pindai.');
      text += '\n' + r.text;
      docText += '\n' + r.text;
      const flatEx = String(r.text || '').replace(/\s+/g, ' ').trim();
      const periodEx = flatEx.indexOf('.', 80);
      const excerpt = periodEx > 0 && periodEx <= 340 ? flatEx.slice(0, periodEx + 1) : flatEx.slice(0, 260);
      res.push({
        name: f.name,
        ok: true,
        kind: 'doc',
        excerpt,
        info: `${r.pages ? r.pages + ' halaman · ' : ''}${len.toLocaleString('id-ID')} karakter terbaca`,
      });
    } catch (err) {
      res.push({ name: f.name, ok: false, kind: 'doc', info: err.message || 'Format belum bisa dibaca.' });
    }
  }
  return { text, docText, files: res };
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
    if (f.part !== 'background' || !String(f.location).startsWith('“')) continue;
    if (p.part && fits(p.part)) {
      f.part = p.part;
      continue;
    }
    const at = flat.indexOf(f.location.replace(/^“…?|…?”$/g, ''));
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
  document.querySelector('.pk-upload-block')?.classList.remove('invalid');
  p.title = String(p.title || S.title || 'Naskah Skripsi').trim();
  p.text = ($('#periksa-text')?.value ?? p.text ?? '').trim();
  if ($('#periksa-output')) p.outputFormat = $('#periksa-output').value || p.outputFormat || 'docx';
  const titleOnly = p.chapter === 'title',
    whole = p.chapter === 'all' || p.chapter === 'proposal' || p.mode === 'prep',
    hasFile = S.files.some(f => f.context === 'periksa');
  let ok = true;
  /* Semua cakupan selain Judul butuh bahan, termasuk kesiapan seminar dan sidang. */
  if (!titleOnly && !hasFile && p.text.length < 80) {
    ok = false;
    if (!p.text) {
      const textWrap = document.querySelector('.pk-text-field-wrap');
      const uploadBlock = document.querySelector('.pk-upload-block');
      textWrap?.classList.add('invalid');
      uploadBlock?.classList.add('invalid');
      const errSlot = document.getElementById('periksa-submit-err-slot');
      if (errSlot) {
        errSlot.innerHTML = '<p class="field-error pk-submit-error" role="alert">Unggah file atau tulis teks bahan pemeriksaan terlebih dahulu.</p>';
      } else {
        fieldError('periksa-text', 'Unggah file atau tulis teks bahan pemeriksaan terlebih dahulu.');
      }
    } else {
      $('details.paste')?.setAttribute('open', '');
      fieldError('periksa-text', 'Teksnya terlalu pendek untuk diperiksa. Tulis minimal satu paragraf.');
    }
  } else if (!titleOnly && p.text && isAsal(p.text.slice(0, 200))) {
    $('details.paste')?.setAttribute('open', '');
    ok = fieldError('periksa-text', 'Isiannya belum bisa Alerin pahami. Coba tulis dengan kalimat biasa.');
  }
  if (!ok) {
    (document.getElementById('periksa-submit-err-slot')?.querySelector('.field-error') ||
      document.querySelector('.pk-text-field-wrap.invalid'))?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return false;
  }
  let kurang = null;
  await processing(
    null,
    async () => {
    const read = titleOnly ? { text: '', docText: '', files: [] } : await readPeriksaFiles();
    const text = (read.text + '\n' + (titleOnly ? '' : p.text)).trim();
    /* Naskah utuh yang terlalu pendek tidak dinilai: hasilnya akan tampak "siap" padahal belum terbaca. */
    const len = text.replace(/\s/g, '').length;
    if (whole && len < NASKAH_MIN) {
      kurang = { len, gagal: read.files.find(f => !f.ok) };
      return;
    }
    const prep = p.mode === 'prep' ? p.prep : '';
    const chapters =
      prep === 'sempro' || p.chapter === 'proposal'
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
            : p.chapter === 'proposal'
              ? 'Keseluruhan Proposal'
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
    const detectedParts = extractPeriksaDetectedParts(text);
    const sections = detectedParts.length
      ? detectedParts.map(x => x.name)
      : Object.entries(SECTION_RE)
          .filter(([id, re]) => re.test(text) && PARTS[id])
          .map(([id]) => PARTS[id].name);
    const rawDoc = String(read.docText || '').replace(/\s+/g, ' ').trim();
    const docPeriod = rawDoc.indexOf('.', 80);
    const docExcerpt =
      docPeriod > 0 && docPeriod <= 360
        ? rawDoc.slice(0, docPeriod + 1)
        : rawDoc.length <= 280
          ? rawDoc
          : rawDoc.slice(0, rawDoc.slice(0, 280).lastIndexOf(' ') > 140 ? rawDoc.slice(0, 280).lastIndexOf(' ') : 280);
    const citationCount = (text.match(/\([A-Z][^()]{1,60},? ?\d{4}[a-z]?\)|\[\d+\]/g) || []).length;
    const wordCount = text.split(/\s+/).filter(Boolean).length;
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
      noteText: titleOnly ? '' : p.text.slice(0, 1200),
      docExcerpt,
      docPreviewText: String(read.docText || '').trim().slice(0, 12000),
      detectedParts,
      citationCount,
      wordCount,
      methodDetected: typeof detectMethod === 'function' ? detectMethod(text) : 'Belum ditentukan',
      sections,
      findings,
      strengths,
      textLen: text.length,
    };
    S.reviews = [r, ...(S.reviews || [])].slice(0, 12);
    S.activeReviewId = r.id;
    S.reviewReady = true;
    S.hasilOpenedFromProgres = false;
    /* Pemeriksaan baru menjawab catatan "judul aktif berubah". */
    S.needsReview = false;
    if (p.title && !S.title) S.review.title = p.title;
    if (typeof recordHistoryEntry === 'function') {
      const chMatch = /^\d+$/.test(String(r.chapter || '')) ? CHAPTERS[+r.chapter - 1] : null;
      const scopeShort = chMatch ? `Bab ${chMatch[0]}` : scope;
      const focusClean = String(r.focus || '').replace(/\s+/g, ' ').trim();
      const focusSuffix = focusClean
        ? focusClean.slice(0, 48) + (focusClean.length > 48 ? '…' : '')
        : r.noteText
          ? 'Arahan Dosen'
          : 'Kelengkapan Draf';
      const fileNames = (r.files || []).map(f => f.name).filter(Boolean);
      const sourceTextParts = [];
      if (r.noteText || r.pasted) sourceTextParts.push('draf');
      if (fileNames.length) sourceTextParts.push(`${fileNames.length} file terunggah`);
      const leftItems = [];
      const rightItems = [];
      if (findings.length) {
        findings.slice(0, 6).forEach((f, idx) => {
          const areaLabel = PARTS[f.part]?.name || f.location || `Bagian ${idx + 1}`;
          leftItems.push({
            heading: `${idx + 1}. ${areaLabel}`,
            text: f.why || f.title || 'Temuan perlu ditinjau ulang.',
          });
          rightItems.push({
            heading: `${idx + 1}. ${areaLabel}`,
            text: f.fix || 'Sesuaikan bagian ini agar selaras dengan rumusan masalah dan pedoman skripsi.',
          });
        });
      } else {
        leftItems.push({
          heading: '1. Catatan / Bahan Pemeriksaan',
          text: r.noteText || r.docExcerpt || `Draf ${scope} telah diperiksa.`,
        });
        rightItems.push({
          heading: '1. Saran Perbaikan Alerin',
          text: strengths.length
            ? `Bagian utama sudah baik (${strengths[0]?.[0] || 'struktur konsisten'}). Pastikan sitasi dan format penulisan sesuai pedoman skripsi.`
            : 'Periksa kembali sitasi, konsistensi istilah, dan alur pembahasan sebelum konsultasi dosen.',
        });
      }
      recordHistoryEntry({
        category: 'periksa',
        rwType: 'periksa-hasil',
        title: `Pemeriksaan ${scopeShort}: ${focusSuffix}`,
        detail: `${findings.length} temuan dari ${sourceTextParts.join(' dan ') || scope}`,
        downloadable: true,
        researchTitle: r.title || S.title || S.draft?.topic || 'Pemeriksaan Skripsi',
        sources: fileNames,
        layout: 'compare',
        leftColTitle: 'Masukan / Arahan Dosen',
        leftColItems: leftItems,
        rightColTitle: 'Saran Perbaikan (Saran Alerin)',
        rightColItems: rightItems,
      });
    }
    synchronizeResearch();
    resetPeriksaFormState();
    persist();
    go('hasil-periksa');
    },
    '',
    {
      variant: 'periksa',
      mainTitle: 'Menyusun Hasil Pemeriksaan dan Perbaikan',
      steps: [
        { label: 'Membaca Naskah', until: 25 },
        { label: 'Mengoreksi Kesalahan', until: 50 },
        { label: 'Menyusun Temuan', until: 88 },
        { label: 'Menyiapkan Perbaikan', until: 100 },
      ],
    },
  );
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

function formatPkHistoryDate(iso) {
  const lt = localTime(iso);
  return lt ? `${lt} WIB` : '-';
}

function periksaHistoryModal() {
  const list = S.reviews || [];
  const docSvg =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>';
  const body = list.length
    ? `<div class="pk-history-list">${list
        .map(r => {
          return `
            <div class="pk-history-row">
              <div class="pk-history-left">
                <span class="pk-history-ico-circle" aria-hidden="true">${docSvg}</span>
                <div class="pk-history-copy">
                  <div class="pk-history-title">${e(r.scope || r.title || 'Periksa Skripsi')}</div>
                  <div class="pk-history-meta">${e(formatPkHistoryDate(r.date))}</div>
                </div>
              </div>
              <button type="button" class="btn primary pk-history-open-btn" data-action="open-review-item:${e(r.id)}">Buka Hasil</button>
            </div>
          `;
        })
        .join('')}</div>`
    : `<div class="pk-history-empty">
        <div class="pk-history-empty-ico">${I('history')}</div>
        <strong>Belum ada riwayat pemeriksaan</strong>
        <p>Yuk, periksa skripsimu sekarang dan dapatkan hasil perbaikan yang lebih sesuai.</p>
      </div>`;

  modal(
    'Riwayat Periksa Skripsi',
    body,
    '<button type="button" class="pk-history-close-btn" data-action="close-modal">Tutup</button>',
    'pk-history-modal',
  );
}

function pkDeleteFileConfirmModal(id) {
  const f = (S.files || []).find(x => x.id === id);
  if (!f) return;
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  const body = `
    <div class="pk-del-confirm-body">
      <div class="pk-del-file-chip">
        ${pkFileBadgeSvg(ext)}
        <div class="pk-del-file-meta">
          <strong>${e(f.name)}</strong>
          <span>${formatPkSize(f.size)}</span>
        </div>
      </div>
      <p class="pk-del-confirm-desc">Apakah kamu yakin ingin menghapus file ini dari daftar unggahan? Tindakan ini tidak dapat dibatalkan.</p>
    </div>
  `;
  const foot = `
    <button type="button" class="pk-del-btn-cancel" data-action="close-modal">Batal</button>
    <button type="button" class="pk-del-btn-confirm" data-action="pk-file-del-exec:${e(f.id)}">Hapus</button>
  `;
  modal('Hapus File?', body, foot, 'pk-file-del-modal');
}

async function pkPreviewUploadedFile(id) {
  const f = (S.files || []).find(x => x.id === id);
  if (!f) return;
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  /* Buka jendela baru sinkron di dalam gestur klik agar tidak diblokir popup blocker (Desktop & Mobile). */
  const previewWin = window.open('', '_blank');
  if (previewWin && !previewWin.closed && ext === 'docx') {
    previewWin.document.write(
      '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Memuat Preview...</title><style>body{margin:0;font-family:Inter,system-ui,sans-serif;background:#f8fafc;color:#475569;display:grid;place-items:center;min-height:100vh}</style></head><body>Menyiapkan preview dokumen...</body></html>',
    );
    previewWin.document.close();
  }
  try {
    const blob = await fileStore('get', id);
    if (!blob) {
      if (previewWin && !previewWin.closed) previewWin.close();
      toast('Isi berkas tidak tersedia di peramban ini. Unggah ulang berkasnya.', 'error');
      return;
    }
    const mimeMap = {
      pdf: 'application/pdf',
      txt: 'text/plain;charset=utf-8',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      mp3: 'audio/mpeg',
      m4a: 'audio/mp4',
    };
    const typedBlob =
      ext === 'txt' || !blob.type
        ? new Blob([blob], { type: mimeMap[ext] || blob.type || 'application/octet-stream' })
        : blob;
    const url = URL.createObjectURL(typedBlob);
    if (ext === 'docx') {
      try {
        const doc = await extractDocument({
          name: f.name,
          arrayBuffer: () => blob.arrayBuffer(),
          text: () => blob.text(),
        });
        const text = (doc?.text || '').trim();
        if (previewWin && !previewWin.closed && text) {
          const paragraphs = text
            .split(/\n{2,}/)
            .map(p => `<p>${e(p).replace(/\n/g, '<br>')}</p>`)
            .join('');
          previewWin.document.open();
          previewWin.document.write(
            `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(f.name)}</title><style>body{margin:0;background:#f1f5f9;color:#0f172a;font-family:Inter,system-ui,-apple-system,sans-serif}.bar{position:sticky;top:0;background:#ffffff;border-bottom:1px solid #e2e8f0;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}.bar strong{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bar a{display:inline-flex;align-items:center;padding:8px 14px;border-radius:8px;background:#186dd8;color:#fff;text-decoration:none;font-size:13px;font-weight:600;white-space:nowrap}.page{max-width:800px;margin:24px auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:32px;box-shadow:0 2px 8px rgba(15,23,42,.05);line-height:1.75;font-size:14.5px;white-space:normal}.page p{margin:0 0 14px}@media(max-width:640px){.page{margin:12px;padding:20px}}</style></head><body><div class="bar"><strong>${e(f.name)}</strong><a href="${url}" download="${e(f.name)}">Unduh berkas</a></div><article class="page">${paragraphs}</article></body></html>`,
          );
          previewWin.document.close();
          try {
            previewWin.opener = null;
          } catch {}
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          return;
        }
      } catch {
        /* fallback ke unduhan langsung bila pembacaan DOCX gagal */
      }
      if (previewWin && !previewWin.closed) previewWin.close();
      const a = document.createElement('a');
      a.href = url;
      a.download = f.name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return;
    }
    if (previewWin && !previewWin.closed) {
      previewWin.location.replace(url);
      try {
        previewWin.opener = null;
      } catch {}
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.append(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    if (previewWin && !previewWin.closed) previewWin.close();
    toast('Berkas belum dapat dibuka. Coba unggah ulang.', 'error');
  }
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
  'pk-text-info-toggle': (_arg, btn) => {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    const wrap = btn?.closest('.pk-info-tip-wrap');
    if (!wrap) return;
    const next = !wrap.classList.contains('is-open');
    wrap.classList.toggle('is-open', next);
    btn.setAttribute('aria-expanded', next ? 'true' : 'false');
  },
  'pk-output-info': () => {
    modal(
      'Bentuk Hasil Pemeriksaan',
      `<ul class="pk-output-info-list">
        <li class="pk-output-info-item">
          <span class="pk-output-info-dot" aria-hidden="true"></span>
          <div class="pk-output-info-copy">
            <strong>Catatan hasil saja (.TXT)</strong>
            <p>Menampilkan ringkasan temuan dan catatan perbaikan beserta file catatan berformat .TXT.</p>
          </div>
        </li>
        <li class="pk-output-info-item">
          <span class="pk-output-info-dot" aria-hidden="true"></span>
          <div class="pk-output-info-copy">
            <strong>Catatan hasil dengan file perbaikan (.DOCX atau .PDF)</strong>
            <p>Menampilkan hasil pemeriksaan dan perbaikan beserta file naskah perbaikan (.DOCX atau .PDF).</p>
          </div>
        </li>
      </ul>`,
      `<button type="button" class="btn primary pk-output-info-ok" data-action="close-modal">Mengerti</button>`,
      'pk-output-info-modal',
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
  'pk-preview-file': async arg => {
    await pkPreviewUploadedFile(arg);
  },
  'pk-file-del-confirm': arg => {
    pkDeleteFileConfirmModal(arg);
  },
  'pk-file-del-exec': arg => {
    const f = (S.files || []).find(x => x.id === arg);
    if (!f) {
      closeModal(true);
      return;
    }
    if (pkAudioId === arg) stopPkAudio();
    S.files = (S.files || []).filter(x => x.id !== arg);
    persist();
    refreshFileLists(f.context);
    closeModal(true);
    toast('File berhasil dihapus dari daftar.');
  },
  'open-review-item': arg => {
    const [revId, source] = String(arg || '').split('|');
    const match = (S.reviews || []).find(x => x.id === revId);
    if (!match) return;
    S.activeReviewId = match.id;
    S.reviewReady = true;
    S.hasilOpenedFromProgres = source === 'progres' || route === 'progres';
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
  'pk-suggest-dismiss': () => {
    if (typeof window !== 'undefined') window.pkProgresSuggest = null;
    render();
  },
  'run-periksa': async () => {
    await runPeriksa();
  },
  'periksa-back-fresh': () => {
    resetPeriksaFormState();
    persist();
    go('periksa');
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
