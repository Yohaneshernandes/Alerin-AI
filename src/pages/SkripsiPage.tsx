import React from "react";
import { useNavigate } from "react-router";
import AlerinSkripsiPanel from "@/components/AlerinSkripsiPanel";
import { CalendarModal } from "@/pages/ClaroPage";

export default function SkripsiPage() {
  const navigate = useNavigate();
  return (
    <AlerinSkripsiPanel
      onBack={() => navigate("/")}
      onOpenChat={() => navigate("/")}
      renderCalendarModal={(open, onClose, onToast) =>
        open ? <CalendarModal onClose={onClose} onToast={onToast} /> : null
      }
    />
  );
}
