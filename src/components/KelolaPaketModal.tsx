import React, { useState, useEffect } from "react";

export type PackageFeatureKey = "parafrase" | "skripsi" | "chat" | "jurnal";
export type PackageTier = "gratis" | "plus" | "pro";
export type PackageDuration = "1_bulan" | "7_hari";

export interface ManagedPackageItem {
  id: string;
  featureKey: PackageFeatureKey;
  tier: PackageTier;
  duration: PackageDuration;
  price: number;
  startDateIso: string;
  paymentMethod: string;
  status: "Aktif";
  remainingPercent?: number;
}

interface FeatureMeta {
  name: string;
}

const FEATURE_META: Record<PackageFeatureKey, FeatureMeta> = {
  parafrase: {
    name: "Alerin Parafrase",
  },
  skripsi: {
    name: "Alerin Skripsi",
  },
  chat: {
    name: "Alerin Chat",
  },
  jurnal: {
    name: "Alerin Jurnal",
  },
};

function renderPackageFeatureIcon(featureKey: PackageFeatureKey) {
  if (featureKey === "chat") {
    return (
      <svg
        aria-hidden="true"
        viewBox="12 12 20.3 20.3"
        fill="none"
        className="h-[21px] w-[21px]"
      >
        <path
          d="M18.7664 22.1414C18.7664 22.3484 18.5984 22.5164 18.3914 22.5164C18.1844 22.5164 18.0164 22.3484 18.0164 22.1414C18.0164 21.9344 18.1844 21.7664 18.3914 21.7664C18.5984 21.7664 18.7664 21.9344 18.7664 22.1414ZM22.5164 22.1414C22.5164 22.3484 22.3484 22.5164 22.1414 22.5164C21.9344 22.5164 21.7664 22.3484 21.7664 22.1414C21.7664 21.9344 21.9344 21.7664 22.1414 21.7664C22.3484 21.7664 22.5164 21.9344 22.5164 22.1414ZM26.2664 22.1414C26.2664 22.3484 26.0984 22.5164 25.8914 22.5164C25.6844 22.5164 25.5164 22.3484 25.5164 22.1414C25.5164 21.9344 25.6844 21.7664 25.8914 21.7664C26.0984 21.7664 26.2664 21.9344 26.2664 22.1414Z"
          stroke="#64748B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22.1414 31.1414C26.2447 31.1412 29.8288 28.3667 30.8574 24.3944M22.1414 31.1414C19.6564 31.1414 17.3664 30.2414 15.5914 28.7374L13.1414 29.6414L14.1884 26.4294C13.4875 25.1096 13.1276 23.6356 13.1414 22.1414C13.1414 17.1714 17.1714 13.1414 22.1414 13.1414C27.1114 13.1414 31.1414 17.1714 31.1414 22.1414C31.1414 22.9034 31.0464 23.6434 30.8674 24.3514"
          stroke="#64748B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (featureKey === "jurnal") {
    return (
      <svg
        aria-hidden="true"
        viewBox="10 13 24.2 18.2"
        fill="none"
        className="h-[19px] w-[23px]"
      >
        <path
          d="M24.0706 19.99V18.29C24.6206 18.0566 25.1831 17.8816 25.7581 17.765C26.3331 17.6483 26.9373 17.59 27.5706 17.59C28.0039 17.59 28.4289 17.6233 28.8456 17.69C29.2623 17.7566 29.6706 17.84 30.0706 17.94V19.54C29.6706 19.39 29.2664 19.2775 28.8581 19.2025C28.4498 19.1275 28.0206 19.09 27.5706 19.09C26.9373 19.09 26.3289 19.1691 25.7456 19.3275C25.1623 19.4858 24.6039 19.7066 24.0706 19.99V19.99M24.0706 25.49V23.79C24.6206 23.5566 25.1831 23.3816 25.7581 23.265C26.3331 23.1483 26.9373 23.09 27.5706 23.09C28.0039 23.09 28.4289 23.1233 28.8456 23.19C29.2623 23.2566 29.6706 23.34 30.0706 23.44V25.04C29.6706 24.89 29.2664 24.7775 28.8581 24.7025C28.4498 24.6275 28.0206 24.59 27.5706 24.59C26.9373 24.59 26.3289 24.665 25.7456 24.815C25.1623 24.965 24.6039 25.19 24.0706 25.49V25.49M24.0706 22.74V21.04C24.6206 20.8066 25.1831 20.6316 25.7581 20.515C26.3331 20.3983 26.9373 20.34 27.5706 20.34C28.0039 20.34 28.4289 20.3733 28.8456 20.44C29.2623 20.5066 29.6706 20.59 30.0706 20.69V22.29C29.6706 22.14 29.2664 22.0275 28.8581 21.9525C28.4498 21.8775 28.0206 21.84 27.5706 21.84C26.9373 21.84 26.3289 21.9191 25.7456 22.0775C25.1623 22.2358 24.6039 22.4566 24.0706 22.74V22.74M16.5706 26.09C17.3539 26.09 18.1164 26.1775 18.8581 26.3525C19.5998 26.5275 20.3373 26.79 21.0706 27.14V17.29C20.3873 16.89 19.6623 16.59 18.8956 16.39C18.1289 16.19 17.3539 16.09 16.5706 16.09C15.9706 16.09 15.3748 16.1483 14.7831 16.265C14.1914 16.3816 13.6206 16.5566 13.0706 16.79V26.69C13.6539 26.49 14.2331 26.34 14.8081 26.24C15.3831 26.14 15.9706 26.09 16.5706 26.09ZM23.0706 27.14C23.8039 26.79 24.5414 26.5275 25.2831 26.3525C26.0248 26.1775 26.7873 26.09 27.5706 26.09C28.1706 26.09 28.7581 26.14 29.3331 26.24C29.9081 26.34 30.4873 26.49 31.0706 26.69V16.79C30.5206 16.5566 29.9498 16.3816 29.3581 16.265C28.7664 16.1483 28.1706 16.09 27.5706 16.09C26.7873 16.09 26.0123 16.19 25.2456 16.39C24.4789 16.59 23.7539 16.89 23.0706 17.29V27.14ZM22.0706 30.09C21.2706 29.4566 20.4039 28.965 19.4706 28.615C18.5373 28.265 17.5706 28.09 16.5706 28.09C15.8706 28.09 15.1831 28.1816 14.5081 28.365C13.8331 28.5483 13.1873 28.8066 12.5706 29.14C12.2206 29.3233 11.8831 29.315 11.5581 29.115C11.2331 28.915 11.0706 28.6233 11.0706 28.24V16.19C11.0706 16.0066 11.1164 15.8316 11.2081 15.665C11.2998 15.4983 11.4373 15.3733 11.6206 15.29C12.3873 14.89 13.1873 14.59 14.0206 14.39C14.8539 14.19 15.7039 14.09 16.5706 14.09C17.5373 14.09 18.4831 14.215 19.4081 14.465C20.3331 14.715 21.2206 15.09 22.0706 15.59C22.9206 15.09 23.8081 14.715 24.7331 14.465C25.6581 14.215 26.6039 14.09 27.5706 14.09C28.4373 14.09 29.2873 14.19 30.1206 14.39C30.9539 14.59 31.7539 14.89 32.5206 15.29C32.7039 15.3733 32.8414 15.4983 32.9331 15.665C33.0248 15.8316 33.0706 16.0066 33.0706 16.19V28.24C33.0706 28.6233 32.9081 28.915 32.5831 29.115C32.2581 29.315 31.9206 29.3233 31.5706 29.14C30.9539 28.8066 30.3081 28.5483 29.6331 28.365C28.9581 28.1816 28.2706 28.09 27.5706 28.09C26.5706 28.09 25.6039 28.265 24.6706 28.615C23.7373 28.965 22.8706 29.4566 22.0706 30.09Z"
          fill="#64748B"
        />
      </svg>
    );
  }
  if (featureKey === "skripsi") {
    return (
      <img
        src="/assets/fitur-design/4d2e9.svg"
        alt={FEATURE_META.skripsi.name}
        className="h-[19px] w-[23px] object-contain"
      />
    );
  }
  return (
    <img
      src="/assets/fitur-design/377ce.svg"
      alt={FEATURE_META.parafrase.name}
      className="h-[19px] w-[21px] object-contain"
    />
  );
}

const FEATURE_BENEFITS: Record<PackageFeatureKey, Record<PackageTier, string[]>> = {
  parafrase: {
    gratis: [
      "Uji parafrase teks singkat terbatas",
      "Pilihan gaya bahasa akademik dasar",
    ],
    plus: [
      "Penggunaan lebih besar",
      "Pilihan mode parafrase",
      "Pilihan tingkat perubahan",
      "Unggahan Kata/Karakter 3.000-15.000",
      "Unggahan lebih besar",
      "Ukuran File 15 MB",
      "Penyimpanan 50 riwayat",
    ],
    pro: [
      "Penggunaan maksimum",
      "Pilihan mode parafrase",
      "Pilihan tingkat perubahan",
      "Unggahan Kata/Karakter 5.000/40.000",
      "Unggahan maksimum",
      "Penyimpanan 100 riwayat",
    ],
  },
  skripsi: {
    gratis: [
      "Pratinjau kerangka penyusunan skripsi dasar",
      "Panduan struktur umum Bab 1–5",
    ],
    plus: [
      "Kuota penyusunan dan pemeriksaan skripsi lebih besar",
      "Rekomendasi hingga 4 opsi judul penelitian",
      "Pemeriksaan teks lebih panjang, mulai dari draf per bab, proposal hingga keseluruhan naskah",
      "Unggah rekaman audio bimbingan hingga 15 MB",
      "Kapasitas penyimpanan hingga 20 file dan 20 sumber referensi",
      "Analisis dan gambaran penyusunan skripsi lebih mendalam",
    ],
    pro: [
      "Akses penyusunan, pemeriksaan, dan revisi skripsi paling leluasa hingga tahap persiapan sidang",
      "Rekomendasi hingga 5 opsi judul penelitian",
      "Pemeriksaan teks paling panjang hingga keseluruhan naskah skripsi (Bab I–selesai)",
      "Unggah rekaman audio bimbingan hingga 30 MB",
      "Kapasitas penyimpanan terbesar hingga 50 file dan 50 sumber referensi",
      "Analisis setiap bab dan gambaran penyusunan skripsi lebih menyeluruh sesuai kebutuhan",
    ],
  },
  chat: {
    gratis: [
      "Akses obrolan akademik dasar dengan kuota harian",
      "Ringkasan materi kuliah standar",
    ],
    plus: [
      "Akses ke seluruh model (Luma, Vera, dan Alta)",
      "Memori diperluas",
      "Kapasitas penggunaan lebih luas",
      "Analisis dokumen dan materi akademik lebih mendalam",
      "Kapasitas jawaban lebih panjang dan terperinci",
      "Analisis gambar dengan kapasitas penggunaan lebih besar",
      "Unggah dokumen dengan ukuran hingga 10 MB",
      "Kapasitas penyimpanan akun lebih luas",
    ],
    pro: [
      "Akses ke seluruh model (Luma, Vera, dan Alta)",
      "Memori maksimal",
      "Kapasitas penggunaan tertinggi",
      "Analisis dokumen kompleks dan materi akademik berskala besar",
      "Kapasitas jawaban terpanjang untuk pembahasan mendalam",
      "Analisis gambar dengan kapasitas penggunaan terbesar",
      "Unggah dokumen dengan ukuran hingga 20 MB",
      "Kapasitas penyimpanan akun maksimal",
    ],
  },
  jurnal: {
    gratis: [
      "Pencarian referensi jurnal dengan kuota terbatas",
      "Pratinjau abstrak publikasi ilmiah",
    ],
    plus: [
      "Kuota Cari Jurnal, Literature Review dan Peta Penelitian lebih besar",
      "Literature Review dengan analisis mendalam",
      "Analisis Peta Penelitian dengan cakupan paling luas",
      "Bandingkan lebih banyak jurnal dalam tabel penelitian",
      "Pencarian berbasis paragraf dengan input lebih panjang",
      "Pencarian jurnal melalui unggahan file hingga 20 MB",
      "Kapasitas koleksi jurnal lebih besar",
      "Lebih banyak rekomendasi jurnal sesuai topik riset",
      "Pembaruan rekomendasi lebih sering",
    ],
    pro: [
      "Akses Cari Jurnal, Literature Review dan Peta Penelitian paling tinggi",
      "Literature Review dengan analisis jurnal paling maksimal",
      "Analisis Peta Penelitian dengan pemetaan jurnal tanpa batas",
      "Kapasitas perbandingan jurnal terbesar dalam tabel penelitian",
      "Pencarian berbasis paragraf dengan kapasitas input terbesar",
      "Pencarian jurnal melalui unggahan file hingga 30 MB",
      "Kapasitas koleksi pribadi terbesar",
      "Pilihan rekomendasi jurnal paling banyak",
      "Kuota pembaruan rekomendasi tertinggi",
    ],
  },
};

export const DEFAULT_ACTIVE_PACKAGES: ManagedPackageItem[] = [
  {
    id: "pkg-chat-pro",
    featureKey: "chat",
    tier: "pro",
    duration: "1_bulan",
    price: 69000,
    startDateIso: "2026-12-01",
    paymentMethod: "GoPay",
    status: "Aktif",
    remainingPercent: 100,
  },
  {
    id: "pkg-skripsi-pro",
    featureKey: "skripsi",
    tier: "pro",
    duration: "1_bulan",
    price: 62000,
    startDateIso: "2026-11-20",
    paymentMethod: "Virtual Account BCA",
    status: "Aktif",
    remainingPercent: 76,
  },
  {
    id: "pkg-parafrase-plus",
    featureKey: "parafrase",
    tier: "plus",
    duration: "1_bulan",
    price: 25000,
    startDateIso: "2026-11-15",
    paymentMethod: "QRIS",
    status: "Aktif",
    remainingPercent: 42,
  },
  {
    id: "pkg-jurnal-pro",
    featureKey: "jurnal",
    tier: "pro",
    duration: "7_hari",
    price: 59000,
    startDateIso: "2026-11-30",
    paymentMethod: "Visa •••• 2048",
    status: "Aktif",
    remainingPercent: 88,
  },
];

const TIER_LABEL: Record<PackageTier, string> = {
  gratis: "Gratis",
  plus: "Plus",
  pro: "Pro",
};

function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function formatIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Hitung tanggal mulai dan berakhir secara konsisten sesuai durasi ("1_bulan" atau "7_hari"). */
function getFormattedPeriod(startDateIso: string, duration: PackageDuration): { start: string; end: string } {
  const [y, m, d] = startDateIso.split("-").map(Number);
  const startDate = new Date(y, (m || 1) - 1, d || 1);
  const endDate = new Date(startDate);
  if (duration === "1_bulan") {
    endDate.setMonth(endDate.getMonth() + 1);
  } else {
    endDate.setDate(endDate.getDate() + 7);
  }
  return {
    start: formatIndonesianDate(startDate),
    end: formatIndonesianDate(endDate),
  };
}

function getDurationText(duration: PackageDuration): string {
  return duration === "1_bulan" ? "Paket 1 bulan" : "Paket 7 hari";
}

function getSlashUnit(duration: PackageDuration): string {
  return duration === "1_bulan" ? "/bulan" : "/7 hari";
}

interface KelolaPaketContentProps {
  packages: ManagedPackageItem[];
  initialExpandedId?: string | null;
  invoicePlacement?: "inside" | "outside";
  onUpgradePackage: (pkg: ManagedPackageItem) => void;
  onRenewPackage?: (pkg: ManagedPackageItem) => void;
  onCancelPackage: (pkg: ManagedPackageItem) => void;
  onExplorePackages: () => void;
}

/**
 * Daftar multi-paket berkonsep Accordion (Expandable Card) dalam satu tampilan tanpa nested popup.
 */
export function KelolaPaketContent({
  packages,
  initialExpandedId = null,
  invoicePlacement = "inside",
  onUpgradePackage,
  onRenewPackage,
  onCancelPackage,
  onExplorePackages,
}: KelolaPaketContentProps) {
  const [expandedId, setExpandedId] = useState<string | null>(initialExpandedId);
  const [previewTierMap, setPreviewTierMap] = useState<Record<string, "plus" | "pro">>({});
  const [pendingCancelPkg, setPendingCancelPkg] = useState<ManagedPackageItem | null>(null);
  const [downloadedInvoiceId, setDownloadedInvoiceId] = useState<string | null>(null);

  const toggleBenefitTier = (pkgItem: ManagedPackageItem) => {
    setPreviewTierMap((prev) => {
      const current = prev[pkgItem.id] ?? pkgItem.tier;
      const next: "plus" | "pro" = current === "plus" ? "pro" : "plus";
      return { ...prev, [pkgItem.id]: next };
    });
  };

  const triggerInvoiceDownload = (downloadKey: string, filename: string) => {
    try {
      const link = document.createElement("a");
      link.href = "/invoice-alerin.pdf";
      link.download = filename;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadedInvoiceId(downloadKey);
      window.setTimeout(() => {
        setDownloadedInvoiceId((curr) => (curr === downloadKey ? null : curr));
      }, 2500);
    } catch {}
  };

  const renderInvoiceBox = (downloadKey: string, description: string, filename: string, outerClassName = "") => (
    <div className={`flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between ${outerClassName}`}>
      <div>
        <p className="text-sm font-semibold text-slate-800">Unduh Invoice</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
      <button
        type="button"
        onClick={() => triggerInvoiceDownload(downloadKey, filename)}
        className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#1A73E8] bg-white px-4 py-2 text-xs font-semibold text-[#1A73E8] transition-colors hover:bg-blue-50"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>{downloadedInvoiceId === downloadKey ? "Invoice Diunduh" : "Unduh Invoice"}</span>
      </button>
    </div>
  );

  useEffect(() => {
    if (initialExpandedId !== undefined) {
      setExpandedId(initialExpandedId);
    }
  }, [initialExpandedId]);

  if (packages.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center">
        <p className="text-sm font-bold text-slate-900">Belum ada paket aktif</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Semua paket Anda telah dibatalkan. Pilih paket fitur sesuai kebutuhan akademik Anda.
        </p>
        <button
          type="button"
          onClick={onExplorePackages}
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#1A73E8] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#1557b0]"
        >
          Lihat Pilihan Paket
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {packages.map((pkg) => {
        const meta = FEATURE_META[pkg.featureKey];
        const tierLabel = TIER_LABEL[pkg.tier];
        const isExpanded = expandedId === pkg.id;
        const period = getFormattedPeriod(pkg.startDateIso, pkg.duration);
        const activeBenefitTier = previewTierMap[pkg.id] ?? pkg.tier;
        const benefits = FEATURE_BENEFITS[pkg.featureKey][activeBenefitTier] || [];
        const canUpgrade = pkg.tier === "gratis" || pkg.tier === "plus";
        const remainingPercent = Math.max(0, Math.min(100, pkg.remainingPercent ?? 100));

        return (
          <div
            key={pkg.id}
            className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
              isExpanded ? "border-blue-200 shadow-sm" : "border-slate-200 hover:border-slate-300"
            }`}
          >
            {/* Preview Card Header (Klik untuk buka/tutup accordion) */}
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => setExpandedId(prev => (prev === pkg.id ? null : pkg.id))}
              className="flex w-full cursor-pointer items-center justify-between gap-2.5 p-3.5 text-left transition-colors hover:bg-slate-50/70 sm:gap-3 sm:p-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center sm:h-8 sm:w-8">
                  {renderPackageFeatureIcon(pkg.featureKey)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="max-w-full truncate text-[13px] font-bold text-slate-900 sm:text-[15px]">
                    {meta.name} {tierLabel}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {pkg.status}
                    </span>
                    <p className="truncate text-xs text-slate-500">{getDurationText(pkg.duration)}</p>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900 sm:text-base tabular-nums">
                    {pkg.tier === "gratis" ? "Gratis" : formatRupiah(pkg.price)}
                    {pkg.tier !== "gratis" && (
                      <span className="block text-[11px] font-medium text-slate-400">
                        {getSlashUnit(pkg.duration)}
                      </span>
                    )}
                  </p>
                </div>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                    isExpanded ? "rotate-180 text-blue-600" : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </button>

            {/* Detail Expandable (Slide Down) */}
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-slate-100 px-4 pb-4 pt-4">
                  {/* Informasi Paket */}
                  <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                    {[
                      ["Status Paket", pkg.status],
                      ["Tanggal Mulai", period.start],
                      ["Tanggal Berakhir", period.end],
                      ["Metode Pembayaran", pkg.paymentMethod],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between gap-4 py-2.5">
                        <dt className="text-xs text-slate-500">{label}</dt>
                        <dd className="text-right text-xs font-semibold text-slate-800">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Benefit Paket (Dinamis per fitur & klik tulisan Keunggulan untuk beralih Plus/Pro) */}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => toggleBenefitTier(pkg)}
                      title={`Klik untuk melihat Keunggulan ${activeBenefitTier === "plus" ? "Pro" : "Plus"}`}
                      className="inline-flex cursor-pointer items-center text-left text-sm font-bold text-[#1D293D] transition-colors hover:text-[#1A73E8]"
                    >
                      Keunggulan {TIER_LABEL[activeBenefitTier]}
                    </button>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {benefits.map((benefit) => (
                        <div key={benefit} className="flex items-start gap-2 text-xs text-slate-600">
                          <svg
                            className="mt-0.5 shrink-0 text-emerald-600"
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path d="m5 12 4 4L19 6" />
                          </svg>
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Batas Penggunaan Fitur (100% -> 0% selama masa aktif paket) */}
                  <div className="mt-4 border-t border-slate-200 pt-4">
                    <p className="text-sm font-bold text-[#1D293D]">Batas penggunaan</p>
                    <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-semibold text-slate-900">
                          Penggunaan {meta.name}
                        </span>
                        <span
                          className={`shrink-0 font-semibold tabular-nums ${
                            remainingPercent === 0 ? "text-red-600" : "text-slate-600"
                          }`}
                        >
                          {remainingPercent}% tersisa
                        </span>
                      </div>
                      <div
                        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label={`Sisa penggunaan ${meta.name}`}
                        aria-valuenow={remainingPercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full rounded-full bg-[#1A73E8] transition-all duration-300"
                          style={{ width: `${remainingPercent}%` }}
                        />
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-500">
                          Berlaku selama masa aktif paket hingga {period.end}
                        </p>
                        {remainingPercent === 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onRenewPackage ? onRenewPackage(pkg) : onExplorePackages()
                            }
                            className="shrink-0 cursor-pointer rounded-lg bg-[#1A73E8] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1557b0]"
                          >
                            Beli Lagi
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tindakan Paket */}
                  <div className="mt-5 border-t border-slate-200 pt-4">
                    <p className="text-sm font-bold text-[#1D293D]">Tindakan paket</p>
                    <div className="mt-3 space-y-2.5">
                      {canUpgrade && (
                        <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">Upgrade</p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {pkg.tier === "gratis"
                                ? `Tingkatkan ${meta.name} ke Plus atau Pro untuk membuka fitur penuh.`
                                : `Tingkatkan ${meta.name} ke paket Pro untuk kuota & akses maksimal.`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onUpgradePackage(pkg)}
                            className="shrink-0 cursor-pointer rounded-lg bg-[#1A73E8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1557b0]"
                          >
                            Upgrade
                          </button>
                        </div>
                      )}

                      {invoicePlacement === "inside" &&
                        renderInvoiceBox(
                          pkg.id,
                          `Unduh bukti pembayaran untuk paket ${meta.name} ${tierLabel}.`,
                          `INV-ALERIN-${pkg.featureKey.toUpperCase()}-${pkg.tier.toUpperCase()}.pdf`,
                        )}

                      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Batalkan Paket</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            Pembatalan akan langsung menghentikan seluruh akses {meta.name} {tierLabel}.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPendingCancelPkg(pkg)}
                          className="shrink-0 cursor-pointer rounded-lg border border-[#D33D3D] bg-[#D33D3D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#bd3434]"
                        >
                          Batalkan Paket
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Opsi penempatan Unduh Invoice di luar daftar fitur (diaktifkan lewat pill Paket Aktif) */}
      {invoicePlacement === "outside" &&
        renderInvoiceBox(
          "all-packages",
          `Unduh bukti pembayaran untuk ${packages.length} paket aktif Anda.`,
          "INV-ALERIN-PAKET-AKTIF.pdf",
          "rounded-2xl p-4",
        )}

      {/* Pop-up Konfirmasi Pembatalan Paket */}
      {pendingCancelPkg && (
        <div
          className="fixed inset-0 z-[450] flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-xs"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cancel-package-confirm-title"
          onMouseDown={(event) => {
            event.stopPropagation();
            if (event.target === event.currentTarget) setPendingCancelPkg(null);
          }}
        >
          <div
            onMouseDown={(event) => event.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xl animate-[gemini-zoom-in_0.16s_ease-out] sm:p-6"
          >
            <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#D33D3D]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h3 id="cancel-package-confirm-title" className="text-base font-extrabold text-slate-900">
              <span className="whitespace-nowrap">Apakah kamu yakin untuk</span>
              <br />
              <span className="whitespace-nowrap">membatalkan paket?</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Paket <span className="font-semibold text-slate-700">{FEATURE_META[pendingCancelPkg.featureKey].name} {TIER_LABEL[pendingCancelPkg.tier]}</span> akan langsung berakhir dan seluruh manfaat paket tidak{" "}
              <span className="whitespace-nowrap">dapat digunakan lagi.</span>
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:gap-2.5">
              <button
                type="button"
                onClick={() => setPendingCancelPkg(null)}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Tidak, Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelPackage(pendingCancelPkg);
                  setPendingCancelPkg(null);
                }}
                className="flex-1 cursor-pointer rounded-xl bg-[#D33D3D] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#bd3434]"
              >
                Ya, Batalkan Paket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface KelolaPaketModalProps {
  open: boolean;
  onClose: () => void;
  packages: ManagedPackageItem[];
  initialExpandedId?: string | null;
  feedbackMessage?: string | null;
  onUpgradePackage: (pkg: ManagedPackageItem) => void;
  onRenewPackage?: (pkg: ManagedPackageItem) => void;
  onCancelPackage: (pkg: ManagedPackageItem) => void;
  onExplorePackages: () => void;
}

/**
 * Pop-up tunggal "Kelola Paket" yang menampilkan daftar paket berkonsep Accordion.
 */
export default function KelolaPaketModal({
  open,
  onClose,
  packages,
  initialExpandedId = null,
  feedbackMessage,
  onUpgradePackage,
  onRenewPackage,
  onCancelPackage,
  onExplorePackages,
}: KelolaPaketModalProps) {
  const [invoicePlacement, setInvoicePlacement] = useState<"inside" | "outside">("inside");

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[400] flex items-center justify-center overflow-y-auto bg-slate-950/55 px-4 py-6 md:pt-14 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Kelola Paket"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-2xl overflow-visible rounded-2xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kelola paket"
          className="absolute -right-3 -top-3 sm:-right-5 sm:-top-10 md:-right-12 md:-top-11 z-10 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition-colors hover:bg-slate-100 hover:text-slate-800 md:shadow-lg"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="border-b border-slate-100 pl-6 pr-4 pb-3.5 pt-4 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Kelola Paket
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Pilih paket untuk melihat rincian, keunggulan, dan batas penggunaan.
              </p>
            </div>
            {packages.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setInvoicePlacement((prev) => (prev === "inside" ? "outside" : "inside"))
                }
                title={
                  invoicePlacement === "inside"
                    ? "Klik untuk memindahkan Unduh Invoice ke bawah daftar fitur"
                    : "Klik untuk mengembalikan Unduh Invoice ke dalam tiap fitur"
                }
                className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                  invoicePlacement === "outside"
                    ? "border-[#1A73E8] bg-[#1A73E8] text-white"
                    : "border-blue-200 bg-blue-50 text-[#1A73E8] hover:bg-blue-100/80"
                }`}
              >
                {packages.length} Paket Aktif
              </button>
            )}
          </div>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-4 py-4 sm:px-6">
          {feedbackMessage && (
            <div
              role="status"
              className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
            >
              <svg
                className="shrink-0 text-emerald-600"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
              <span>{feedbackMessage}</span>
            </div>
          )}
          <KelolaPaketContent
            packages={packages}
            initialExpandedId={initialExpandedId}
            invoicePlacement={invoicePlacement}
            onUpgradePackage={onUpgradePackage}
            onRenewPackage={onRenewPackage}
            onCancelPackage={onCancelPackage}
            onExplorePackages={onExplorePackages}
          />
        </div>
      </div>
    </div>
  );
}
