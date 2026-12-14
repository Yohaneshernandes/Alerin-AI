export type LegalDocKey = "privacyPolicy" | "termsOfUse";
export type LegalProfileView = "privacy-policy" | "terms";

export interface LegalDocSpec {
  key: LegalDocKey;
  notifId: string;
  version: string;
  updatedAtLabel: string;
  time: string;
  title: string;
  desc: string;
  profileView: LegalProfileView;
}

const LEGAL_SEEN_VERSIONS_KEY = "alerin_legal_seen_versions";
export const PENDING_PROFILE_VIEW_KEY = "alerin_pending_profile_view";
export const OPEN_PROFILE_VIEW_EVENT = "alerin-open-profile-view";

/**
 * Single source of truth for Kebijakan Privasi & Ketentuan Penggunaan versions.
 * Bump a document's `version`, `updatedAtLabel`, and `time` whenever its terms
 * are updated so users automatically receive an unread system notification.
 */
export const LEGAL_DOC_UPDATES: Record<LegalDocKey, LegalDocSpec> = {
  privacyPolicy: {
    key: "privacyPolicy",
    notifId: "notif-kebijakan-privasi",
    version: "2026-12-14.1",
    updatedAtLabel: "14 Desember 2026",
    time: "14 Desember 2026 · 14.47 WIB",
    title: "Kebijakan Privasi",
    desc: "Kebijakan Privasi Alerin telah diperbarui, tinjau detail selengkapnya.",
    profileView: "privacy-policy",
  },
  termsOfUse: {
    key: "termsOfUse",
    notifId: "notif-ketentuan-penggunaan",
    version: "2026-12-14.1",
    updatedAtLabel: "14 Desember 2026",
    time: "14 Desember 2026 · 14.47 WIB",
    title: "Ketentuan Penggunaan",
    desc: "Ketentuan Penggunaan Alerin telah diperbarui, tinjau detail selengkapnya.",
    profileView: "terms",
  },
};

function readSeenLegalVersions(): Partial<Record<LegalDocKey, string>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LEGAL_SEEN_VERSIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeSeenLegalVersions(versions: Partial<Record<LegalDocKey, string>>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LEGAL_SEEN_VERSIONS_KEY, JSON.stringify(versions));
  } catch {}
}

/** Return the automatic system notifications for updated legal documents, unread when version is unseen. */
export function getAutomaticLegalSystemNotifs(): Array<LegalDocSpec & { unread: boolean }> {
  const seen = readSeenLegalVersions();
  return (Object.values(LEGAL_DOC_UPDATES) as LegalDocSpec[]).map((doc) => ({
    ...doc,
    unread: seen[doc.key] !== doc.version,
  }));
}

export function markLegalNotifReadById(notifId: string): void {
  const doc = (Object.values(LEGAL_DOC_UPDATES) as LegalDocSpec[]).find(
    (item) => item.notifId === notifId
  );
  if (!doc) return;
  const seen = readSeenLegalVersions();
  writeSeenLegalVersions({ ...seen, [doc.key]: doc.version });
}

export function markAllLegalNotifsRead(): void {
  const seen = readSeenLegalVersions();
  const next: Partial<Record<LegalDocKey, string>> = { ...seen };
  (Object.values(LEGAL_DOC_UPDATES) as LegalDocSpec[]).forEach((doc) => {
    next[doc.key] = doc.version;
  });
  writeSeenLegalVersions(next);
}

export function requestOpenLegalProfileView(view: LegalProfileView): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_PROFILE_VIEW_KEY, view);
  } catch {}
  window.dispatchEvent(new CustomEvent<LegalProfileView>(OPEN_PROFILE_VIEW_EVENT, { detail: view }));
}
