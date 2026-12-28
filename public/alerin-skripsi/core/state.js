'use strict';
/* Data aplikasi: bentuk awal, simpan, muat, dan migrasi dari kunci lama. */
const KEY = 'alerin-skripsi-v2';
const KEY_LAMA = 'alerin-skripsi-claude-v1';
const ARSIP = KEY + '-arsip';
function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
/* Muat data. Data dari kunci lama dipindahkan sekali ke kunci baru supaya tidak hilang. */
function loadState() {
  let data = readStored(KEY);
  if (!data && !localStorage.getItem(KEY + '-pindah')) {
    data = readStored(KEY_LAMA);
    const arsipLama = localStorage.getItem(KEY_LAMA + '-backup');
    try {
      if (arsipLama && !localStorage.getItem(ARSIP)) localStorage.setItem(ARSIP, arsipLama);
      localStorage.setItem(KEY + '-pindah', '1');
    } catch {}
  }
  if (!data || data.version !== 1 || !Array.isArray(data.tasks)) return initialState();
  return data;
}
function readMainRegistrationProfile() {
  try {
    const raw = localStorage.getItem('alerin-registration-profile');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function syncProfileFromParent(profileObj) {
  if (!profileObj || typeof profileObj !== 'object') return profileObj;
  const reg = readMainRegistrationProfile();
  if (!reg || typeof reg !== 'object') return profileObj;
  const cleanName = String(reg.nama || '').trim();
  const cleanCampus = String(reg.universitas || '').trim();
  const cleanLevel = String(reg.jenjang || '').trim();
  const cleanMajor = String(reg.prodi || '').trim();
  const semMatch = String(reg.semester || '').match(/\d+/);
  if (cleanName) profileObj.name = cleanName;
  if (cleanCampus) profileObj.campus = cleanCampus;
  if (cleanLevel) profileObj.level = cleanLevel;
  if (cleanMajor) profileObj.major = cleanMajor;
  if (semMatch?.[0]) profileObj.semester = semMatch[0];
  return profileObj;
}
function resolveUserMajor() {
  const reg = readMainRegistrationProfile();
  const regProdi = String(reg?.prodi || '').trim();
  if (regProdi) return regProdi;
  const profMajor = String((typeof S !== 'undefined' && S?.profile?.major) || '').trim();
  return profMajor || 'Manajemen';
}
function formatSemesterLabel(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  if (/^semester\b/i.test(clean) || /^sudah lulus$/i.test(clean)) return clean;
  return 'Semester ' + clean;
}
function resolveUserSemester() {
  const reg = readMainRegistrationProfile();
  const regSem = formatSemesterLabel(reg?.semester);
  if (regSem) return regSem;
  const profSem = formatSemesterLabel((typeof S !== 'undefined' && S?.profile?.semester) || '');
  return profSem || 'Semester 7';
}
function resolveProfileSubtitle() {
  const major = resolveUserMajor();
  const sem = resolveUserSemester();
  return sem ? `${major} • ${sem}` : major;
}
/* Lengkapi data lama supaya cocok dengan bentuk data sekarang. Aman dijalankan berulang. */
function isAllowedRiwayatItem(h) {
  return Boolean(
    h &&
      typeof h === 'object' &&
      [
        'rancangan-judul',
        'keputusan',
        'penyusunan-bab',
        'perbaikan-ulang',
        'analisa-bab',
        'naskah-gabungan',
        'hasil-periksa',
        'penerapan-revisi',
      ].includes(h.kind),
  );
}

function normalizeState() {
  if (!S.v6 && S.sample) {
    S = initialState(true);
    return;
  }
  S.profile ??= {};
  syncProfileFromParent(S.profile);
  if (typeof resolveActivePlanName === 'function') S.plan = resolveActivePlanName();
  S.profile.kondisi ??= '';
  S.profile.deadline ??= addDaysIso(110);
  S.settings.theme ??= 'light';
  if (!S.sidebarDefaultCollapsedV1) {
    S.collapsed = true;
    S.sidebarDefaultCollapsedV1 = true;
  }
  S.researchBundles ??= {};
  S.agendas ??= [];
  for (const a of S.agendas) delete a.pushedKey;
  S.mentorNote ??= '';
  delete S.chatUnread;
  S.reviews ??= [];
  S.stageLog ??= [];
  S.home ??= { step: 'card', ans: {} };
  S.konteks ??= { chapter: '', method: '', deadline: '', kendala: '', title: '', savedAt: '' };
  /* Revisi 18 November: posisi penelitian dan kondisi pengerjaan disimpan terpisah.
     Tahap terakhir yang dulu dipilih lewat "Progres terhenti" dipindahkan menjadi posisi tersimpan. */
  if (S.position === undefined) {
    const last = S.profile.lastStage;
    S.position =
      last !== undefined && last !== null && last !== ''
        ? { stage: +last, date: new Date().toISOString(), from: 'pengguna' }
        : S.sample
          ? { stage: 7, date: addDaysIso(-2) + 'T09:00:00+07:00', from: 'pengguna' }
          : null;
  }
  delete S.profile.lastStage;
  S.situation ??= null;
  if (S.sample && Array.isArray(S.tasks)) applySampleTasks(S);
  S.biblio ??= sampleBiblio(!S.sample);
  S.biblio.form ??= blankSource();
  S.biblio.items ??= [];
  if (!S.biblio.items.length || S.biblio.items.some(x => x.id === 'dp-orozco2019' || x.title === 'adasd' || x.title?.includes('Pengembangan Sistem Rekomendasi') || x.sample)) {
    S.biblio.items = sampleBiblio(false).items;
  }
  S.biblio.folders ??= ['Bab I', 'Bab II', 'Bab III', 'Bab IV'];
  if (Array.isArray(S.biblio.folders) && !S.biblio.folders.includes('Bab IV') && S.biblio.folders.includes('Bab III')) {
    const b3Idx = S.biblio.folders.indexOf('Bab III');
    S.biblio.folders.splice(b3Idx + 1, 0, 'Bab IV');
  }
  ensureGuide();
  S.history = Array.isArray(S.history) ? S.history.filter(isAllowedRiwayatItem) : [];
  if (S.sample && S.history.length === 0) {
    S.history = sampleHistory();
  }
  for (const k of ['_pastAgenda', '_pendingOrder', 'refs', 'updates', 'removedFiles', 'draftStep', 'selectedTitle', 'lastResearchUpdate'])
    delete S[k];
  if (S.v6) return;
  S.revisions = (S.revisions || []).map(r => {
    const a = analyzeArahan(r.text);
    const understanding =
      typeof r.understanding === 'object'
        ? r.understanding
        : { maksud: a.maksud, bagian: a.bagian, langkah: a.langkah };
    const done = r.status === 'done' || /sudah|selesai/i.test(r.status || '');
    return { ...r, topic: r.topic || 'Arahan dosen', status: done ? 'done' : 'open', understanding };
  });
  S.v6 = true;
}
/* Keadaan tampilan yang tidak ikut disimpan. */
let route = '',
  outputTab = 'design',
  progressTab = 'aktif',
  menuOpen = false,
  chatOpen = false,
  lastFocus = null,
  toastTimer,
  modalBusy = false,
  unsaved = false;
const ACTIONS = {};

let S;
let modalDirty = false,
  suspendedOverlay = null;
function persist(message) {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    unsaved = false;
    if (message) toast(message);
    return true;
  } catch {
    toast(
      'Data belum tersimpan. Ruang penyimpanan perangkat tidak tersedia. Unduh salinan sebelum melanjutkan.',
      'error',
    );
    return false;
  }
}
function recordRiwayat(entry) {
  if (!entry || !isAllowedRiwayatItem(entry)) return null;
  S.history ??= [];
  if (entry.versionKey && S.history.some(x => x.versionKey === entry.versionKey)) {
    return null;
  }
  const cleanSources = Array.isArray(entry.sources)
    ? [...new Set(entry.sources.map(s => String(s || '').trim()).filter(Boolean))]
    : [];
  const item = {
    id: entry.id || 'rw-' + uid(),
    category: entry.category === 'periksa' ? 'periksa' : 'mulai',
    kind: entry.kind,
    title: String(entry.title || '').trim(),
    detail: String(entry.detail || '').trim(),
    time: entry.time || new Date().toISOString(),
    researchTitle: String(entry.researchTitle || S.title || S.activeResearch?.title || 'Belum ditentukan').trim(),
    sources: cleanSources,
    downloadable:
      typeof entry.downloadable === 'boolean'
        ? entry.downloadable
        : !['keputusan', 'analisa-bab'].includes(entry.kind),
    ...(entry.downloadLabel ? { downloadLabel: String(entry.downloadLabel) } : {}),
    ...(entry.versionKey ? { versionKey: String(entry.versionKey) } : {}),
    ...(Array.isArray(entry.sections) ? { sections: entry.sections } : {}),
    ...(entry.columns ? { columns: entry.columns } : {}),
  };
  S.history.unshift(item);
  return item;
}
function record() {
  /* Hanya 5 catatan Mulai Skripsi dan 2 catatan Periksa Skripsi yang masuk ke Riwayat lewat recordRiwayat(). */
}
const activeTasks = () => S.tasks.filter(t => !['deferred', 'done', 'queued'].includes(t.status)).slice(0, 3);
function normalizeSkripsiPlanName(raw) {
  const lower = String(raw || '').trim().toLowerCase();
  if (!lower) return '';
  if (lower.includes('gratis') || lower.includes('free')) return 'Gratis';
  if (lower.includes('pro')) return 'Pro';
  if (lower.includes('plus')) return 'Plus';
  return '';
}
function resolveActivePlanName() {
  try {
    const berandaRaw =
      localStorage.getItem('alerin_user_package') ||
      localStorage.getItem('alerin_user_plan') ||
      localStorage.getItem('alerin_profile_plan') ||
      '';
    const fromBeranda = normalizeSkripsiPlanName(berandaRaw);
    if (fromBeranda) return fromBeranda;
  } catch {}
  return normalizeSkripsiPlanName(typeof S !== 'undefined' && S ? S.plan : '') || 'Plus';
}
function resolveActivePlanDuration() {
  try {
    const direct = String(localStorage.getItem('alerin_user_package_duration') || '').trim().toLowerCase();
    if (direct === '7d' || direct === '30d') return direct;
    const rawDraft = localStorage.getItem('alerin-upgrade-state');
    if (rawDraft) {
      const parsed = JSON.parse(rawDraft);
      const d = parsed?.featureDurations?.skripsi || parsed?.duration;
      if (d === '7d' || d === '30d') return d;
    }
  } catch {}
  return S?.planDuration === '7d' ? '7d' : '30d';
}
const limit = () => {
  const planKey = resolveActivePlanName();
  const duration = resolveActivePlanDuration();
  const base = ALERIN.planLimits[planKey] || ALERIN.planLimits.Plus;
  const audioQuotaLimit = base.audioQuota?.[duration] ?? base.audioQuota?.['30d'] ?? 0;
  return { ...base, plan: planKey, duration, audioQuotaLimit };
};
function ensureAudioUsage() {
  const cur = limit();
  S.audioUsage ??= { plan: cur.plan, duration: cur.duration, used: 0 };
  if (S.audioUsage.plan !== cur.plan || S.audioUsage.duration !== cur.duration) {
    S.audioUsage = { plan: cur.plan, duration: cur.duration, used: 0 };
  }
  return S.audioUsage;
}
function getAudioQuotaStatus() {
  const cur = limit();
  const usage = ensureAudioUsage();
  const max = Number(cur.audioQuotaLimit || 0);
  const used = Math.max(0, Number(usage.used || 0));
  return {
    plan: cur.plan,
    duration: cur.duration,
    durationLabel: cur.duration === '7d' ? '7 Hari' : cur.plan === 'Gratis' ? '30 Hari' : '1 Bulan',
    limit: max,
    used,
    remaining: Math.max(0, max - used),
  };
}
function consumeAudioQuota(count = 1) {
  const usage = ensureAudioUsage();
  usage.used = Math.max(0, Number(usage.used || 0) + Number(count || 0));
}
function ensureGuide() {
  S.guide ??= { view: '', part: 'background', fields: {}, guidance: {}, saved: {} };
  S.guide.fields ??= {};
  S.guide.guidance ??= {};
  S.guide.saved ??= {};
}
function ensurePeriksa() {
  S.periksa ??= { mode: 'bab', chapter: '1', part: '', prep: 'sempro', text: '', focus: '', title: '', outputFormat: 'txt' };
  if (!S.periksa.title && S.title) S.periksa.title = S.title;
  if (!S.periksa.outputFormat || S.periksa.outputFormat === 'notes') S.periksa.outputFormat = 'txt';
  return S.periksa;
}
function initialState(empty = true) {
  const base = {
    version: 1,
    profile: {
      name: 'Naya',
      major: 'Manajemen',
      level: 'S1',
      semester: '7',
      campus: '',
      deadline: addDaysIso(150),
      /* Contoh data personalisasi dari alerin.id. Beranda meminta pengguna mengonfirmasi tahapnya. */
      kondisi: 'proposal',
      personalisasi: {
        topik: 'Film sebagai media pendidikan kesehatan reproduksi bagi mahasiswa',
        judul: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
        contoh: true,
      },
    },
    plan: 'Pro',
    title: '',
    sample: false,
    phase: 0,
    target: {},
    draft: {},
    draftSample: false,
    draftReady: false,
    review: { title: '', phase: 0, method: '', condition: '' },
    reviewReady: false,
    reviews: [],
    tasks: [],
    revisions: [],
    files: [],
    history: [],
    settings: { motion: true, reading: 'normal', theme: 'light' },
    collapsed: true,
    sidebarDefaultCollapsedV1: true,
    agendas: [],
    biblio: sampleBiblio(true),
    mentorNote: '',
    guide: { view: '', part: 'background', fields: {}, guidance: {}, saved: {} },
    home: { step: 'card', ans: {} },
    konteks: { chapter: '', method: '', deadline: '', kendala: '', title: '', savedAt: '' },
    stageLog: [],
    position: null,
    situation: null,
    v6: true,
  };
  syncProfileFromParent(base.profile);
  if (empty) return base;
  const s = clone(base);
  s.sample = true;
  s.title = ALERIN.title;
  s.profile.kondisi = 'babakhir';
  s.profile.method = 'Metode campuran';
  s.position = { stage: 7, date: addDaysIso(-2) + 'T09:00:00+07:00', from: 'pengguna' };
  s.phase = 6;
  s.draftSample = true;
  s.draftReady = true;
  s.draft = clone(ALERIN.draft || {});
  s.activeResearch = null;
  s.biblio = sampleBiblio(false);
  s.review = { title: ALERIN.title, phase: 6, method: 'Metode campuran', condition: '' };
  s.tasks = clone(ALERIN.tasks).map(t => ({
    ...t,
    findingIds: [],
    discussion: [],
    doing: t.reason,
    criteria: t.criteria || [],
  }));
  applySampleTasks(s);
  s.revisions = [
    {
      id: 'rev-sample',
      date: addDaysIso(-3),
      topic: 'Pelaporan reliabilitas',
      stageText: '07 · Pengolahan dan Analisis Data',
      text: ALERIN.revision,
      understanding: {
        maksud:
          'Dosen meminta kamu meninjau ulang penafsiran reliabilitas: alpha 0,852 tidak dibandingkan dengan r tabel dan tidak menunjukkan validitas.',
        bagian: 'Bab III · Keabsahan Data dan Etika dan Bab IV · Hasil',
        langkah:
          'Gunakan kriteria interpretasi alpha dari rujukan yang jelas, pisahkan penjelasan validitas dan reliabilitas, lalu cocokkan dengan output pengujian.',
      },
      part: 'quality',
      status: 'open',
      understood: true,
      taskId: s.tasks[0]?.id,
      sample: true,
    },
  ];
  s.stageLog = [{ stage: 0, text: 'Judul dipilih', by: 'menurut pengguna', date: addDaysIso(-120) }];
  /* Contoh pemeriksaan Bab IV, supaya Hasil Pemeriksaan, Progres, dan ringkasan Mentor ikut terisi. */
  const naskah =
    'BAB IV HASIL DAN PEMBAHASAN\nHasil Penelitian\nUji reliabilitas instrumen menghasilkan nilai Cronbach’s Alpha 0,852. Nilai ini lebih besar dari r tabel 0,098 sehingga seluruh butir dinyatakan valid dan reliabel.\nData menunjukkan sebanyak 72% mahasiswa pernah menonton film bertema pendidikan seksual dalam enam bulan terakhir.\nPembahasan\nTemuan wawancara memperlihatkan film membantu mahasiswa memulai percakapan tentang kesehatan reproduksi.';
  const findings = findIssues(naskah, { chapters: [], title: '' }).map((f, i) => ({ ...f, id: 'f-contoh-' + (i + 1) }));
  const reliab = findings.find(f => f.part === 'quality');
  if (reliab && s.tasks[0]) {
    reliab.taskId = s.tasks[0].id;
    s.tasks[0].findingIds = [reliab.id];
  }
  s.reviews = [
    {
      id: 'rv-contoh',
      date: new Date(Date.now() - 2 * 864e5).toISOString(),
      mode: 'bab',
      prep: '',
      chapter: '4',
      part: '',
      title: ALERIN.title,
      focus: 'Apakah pelaporan reliabilitas sudah tepat?',
      scope: 'Bab IV · Hasil dan Pembahasan',
      files: [],
      pasted: naskah.length,
      sections: ['Hasil', 'Pembahasan'],
      findings,
      strengths: findStrengths(naskah, { title: ALERIN.title }, findings),
      textLen: naskah.length,
      sample: true,
    },
  ];
  s.reviewReady = true;
  s.periksa = { mode: 'bab', chapter: '4', part: '', prep: 'sidang', text: naskah, focus: '', title: ALERIN.title };
  s.guide = {
    view: 'guide',
    part: 'background',
    fields: {
      background: {
        f0: 'Film sebagai media pendidikan seksual pada mahasiswa di Kota Malang',
        f1: 'Mahasiswa banyak mencari informasi kesehatan reproduksi dari film karena topik ini jarang dibahas di rumah.',
        f2: 'Belum diketahui bagaimana mahasiswa memaknai film sebagai sumber pendidikan seksual.',
        f3: 'Data observasi awal diskusi kelompok terarah mahasiswa dan ketersediaan konten film edukasi di Kota Malang.',
      },
    },
    guidance: { background: true },
    saved: { background: addDaysIso(-90) + 'T09:00:00+07:00' },
  };
  s.konteks = {
    chapter: '4',
    method: 'Metode campuran',
    deadline: addDaysIso(150),
    kendala: 'Belum yakin cara melaporkan uji reliabilitas instrumen.',
    title: '',
    savedAt: addDaysIso(-100) + 'T08:30:00+07:00',
  };
  s.target = { date: addDaysIso(10), text: 'Kirim revisi Bab IV ke pembimbing' };
  s.mentorNote = 'Saya masih ragu cara melaporkan hasil uji reliabilitas di Bab IV. Mohon arahan mentor.';
  s.agendas = [
    {
      id: 'ag-sample',
      title: 'Bimbingan: bahas pelaporan reliabilitas',
      date: addDaysIso(4),
      time: '10.00',
      kind: 'user',
      remind: true,
      sample: true,
    },
  ];
  s.files = [
    {
      id: 'f-sample-proposal',
      context: 'task-part-background',
      name: 'Draft_Proposal_Skripsi_Bab1-3.docx',
      size: 245760,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      time: addDaysIso(-14) + 'T10:30:00+07:00',
    },
    {
      id: 'f-sample-reliab',
      context: 'task-reliabilitas',
      name: 'Lampiran_Uji_Reliabilitas_SPSS.pdf',
      size: 512000,
      type: 'application/pdf',
      time: addDaysIso(-2) + 'T14:15:00+07:00',
    },
  ];
  s.history = sampleHistory();
  return s;
}

function sampleHistory() {
  return [
    {
      id: 'rw-sample-naskah',
      category: 'mulai',
      kind: 'naskah-gabungan',
      title: 'Draf Proposal Skripsi (Bab I–III)',
      detail: 'Halaman Sampul, Bab I, Bab II, dan Bab III',
      time: '2026-12-28T14:20:00+07:00',
      researchTitle: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
      sources: ['Pedoman_Skripsi.pdf'],
      downloadable: true,
      sections: [
        {
          heading: 'Bagian yang Tergabung',
          bullets: [
            'Halaman Sampul (format standar tanpa NIM)',
            'Bab I · Pendahuluan',
            'Bab II · Tinjauan Pustaka',
            'Bab III · Metode Penelitian',
          ],
        },
        {
          heading: 'Ringkasan Naskah Gabungan',
          text: 'Draf Proposal Skripsi (Bab I–III) telah terhimpun secara utuh untuk judul “Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang” dengan alur latar belakang, kajian teori konstruktivisme, serta rancangan metode campuran.',
        },
        {
          heading: 'Catatan Tata Letak Word',
          text: 'Dokumen diunduh dengan margin standar (kiri 4 cm, atas/bawah/kanan 3 cm), font Times New Roman 12 pt, spasi 1,5, tanpa NIM, dan dilengkapi Disclaimer Utama Alerin di bagian akhir.',
        },
      ],
    },
    {
      id: 'rw-sample-revisi-bab',
      category: 'periksa',
      kind: 'penerapan-revisi',
      title: 'Penerapan Revisi ke Bab II',
      detail: '2 perbaikan diterapkan pada Landasan Teori dan Kerangka Berpikir',
      time: '2026-12-28T13:05:00+07:00',
      researchTitle: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
      sources: ['Draft_Bab_II_Tinjauan_Pustaka.docx'],
      downloadable: true,
      columns: {
        leftTitle: 'Sebelum',
        rightTitle: 'Sesudah Diterapkan',
        items: [
          {
            heading: '1. Landasan Teori',
            left: 'Uraian teori konstruktivisme belum merinci tahapan pembentukan makna.',
            right: 'Menambahkan definisi konstruktivisme Jean Piaget beserta indikator skema, asimilasi, dan akomodasi.',
          },
          {
            heading: '2. Kerangka Berpikir',
            left: 'Alur keterkaitan media film dengan pengendalian diri mahasiswa masih terpisah.',
            right: 'Menyambungkan alur kebutuhan informasi → pemaknaan melalui film → regulasi pengendalian diri mahasiswa.',
          },
        ],
        snippetTitle: 'Cuplikan Draf Bab Setelah Diperbarui',
        snippetText:
          'Dalam perspektif konstruktivisme Jean Piaget, pemahaman mahasiswa dibentuk melalui proses skema, asimilasi, dan akomodasi saat menafsirkan pesan edukatif dalam film. Alur tersebut menjadi dasar dalam memetakan hubungan antara media film dan pengendalian diri.',
      },
    },
    {
      id: 'rw-sample-periksa',
      category: 'periksa',
      kind: 'hasil-periksa',
      title: 'Pemeriksaan Bab II: Arahan Dosen',
      detail: '3 temuan dari draf Bab II dan foto catatan bimbingan',
      time: '2026-12-28T10:12:00+07:00',
      researchTitle: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
      sources: ['Draft_Bab_II_Tinjauan_Pustaka.docx', 'Catatan_Bimbingan.jpg'],
      downloadable: true,
      columns: {
        leftTitle: 'Masukan / Arahan Dosen',
        rightTitle: 'Saran Perbaikan (Saran Alerin)',
        items: [
          {
            heading: '1. Landasan Teori',
            left: '“Definisi operasional konsep utama masih terlalu umum.”',
            right: 'Tambahkan definisi dari sumber rujukan utama, lalu jelaskan indikatornya satu per satu secara terstruktur.',
          },
          {
            heading: '2. Kerangka Berpikir',
            left: '“Alur hubungan antarvariabel/fokus penelitian belum kelihatan.”',
            right: 'Uraikan bagian pendidikan seksual dan media film terlebih dahulu sebelum menghubungkannya dengan pengendalian diri.',
          },
          {
            heading: '3. Penelitian Terdahulu',
            left: 'Temuan Tambahan Alerin: perbedaan dengan penelitianmu belum ditulis tegas.',
            right: 'Tutup setiap ringkasan penelitian terdahulu dengan satu kalimat yang menegaskan perbedaannya dengan penelitianmu.',
          },
        ],
      },
    },
    {
      id: 'rw-sample-bab1',
      category: 'mulai',
      kind: 'penyusunan-bab',
      title: 'Penyusunan Bab I: Latar Belakang',
      detail: 'Gambaran penyusunan, contoh penulisan, bahan pelengkap, dan referensi',
      time: '2026-12-27T19:30:00+07:00',
      researchTitle: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
      sources: ['Pedoman_Skripsi.pdf'],
      downloadable: true,
      sections: [
        {
          heading: 'Gambaran Penyusunan',
          text: 'Urutkan pemaparan dari kebutuhan pendidikan seksual mahasiswa, kondisi tabu di lingkungan sekitar, lalu alasan film dipilih sebagai media belajar mandiri.',
        },
        {
          heading: 'Contoh Penulisan',
          text: 'Keterbatasan diskusi terbuka mengenai kesehatan reproduksi mendorong sebagian mahasiswa mencari informasi secara mandiri melalui media audiovisual seperti film [lengkapi: data survei atau literatur pendukung].',
        },
        {
          heading: 'Bahan yang Perlu Kamu Lengkapi',
          bullets: [
            'Tambahkan minimal 2–3 rujukan jurnal terbaru terkait media edukasi audiovisual.',
            'Tegaskan konteks mahasiswa di Kota Malang sebagai batasan pengamatan awal.',
          ],
        },
        {
          heading: 'Referensi / DOI yang Dikutip',
          bullets: [
            'Orozco-Olvera, V., Shen, F., & Cluver, L. (2019). PLOS ONE. https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0209969',
          ],
        },
      ],
    },
    {
      id: 'rw-sample-keputusan',
      category: 'mulai',
      kind: 'keputusan',
      title: 'Penetapan Judul Penelitian',
      detail: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
      time: '2026-12-26T15:10:00+07:00',
      researchTitle: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
      sources: [],
      downloadable: false,
      sections: [
        {
          heading: 'Judul aktif yang ditetapkan',
          text: 'Peran Film sebagai Media Pendidikan Seksual pada Mahasiswa di Kota Malang',
        },
        {
          heading: 'Outline ringkas',
          bullets: [
            'Bab I: Pendahuluan',
            'Bab II: Tinjauan Pustaka',
            'Bab III: Metode Penelitian',
          ],
        },
      ],
    },
  ];
}
/* Skenario Mode Simulasi Naya untuk Progres Aktif (Revisi 18 November): bagian penelitian, prasyarat, batas
   pekerjaan paralel, dan satu kartu antrean yang menunggu prasyarat. Aman dijalankan berulang. */
const SAMPLE_TASK_EXTRA = {
  reliabilitas: {
    bagian: 'Bab III · Keabsahan Data dan Bab IV · Hasil',
    doing: 'Cocokkan nilai alpha di naskah dengan keluaran pengujian, cantumkan dasar interpretasinya, lalu pisahkan penjelasan validitas dan reliabilitas.',
  },
  selaraskan: {
    bagian: 'Bab III · Instrumen Penelitian dan lampiran pengujian',
    doing: 'Cocokkan nama instrumen, jumlah butir, dan jenis pengujian di metode, tabel, narasi, dan lampiran.',
    depends: 'reliabilitas',
  },
  outline: {
    bagian: 'Bab IV · Hasil dan Pembahasan',
    doing: 'Susun subbagian hasil dan pembahasan mengikuti tiga rumusan masalah, lengkap dengan sumber bukti untuk setiap fokus.',
    limit: 'Subbagian yang memakai hasil uji instrumen diberi penanda “menunggu” sampai Selaraskan laporan pengujian instrumen selesai.',
  },
};
function applySampleTasks(s) {
  for (const t of s.tasks) {
    const x = SAMPLE_TASK_EXTRA[t.id];
    if (!x) continue;
    for (const k of Object.keys(x)) if (t[k] === undefined || (k === 'doing' && t.doing === t.reason)) t[k] = x[k];
  }
  if (!s.tasks.some(t => t.id === 'narasi'))
    s.tasks.push({
      id: 'narasi',
      title: 'Perbarui narasi hasil uji instrumen di Bab IV',
      phase: 7,
      kind: 'main',
      status: 'queued',
      depends: 'selaraskan',
      bagian: 'Bab IV · Hasil',
      reason: 'Narasi hasil memakai laporan instrumen yang sudah diselaraskan, jadi dikerjakan setelahnya.',
      doing: 'Sesuaikan narasi dan tabel hasil uji instrumen di Bab IV dengan laporan pengujian yang sudah diselaraskan.',
      deliverable: 'Narasi dan tabel hasil uji instrumen di Bab IV yang sesuai dengan laporan pengujian terbaru.',
      criteria: ['Narasi hasil memakai nilai pengujian terbaru.', 'Tabel hasil sesuai dengan lampiran pengujian.'],
      steps: [],
      evidence: '',
      checks: [],
      findingIds: [],
      discussion: [],
      sample: true,
      source: 'Skenario contoh',
    });
}
function setHome(patch) {
  S.home = { ...(S.home || {}), ...patch };
}
