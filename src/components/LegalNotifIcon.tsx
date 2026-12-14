import React from "react";
import type { LegalProfileView } from "@/utils/legalNotifications";

export default function LegalNotifIcon({ profileView }: { profileView: LegalProfileView }) {
  if (profileView === "privacy-policy") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8" />
        <path d="M8 17h6" />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11" />
      <path d="M8 7h6" />
      <path d="M8 11h6" />
      <path d="M8 15h3" />
      <path d="m16 19 2 2 4-4" />
    </svg>
  );
}
