import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import FeatureLimitModal, { type FeatureLimitCopy } from "./FeatureLimitModal";
import AlerinToast from "./AlerinToast";

interface AlerinSkripsiPanelProps {
  onBack: () => void;
  onOpenChat?: () => void;
  renderCalendarModal?: (
    open: boolean,
    onClose: () => void,
    onToast: (msg: string) => void,
    opts?: {
      openedFrom?: "beranda" | "peta";
      onCalendarChanged?: () => void;
      initialEditTarget?: { dateKey: string; index: number } | null;
    }
  ) => React.ReactNode;
}

const SKRIPSI_LIMIT_COPY: FeatureLimitCopy = {
  gratis: {
    tierLabel: "Gratis",
    title: "Batas Paket Gratis Tercapai",
    description:
      "Yah, kuota penggunaan paket Alerin Skripsi Gratis kamu sudah mencapai batas (0% tersisa). Untuk melanjutkan pendampingan skripsi dan membuka akses penuh fitur penulisan, silakan pilih Upgrade Paket Plus/Pro.",
  },
  plus: {
    tierLabel: "Plus",
    title: "Batas Paket Plus Tercapai",
    description:
      "Yah, kuota penggunaan paket Alerin Skripsi Plus kamu telah mencapai batas (0% tersisa) untuk periode masa aktif paket saat ini. Kamu bisa memeriksa detail pemakaian, Upgrade ke Pro, atau Beli Ulang Paket Plus.",
  },
  pro: {
    tierLabel: "Pro",
    title: "Batas Paket Pro Tercapai",
    description:
      "Yah, kuota penggunaan paket Alerin Skripsi Pro kamu telah mencapai batas (0% tersisa) untuk periode masa aktif paket saat ini. Kamu bisa memeriksa detail pemakaian melalui Batas Penggunaan atau klik Beli Ulang Paket.",
  },
};

export default function AlerinSkripsiPanel({ onBack, onOpenChat, renderCalendarModal }: AlerinSkripsiPanelProps) {
  const navigate = useNavigate();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarOpenedFrom, setCalendarOpenedFrom] = useState<"beranda" | "peta">("peta");
  const [calendarEditTarget, setCalendarEditTarget] = useState<{ dateKey: string; index: number } | null>(null);
  const [calToast, setCalToast] = useState<string | null>(null);
  const [iframeSrc] = useState(() => `/alerin-skripsi/index.html?v=20261221p146`);

  const notifyIframeCalendarChanged = useCallback(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage({ type: "alerinCalendarChanged" }, "*");
    } catch {}
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data === "openAlerinChat" || event.data?.type === "openAlerinChat") {
        if (onOpenChat) onOpenChat();
        else onBack();
      } else if (event.data === "backToAlerin" || event.data?.type === "backToAlerin") {
        onBack();
      } else if (event.data === "openSkripsiLimitModal" || event.data?.type === "openSkripsiLimitModal") {
        setLimitModalOpen(true);
      } else if (event.data === "openAlerinCalendar" || event.data?.type === "openAlerinCalendar") {
        setCalendarOpenedFrom(event.data?.source === "beranda" ? "beranda" : "peta");
        if (event.data?.editTarget?.dateKey) {
          setCalendarEditTarget({
            dateKey: String(event.data.editTarget.dateKey),
            index: Number(event.data.editTarget.index || 0),
          });
        } else {
          setCalendarEditTarget(null);
        }
        setCalendarOpen(true);
      } else if (event.data === "openUpgrade" || event.data?.type === "openUpgrade" || event.data?.action === "upgrade") {
        const tier = event.data?.tier === "pro" ? "pro" : "plus";
        const duration = event.data?.duration === "7d" ? "7d" : "30d";
        navigate(`/upgrade?feature=skripsi&tier=${tier}&duration=${duration}&checkout=true`);
      }
    };
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [onBack, onOpenChat, navigate]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-50 w-full h-full overflow-hidden">
      {loading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 backdrop-blur-xs">
          <div className="size-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="mt-3.5 text-xs font-semibold text-slate-700 tracking-tight">
            Memuat Alerin Skripsi...
          </p>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title="Alerin Skripsi"
        onLoad={() => setLoading(false)}
        className="w-full h-full border-none flex-1"
        allow="clipboard-write; clipboard-read"
      />
      {renderCalendarModal?.(
        calendarOpen,
        () => {
          setCalendarOpen(false);
          setCalendarEditTarget(null);
          notifyIframeCalendarChanged();
        },
        (msg) => setCalToast(msg),
        {
          openedFrom: calendarOpenedFrom,
          onCalendarChanged: notifyIframeCalendarChanged,
          initialEditTarget: calendarEditTarget,
        }
      )}
      {calToast && <AlerinToast msg={calToast} onDone={() => setCalToast(null)} />}
      <FeatureLimitModal
        open={limitModalOpen}
        onClose={() => setLimitModalOpen(false)}
        featureKey="skripsi"
        featureTitle="Alerin Skripsi"
        subtitle="Informasi status dan batas penggunaan paket Alerin Skripsi"
        dialogAriaLabel="Informasi Batas Penggunaan Alerin Skripsi"
        logoContent={
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/85 bg-[#EFF6FF] shadow-xs">
            <img src="/assets/fitur-design/52023.svg" alt="Alerin Skripsi" className="h-5 w-5 object-contain" />
          </span>
        }
        copyByMode={SKRIPSI_LIMIT_COPY}
        onOpenPricing={(preferredTier) => {
          if (preferredTier) {
            navigate(`/upgrade?feature=skripsi&tier=${preferredTier}&checkout=true`);
          } else {
            navigate("/upgrade");
          }
        }}
      />
    </div>
  );
}
