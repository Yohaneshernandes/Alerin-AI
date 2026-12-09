import React, { useState } from "react";
import { useNavigate } from "react-router";

export type FeatureLimitMode = "gratis" | "plus" | "pro";

export type FeatureLimitCopy = Record<
  FeatureLimitMode,
  {
    tierLabel: string;
    title: string;
    description: string;
  }
>;

interface FeatureLimitModalProps {
  open: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
  featureKey: "jurnal" | "skripsi";
  featureTitle: string;
  subtitle: string;
  dialogAriaLabel: string;
  logoContent: React.ReactNode;
  copyByMode: FeatureLimitCopy;
  onOpenPricing: (preferredTier?: "plus" | "pro") => void;
  initialMode?: FeatureLimitMode;
}

/**
 * Shared centered quota/limit popup for Alerin features (Jurnal & Skripsi).
 * Clicking the header logo cycles through Plus -> Pro -> Gratis limit states.
 */
export default function FeatureLimitModal({
  open,
  onClose,
  isDarkMode = false,
  featureKey,
  featureTitle,
  subtitle,
  dialogAriaLabel,
  logoContent,
  copyByMode,
  onOpenPricing,
  initialMode = "plus",
}: FeatureLimitModalProps) {
  const navigate = useNavigate();
  const [limitMode, setLimitMode] = useState<FeatureLimitMode>(initialMode);

  if (!open) return null;

  const content = copyByMode[limitMode];
  const cycleLimitMode = () => {
    setLimitMode((prev) =>
      prev === "plus" ? "pro" : prev === "pro" ? "gratis" : "plus",
    );
  };

  const handleOpenUsage = (tier: "plus" | "pro") => {
    onClose();
    window.dispatchEvent(
      new CustomEvent("alerin-open-usage-modal", {
        detail: { featureKey, tier },
      }),
    );
  };

  return (
    <div
      className="fixed inset-0 z-[390] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-[3px] animate-in fade-in duration-150"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dialogAriaLabel}
        onClick={(event) => event.stopPropagation()}
        className={`relative w-full max-w-[560px] rounded-2xl border p-5 shadow-2xl transition-all sm:rounded-[28px] sm:p-7 animate-in zoom-in-95 duration-150 ${
          isDarkMode
            ? "border-slate-700 bg-slate-900 text-slate-100"
            : "border-slate-100 bg-white text-slate-900"
        }`}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={cycleLimitMode}
              aria-label={`Ganti mode limit paket ${featureTitle} (saat ini: ${content.tierLabel})`}
              title={`Klik logo untuk ganti mode limit (saat ini: ${content.tierLabel})`}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-[1.06] active:scale-95"
            >
              {logoContent}
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={`font-['Plus_Jakarta_Sans:Bold',sans-serif] text-base font-bold sm:text-lg ${
                    isDarkMode ? "text-slate-100" : "text-slate-900"
                  }`}
                >
                  {featureTitle}
                </h2>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    isDarkMode
                      ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                      : "border-blue-200 bg-blue-50 text-blue-600"
                  }`}
                >
                  Sisa kuota 0%
                </span>
              </div>
              <p
                className={`mt-0.5 text-xs ${
                  isDarkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup pop up batas penggunaan ${featureTitle}`}
            className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isDarkMode
                ? "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        {/* Judul & Redaksi Sesuai Mode */}
        <div className="mt-5">
          <h3
            className={`font-['Plus_Jakarta_Sans:Bold',sans-serif] text-base font-bold leading-snug sm:text-lg ${
              isDarkMode ? "text-slate-100" : "text-slate-900"
            }`}
          >
            {content.title}
          </h3>
          <p
            className={`mt-1.5 text-[13px] leading-relaxed sm:text-sm ${
              isDarkMode ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {content.description}
          </p>
        </div>

        {/* Tombol Aksi Sesuai Mode Limit (Gratis / Plus / Pro) */}
        <div
          className={`mt-6 flex flex-wrap items-center justify-end gap-2 border-t pt-4 sm:flex-nowrap ${
            isDarkMode ? "border-slate-800" : "border-slate-100"
          }`}
        >
          {limitMode === "gratis" ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPricing();
              }}
              className="w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#1A73E8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1557b0] active:scale-[0.99] sm:w-auto"
            >
              Upgrade Paket Plus/Pro
            </button>
          ) : limitMode === "pro" ? (
            <>
              <button
                type="button"
                onClick={() => handleOpenUsage("pro")}
                className={`cursor-pointer whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isDarkMode
                    ? "text-slate-200 hover:bg-slate-800"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                Batas Penggunaan
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPricing("pro");
                }}
                className="cursor-pointer whitespace-nowrap rounded-xl bg-[#1A73E8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1557b0] active:scale-[0.99]"
              >
                Beli Ulang Paket
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleOpenUsage("plus")}
                className={`order-3 cursor-pointer whitespace-nowrap rounded-xl px-3 py-2.5 text-[12px] font-semibold transition-colors sm:order-1 sm:text-[13px] ${
                  isDarkMode
                    ? "text-slate-200 hover:bg-slate-800"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                Batas Penggunaan
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/upgrade?feature=${featureKey}&tier=pro&checkout=true`);
                }}
                className="order-2 cursor-pointer whitespace-nowrap rounded-xl bg-[#1A73E8] px-3.5 py-2.5 text-[12px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1557b0] active:scale-[0.99] sm:px-4 sm:text-[13px]"
              >
                Upgrade ke Pro
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/upgrade?feature=${featureKey}&tier=plus&checkout=true`);
                }}
                className={`order-1 cursor-pointer whitespace-nowrap rounded-xl border px-3 py-2.5 text-[12px] font-semibold transition-colors sm:order-3 sm:px-4 sm:text-[13px] ${
                  isDarkMode
                    ? "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"
                    : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                Beli Ulang Paket Plus
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
