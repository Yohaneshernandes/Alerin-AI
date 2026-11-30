import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";

interface AlerinSkripsiPanelProps {
  onBack: () => void;
  onOpenChat?: () => void;
}

export default function AlerinSkripsiPanel({ onBack, onOpenChat }: AlerinSkripsiPanelProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [iframeSrc] = useState(() => `/alerin-skripsi/index.html?v=20261124p1`);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data === "openAlerinChat" || event.data?.type === "openAlerinChat") {
        if (onOpenChat) onOpenChat();
        else onBack();
      } else if (event.data === "backToAlerin" || event.data?.type === "backToAlerin") {
        onBack();
      } else if (event.data === "openUpgrade" || event.data?.type === "openUpgrade" || event.data?.action === "upgrade") {
        const tier = event.data?.tier === "pro" ? "pro" : "plus";
        navigate(`/upgrade?feature=skripsi&tier=${tier}&checkout=true`);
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
        src={iframeSrc}
        title="Alerin Skripsi"
        onLoad={() => setLoading(false)}
        className="w-full h-full border-none flex-1"
        allow="clipboard-write; clipboard-read"
      />
    </div>
  );
}
