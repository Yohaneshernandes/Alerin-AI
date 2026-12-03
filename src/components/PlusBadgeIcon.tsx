import React from "react";

export type AccountTier = "plus" | "pro" | "pro+";

export const ACCOUNT_TIER_LABEL: Record<AccountTier, string> = {
  plus: "Plus",
  pro: "Pro",
  "pro+": "Pro+",
};

export const ACCOUNT_TIER_NEXT_TITLE: Record<AccountTier, string> = {
  plus: "Klik untuk ganti ke Pro",
  pro: "Klik untuk ganti ke Pro+",
  "pro+": "Klik untuk ganti ke Plus",
};

export const ACCOUNT_TIER_TOAST: Record<AccountTier, string> = {
  plus: "Beralih ke akun Plus",
  pro: "Beralih ke akun Pro",
  "pro+": "Beralih ke akun Pro+",
};

/** Mengembalikan tier berikutnya dalam siklus Plus -> Pro -> Pro+ -> Plus. */
export function getNextAccountTier(current: AccountTier): AccountTier {
  if (current === "plus") return "pro";
  if (current === "pro") return "pro+";
  return "plus";
}

/** Mengubah string paket dari storage menjadi tipe AccountTier yang valid. */
export function parseAccountTier(raw: string | null | undefined): AccountTier {
  const lower = String(raw || "").toLowerCase();
  if (lower.includes("pro+")) return "pro+";
  if (lower.includes("pro")) return "pro";
  return "plus";
}

const BADGE_ICON_BY_TIER: Record<AccountTier, { src: string; alt: string }> = {
  plus: { src: "/assets/badge-plus-star.png?v=2", alt: "Plus" },
  pro: { src: "/assets/badge-pro-crown.png?v=2", alt: "Pro" },
  "pro+": { src: "/assets/badge-pro-plus.png?v=1", alt: "Pro+" },
};

export interface PlusBadgeIconProps {
  size?: number;
  className?: string;
  tier?: AccountTier;
  variant?: "crown" | "diamond" | "sparkle" | "star" | "pro+";
}

/**
 * Modern badge icon for Alerin account tiers:
 * - Plus tier: Blue star icon (/assets/badge-plus-star.png)
 * - Pro tier: Blue crown icon (/assets/badge-pro-crown.png)
 * - Pro+ tier: Blue octagon star icon (/assets/badge-pro-plus.png)
 */
export default function PlusBadgeIcon({
  size = 12,
  className = "shrink-0",
  tier = "plus",
  variant,
}: PlusBadgeIconProps) {
  const resolvedTier: AccountTier =
    variant === "pro+" ? "pro+" : variant === "crown" ? "pro" : tier;
  const { src, alt } = BADGE_ICON_BY_TIER[resolvedTier] || BADGE_ICON_BY_TIER.plus;

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`inline-block ${className} object-contain`}
      style={{ width: size, height: size }}
      loading="eager"
    />
  );
}
