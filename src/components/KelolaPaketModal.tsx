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
  icon: string;
  iconClass: string;
  framedIcon: boolean;
}

const FEATURE_META: Record<PackageFeatureKey, FeatureMeta> = {
  parafrase: {
    name: "Alerin Parafrase",
    icon: "377ce.svg",
    iconClass: "h-[18px] w-[20px]",
    framedIcon: true,
  },
  skripsi: {
    name: "Alerin Skripsi",
    icon: "4d2e9.svg",
    iconClass: "h-[18px] w-[22px]",
    framedIcon: true,
  },
  chat: {
    name: "Alerin Chat",
    icon: "05de5.svg",
    iconClass: "h-11 w-11",
    framedIcon: false,
  },
  jurnal: {
    name: "Alerin Jurnal",
    icon: "5ad2c.svg",
    iconClass: "h-11 w-11",
    framedIcon: false,
  },
};

const FEATURE_BENEFITS: Record<PackageFeatureKey, Record<PackageTier, string[]>> = {
  parafrase: {
    gratis: [
      "Uji parafrase teks singkat terbatas",
      "Pilihan gaya bahasa akademik dasar",
    ],
    plus: [
      "Parafrase alami dengan mempertahankan makna asli",
      "Gaya bahasa Formal Akademik dan Ringkas",
      "Optimasi lolos uji kemiripan dasar",
      "Kapasitas hingga 5.000 kata per dokumen",
    ],
    pro: [
      "Parafrase mendalam bebas plagiasi & AI detector",
      "Semua gaya bahasa (Formal, Ringkas, Luwes, Baku)",
      "Terintegrasi Alerin Chat untuk eksplorasi diksi",
      "Mendukung naskah hingga 10.000 kata per dokumen",
    ],
  },
  skripsi: {
    gratis: [
      "Pratinjau kerangka penyusunan skripsi dasar",
      "Panduan struktur umum Bab 1–5",
    ],
    plus: [
      "Panduan terarah penyusunan draf Bab 1 sampai Bab 5",
      "Review kesesuaian rumusan masalah dan metode",
      "Format penulisan otomatis daftar pustaka & tabel",
      "Bantuan penyusunan catatan revisi dosen",
    ],
    pro: [
      "Pendampingan penuh Bab 1–5 dan instrumen riset",
      "Konsultasi revisi dosen intensif tanpa batas",
      "Generator kerangka, lampiran & matriks analisis",
      "Prioritas respons model penalaran akademik penuh",
    ],
  },
  chat: {
    gratis: [
      "Akses obrolan akademik dasar dengan kuota harian",
      "Ringkasan materi kuliah standar",
    ],
    plus: [
      "Diskusi interaktif ide dan topik penelitian",
      "Penyusunan outline bab dan alur argumen runtut",
      "Konsultasi konsep teori dan telaah pustaka",
      "Akses model respons cepat untuk tugas kuliah",
    ],
    pro: [
      "Akses penuh model penalaran tingkat lanjut",
      "Simulasi tanya-jawab presentasi dan sidang skripsi",
      "Analisis lampiran dokumen dan materi kapasitas besar",
      "Prioritas antrean respons AI tercepat 24 jam",
    ],
  },
  jurnal: {
    gratis: [
      "Pencarian referensi jurnal dengan kuota terbatas",
      "Pratinjau abstrak publikasi ilmiah",
    ],
    plus: [
      "Eksplorasi jurnal nasional SINTA & Scopus",
      "Ringkasan matriks sintesis literatur dasar",
      "Format sitasi instan APA 7th, IEEE & Harvard",
      "Simpan & kelola koleksi referensi pribadi",
    ],
    pro: [
      "Akses 200 juta+ artikel ilmiah & repositori dunia",
      "Peta penelitian & deteksi gap riset tanpa batas",
      "Tanya-jawab interaktif langsung ke file PDF jurnal",
      "Ekspor referensi massal ke Mendeley & Zotero",
    ],
  },
};

export const DEFAULT_ACTIVE_PACKAGES: ManagedPackageItem[] = [
  {
    id: "pkg-chat-pro",
    featureKey: "chat",
    tier: "pro",
    duration: "1_bulan",
    price: 80000,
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
    price: 107000,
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
    price: 69000,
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
    price: 47000,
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
  onUpgradePackage,
  onRenewPackage,
  onCancelPackage,
  onExplorePackages,
}: KelolaPaketContentProps) {
  const [expandedId, setExpandedId] = useState<string | null>(initialExpandedId);
  const [pendingCancelPkg, setPendingCancelPkg] = useState<ManagedPackageItem | null>(null);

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
        const benefits = FEATURE_BENEFITS[pkg.featureKey][pkg.tier] || [];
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
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl sm:h-11 sm:w-11 ${
                    meta.framedIcon ? "bg-[#eff6ff]" : ""
                  }`}
                >
                  <img
                    src={`/assets/fitur-design/${meta.icon}`}
                    alt={meta.name}
                    className={`${meta.iconClass} object-contain`}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="max-w-full truncate text-[13px] font-bold text-slate-900 sm:text-[15px]">
                    {meta.name} - {tierLabel}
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

                  {/* Benefit Paket (Dinamis per fitur & tier) */}
                  <div className="mt-4">
                    <p className="text-sm font-bold text-[#1D293D]">Benefit paket</p>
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

                      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Batalkan Paket</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            Hentikan paket {meta.name} - {tierLabel} sekarang. Benefit aktif akan langsung berhenti.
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
              Apakah kamu yakin untuk membatalkan paket?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Paket <span className="font-semibold text-slate-700">{FEATURE_META[pendingCancelPkg.featureKey].name} - {TIER_LABEL[pendingCancelPkg.tier]}</span> akan langsung dihentikan dan seluruh benefit aktifnya tidak lagi berlaku.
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
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[400] flex items-center justify-center overflow-y-auto bg-slate-950/55 px-4 py-6 backdrop-blur-sm"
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
          className="absolute -right-3 -top-3 z-10 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition-colors hover:bg-slate-100 hover:text-slate-800"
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
                Pilih paket di bawah untuk melihat rincian, benefit, atau mengelola statusnya.
              </p>
            </div>
            {packages.length > 0 && (
              <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1A73E8]">
                {packages.length} Paket Aktif
              </span>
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
