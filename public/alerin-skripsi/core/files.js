'use strict';
/* Berkas: simpan di peramban, baca isi dokumen, unggah, dan unduh. */
let dbPromise;
function fileDB() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('alerin-skripsi-claude-attachments-v1', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return dbPromise;
}
async function fileStore(operation, id, file) {
  const db = await fileDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', operation === 'get' ? 'readonly' : 'readwrite'),
      store = tx.objectStore('files');
    const request = operation === 'get' ? store.get(id) : operation === 'put' ? store.put(file, id) : store.delete(id);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error);
  });
}
const scriptLoads = {};
/* Muat pustaka pihak ketiga hanya saat dibutuhkan, sekali saja. */
function loadScript(src) {
  scriptLoads[src] ??= new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = () => {
      delete scriptLoads[src];
      reject(Error('Pustaka pembaca berkas gagal dimuat. Periksa koneksi, lalu coba lagi.'));
    };
    document.head.appendChild(el);
  });
  return scriptLoads[src];
}
async function extractDocument(file, opts = {}) {
  const ext = file.name?.split('.').pop()?.toLowerCase();
  if (ext === 'txt') return { text: await file.text(), pages: null };
  if (ext === 'docx') {
    await loadScript('vendor/jszip.js');
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const xml = await zip.file('word/document.xml')?.async('string');
    if (!xml) throw Error('Dokumen Word tidak memiliki teks yang dapat dibaca.');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return {
      text: [...doc.getElementsByTagNameNS('*', 'p')]
        .map(p => [...p.getElementsByTagNameNS('*', 't')].map(t => t.textContent).join(''))
        .join('\n'),
      pages: null,
    };
  }
  if (ext === 'pdf') {
    const pdfjs = await import(new URL('vendor/pdf.mjs', document.baseURI).href);
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.mjs', document.baseURI).href;
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false })
      .promise;
    const maxLimit = Number(opts?.maxPages) > 0 ? Number(opts.maxPages) : 100;
    const maxPages = Math.min(pdf.numPages, maxLimit);
    const pageNums = Array.from({ length: maxPages }, (_, i) => i + 1);
    const chunkSize = 12;
    const pages = [];
    for (let i = 0; i < pageNums.length; i += chunkSize) {
      const chunk = pageNums.slice(i, i + chunkSize);
      const chunkTexts = await Promise.all(
        chunk.map(async n => {
          const page = await pdf.getPage(n);
          const content = await page.getTextContent();
          let text = '',
            lastY = null;
          for (const item of content.items) {
            if (!('str' in item)) continue;
            const y = item.transform[5];
            if (lastY !== null && Math.abs(y - lastY) > 3) text += '\n';
            else if (text && !text.endsWith('\n')) text += ' ';
            text += item.str;
            if (item.hasEOL) text += '\n';
            lastY = y;
          }
          return text;
        })
      );
      pages.push(...chunkTexts);
    }
    return { text: pages.join('\n\n'), pages: pdf.numPages };
  }
  throw Error('Gunakan naskah PDF, DOCX, atau daftar pustaka TXT.');
}
let downloadsNS;
async function saveFile(filename, data, type = 'text/plain;charset=utf-8') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  try {
    if (window.claude && typeof window.claude.use === 'function') {
      if (downloadsNS === undefined) downloadsNS = await window.claude.use('downloads');
      if (downloadsNS) {
        await downloadsNS.save({ filename, data: blob });
        toast(`${filename} siap disimpan.`);
        return true;
      }
    }
  } catch (err) {
    if (err?.code === 'declined') {
      toast('Unduhan dibatalkan.');
      return false;
    }
    if (err?.code === 'rate_limited') {
      toast('Jendela unduhan sebelumnya masih terbuka. Coba lagi sebentar.', 'error');
      return false;
    }
    if (err?.code && !['unavailable', 'not_granted', 'capability_disabled', 'capability_removed'].includes(err.code)) {
      toast('Berkas belum dapat diunduh. Coba lagi.', 'error');
      return false;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
  return true;
}
function download(name, content, type = 'text/plain;charset=utf-8') {
  return saveFile(name, content, type);
}
const UPLOAD_RULES = {
  periksa: ['docx', 'pdf', 'txt', 'm4a', 'mp3', 'jpg', 'jpeg', 'png'],
  'home-draft': ['pdf', 'docx'],
  'home-naskah': ['pdf', 'docx'],
  revisi6: ['pdf', 'docx', 'jpg', 'jpeg', 'png', 'mp3', 'm4a'],
};
const uploadAllowed = ctx =>
  UPLOAD_RULES[ctx] || (ctx.startsWith('task-') ? ['pdf', 'docx', 'jpg', 'jpeg', 'png'] : ['pdf', 'docx']);

const ACADEMIC_NAME_RE =
  /\b(skripsi|tesis|disertasi|tugas akhir|proposal|sempro|seminar|sidang|munaqosyah|yudisium|revisi|catatan\s*(?:dosen|revisi|bimbingan|skripsi|bab|seminar|sidang|perbaikan)|dosen|pembimbing|penguji|dospem|bimbingan|konsultasi|bab\s*(?:i|ii|iii|iv|v|1|2|3|4|5)|naskah|draft|draf|penelitian|riset|jurnal|artikel|kuesioner|angket|pedoman|panduan|abstrak|daftar pustaka|latar belakang|rumusan|tinjauan|metodologi|metode|kerangka|hipotesis|spss|smartpls|amos|nvivo|diagram|flowchart|erd|uml|use\s*case|tabel|grafik|chart|output\s*(?:spss|smartpls|amos|uji|penelitian|hasil|analisis)|lampiran|karya ilmiah|thesis|dissertation|chapter|manuscript|advisor|supervisor|feedback)\b/i;

const NON_ACADEMIC_NAME_RE =
  /\b(selfie|swafoto|meme|wallpaper|avatar|profile pic|dp wa|kucing|anjing|hewan|pet|liburan|holiday|wisata|pantai|gunung|wedding|nikah|ulang tahun|ultah|makanan|minuman|kuliner|resep|nasi goreng|bakso|anime|manga|komik|comic|mobile legends|mlbb|pubg|valorant|genshin|lirik|lyrics|lagu|song|musik|music|karaoke|remix|dj|ost|soundtrack|ringtone|nada dering|tiktok|reels|drakor|brosur|katalog|promo|diskon|lowongan|loker|cv|resume|curriculum vitae|lamaran kerja|invoice|faktur|struk|nota|kwitansi|kuitansi|receipt|billing|tagihan|resi|tiket|boarding pass|mutasi|rekening|slip gaji|qris|bukti bayar|bukti transfer|ktp|npwp|sim|paspor|passport|kartu keluarga|akte|akta|stiker|sticker)\b/i;

const NON_ACADEMIC_AUDIO_NAME_RE =
  /\b(lagu|song|musik|music|karaoke|remix|dj|ost|soundtrack|ringtone|nada dering|album|spotify|tiktok|podcast|cover|instrumental|beat|mashup)\b/i;

const ACADEMIC_DOC_GROUPS = [
  /\b(skripsi|tesis|disertasi|tugas akhir|karya ilmiah|sempro|seminar proposal|sidang|munaqosyah|yudisium|thesis|dissertation)\b/i,
  /\b(bab\s*(?:i|ii|iii|iv|v|1|2|3|4|5)|pendahuluan|penutup|daftar pustaka|daftar isi|abstrak|abstract|chapter)\b/i,
  /\b(latar belakang|rumusan masalah|identifikasi masalah|batasan masalah|ruang lingkup|tujuan penelitian|manfaat penelitian|introduction)\b/i,
  /\b(tinjauan pustaka|landasan teori|kajian teori|kajian pustaka|penelitian terdahulu|kerangka berpikir|kerangka pemikiran|kerangka konseptual|hipotesis|literature review)\b/i,
  /\b(metode penelitian|metodologi|desain penelitian|jenis penelitian|pendekatan penelitian|lokasi penelitian|populasi|sampel|responden|informan|subjek penelitian|objek penelitian|variabel|definisi operasional|methodology)\b/i,
  /\b(instrumen|kuesioner|angket|wawancara|observasi|triangulasi|validitas|reliabilitas|regresi|korelasi|signifikansi|teknik analisis|analisis data|spss|smartpls|statistik)\b/i,
  /\b(hasil penelitian|pembahasan|kesimpulan|simpulan|implikasi|keterbatasan|saran|conclusion|references|findings)\b/i,
  /\b(dosen|pembimbing|penguji|dospem|bimbingan|konsultasi|revisi|catatan|arahan|koreksi|masukan|perbaikan|acc|paraf|advisor|supervisor|revision|feedback)\b/i,
  /\b(perbaiki|tambahkan|lengkapi|sesuaikan|ubah|ganti|hapus|perjelas|rapikan|kurangi|jabarkan|kutipan|sitasi|parafrase|referensi|plagiasi|turnitin|clarify)\b/i,
  /\b(penelitian|peneliti|riset|research|jurnal|teori|fenomena|analisis|pengaruh|hubungan|efektivitas|implementasi|universitas|fakultas|program studi|prodi|mahasiswa)\b/i,
  /(?:\([A-Za-zÀ-ÿ][^()]{1,40},?\s*(?:19|20)\d{2}[a-z]?\)|[A-Z][A-Za-zÀ-ÿ'`.-]{1,25}\s*\((?:19|20)\d{2}[a-z]?\)|\[\d{1,3}\]|\bet\s+al\.?|10\.\d{4,9}\/|\bissn\b|\bvol\.?\s*\d+)/i,
];

const NON_ACADEMIC_DOC_STRONG_GROUPS = [
  /\b(faktur pajak|invoice|struk belanja|total pembayaran|total bayar|subtotal|grand total|virtual account|kode bayar|terima kasih telah berbelanja|no\.?\s*resi)\b/i,
  /\b(curriculum vitae|riwayat hidup|pengalaman kerja|lamaran kerja|lowongan pekerjaan|keahlian teknis)\b/i,
  /\b(resep masakan|bahan[\s-]+bahan\s*:|bumbu halus|cara membuat\s*:|tumis bumbu|panaskan minyak|aduk rata)\b/i,
  /(\[verse\s*\d*\]|\[chorus\]|lirik lagu|\breff\s*:|gratis ongkir|kode promo|beli sekarang|diskon hingga)/i,
  /\b(kartu tanda penduduk|nik\s*:|tempat\/tgl lahir|surat izin mengemudi|boarding pass|kode booking)\b/i,
];

function normalizeFileTitle(name) {
  return String(name || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function verifyFileSignature(bytes, ext) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (!u8.length) return false;
  if (ext === 'pdf') {
    const head = Math.min(u8.length, 1024);
    for (let i = 0; i <= head - 5; i++) {
      if (u8[i] === 0x25 && u8[i + 1] === 0x50 && u8[i + 2] === 0x44 && u8[i + 3] === 0x46 && u8[i + 4] === 0x2d) {
        return true;
      }
    }
    return false;
  }
  if (ext === 'docx') {
    return u8.length >= 4 && u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 0x03 && u8[3] === 0x04;
  }
  if (ext === 'txt') {
    const scanLen = Math.min(u8.length, 4096);
    let ctrl = 0;
    for (let i = 0; i < scanLen; i++) {
      const b = u8[i];
      if (b === 0x00) return false;
      if ((b < 0x09 || (b > 0x0d && b < 0x20)) && b !== 0x1b) ctrl++;
    }
    if (ctrl / scanLen > 0.05) return false;
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(u8.slice(0, 8192));
    const bad = (decoded.match(/\uFFFD/g) || []).length;
    return bad / Math.max(1, decoded.length) < 0.05;
  }
  if (ext === 'jpg' || ext === 'jpeg') {
    return u8.length >= 3 && u8[0] === 0xff && u8[1] === 0xd8 && u8[2] === 0xff;
  }
  if (ext === 'png') {
    return (
      u8.length >= 8 &&
      u8[0] === 0x89 &&
      u8[1] === 0x50 &&
      u8[2] === 0x4e &&
      u8[3] === 0x47 &&
      u8[4] === 0x0d &&
      u8[5] === 0x0a &&
      u8[6] === 0x1a &&
      u8[7] === 0x0a
    );
  }
  if (ext === 'mp3') {
    if (u8.length >= 3 && u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33) return true;
    const scanLen = Math.min(u8.length - 1, 4096);
    for (let i = 0; i < scanLen; i++) {
      if (u8[i] === 0xff && (u8[i + 1] & 0xe0) === 0xe0 && (u8[i + 1] & 0x06) !== 0x00) return true;
    }
    return false;
  }
  if (ext === 'm4a') {
    const head = Math.min(u8.length, 32);
    for (let i = 4; i <= head - 4; i++) {
      if (u8[i] === 0x66 && u8[i + 1] === 0x74 && u8[i + 2] === 0x79 && u8[i + 3] === 0x70) return true;
    }
    return false;
  }
  return false;
}

function isRelevantAcademicText(rawText, fileName) {
  const cleanTitle = normalizeFileTitle(fileName);
  const text = String(rawText || '').replace(/\s+/g, ' ').trim();
  const sample = text.slice(0, 200);
  if (/\blorem ipsum dolor sit amet\b/i.test(text)) return false;
  if (typeof isAsal === 'function' && sample.replace(/\s/g, '').length >= 12) {
    const lowerSample = sample.toLowerCase();
    const compact = lowerSample.replace(/[^a-z]/g, '');
    if (
      /^(.)\1+$/.test(compact) ||
      (compact.length >= 8 && !/[aiueo]/.test(compact)) ||
      /(asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert|erty|rtyu|tyui|yuio|uiop|zxcv|xcvb|cvbn|vbnm){2,}/.test(compact)
    ) {
      return false;
    }
  }
  let textHits = 0;
  for (const re of ACADEMIC_DOC_GROUPS) {
    if (re.test(text)) textHits++;
  }
  const hasAcademicName = ACADEMIC_NAME_RE.test(cleanTitle);
  let strongNonAcademic = 0;
  for (const re of NON_ACADEMIC_DOC_STRONG_GROUPS) {
    if (re.test(text)) strongNonAcademic++;
  }
  const hasNonAcademicName = NON_ACADEMIC_NAME_RE.test(cleanTitle) && !hasAcademicName;
  if (textHits === 0) return false;
  if (strongNonAcademic >= 1 && textHits <= 1) return false;
  if (strongNonAcademic >= 2 && textHits < 3) return false;
  if (hasNonAcademicName && textHits < 2) return false;
  return true;
}

async function validateUploadedImage(file, fileName) {
  const cleanTitle = normalizeFileTitle(fileName);
  const hasAcademicName = ACADEMIC_NAME_RE.test(cleanTitle);
  const hasNonAcademicName = NON_ACADEMIC_NAME_RE.test(cleanTitle);
  if (hasNonAcademicName && !hasAcademicName) return false;

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(Error('Gambar tidak dapat dimuat.'));
      el.src = url;
    });
    const nw = img.naturalWidth || img.width || 0;
    const nh = img.naturalHeight || img.height || 0;
    if (nw < 80 || nh < 80) return false;

    const maxSide = 200;
    const scale = Math.min(1, maxSide / Math.max(nw, nh));
    const w = Math.max(16, Math.round(nw * scale));
    const h = Math.max(16, Math.round(nh * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return hasAcademicName;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    let total = 0;
    let neutral = 0;
    let lightPaper = 0;
    let darkUi = 0;
    let vivid = 0;
    let flat = 0;
    let edges = 0;
    let strongEdges = 0;
    const lumGrid = new Float32Array(w * h);

    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      lumGrid[p] = lum;
      total++;
      if (chroma <= 35) neutral++;
      if (lum >= 135 && chroma <= 50) lightPaper++;
      if (lum <= 65 && chroma <= 42) darkUi++;
      if (chroma > 48) vivid++;
    }

    let gradTotal = 0;
    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < w - 1; x++) {
        const idx = y * w + x;
        const c = lumGrid[idx];
        const grad = Math.max(Math.abs(c - lumGrid[idx + 1]), Math.abs(c - lumGrid[idx + w]));
        gradTotal++;
        if (grad <= 6) flat++;
        if (grad >= 22) edges++;
        if (grad >= 40) strongEdges++;
      }
    }

    const edgeRatio = edges / Math.max(1, gradTotal);
    const strongEdgeRatio = strongEdges / Math.max(1, gradTotal);
    const flatRatio = flat / Math.max(1, gradTotal);
    const neutralRatio = neutral / Math.max(1, total);
    const lightPaperRatio = lightPaper / Math.max(1, total);
    const darkUiRatio = darkUi / Math.max(1, total);
    const vividRatio = vivid / Math.max(1, total);

    if (edgeRatio < 0.0005) return false;
    if (hasAcademicName) return true;

    const looksLikeDocumentOrPaperNote =
      lightPaperRatio >= 0.42 && neutralRatio >= 0.55 && edgeRatio >= 0.006 && vividRatio <= 0.25;
    const looksLikeDarkScreenshot =
      darkUiRatio >= 0.4 && flatRatio >= 0.48 && edgeRatio >= 0.008 && vividRatio <= 0.22;
    const looksLikeDiagramOrChart =
      flatRatio >= 0.52 && strongEdgeRatio >= 0.01 && vividRatio <= 0.45;

    return looksLikeDocumentOrPaperNote || looksLikeDarkScreenshot || looksLikeDiagramOrChart;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function getAudioDurationSeconds(file) {
  if (typeof Audio === 'undefined') return 1;
  const url = URL.createObjectURL(file);
  try {
    const duration = await new Promise(resolve => {
      const audio = new Audio();
      let settled = false;
      const done = val => {
        if (settled) return;
        settled = true;
        audio.removeAttribute('src');
        resolve(val);
      };
      const timer = setTimeout(() => done(1), 2500);
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        clearTimeout(timer);
        done(audio.duration);
      };
      audio.onerror = () => {
        clearTimeout(timer);
        done(0);
      };
      audio.src = url;
    });
    return Number.isFinite(duration) ? duration : 0;
  } catch {
    return 0;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function validateUploadedAudio(file, fileName, measuredDuration) {
  const cleanTitle = normalizeFileTitle(fileName);
  if (NON_ACADEMIC_AUDIO_NAME_RE.test(cleanTitle) && !ACADEMIC_NAME_RE.test(cleanTitle)) return false;
  if (typeof Audio === 'undefined') return true;
  const duration = Number.isFinite(measuredDuration) ? measuredDuration : await getAudioDurationSeconds(file);
  return Number.isFinite(duration) && duration >= 1;
}

async function validateUploadedRelevance(file, bytes, ext, context) {
  if (!verifyFileSignature(bytes, ext)) return false;
  const shouldCheckDomain =
    context === 'periksa' || context === 'home-draft' || context === 'home-naskah' || context === 'revisi6' || context.startsWith('task-');

  if (['pdf', 'docx', 'txt'].includes(ext)) {
    let extracted = await extractDocument(file, { maxPages: 8 });
    let len = String(extracted?.text || '').replace(/\s/g, '').length;
    if (ext === 'pdf' && len < 30 && (extracted?.pages || 0) > 8) {
      extracted = await extractDocument(file, { maxPages: 24 });
      len = String(extracted?.text || '').replace(/\s/g, '').length;
    }
    const minReadable = ext === 'pdf' ? 20 : 12;
    if (len < minReadable) return false;
    if (shouldCheckDomain && !isRelevantAcademicText(extracted.text, file.name)) return false;
    return true;
  }
  if (['jpg', 'jpeg', 'png'].includes(ext)) {
    if (!shouldCheckDomain) return true;
    return await validateUploadedImage(file, file.name);
  }
  if (['mp3', 'm4a'].includes(ext)) {
    if (!shouldCheckDomain) return true;
    return await validateUploadedAudio(file, file.name);
  }
  return false;
}
function refreshFileLists(ctx) {
  if (
    (ctx === 'pedoman' || ctx === 'home-draft') &&
    typeof route !== 'undefined' &&
    (route === 'pedoman' || route === 'mulai') &&
    typeof render === 'function'
  ) {
    render();
    return;
  }
  $$(`[data-file-list="${ctx}"]`).forEach(el => {
    el.outerHTML = fileList(ctx);
  });
  if (ctx === 'periksa') {
    const hasFile = S.files.some(f => f.context === 'periksa');
    const titleOnly = S?.periksa?.chapter === 'title';
    const star = $('[data-periksa-req="star"]');
    const sub = $('[data-periksa-req="sub"]');
    if (star) star.hidden = hasFile || titleOnly;
    if (sub) sub.textContent = hasFile || titleOnly ? '· Opsional' : '· Wajib jika tidak ada file';
  }
}
/* Pesan unggah tampil di bawah kotak unggah yang dipakai, bukan hanya toast. */
function uploadMessage(context, msg) {
  const input = $(`[data-file-context="${context}"]`);
  const zone = input?.closest('.upload-zone, .rv-modal-upload-zone, .ml-upload-box, .pdm-upload-zone, .pk-upload-zone-v2, .b18-ws-upload-zone');
  const blockWrap = input?.closest('.pk-upload-block, .pdm-card-main, .ml-field-group');
  document.querySelectorAll(`.field-error[data-upload-err="${context}"]`).forEach(el => el.remove());
  if (zone) zone.classList.toggle('invalid', !!msg);
  if (blockWrap) blockWrap.classList.toggle('invalid', !!msg);
  if (!msg) return;
  const errHtml = `<p class="field-error upload-limit-error" role="alert" data-upload-err="${e(context)}">${e(msg)}</p>`;
  if (zone) {
    zone.insertAdjacentHTML('afterend', errHtml);
    return;
  }
  if (blockWrap) {
    const anchor = blockWrap.querySelector('.pdm-note, .pdm-uploaded-box, .pdm-card-header');
    if (anchor) anchor.insertAdjacentHTML('afterend', errHtml);
    else blockWrap.insertAdjacentHTML('beforeend', errHtml);
    return;
  }
  toast(msg, 'error', 7000);
}

function showUploadLimitModal(opts = {}) {
  const curLimit = typeof limit === 'function' ? limit() : { plan: 'Gratis', docMb: 5, photoMb: 2, maxTotalFilesPerProcess: 2 };
  const planLabel = curLimit.plan || 'Gratis';
  const title = opts.title || 'Gagal Memproses Berkas';
  const message =
    opts.message ||
    `Berkas yang kamu pilih melebihi batas maksimal untuk paket ${planLabel}.`;
  const canUpgrade = planLabel !== 'Pro';
  const upgradeHint =
    opts.upgradeHint ||
    (planLabel === 'Gratis'
      ? 'Upgrade ke paket Plus atau Pro untuk ukuran dokumen hingga 30 MB, foto hingga 10 MB, unggah rekaman suara, dan hingga 10 berkas per proses.'
      : planLabel === 'Plus'
        ? 'Upgrade ke paket Pro untuk ukuran dokumen hingga 30 MB, foto hingga 10 MB, rekaman suara hingga 40 menit (30 MB), serta hingga 10 berkas per proses.'
        : 'Pastikan ukuran masing-masing berkas, durasi audio, dan jumlah berkas tidak melebihi batas paket Pro.');

  const body = `
    <div class="pdm-status-wrap sk-limit-modal-wrap">
      <div class="pdm-status-ico is-error" aria-hidden="true">${I('close')}</div>
      <h2 id="modal-title" class="pdm-status-title">${e(title)}</h2>
      <p class="pdm-status-desc sk-limit-desc">${e(message)}</p>
      <p class="sk-limit-hint">${e(upgradeHint)}</p>
      <div class="sk-limit-actions">
        ${
          canUpgrade
            ? `<button type="button" class="pdm-del-btn-cancel" data-action="close-modal">Tutup</button>
               <button type="button" class="pdm-status-btn sk-limit-upgrade-btn" data-action="limit-open-upgrade">Upgrade Paket</button>`
            : `<button type="button" class="pdm-status-btn" data-action="close-modal">Mengerti</button>`
        }
      </div>
    </div>
  `;
  modal(title, body, '', 'pdm-status-modal sk-limit-modal');
}
if (typeof window !== 'undefined') window.showUploadLimitModal = showUploadLimitModal;
if (typeof ACTIONS !== 'undefined') {
  ACTIONS['limit-open-upgrade'] = () => {
    closeModal(true);
    if (typeof planModal === 'function') {
      planModal();
    } else if (window.parent && window.parent !== window) {
      const curPlan = typeof limit === 'function' ? limit().plan : 'Gratis';
      const targetTier = curPlan === 'Gratis' ? 'plus' : 'pro';
      window.parent.postMessage({ type: 'openUpgrade', feature: 'skripsi', tier: targetTier, duration: '30d', checkout: true }, '*');
    }
  };
}
const _ctxUploadState = {};

function ctxUploadIdPrefix(context) {
  return 'ctx-up-' + String(context || 'file').replace(/[^a-zA-Z0-9_-]/g, '_');
}

function getContextUploadProgressWrapHtml(context) {
  const st = _ctxUploadState[context];
  if (!st || typeof buildUploadProgressCardHtml !== 'function') return '';
  return `<div class="ctx-upload-progress-wrap" data-upload-progress="${e(context)}">${buildUploadProgressCardHtml({
    idPrefix: ctxUploadIdPrefix(context),
    ...st,
  })}</div>`;
}

function setContextUploadState(context, state, justDone = false) {
  if (context === 'home-draft' && typeof window.setMulaiDraftUploadState === 'function') {
    window.setMulaiDraftUploadState(state, justDone);
    return;
  }
  const prev = Boolean(_ctxUploadState[context]);
  _ctxUploadState[context] = state
    ? {
        name: state.name || 'Berkas',
        size: Number(state.size || 0),
        pct: Number(state.pct || 0),
        done: Boolean(state.done),
        loadingTitle: state.loadingTitle || 'Mengunggah berkas…',
        doneTitle: state.doneTitle || 'Berkas siap digunakan',
        step: state.step || 'Memproses berkas…',
      }
    : null;

  if (typeof document === 'undefined') return;
  const idPrefix = ctxUploadIdPrefix(context);
  const existingWraps = document.querySelectorAll(`[data-upload-progress="${context}"]`);

  if (!state) {
    existingWraps.forEach(w => w.remove());
    return;
  }

  const card = document.getElementById(`${idPrefix}-card`);
  if (prev && card && existingWraps.length) {
    const cur = _ctxUploadState[context];
    const pct = Math.min(100, Math.max(0, cur.pct));
    card.classList.toggle('is-complete', cur.done);
    const bar = document.getElementById(`${idPrefix}-bar`);
    const pctEl = document.getElementById(`${idPrefix}-pct`);
    const stepEl = document.getElementById(`${idPrefix}-step`);
    const titleEl = document.getElementById(`${idPrefix}-title`);
    if (bar) bar.style.width = `${Math.max(4, pct)}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (stepEl) stepEl.textContent = cur.step;
    if (titleEl) titleEl.textContent = cur.done ? cur.doneTitle : cur.loadingTitle;
    return;
  }

  const html = getContextUploadProgressWrapHtml(context);
  if (!html) return;
  existingWraps.forEach(w => w.remove());
  const listEl = document.querySelector(`[data-file-list="${context}"]`);
  if (listEl) {
    listEl.insertAdjacentHTML('beforebegin', html);
    return;
  }
  const zone = document.querySelector(`[data-file-context="${context}"]`)?.closest('.upload-zone, .rv-modal-upload-zone');
  if (zone) {
    zone.insertAdjacentHTML('afterend', html);
  }
}

function classifyUploadKind(ext) {
  if (['jpg', 'jpeg', 'png'].includes(ext)) return 'photo';
  if (['mp3', 'm4a'].includes(ext)) return 'audio';
  return 'doc';
}

function failUploadWithLimit(context, msg, modalTitle = 'Gagal Memproses Berkas') {
  setContextUploadState(context, null, false);
  uploadMessage(context, msg);
  if (typeof showUploadLimitModal === 'function') {
    showUploadLimitModal({ title: modalTitle, message: msg, context });
  }
}

async function uploadFiles(files, context) {
  const all = [...files],
    ok = uploadAllowed(context),
    errors = [],
    limitErrors = [];
  let count = 0;
  let audioAddedCount = 0;
  let formatRejects = 0;
  uploadMessage(context, '');
  if (!all.length) return;

  const curLimit = typeof limit === 'function' ? limit() : { plan: 'Plus', docMb: 15, photoMb: 5, maxPhotosPerProcess: 5, audioMb: 15, audioMaxMinutes: 20, maxAudioPerProcess: 2, maxTotalFilesPerProcess: 5, pedomanMb: 15 };
  const planLabel = curLimit.plan || 'Plus';
  const isSingleReplaceCtx = context === 'home-draft' || context === 'pedoman';

  if (context === 'home-draft' && all.length > 1) {
    failUploadWithLimit(context, 'Maksimal hanya 1 file untuk Draf skripsi yang dapat diunggah.', 'Batas Unggah Draf');
    return;
  }
  if (context === 'pedoman' && all.length > (curLimit.pedomanMaxFiles || 1)) {
    failUploadWithLimit(context, `Hanya 1 berkas Pedoman Skripsi yang dapat diunggah pada paket ${planLabel}.`, 'Batas Pedoman Skripsi');
    return;
  }

  const existingFiles = isSingleReplaceCtx ? [] : (S.files || []).filter(f => f.context === context);
  const existingPhotos = existingFiles.filter(f => classifyUploadKind((f.name.split('.').pop() || '').toLowerCase()) === 'photo').length;
  const existingAudios = existingFiles.filter(f => classifyUploadKind((f.name.split('.').pop() || '').toLowerCase()) === 'audio').length;

  const newPhotos = all.filter(f => classifyUploadKind((f.name.split('.').pop() || '').toLowerCase()) === 'photo').length;
  const newAudios = all.filter(f => classifyUploadKind((f.name.split('.').pop() || '').toLowerCase()) === 'audio').length;

  if (newAudios > 0 && (!curLimit.maxAudioPerProcess || !curLimit.audioMb)) {
    failUploadWithLimit(
      context,
      'Unggah rekaman suara tidak tersedia pada paket Gratis. Silakan upgrade ke paket Plus atau Pro.',
      'Rekaman Suara Tidak Tersedia',
    );
    return;
  }
  if (!isSingleReplaceCtx && existingFiles.length + all.length > curLimit.maxTotalFilesPerProcess) {
    failUploadWithLimit(
      context,
      `Jumlah total berkas (${existingFiles.length + all.length} berkas) melebihi batas maksimal ${curLimit.maxTotalFilesPerProcess} berkas setiap kali proses untuk paket ${planLabel}.`,
      'Batas Jumlah Berkas Tercapai',
    );
    return;
  }
  if (!isSingleReplaceCtx && existingPhotos + newPhotos > curLimit.maxPhotosPerProcess) {
    failUploadWithLimit(
      context,
      `Jumlah foto (${existingPhotos + newPhotos} foto) melebihi batas maksimal ${curLimit.maxPhotosPerProcess} foto setiap kali proses untuk paket ${planLabel}.`,
      'Batas Jumlah Foto Tercapai',
    );
    return;
  }
  if (!isSingleReplaceCtx && existingAudios + newAudios > curLimit.maxAudioPerProcess) {
    failUploadWithLimit(
      context,
      `Jumlah rekaman suara (${existingAudios + newAudios} berkas) melebihi batas maksimal ${curLimit.maxAudioPerProcess} berkas setiap kali proses untuk paket ${planLabel}.`,
      'Batas Rekaman Suara Tercapai',
    );
    return;
  }
  if (newAudios > 0 && typeof getAudioQuotaStatus === 'function') {
    const quota = getAudioQuotaStatus();
    if (newAudios > quota.remaining) {
      failUploadWithLimit(
        context,
        `Kuota rekaman suara paket ${planLabel} (${quota.durationLabel}) maksimal ${quota.limit} berkas telah habis (tersisa ${quota.remaining} berkas).`,
        'Kuota Rekaman Suara Habis',
      );
      return;
    }
  }

  // Validasi ukuran per masing-masing berkas sebelum animasi simpan
  for (const file of all) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!ok.includes(ext) || !file.size) continue;
    const kind = classifyUploadKind(ext);
    const maxMb =
      kind === 'photo'
        ? curLimit.photoMb
        : kind === 'audio'
          ? curLimit.audioMb
          : context === 'pedoman'
            ? curLimit.pedomanMb
            : curLimit.docMb;
    if (file.size > maxMb * 1048576) {
      const kindLabel = kind === 'photo' ? 'foto' : kind === 'audio' ? 'rekaman suara' : 'file';
      limitErrors.push(
        `Ukuran ${kindLabel} "${file.name}" (${fileSize(file.size)}) melebihi batas maksimal ${maxMb} MB untuk paket ${planLabel}.`,
      );
    }
  }
  if (limitErrors.length) {
    failUploadWithLimit(context, limitErrors[0], 'Ukuran File Melebihi Batas');
    return;
  }

  const totalSize = all.reduce((sum, f) => sum + Number(f.size || 0), 0);
  const displayName =
    all.length === 1 ? all[0].name : `${all.length} berkas (${all[0].name}, dan lainnya)`;
  const loadingTitle =
    context === 'home-draft'
      ? 'Mengunggah draf skripsi…'
      : context === 'pedoman'
        ? 'Mengunggah pedoman skripsi…'
        : all.length > 1
          ? `Mengunggah ${all.length} berkas…`
          : 'Mengunggah berkas…';
  const doneTitle =
    context === 'home-draft'
      ? 'Draf siap digunakan'
      : context === 'pedoman'
        ? 'Pedoman siap digunakan'
        : all.length > 1
          ? `${all.length} berkas siap digunakan`
          : 'Berkas siap digunakan';

  setContextUploadState(context, {
    name: displayName,
    size: totalSize,
    pct: 18,
    loadingTitle,
    doneTitle,
    step: 'Memeriksa format berkas…',
  });
  await new Promise(r => setTimeout(r, 480));

  setContextUploadState(context, {
    name: displayName,
    size: totalSize,
    pct: 48,
    loadingTitle,
    doneTitle,
    step: context === 'pedoman' ? 'Membaca isi pedoman skripsi…' : 'Membaca & memeriksa isi berkas…',
  });
  const tReadStart = Date.now();

  for (let i = 0; i < all.length; i++) {
    const file = all[i];
    if (all.length > 1 && i > 0) {
      const subPct = Math.min(70, 48 + Math.round((i / all.length) * 20));
      setContextUploadState(context, {
        name: displayName,
        size: totalSize,
        pct: subPct,
        loadingTitle,
        doneTitle,
        step: `Memeriksa berkas ${i + 1} dari ${all.length}…`,
      });
    }
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const kind = classifyUploadKind(ext);
    if (!ok.includes(ext)) {
      formatRejects++;
      continue;
    }
    if (!file.size) {
      formatRejects++;
      continue;
    }
    let audioDurationSec = 0;
    if (kind === 'audio') {
      audioDurationSec = await getAudioDurationSeconds(file);
      if (curLimit.audioMaxMinutes > 0 && audioDurationSec > curLimit.audioMaxMinutes * 60) {
        limitErrors.push(
          `Durasi rekaman suara "${file.name}" (${Math.ceil(audioDurationSec / 60)} menit) melebihi batas maksimal ${curLimit.audioMaxMinutes} menit untuk paket ${planLabel}.`,
        );
        continue;
      }
    }
    const bytes = await file.arrayBuffer();
    let isValidContent = false;
    try {
      if (kind === 'audio') {
        const shouldCheckDomain =
          context === 'periksa' || context === 'home-draft' || context === 'home-naskah' || context === 'revisi6' || context.startsWith('task-');
        isValidContent = verifyFileSignature(bytes, ext) && (!shouldCheckDomain || (await validateUploadedAudio(file, file.name, audioDurationSec)));
      } else {
        isValidContent = await validateUploadedRelevance(file, bytes, ext, context);
      }
    } catch {
      isValidContent = false;
    }
    if (!isValidContent) {
      formatRejects++;
      continue;
    }
    let h = 2166136261;
    for (const byte of new Uint8Array(bytes)) {
      h ^= byte;
      h = Math.imul(h, 16777619);
    }
    const hash = file.size + ':' + (h >>> 0).toString(16);
    if (context !== 'pedoman' && S.files.some(f => f.context === context && f.hash === hash)) {
      errors.push(`${file.name}: berkas yang sama sudah ada di daftar.`);
      continue;
    }
    const meta = {
      id: uid(),
      context,
      name: file.name,
      size: file.size,
      type: file.type,
      hash,
      time: new Date().toISOString(),
      ...(kind === 'audio' && audioDurationSec > 0 ? { duration: Math.round(audioDurationSec) } : {}),
    };
    try {
      await fileStore('put', meta.id, file);
      if (context === 'pedoman') {
        S.files = S.files.filter(f => f.context !== 'pedoman');
        S.pedoman = {
          name: file.name,
          size: file.size,
          savedAt: meta.time,
          fileId: meta.id,
        };
        try {
          const docRes = await extractDocument(file, { maxPages: 12 });
          const docTxt = String(docRes?.text || '');
          const hasBab6 = /\bbab\s*(?:vi|6)\b/i.test(docTxt) || /\bkerangka\s+konseptual\s+dan\s+hipotesis\b/i.test(docTxt);
          const hasDual5And6 =
            hasBab6 &&
            (/\b5\s*bab\b[\s\S]{0,60}\b6\s*bab\b|\b6\s*bab\b[\s\S]{0,60}\b5\s*bab\b/i.test(docTxt) ||
              /\bbab\s*(?:v|5)\b[^\n]{0,40}\b(?:penutup|kesimpulan|simpulan)\b/i.test(docTxt));
          const useSixChapters = hasBab6 && !hasDual5And6;
          S.pedoman.chapterCount = useSixChapters ? 6 : 5;
          S.konteks ??= {};
          if (useSixChapters) {
            const isKonsep6 =
              /\bkerangka\s+konseptual\s+dan\s+hipotesis\b/i.test(docTxt) ||
              /\bbab\s*(?:iii|3)\b[^\n]{0,50}\bkerangka\b/i.test(docTxt) ||
              /\bbab\s*(?:iv|4)\b[^\n]{0,40}\bmetod/i.test(docTxt);
            const isHasil6 =
              /\bbab\s*(?:v|5)\b[^\n]{0,40}\bpembahasan\b/i.test(docTxt) ||
              /\bbab\s*(?:iv|4)\b[^\n]{0,40}\bhasil\b/i.test(docTxt);
            S.konteks.susunan = isKonsep6 && !isHasil6 ? 'konsep6' : 'hasil6';
          } else {
            S.konteks.susunan = 'umum';
          }
          if (typeof applySusunan === 'function') applySusunan();
        } catch {}
      } else if (context === 'home-draft') {
        const oldDrafts = S.files.filter(f => f.context === 'home-draft');
        S.files = S.files.filter(f => f.context !== 'home-draft');
        for (const od of oldDrafts) {
          try {
            fileStore('delete', od.id).catch(() => {});
          } catch {}
        }
      }
      S.files.push(meta);
      count++;
      if (kind === 'audio') audioAddedCount++;
    } catch {
      errors.push(`${file.name}: belum tersimpan karena penyimpanan peramban tidak tersedia.`);
    }
  }
  const elapsedRead = Date.now() - tReadStart;
  if (elapsedRead < 560) await new Promise(r => setTimeout(r, 560 - elapsedRead));

  if (count) {
    if (audioAddedCount > 0 && typeof consumeAudioQuota === 'function') {
      consumeAudioQuota(audioAddedCount);
    }
    setContextUploadState(context, {
      name: displayName,
      size: totalSize,
      pct: 78,
      loadingTitle,
      doneTitle,
      step: context === 'pedoman' ? 'Menyimpan pedoman skripsi…' : 'Menyimpan berkas ke Alerin…',
    });
    await new Promise(r => setTimeout(r, 600));
    setContextUploadState(context, {
      name: displayName,
      size: totalSize,
      pct: 100,
      done: true,
      loadingTitle,
      doneTitle,
      step: context === 'home-draft' ? 'Draf siap digunakan' : 'Berkas siap digunakan',
    });
    await new Promise(r => setTimeout(r, 700));
    setContextUploadState(context, null, true);
    record('Berkas ditambahkan', `${count} berkas`);
    persist();
    refreshFileLists(context);
    if (context === 'pedoman' && typeof showPedomanUploadModal === 'function') {
      showPedomanUploadModal('success');
      return;
    }
    toast(count === 1 ? 'Berkas ditambahkan.' : `${count} berkas ditambahkan.`);
  }
  if (limitErrors.length) {
    failUploadWithLimit(context, limitErrors[0], 'Gagal Memproses Berkas');
    return;
  }
  if (formatRejects > 0 || errors.length) {
    setContextUploadState(context, null, false);
    if (context === 'pedoman' && typeof showPedomanUploadModal === 'function') {
      showPedomanUploadModal('error');
      return;
    }
    if (formatRejects > 0) {
      toast(
        {
          title: 'Tidak Dapat Diproses',
          description: 'File tidak sesuai dengan format yang seharusnya.',
        },
        'error',
        6000,
      );
    }
    if (errors.length) {
      uploadMessage(context, 'Ups! ' + errors.join(' '));
    }
  }
}
