import { useRef, useState, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import FeatureLimitModal, { type FeatureLimitCopy } from "./FeatureLimitModal";

const assets = "/assets/parafrase-design";

const sampleText =
  "Penelitian ini bertujuan untuk mengkaji pengaruh teknologi informasi terhadap efisiensi kerja karyawan. Data dikumpulkan menggunakan metode survei dengan sampel sebanyak 120 responden dari berbagai perusahaan di Jakarta.";

const synonyms: Record<string, string> = {
  penelitian: "kajian",
  bertujuan: "dimaksudkan",
  mengkaji: "menganalisis",
  pengaruh: "dampak",
  terhadap: "pada",
  menggunakan: "memanfaatkan",
  menunjukkan: "memperlihatkan",
  meningkatkan: "mengoptimalkan",
  penting: "krusial",
};

function paraphraseText(text: string, intensity: number) {
  let result = text;
  Object.entries(synonyms)
    .slice(0, intensity === 25 ? 4 : 8)
    .forEach(([word, replacement]) => {
      result = result.replace(new RegExp(`\\b${word}\\b`, "gi"), match =>
        match[0] === match[0].toUpperCase()
          ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
          : replacement,
      );
    });
  return result;
}

function wordCount(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

const gayaParafrase = ["Semua Gaya", "Akademik", "Ringkas", "Profesional", "Kreatif", "Terstruktur"];

type ParafraseModeId = "academic" | "concise" | "professional" | "creative" | "structured";
type ParafraseIntensity = 25 | 55 | 85;
type ParafrasePackageTier = "plus" | "pro";
type ParafrasePackageDuration = "7d" | "30d";

const PARAFRASE_MODE_META: Record<
  ParafraseModeId,
  { label: string; desc: string }
> = {
  academic: {
    label: "Akademik",
    desc: "Terstruktur, mudah dipahami, dan sesuai untuk tulisan ilmiah.",
  },
  concise: {
    label: "Ringkas",
    desc: "Lebih singkat, padat, dan langsung ke inti tanpa mengubah makna.",
  },
  professional: {
    label: "Profesional",
    desc: "Nada formal, tegas, dan rapi untuk dokumen atau komunikasi profesional.",
  },
  creative: {
    label: "Kreatif",
    desc: "Pilihan diksi lebih variatif dan ekspresif tanpa mengubah pesan utama.",
  },
  structured: {
    label: "Terstruktur",
    desc: "Menata ulang alur kalimat agar lebih runtut dan sistematis.",
  },
};

const PARAFRASE_INTENSITY_META: Record<
  ParafraseIntensity,
  { label: string; desc: string }
> = {
  25: {
    label: "Ringan",
    desc: "Mengubah beberapa kata, struktur kalimat tetap.",
  },
  55: {
    label: "Sedang",
    desc: "Menyesuaikan susunan kalimat dengan makna tetap terjaga.",
  },
  85: {
    label: "Mendalam",
    desc: "Menulis ulang paragraf secara menyeluruh tanpa mengubah inti.",
  },
};

const PARAFRASE_PRICING: Record<
  ParafrasePackageTier,
  Record<ParafrasePackageDuration, number>
> = {
  plus: { "7d": 29000, "30d": 69000 },
  pro: { "7d": 39000, "30d": 93000 },
};

const PARAFRASE_LIMIT_COPY: FeatureLimitCopy = {
  gratis: {
    tierLabel: "Gratis",
    title: "Batas Paket Gratis Tercapai",
    description:
      "Yah, kuota penggunaan paket Alerin Parafrase Gratis kamu sudah mencapai batas (0% tersisa). Untuk melanjutkan parafrase naskah dan membuka akses penuh fitur parafrase, silakan pilih Upgrade Paket Plus/Pro.",
  },
  plus: {
    tierLabel: "Plus",
    title: "Batas Paket Plus Tercapai",
    description:
      "Yah, kuota penggunaan paket Alerin Parafrase Plus kamu telah mencapai batas (0% tersisa) untuk periode masa aktif paket saat ini. Kamu bisa memeriksa detail pemakaian, Upgrade ke Pro, atau Beli Ulang Paket Plus.",
  },
  pro: {
    tierLabel: "Pro",
    title: "Batas Paket Pro Tercapai",
    description:
      "Yah, kuota penggunaan paket Alerin Parafrase Pro kamu telah mencapai batas (0% tersisa) untuk periode masa aktif paket saat ini. Kamu bisa memeriksa detail pemakaian melalui Batas Penggunaan atau klik Beli Ulang Paket.",
  },
};

function formatRupiahShort(amount: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
}

interface ParafrasePackageSheetProps {
  open: boolean;
  onClose: () => void;
  activeTier: ParafrasePackageTier;
  activeDuration: ParafrasePackageDuration;
  onSelectUpgrade: (tier: ParafrasePackageTier, duration: ParafrasePackageDuration) => void;
}

function ParafrasePackageSheet({
  open,
  onClose,
  activeTier,
  activeDuration,
  onSelectUpgrade,
}: ParafrasePackageSheetProps) {
  const [selectedTier, setSelectedTier] = useState<ParafrasePackageTier>(activeTier);
  const [selectedDuration, setSelectedDuration] = useState<ParafrasePackageDuration>(activeDuration);

  if (!open) return null;

  const isCurrentActive =
    selectedTier === activeTier && selectedDuration === activeDuration;

  const specRows: Array<{
    label: string;
    hasInfo?: boolean;
    value: Record<ParafrasePackageTier, string>;
    icon: React.ReactNode;
  }> = [
    {
      label: "Jumlah penggunaan",
      value: { plus: "Kuota lebih besar", pro: "Penggunaan maksimum" },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      ),
    },
    {
      label: "Mode parafrase",
      value: { plus: "Semua", pro: "Semua" },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 3h6v6" />
          <path d="M10 14 21 3" />
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </svg>
      ),
    },
    {
      label: "Tingkat perubahan",
      value: { plus: "Semua", pro: "Semua" },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="2" y1="14" x2="6" y2="14" />
          <line x1="10" y1="8" x2="14" y2="8" />
          <line x1="18" y1="16" x2="22" y2="16" />
        </svg>
      ),
    },
    {
      label: "Kata/karakter",
      hasInfo: true,
      value: {
        plus: "2.500 kata · 20.000 karakter",
        pro: "5.000 kata · 40.000 karakter",
      },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      label: "Unggah file",
      value: {
        plus: "Sesuai kuota tersedia",
        pro: "Bebas selama kuota tersedia",
      },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      ),
    },
    {
      label: "Ukuran file",
      value: { plus: "20 MB", pro: "30 MB" },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 13v8" />
          <path d="m16 17-4-4-4 4" />
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
        </svg>
      ),
    },
    {
      label: "Penyimpanan",
      value: { plus: "50 riwayat", pro: "100 riwayat" },
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className="md:hidden fixed inset-0 z-[360] flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pilih Paket"
        onClick={event => event.stopPropagation()}
        className="relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[26px] bg-white px-5 pb-6 pt-2.5 shadow-2xl animate-[gemini-fade-in_0.18s_ease-out]"
      >
        {/* Drag Handle */}
        <div className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-slate-500/75" />

        {/* Header */}
        <div className="flex items-center justify-between pb-1">
          <h2 className="font-['Inter:Bold'] text-[20px] font-bold tracking-tight text-slate-900">
            Pilih Paket
          </h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        {/* Pilihan Tab Durasi: 7 Hari / 1 Bulan */}
        <div
          role="tablist"
          aria-label="Pilih durasi paket"
          className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl border border-slate-200/80 bg-slate-100 p-1"
        >
          {[
            { key: "7d" as const, label: "7 Hari" },
            { key: "30d" as const, label: "1 Bulan" },
          ].map(dur => {
            const isDurSelected = selectedDuration === dur.key;
            return (
              <button
                key={dur.key}
                type="button"
                role="tab"
                aria-selected={isDurSelected}
                onClick={() => setSelectedDuration(dur.key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isDurSelected
                    ? "bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {dur.label}
              </button>
            );
          })}
        </div>

        {/* 2 Pilihan Tier: Plus & Pro (persis gambar 2) */}
        <div className="mx-auto mt-3.5 grid w-full max-w-[272px] shrink-0 grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-1.5">
          {(["plus", "pro"] as const).map(tier => {
            const isSelected = selectedTier === tier;
            const isBadgeActive = tier === activeTier && selectedDuration === activeDuration;
            const price = PARAFRASE_PRICING[tier][selectedDuration];
            const durUnit = selectedDuration === "7d" ? "/7 hari" : "/bulan";
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setSelectedTier(tier)}
                className={`flex flex-col justify-between rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#0B1221] text-white shadow-sm"
                    : "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/70 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[13.5px] font-bold">
                    {tier === "plus" ? "Plus" : "Pro"}
                  </span>
                  {isBadgeActive && (
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${
                        isSelected
                          ? "bg-white/15 text-slate-100"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                      Aktif
                    </span>
                  )}
                </div>
                <p className={`mt-1 text-[10.5px] font-medium tabular-nums ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                  {formatRupiahShort(price)}
                  <span className="font-normal opacity-80">{durUnit}</span>
                </p>
              </button>
            );
          })}
        </div>

        {/* 7 Baris Spesifikasi (persis gambar 2) */}
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto divide-y divide-slate-100 pr-0.5">
          {specRows.map(row => (
            <div key={row.label} className="flex items-center justify-between gap-2 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700">
                  {row.icon}
                </span>
                <span className="flex items-center gap-1 truncate text-[12.5px] font-medium text-slate-800">
                  <span>{row.label}</span>
                  {row.hasInfo && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="shrink-0 text-slate-400">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  )}
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-xl border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                {row.value[selectedTier]}
              </span>
            </div>
          ))}
        </div>

        {/* Tombol Footer */}
        <div className="mt-4 pt-1">
          {isCurrentActive ? (
            <button
              type="button"
              disabled
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 text-[13px] font-semibold text-slate-400 cursor-default"
            >
              Paket Anda saat ini
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectUpgrade(selectedTier, selectedDuration)}
              className="w-full rounded-2xl bg-[#0B1221] py-3 text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-slate-800 active:scale-[0.99] cursor-pointer"
            >
              Pilih Paket ({formatRupiahShort(PARAFRASE_PRICING[selectedTier][selectedDuration])})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RiwayatParafraseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<"riwayat" | "tersimpan">("riwayat");
  const [query, setQuery] = useState("");
  const [gaya, setGaya] = useState("Semua Gaya");
  const [menuOpen, setMenuOpen] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[340] flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Riwayat dan tersimpan"
        onClick={event => event.stopPropagation()}
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[896px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl outline outline-1 outline-offset-[-1px] outline-neutral-200"
      >
        <header className="flex shrink-0 flex-col gap-5 border-b border-neutral-100 px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-['Inter:Bold'] text-2xl font-bold leading-7 text-neutral-950">Riwayat &amp; Tersimpan</h2>
            <div className="flex items-center gap-3">
              <div className="flex items-start rounded-xl bg-zinc-100 p-1 outline outline-1 outline-offset-[-1px] outline-zinc-200">
                <button
                  type="button"
                  onClick={() => setTab("riwayat")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold leading-4 transition-colors ${
                    tab === "riwayat" ? "bg-white text-zinc-900 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]" : "text-zinc-600"
                  }`}
                >
                  Riwayat
                  <span
                    className={`flex items-center justify-center rounded-lg px-1.5 py-0.5 text-[10px] font-semibold leading-4 ${
                      tab === "riwayat" ? "bg-neutral-100 text-zinc-600 outline outline-1 outline-offset-[-1px] outline-neutral-300" : "bg-neutral-200 text-zinc-600"
                    }`}
                  >
                    0
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("tersimpan")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold leading-4 transition-colors ${
                    tab === "tersimpan" ? "bg-white text-zinc-900 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]" : "text-zinc-600"
                  }`}
                >
                  Tersimpan
                  <span className="flex items-center justify-center rounded-lg bg-neutral-200 px-1.5 py-0.5 text-[10px] font-semibold leading-4 text-zinc-600">
                    0/3
                  </span>
                </button>
              </div>
              <button
                type="button"
                aria-label="Tutup riwayat"
                onClick={onClose}
                className="flex items-center justify-center rounded-lg p-1.5 transition-colors hover:bg-zinc-100"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#a3a3a3" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-72 flex-1">
              <img
                src={`${assets}/fee18.svg`}
                alt=""
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              />
              <input
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Cari teks riwayat..."
                className="w-full rounded-lg bg-neutral-50 py-1.5 pl-9 pr-3 text-xs text-zinc-700 outline outline-1 outline-offset-[-1px] outline-zinc-200 placeholder:text-neutral-400 focus:outline-blue-300"
              />
            </label>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(value => !value)}
                className="flex h-8 w-28 items-center justify-between gap-1.5 rounded-lg bg-neutral-50 pl-3 pr-2 py-1.5 text-xs font-semibold leading-4 text-zinc-600 outline outline-1 outline-offset-[-1px] outline-zinc-200"
              >
                {gaya}
                <img src={`${assets}/edf2d.svg`} alt="" className="h-4 w-4 shrink-0" />
              </button>
              {menuOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 top-[calc(100%+6px)] z-20 flex w-28 flex-col gap-[1.67px] rounded-lg bg-white p-[5px] shadow-[0px_6.67px_8.33px_-5px_rgba(0,0,0,0.1),0px_16.67px_20.83px_-4.17px_rgba(0,0,0,0.1)] outline outline-1 outline-offset-[-1px] outline-zinc-200/90"
                >
                  {gayaParafrase.map(option => (
                    <button
                      key={option}
                      type="button"
                      role="option"
                      aria-selected={gaya === option}
                      onClick={() => {
                        setGaya(option);
                        setMenuOpen(false);
                      }}
                      className={`flex items-center rounded-[10px] px-2.5 py-1.5 text-left text-xs leading-4 transition-colors ${
                        gaya === option ? "bg-zinc-100 font-medium text-zinc-900" : "font-normal text-zinc-700 hover:bg-slate-50"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-neutral-50/50 px-6 py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-zinc-100 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline outline-1 outline-offset-[-1px] outline-zinc-200/70">
            <img src={`${assets}/f6b44.svg`} alt="" className="h-8 w-8" />
          </div>
          <p className="mt-4 font-['Inter:Bold'] text-lg font-semibold leading-7 text-zinc-900">
            {tab === "riwayat" ? "Belum ada riwayat parafrase" : "Belum ada hasil tersimpan"}
          </p>
          <p className="mt-1 max-w-md text-sm font-['Inter:Regular'] leading-5 text-zinc-500">
            {tab === "riwayat"
              ? "Hasil parafrase akan tersimpan otomatis di sini selama 7 hari."
              : "Hasil parafrase yang kamu simpan akan muncul di sini."}
          </p>
          <span className="mt-4 rounded-full bg-zinc-100/70 px-3.5 py-2 text-xs font-medium leading-4 text-zinc-500 outline outline-1 outline-offset-[-1px] outline-zinc-200/60">
            {tab === "riwayat" ? "Mulai parafrase di editor untuk membuat riwayat." : "Simpan hasil parafrase untuk menambah daftar tersimpan."}
          </span>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-neutral-100 bg-white px-6 py-4">
          <div className="flex items-center gap-2">
            <img src={`${assets}/f6b44.svg`} alt="" className="h-4 w-4 shrink-0" />
            <p className="text-xs font-medium leading-4 text-zinc-900">
              Tersimpan: 0 dari 3 hasil • Kapasitas: 5 MB <span className="text-zinc-500">• Riwayat sementara tidak mengurangi kapasitas penyimpanan.</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-neutral-900 px-5 py-2 text-xs font-semibold leading-4 text-white transition-colors hover:bg-neutral-800"
          >
            Tutup
          </button>
        </footer>
      </div>
    </div>
  );
}

export default function ParafraseFigmaPanel({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [style, setStyle] = useState<"academic" | "concise">("academic");
  const [level, setLevel] = useState<25 | 55>(25);
  const [mobileMode, setMobileMode] = useState<ParafraseModeId>("academic");
  const [mobileIntensity, setMobileIntensity] = useState<ParafraseIntensity>(25);
  const [mobileLanguage, setMobileLanguage] = useState("Deteksi Otomatis");
  const [mobileLanguageOpen, setMobileLanguageOpen] = useState(false);
  const [mobileLanguageSearch, setMobileLanguageSearch] = useState("");
  const [packageSheetOpen, setPackageSheetOpen] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [activePackageTier] = useState<ParafrasePackageTier>("pro");
  const [activePackageDuration] = useState<ParafrasePackageDuration>("30d");
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileNotice, setFileNotice] = useState("");
  const [inputMode, setInputMode] = useState<"text" | "file">("text");
  const [riwayatOpen, setRiwayatOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const words = wordCount(input);
  const mobileWordLimit = activePackageTier === "pro" ? 5000 : 2500;
  const mobileCharLimit = activePackageTier === "pro" ? 40000 : 20000;
  const mobileFileMbLimit = activePackageTier === "pro" ? 30 : 20;

  const mobileLanguageGroups = [
    { label: "Deteksi cerdas", items: ["Deteksi Otomatis"] },
    { label: "Bahasa populer", items: ["Bahasa Indonesia", "Bahasa Inggris"] },
    {
      label: "Semua bahasa",
      items: [
        "Bahasa Arab",
        "Bahasa Belanda",
        "Bahasa Jepang",
        "Bahasa Jerman",
        "Bahasa Mandarin",
        "Bahasa Prancis",
        "Bahasa Spanyol",
      ],
    },
  ];

  const loadFile = (file: File) => {
    setFileNotice("");
    if (file.size > 2 * 1024 * 1024) {
      setFileNotice("Ukuran file maksimal 2 MB.");
      return;
    }
    if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = event => {
        setInput(String(event.target?.result || "").slice(0, 2000));
        setOutput("");
        setInputMode("text");
      };
      reader.readAsText(file);
      return;
    }
    setInput(sampleText);
    setOutput("");
    setFileNotice(`${file.name} berhasil dipilih. Teks contoh digunakan untuk pratinjau.`);
  };

  const selectLanguage = (event: MouseEvent<HTMLButtonElement>) => {
    const selected = event.currentTarget;
    const details = selected.closest("details");
    const label = details?.querySelector<HTMLElement>("[data-language-label]");
    details?.querySelectorAll<HTMLElement>("[data-language-option]").forEach(option => {
      const active = option === selected;
      option.classList.toggle("bg-[#f4f4f5]", active);
      option.classList.toggle("font-semibold", active);
      option.classList.toggle("hover:bg-slate-50", !active);
      option.querySelectorAll<HTMLElement>("[data-selected-mark]").forEach(mark => {
        mark.hidden = !active;
      });
    });
    const text = selected.textContent?.trim() ?? "";
    if (label) label.textContent = text === "Deteksi otomatis" ? "Deteksi Otomatis" : text;
    details?.removeAttribute("open");
  };

  const runParaphrase = (customIntensity?: number) => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setOutput("");
    setCopiedOutput(false);
    setProgress(12);
    const activeLevel = customIntensity ?? level;
    const timer = window.setInterval(() => {
      setProgress(value => Math.min(value + 16, 92));
    }, 120);
    window.setTimeout(() => {
      window.clearInterval(timer);
      setProgress(100);
      setOutput(paraphraseText(input, activeLevel));
      setLoading(false);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-[300] h-dvh w-full overflow-y-auto bg-[#F4F6F9] md:bg-[#f6f6f6] font-['Inter:Regular'] text-[#18181b]">
      {/* TAMPILAN MOBILE (khusus < md, persis referensi desain) */}
      <div className="md:hidden min-h-full bg-[#F4F6F9]">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 cursor-pointer"
                aria-label="Kembali"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m12 19-7-7 7-7" />
                  <path d="M19 12H5" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setLimitModalOpen(true)}
                aria-label="Informasi batas penggunaan Alerin Parafrase"
                title="Informasi batas penggunaan Alerin Parafrase"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-slate-100 transition-all hover:bg-slate-200/70 active:scale-95"
              >
                <img src={`${assets}/ba77d.svg`} alt="Alerin Parafrase" className="h-4 w-4 object-contain" />
              </button>
              <p className="truncate font-['Inter:Bold'] text-[15px] font-bold tracking-tight text-slate-900">
                Alerin Parafrase
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRiwayatOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <img src={`${assets}/cae7a.svg`} alt="" className="h-3.5 w-3.5" />
                <span>Riwayat</span>
              </button>
              <button
                type="button"
                onClick={() => setPackageSheetOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <span>{activePackageTier === "pro" ? "Pro" : "Plus"}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main className="px-3 pt-3 pb-8 space-y-3">
          {/* Card 1: Bahasa Hasil, Mode Parafrase, Tingkat Perubahan */}
          <section className="rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
            {/* Bahasa Hasil */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-600">
                BAHASA HASIL
              </p>
              <div className="relative mt-2">
                <button
                  type="button"
                  onClick={() => setMobileLanguageOpen(prev => !prev)}
                  aria-expanded={mobileLanguageOpen}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-[13px] font-medium text-slate-800 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <img src={`${assets}/00f9f.svg`} alt="" className="h-4 w-4" />
                    <span>{mobileLanguage}</span>
                  </span>
                  <img
                    src={`${assets}/edf2d.svg`}
                    alt=""
                    className={`transition-transform ${mobileLanguageOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {mobileLanguageOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                    <div className="border-b border-slate-100 bg-slate-50/70 p-2.5">
                      <label className="relative block">
                        <img src={`${assets}/fee18.svg`} alt="" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                        <input
                          type="search"
                          value={mobileLanguageSearch}
                          onChange={e => setMobileLanguageSearch(e.target.value)}
                          placeholder="Cari bahasa..."
                          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-[13px] outline-none placeholder:text-slate-400 focus:border-blue-300"
                        />
                      </label>
                    </div>
                    <div className="max-h-56 overflow-y-auto py-1">
                      {mobileLanguageGroups.map(group => {
                        const filtered = group.items.filter(item =>
                          item.toLowerCase().includes(mobileLanguageSearch.toLowerCase()),
                        );
                        if (filtered.length === 0) return null;
                        return (
                          <div key={group.label}>
                            <p className="px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                              {group.label}
                            </p>
                            {filtered.map(lang => {
                              const active = mobileLanguage === lang;
                              return (
                                <button
                                  key={lang}
                                  type="button"
                                  onClick={() => {
                                    setMobileLanguage(lang);
                                    setMobileLanguageOpen(false);
                                    setMobileLanguageSearch("");
                                  }}
                                  className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] ${
                                    active ? "bg-slate-100 font-semibold text-slate-900" : "text-slate-700 hover:bg-slate-50"
                                  }`}
                                >
                                  <span>{lang}</span>
                                  {active && <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mode Parafrase */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-600">
                  MODE PARAFRASE
                  <img src={`${assets}/2b021.svg`} alt="" className="h-3.5 w-3.5 opacity-80" />
                </span>
                <span className="text-[11px] text-slate-500">Pilih satu</span>
              </div>

              <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {(Object.keys(PARAFRASE_MODE_META) as ParafraseModeId[]).map(modeKey => {
                  const active = mobileMode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => setMobileMode(modeKey)}
                      className={`shrink-0 rounded-xl border px-4 py-2 text-[13px] transition-colors cursor-pointer ${
                        active
                          ? "border-[#0B1221] bg-[#0B1221] font-semibold text-white"
                          : "border-slate-200/90 bg-white font-medium text-slate-800 hover:border-slate-300"
                      }`}
                    >
                      {PARAFRASE_MODE_META[modeKey].label}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 flex items-start gap-2 text-[11.5px] leading-[1.45] text-slate-500">
                <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                <span>{PARAFRASE_MODE_META[mobileMode].desc}</span>
              </p>
            </div>

            <div className="my-3.5 border-t border-slate-100" />

            {/* Tingkat Perubahan */}
            <div>
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-600">
                TINGKAT PERUBAHAN
                <img src={`${assets}/2b021.svg`} alt="" className="h-3.5 w-3.5 opacity-80" />
              </span>

              <div className="mt-2.5 grid grid-cols-3 rounded-xl border border-slate-200/90 bg-white p-1">
                {([25, 55, 85] as ParafraseIntensity[]).map(intensity => {
                  const active = mobileIntensity === intensity;
                  return (
                    <button
                      key={intensity}
                      type="button"
                      onClick={() => setMobileIntensity(intensity)}
                      className={`rounded-lg py-2 text-[12.5px] transition-all cursor-pointer ${
                        active
                          ? "bg-[#0B1221] font-semibold text-white shadow-2xs"
                          : "font-medium text-slate-800 hover:text-slate-950"
                      }`}
                    >
                      {PARAFRASE_INTENSITY_META[intensity].label}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-[11.5px] text-slate-500">
                {PARAFRASE_INTENSITY_META[mobileIntensity].desc}
              </p>
            </div>
          </section>

          {/* Card 2: Editor Teks & Hasil Parafrase */}
          <section className="rounded-[20px] border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] space-y-3">
            {/* Sub-card Input Teks */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-[13.5px] font-bold text-slate-900">
                  <img src={`${assets}/d9eea.svg`} alt="" className="h-4 w-4" />
                  <span>Teks</span>
                </span>
                <div className="flex rounded-lg border border-slate-200/80 bg-slate-100 p-0.5 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setInputMode("text")}
                    className={`rounded-md px-3 py-1 transition-colors cursor-pointer ${
                      inputMode === "text" ? "bg-white font-semibold text-slate-900 shadow-2xs" : "font-medium text-slate-600"
                    }`}
                  >
                    Teks
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode("file")}
                    className={`rounded-md px-3 py-1 transition-colors cursor-pointer ${
                      inputMode === "file" ? "bg-white font-semibold text-slate-900 shadow-2xs" : "font-medium text-slate-600"
                    }`}
                  >
                    File
                  </button>
                </div>
              </div>

              {fileNotice && (
                <p className="border-b border-blue-100 bg-blue-50 px-3.5 py-2 text-[11.5px] text-blue-700">
                  {fileNotice}
                </p>
              )}

              {inputMode === "file" ? (
                <div className="flex min-h-[195px] items-center justify-center bg-white px-4 py-6">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-4 py-7 text-center transition-colors hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer"
                  >
                    <span className="flex size-11 items-center justify-center rounded-full bg-blue-50">
                      <svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 17.5V6.5" />
                        <path d="M9.8 10.7L14 6.5l4.2 4.2" />
                        <path d="M6.5 17.5V20a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5v-2.5" />
                      </svg>
                    </span>
                    <span className="mt-2.5 text-[13px] font-semibold text-slate-700">Unggah file di sini</span>
                    <span className="mt-0.5 text-[11.5px] text-slate-500">TXT, DOCX, atau PDF · Maks. {mobileFileMbLimit} MB</span>
                  </button>
                </div>
              ) : (
                <textarea
                  value={input}
                  maxLength={mobileCharLimit}
                  onChange={event => {
                    setInput(event.target.value);
                    setOutput("");
                    setCopiedOutput(false);
                  }}
                  placeholder="Masukkan teks kamu di sini..."
                  className="min-h-[195px] w-full resize-none bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-slate-900 outline-none placeholder:text-slate-400"
                />
              )}

              <div className="border-t border-slate-100 px-3.5 py-2.5">
                <p className="font-mono text-[11px] font-medium text-slate-500">
                  {words.toLocaleString("id-ID")}/{mobileWordLimit.toLocaleString("id-ID")} kata · {input.length.toLocaleString("id-ID")}/{mobileCharLimit.toLocaleString("id-ID")} karakter
                </p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#3b82f6] transition-all"
                    style={{ width: `${Math.min(100, (words / mobileWordLimit) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Sub-card Hasil Parafrase */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-[13.5px] font-bold text-slate-900">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-700">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                  <span>Hasil Parafrase</span>
                </span>
                {output && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(output).catch(() => {});
                      setCopiedOutput(true);
                      window.setTimeout(() => setCopiedOutput(false), 1800);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                  >
                    {copiedOutput ? "Tersalin" : "Salin"}
                  </button>
                )}
              </div>

              <div className="flex min-h-[140px] items-center justify-center p-4">
                {loading ? (
                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff]">
                      <span className="text-xs font-bold text-[#3b82f6]">{progress}%</span>
                    </div>
                    <p className="mt-2.5 text-[12.5px] font-semibold text-slate-700">Memproses tulisan...</p>
                  </div>
                ) : output ? (
                  <div className="w-full self-start whitespace-pre-wrap text-[13px] leading-relaxed text-slate-800">
                    {output}
                  </div>
                ) : (
                  <div className="text-center py-2">
                    <p className="text-[12.5px] font-medium text-slate-500">Hasil parafrasemu akan muncul di sini.</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">Masukkan teksmu, lalu klik “Parafrase”.</p>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!input.trim() || loading}
              onClick={() => runParaphrase(mobileIntensity)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-[13.5px] font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300 cursor-pointer"
            >
              <img src={`${assets}/bf9a5.svg`} alt="" />
              <span>Parafrase</span>
            </button>
          </section>
        </main>
      </div>

      {/* TAMPILAN DESKTOP (tetap seperti semula) */}
      <div className="hidden md:block">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#fcfcfc]/95 px-4 py-4 backdrop-blur-md md:px-[35px]">
        <div className="mx-auto flex max-w-[1461px] items-center gap-[15px]">
          <button
            type="button"
            onClick={onBack}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-slate-100"
            aria-label="Kembali"
          >
            <img src={`${assets}/6ae41.svg`} alt="" />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setLimitModalOpen(true)}
              aria-label="Informasi batas penggunaan Alerin Parafrase"
              title="Informasi batas penggunaan Alerin Parafrase"
              className="flex h-[50px] w-[50px] shrink-0 cursor-pointer items-center justify-center rounded-[15px] border border-[#e4e4e7] bg-[#f4f4f5] transition-all hover:bg-slate-200/70 active:scale-95"
            >
              <img src={`${assets}/ba77d.svg`} alt="Alerin Parafrase" />
            </button>
            <p className="truncate font-['Inter:Bold'] text-xl font-bold leading-[30px] text-black md:text-2xl">Alerin Parafrase</p>
          </div>
          <button
            type="button"
            onClick={() => setRiwayatOpen(true)}
            className="hidden items-center gap-2 rounded-xl border border-[#d4d4d8] bg-white px-[15px] py-2 font-['Plus_Jakarta_Sans:Medium'] text-xs font-medium text-[#27272a] sm:flex"
          >
            <img src={`${assets}/cae7a.svg`} alt="" />
            Riwayat
          </button>
          <button
            type="button"
            onClick={() => navigate("/upgrade?feature=parafrase&tier=plus&checkout=true")}
            className="flex items-center gap-2 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-[15px] py-2 font-['Inter:Medium'] text-xs font-medium text-[#3b82f6] cursor-pointer hover:bg-blue-100 transition-colors"
          >
            <img src={`${assets}/5ce6f.svg`} alt="" />
            Gratis
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1535px] px-4 pb-10 pt-5 md:px-[35px]">
        <div className="mb-5">
          <h1 className="font-['Inter:Bold'] text-2xl font-bold tracking-[-0.6px] text-black md:text-[36px] md:leading-9">
            Sampaikan dengan cara berbeda, tanpa mengubah inti tulisan.
          </h1>
        </div>

        <section className="rounded-[20px] border border-[#e4e4e7]/80 bg-[#fcfcfc] p-4 shadow-[0_0_0_1px_rgba(24,24,27,0.06),0_2px_8px_-2px_rgba(24,24,27,0.04)] md:p-7">
          <div className="grid gap-5 xl:grid-cols-[277px_minmax(0,1fr)_351px] xl:gap-[61px]">
            <div>
              <p className="font-['Plus_Jakarta_Sans:Bold'] text-xs font-bold uppercase tracking-[1px] text-[#3f3f46]">Bahasa hasil</p>
              <details className="group relative mt-2 w-full">
                <summary className="flex w-full cursor-pointer list-none items-center justify-between rounded-xl border border-[#e4e4e7] bg-white px-4 py-3 font-['Inter:Medium'] text-sm font-medium text-[#27272a] [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <img src={`${assets}/00f9f.svg`} alt="" />
                    <span data-language-label>Deteksi Otomatis</span>
                  </span>
                  <img src={`${assets}/edf2d.svg`} alt="" className="transition-transform group-open:rotate-180" />
                </summary>
                <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-full min-w-[280px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#e4e4e7] bg-white shadow-[0_20px_25px_rgba(15,23,42,0.1),0_10px_10px_rgba(15,23,42,0.04)]">
                  <div className="border-b border-slate-100 bg-slate-50/60 p-3">
                    <label className="relative block">
                      <img src={`${assets}/fee18.svg`} alt="" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                      <input
                        type="search"
                        placeholder="Cari bahasa..."
                        onInput={event => {
                          const query = event.currentTarget.value.toLowerCase();
                          event.currentTarget
                            .closest("details")
                            ?.querySelectorAll<HTMLElement>("[data-language-option]")
                            .forEach(option => {
                              option.hidden = !option.textContent?.toLowerCase().includes(query);
                            });
                        }}
                        className="w-full rounded-lg border border-[#e4e4e7] bg-white py-2 pl-9 pr-3 text-sm outline-none placeholder:text-[#71717a] focus:border-blue-300"
                      />
                    </label>
                  </div>
                  <div className="max-h-[262px] overflow-y-auto py-1">
                    <p className="px-3.5 py-1 font-['Inter:Medium'] text-[11px] font-medium uppercase leading-5 tracking-[0.55px] text-[#71717a]">Deteksi cerdas</p>
                    <button
                      type="button"
                      data-language-option
                      onClick={selectLanguage}
                      className="flex w-full items-center justify-between bg-[#f4f4f5] px-3.5 py-2.5 text-left text-sm font-semibold"
                    >
                      <span className="flex items-center gap-2.5">
                        <img data-selected-mark src={`${assets}/620fc.svg`} alt="" className="h-4 w-4" />
                        Deteksi otomatis
                      </span>
                      <img data-selected-mark src={`${assets}/00768.svg`} alt="" className="h-4 w-4" />
                    </button>
                    <p className="px-3.5 py-1 font-['Inter:Medium'] text-[11px] font-medium uppercase leading-5 tracking-[0.55px] text-[#71717a]">Bahasa populer</p>
                    {["Bahasa Indonesia", "Bahasa Inggris"].map(language => (
                      <button
                        key={language}
                        type="button"
                        data-language-option
                        onClick={selectLanguage}
                        className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <img data-selected-mark hidden src={`${assets}/620fc.svg`} alt="" className="h-4 w-4" />
                          {language}
                        </span>
                        <img data-selected-mark hidden src={`${assets}/00768.svg`} alt="" className="h-4 w-4" />
                      </button>
                    ))}
                    <p className="border-t border-slate-100 px-3.5 py-1 font-['Inter:Medium'] text-[11px] font-medium uppercase leading-5 tracking-[0.55px] text-[#71717a]">Semua bahasa</p>
                    {["Bahasa Arab", "Bahasa Belanda", "Bahasa Jepang", "Bahasa Jerman", "Bahasa Mandarin", "Bahasa Prancis", "Bahasa Spanyol"].map(language => (
                      <button
                        key={language}
                        type="button"
                        data-language-option
                        onClick={selectLanguage}
                        className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2.5">
                          <img data-selected-mark hidden src={`${assets}/620fc.svg`} alt="" className="h-4 w-4" />
                          {language}
                        </span>
                        <img data-selected-mark hidden src={`${assets}/00768.svg`} alt="" className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 border-t border-slate-100 bg-slate-50/80 px-3.5 pb-2.5 pt-[11px] text-xs text-[#71717a]">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    24 bahasa didukung
                  </div>
                </div>
              </details>
              <p className="mt-2 text-xs text-[#71717a]">Bahasa antarmuka tidak mengubah bahasa hasil.</p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 font-['Plus_Jakarta_Sans:Bold'] text-xs font-bold uppercase tracking-[1px] text-[#3f3f46]">
                  Parafrase <img src={`${assets}/2b021.svg`} alt="" />
                </span>
                <span className="text-xs text-[#71717a]">Pilih satu</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {[
                  { id: "academic", label: "Akademik", locked: false },
                  { id: "concise", label: "Ringkas", locked: false },
                  { id: "professional", label: "Profesional", locked: true },
                  { id: "creative", label: "Kreatif", locked: true },
                  { id: "structured", label: "Terstruktur", locked: true },
                ].map(option => {
                  const active = style === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        if (option.locked) {
                          navigate("/upgrade?feature=parafrase&tier=pro&checkout=true");
                        } else {
                          setStyle(option.id as "academic" | "concise");
                        }
                      }}
                      className={`flex min-h-11 items-center justify-center gap-1 rounded-xl border px-3 font-['Inter:Medium'] text-sm font-medium transition-colors cursor-pointer ${
                        active ? "border-[#18181b] bg-[#18181b] text-white" : "border-[#e4e4e7] bg-white text-[#27272a] hover:border-slate-300"
                      } ${option.locked ? "opacity-80 hover:border-amber-400 hover:bg-amber-50/40" : ""}`}
                    >
                      {option.label}
                      {option.locked && <img src={`${assets}/21d5e.svg`} alt="" />}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 flex items-center gap-2 text-xs text-[#71717a]">
                <img src={`${assets}/2faaa.svg`} alt="" />
                {style === "academic"
                  ? "Formal, objektif, dan sesuai untuk tulisan ilmiah."
                  : "Lebih singkat tanpa mengubah makna utama."}
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1.5 font-['Plus_Jakarta_Sans:Bold'] text-xs font-bold uppercase tracking-[1px] text-[#3f3f46]">
                Perubahan <img src={`${assets}/2b021.svg`} alt="" />
              </span>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-[#e4e4e7] bg-[#f4f4f5] p-1">
                <button
                  type="button"
                  onClick={() => setLevel(25)}
                  className={`rounded-lg px-2 py-2 text-sm ${level === 25 ? "border border-[#e4e4e7]/60 bg-white shadow-sm" : ""}`}
                >
                  Ringan
                </button>
                <button
                  type="button"
                  onClick={() => setLevel(55)}
                  className={`rounded-lg px-2 py-2 text-sm ${level === 55 ? "border border-[#e4e4e7]/60 bg-white shadow-sm" : ""}`}
                >
                  Sedang
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/upgrade?feature=parafrase&tier=pro&checkout=true")}
                  className="flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-sm opacity-60 hover:opacity-100 hover:bg-amber-50 cursor-pointer"
                  title="Upgrade untuk membuka level Mendalam"
                >
                  Mendalam <img src={`${assets}/b8416.svg`} alt="" />
                </button>
              </div>
              <p className="mt-2 text-xs text-[#71717a]">
                {level === 25 ? "Pilihan kata berubah seperlunya." : "Kalimat diolah lebih luas dengan makna tetap terjaga."}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-[18px] rounded-[20px] border border-[#e4e4e7]/80 bg-[#fcfcfc] p-4 shadow-[0_0_0_1px_rgba(24,24,27,0.06),0_2px_8px_-2px_rgba(24,24,27,0.04)] md:p-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex min-h-[400px] flex-col overflow-hidden rounded-[10px] border border-[#e4e4e7] bg-white">
              <div className="flex h-14 items-center justify-between border-b border-[#e4e4e7] bg-[#fafafa] px-5">
                <span className="flex items-center gap-2 font-['Inter:Semi_Bold'] text-lg font-semibold">
                  <img src={`${assets}/d9eea.svg`} alt="" />
                  Teks Asli
                </span>
                <div className="flex rounded-lg border border-[#e4e4e7] bg-[#e4e4e7]/80 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setInputMode("text")}
                    className={`rounded-md px-3 py-1 transition-colors ${inputMode === "text" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`}
                  >
                    Teks
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode("file")}
                    className={`rounded-md px-3 py-1 transition-colors ${inputMode === "file" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"}`}
                  >
                    File
                  </button>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.pdf,.doc,.docx"
                  className="sr-only"
                  onChange={event => {
                    const file = event.target.files?.[0];
                    if (file) loadFile(file);
                  }}
                />
              </div>
              {fileNotice && <p className="border-b border-blue-100 bg-blue-50 px-5 py-2 text-xs text-blue-700">{fileNotice}</p>}
              {inputMode === "file" ? (
                <div className="flex min-h-[273px] flex-1 items-center justify-center bg-white px-6 py-10">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    onDragOver={event => event.preventDefault()}
                    onDrop={event => {
                      event.preventDefault();
                      const file = event.dataTransfer.files?.[0];
                      if (file) loadFile(file);
                    }}
                    className="flex w-full flex-col items-center justify-center rounded-2xl bg-neutral-50/30 px-6 py-10 text-center outline outline-2 outline-offset-[-2px] outline-zinc-200 transition-colors hover:bg-blue-50/30 hover:outline-blue-300"
                  >
                    <span className="flex size-14 items-center justify-center rounded-full bg-blue-50">
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M14 17.5V6.5" />
                        <path d="M9.8 10.7L14 6.5l4.2 4.2" />
                        <path d="M6.5 17.5V20a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5v-2.5" />
                      </svg>
                    </span>
                    <span className="mt-3.5 font-['Inter:Bold'] text-base font-semibold leading-6 text-zinc-700">Unggah file di sini</span>
                    <span className="mt-1 font-['Inter:Medium'] text-sm font-medium leading-5 text-zinc-500">TXT, DOCX, atau PDF</span>
                    <span className="mt-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium leading-4 text-zinc-500">Maks. 2 MB</span>
                  </button>
                </div>
              ) : (
                <textarea
                  value={input}
                  maxLength={2000}
                  onChange={event => {
                    setInput(event.target.value);
                    setOutput("");
                  }}
                  placeholder="Tempel teks kamu di sini..."
                  className="min-h-[273px] flex-1 resize-none bg-white px-8 py-7 font-['Inter:Regular'] text-base leading-[22px] text-[#18181b] outline-none placeholder:text-[#71717a]"
                />
              )}
              <div className="border-t border-[#e4e4e7] bg-[#fafafa] px-5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-['JetBrains_Mono:Medium'] text-sm font-medium text-[#71717a]">
                    {words}/300 kata · {input.length}/2000 karakter
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setInput(sampleText);
                      setOutput("");
                    }}
                    className="hidden font-['Inter:Medium'] text-sm font-medium text-[#3b82f6]"
                  >
                    Muat contoh
                  </button>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#3b82f6] transition-all"
                    style={{ width: `${Math.min(100, (words / 300) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex min-h-[400px] flex-col overflow-hidden rounded-[10px] border border-[#e4e4e7] bg-white">
              <div className="flex h-14 items-center gap-2 border-b border-[#e4e4e7] bg-[#fafafa] px-6 font-['Inter:Semi_Bold'] text-lg font-semibold">
                <img src={`${assets}/97bde.svg`} alt="" />
                Hasil Parafrase
              </div>
              <div className="flex min-h-[300px] flex-1 items-center justify-center p-6">
                {loading ? (
                  <div className="text-center">
                    <div className="mx-auto flex h-[59px] w-[59px] items-center justify-center rounded-full bg-[#eff6ff]">
                      <span className="font-['Inter:Bold'] text-sm font-bold text-[#3b82f6]">{progress}%</span>
                    </div>
                    <p className="mt-3 font-['Inter:Semi_Bold'] text-sm font-semibold">Memproses tulisan...</p>
                  </div>
                ) : output ? (
                  <div className="self-start whitespace-pre-wrap font-['Inter:Regular'] text-sm leading-6 text-[#27272a]">{output}</div>
                ) : (
                  <div className="text-center">
                    <div className="mx-auto flex h-[59px] w-[59px] items-center justify-center rounded-full bg-[#eff6ff]">
                      <img src={`${assets}/29fae.svg`} alt="" />
                    </div>
                    <p className="mt-3 font-['Inter:Semi_Bold'] text-sm font-semibold text-[#3f3f46]">Hasil parafrasemu akan muncul di sini.</p>
                    <p className="mt-1 max-w-xs font-['Inter:Regular'] text-[11px] leading-[15px] text-[#71717a]">
                      Masukkan teksmu, lalu klik “Parafrase”.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-['Inter:Semi_Bold'] text-base font-semibold">1 kali parafrase menggunakan 1 jatah proses</p>
              <p className="mt-1 max-w-2xl font-['Inter:Regular'] text-xs leading-5 text-[#71717a]">
                Jatah hanya berkurang setelah hasil parafrase berhasil dibuat. Mengedit, memeriksa ulang, menyimpan, dan mengunduh hasil tidak mengurangi jatah.
              </p>
            </div>
              <button
                type="button"
                disabled={!input.trim() || loading}
                onClick={() => runParaphrase()}
                className="flex min-w-36 items-center justify-center gap-2 rounded-xl bg-[#3b82f6] px-6 py-3 font-['Inter:Semi_Bold'] text-sm font-semibold text-white shadow-[0_7px_16px_rgba(59,130,246,0.22)] transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-blue-300"
              >
              <img src={`${assets}/bf9a5.svg`} alt="" />
              Parafrase
            </button>
          </div>
        </section>

        <section className="mt-[18px] rounded-[20px] border border-[#e4e4e7]/80 bg-[#fcfcfc] p-4 shadow-[0_0_0_1px_rgba(24,24,27,0.06),0_2px_8px_-2px_rgba(24,24,27,0.04)] md:p-6">
          <div className="border-b border-slate-200/80 pb-4">
            <h2 className="font-['Inter:Semi_Bold'] text-lg font-semibold md:text-xl">Lanjutkan ke fitur Alerin lainnya</h2>
          </div>
          <button
            type="button"
            className="mt-5 flex w-full items-center gap-4 rounded-[15px] border border-[#e4e4e7] bg-[#fafafa] p-[18px] text-left transition-colors hover:border-blue-200 hover:bg-blue-50/40"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] border border-slate-200/80 bg-white">
              <img src={`${assets}/1a98b.svg`} alt="" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-['Inter:Bold'] text-sm font-bold">Alerin Cek Naskah</span>
              <span className="mt-0.5 block font-['Inter:Regular'] text-xs text-[#71717a]">
                Ubah teks skripsi otomatis dengan pilihan gaya &amp; intensitas.
              </span>
            </span>
            <img src={`${assets}/5a1f0.svg`} alt="" />
          </button>
        </section>

        <aside className="mt-[18px] flex items-center gap-4 rounded-[15px] border border-[#e4e4e7]/80 bg-[#fcfcfc] px-5 py-4 shadow-[0_2px_4px_rgba(24,24,27,0.04)]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3b82f6]">
            <img src={`${assets}/5c089.svg`} alt="" />
          </span>
          <div>
            <p className="font-['Inter:Semi_Bold'] text-[15px] font-semibold">Pendamping, bukan penghapus sumber</p>
            <p className="mt-0.5 font-['Inter:Regular'] text-xs text-[#71717a]">
              Alerin mempertahankan kutipan dan mengingatkan atribusi. Hasil tetap perlu kamu periksa.
            </p>
          </div>
        </aside>
      </main>
      </div>

      <ParafrasePackageSheet
        open={packageSheetOpen}
        onClose={() => setPackageSheetOpen(false)}
        activeTier={activePackageTier}
        activeDuration={activePackageDuration}
        onSelectUpgrade={(tier, duration) => {
          setPackageSheetOpen(false);
          navigate(`/upgrade?feature=parafrase&tier=${tier}&duration=${duration}&checkout=true`);
        }}
      />
      <RiwayatParafraseModal open={riwayatOpen} onClose={() => setRiwayatOpen(false)} />
      <FeatureLimitModal
        open={limitModalOpen}
        onClose={() => setLimitModalOpen(false)}
        featureKey="parafrase"
        featureTitle="Alerin Parafrase"
        subtitle="Informasi status dan batas penggunaan paket Alerin Parafrase"
        dialogAriaLabel="Informasi Batas Penggunaan Alerin Parafrase"
        logoContent={
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/90 bg-slate-100 shadow-xs">
            <img src={`${assets}/ba77d.svg`} alt="Alerin Parafrase" className="h-5 w-5 object-contain" />
          </span>
        }
        copyByMode={PARAFRASE_LIMIT_COPY}
        onOpenPricing={(preferredTier) => {
          if (preferredTier) {
            navigate(`/upgrade?feature=parafrase&tier=${preferredTier}&checkout=true`);
          } else {
            navigate("/upgrade?feature=parafrase");
          }
        }}
      />
    </div>
  );
}
