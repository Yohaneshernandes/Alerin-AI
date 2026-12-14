export const MAX_PINNED_RIWAYAT = 3;
export const RIWAYAT_STORAGE_KEY = "alerin_mobile_riwayat";
export const RIWAYAT_BATCH_SIZE = 10;

export type BaseRiwayatItem = {
  id: string;
  title: string;
  time?: string;
  pinned?: boolean;
};

export type ArchivedRiwayatItem = {
  id: string;
  title: string;
  time: string;
  msgs: never[];
};

const ARCHIVE_TITLES = [
  "Diskusi Riset Akademik",
  "Review Literatur Jurnal",
  "Analisis Data Uji Hipotesis",
  "Konsultasi Dosen Pembimbing",
  "Format Penulisan Sitasi",
  "Penyusunan Kerangka Teori",
  "Validasi Instrumen Penelitian",
  "Sintesis Artikel Scopus",
  "Parafrase Bab Pendahuluan",
  "Persiapan Seminar Proposal",
];

const ARCHIVE_TIMES = [
  "1 minggu lalu",
  "1 minggu lalu",
  "2 minggu lalu",
  "2 minggu lalu",
  "3 minggu lalu",
  "3 minggu lalu",
  "1 bulan lalu",
  "1 bulan lalu",
  "1 bulan lalu",
  "2 bulan lalu",
];

export const DEFAULT_UPGRADE_RIWAYAT_ITEMS: ArchivedRiwayatItem[] = [
  { id: "rw-u1", title: "Bantu cari ide judul skripsi ...", time: "Baru saja", msgs: [] },
  { id: "rw-u2", title: "Bantu buat kerangka BAB I...", time: "1 jam lalu", msgs: [] },
  { id: "rw-u3", title: "Parafrase abstrak agar be...", time: "3 jam lalu", msgs: [] },
  { id: "rw-u4", title: "Perbaiki struktur kalimat a...", time: "Kemarin", msgs: [] },
  { id: "rw-u5", title: "kajkjskjakjskj", time: "Kemarin", msgs: [] },
  { id: "rw-u6", title: "ini", time: "2 hari lalu", msgs: [] },
  { id: "rw-u7", title: "foto lanscpae", time: "3 hari lalu", msgs: [] },
  { id: "rw-u8", title: "dammmm", time: "4 hari lalu", msgs: [] },
  { id: "rw-1", title: "Rencana Ke Vietnam", time: "Baru saja", msgs: [] },
  { id: "rw-2", title: "Batas Waktu Magrib", time: "1 jam lalu", msgs: [] },
  { id: "rw-3", title: "Hadiah Lomba", time: "Kemarin", msgs: [] },
  { id: "rw-4", title: "Klarifikasi FGD", time: "2 hari lalu", msgs: [] },
  { id: "rw-5", title: "Hapus Memori MacBook", time: "3 hari lalu", msgs: [] },
  { id: "rw-6", title: "Memasukkan Device Realme", time: "27 Agu", msgs: [] },
  { id: "rw-7", title: "Analisis Variabel Regresi Berganda", time: "25 Agu", msgs: [] },
  { id: "rw-8", title: "Uji Validitas dan Reliabilitas SPSS", time: "24 Agu", msgs: [] },
  { id: "rw-9", title: "Pencarian Literatur Scopus Q1", time: "23 Agu", msgs: [] },
  { id: "rw-10", title: "Format Tabel dan Gambar APA 7th", time: "22 Agu", msgs: [] },
  { id: "rw-11", title: "Penulisan Batasan Masalah Skripsi", time: "20 Agu", msgs: [] },
  { id: "rw-12", title: "Saran Topik Seminar Proposal", time: "18 Agu", msgs: [] },
  { id: "rw-13", title: "Studi Kasus UI/UX Aplikasi Mobile", time: "17 Agu", msgs: [] },
  { id: "rw-14", title: "Analisis SWOT Bisnis Kopi Lokal", time: "15 Agu", msgs: [] },
  { id: "rw-15", title: "Teknik Sampling Stratified Random", time: "14 Agu", msgs: [] },
  { id: "rw-16", title: "Review Metodologi Kualitatif Fenomenologi", time: "12 Agu", msgs: [] },
  { id: "rw-17", title: "Pembuatan Kuesioner Skala Likert 5 Poin", time: "10 Agu", msgs: [] },
  { id: "rw-18", title: "Sintesis Teori Grand Theory Manajemen", time: "08 Agu", msgs: [] },
  { id: "rw-19", title: "Pencegahan Turnitin AI Similarity", time: "05 Agu", msgs: [] },
  { id: "rw-20", title: "Format Penulisan Daftar Isi Otomatis Word", time: "03 Agu", msgs: [] },
];

/** Keep up to MAX_PINNED_RIWAYAT pinned items at the top of the list. */
export function sortPinnedRiwayat<T extends { pinned?: boolean }>(items: T[]): T[] {
  const pinnedRaw = items.filter((item) => item.pinned);
  const pinnedCapped = pinnedRaw.slice(0, MAX_PINNED_RIWAYAT);
  const overflowUnpinned = pinnedRaw
    .slice(MAX_PINNED_RIWAYAT)
    .map((item) => ({ ...item, pinned: false }));
  const unpinned = items.filter((item) => !item.pinned);
  return [...pinnedCapped, ...overflowUnpinned, ...unpinned];
}

/** Generate a batch of archived riwayat items so infinite scroll always yields 10 items. */
export function createArchivedRiwayatBatch(
  existingCount: number,
  batchSize: number = RIWAYAT_BATCH_SIZE
): ArchivedRiwayatItem[] {
  const timestamp = Date.now();
  return Array.from({ length: batchSize }, (_, idx) => {
    const number = existingCount + idx + 1;
    return {
      id: `rw-arc-${timestamp}-${idx + 1}`,
      title: `${ARCHIVE_TITLES[idx % ARCHIVE_TITLES.length]} #${number}`,
      time: ARCHIVE_TIMES[idx % ARCHIVE_TIMES.length],
      msgs: [],
    };
  });
}

/** Append missing defaults or a fresh 10-item archived batch and sort pinned items first. */
export function appendNextRiwayatBatch<T extends BaseRiwayatItem>(
  prev: T[],
  defaults: readonly T[],
  batchSize: number = RIWAYAT_BATCH_SIZE
): T[] {
  const existingIds = new Set(prev.map((item) => item.id));
  const missing = defaults.filter((item) => !existingIds.has(item.id));
  let nextList = [...prev];

  if (missing.length >= batchSize) {
    nextList = [...nextList, ...missing];
  } else {
    if (missing.length > 0) {
      nextList = [...nextList, ...missing];
    }
    const remainingNeeded = batchSize - missing.length;
    nextList = [
      ...nextList,
      ...(createArchivedRiwayatBatch(nextList.length, remainingNeeded) as unknown as T[]),
    ];
  }

  return sortPinnedRiwayat(nextList);
}
