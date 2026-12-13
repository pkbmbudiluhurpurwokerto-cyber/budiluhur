export const STATUSES = [
  "draft",
  "submitted",
  "in_review",
  "needs_revision",
  "verified",
  "test_scheduled",
  "accepted",
  "waitlisted",
  "rejected",
  "re_registration",
  "enrolled",
  "withdrawn",
] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  draft: "Draf",
  submitted: "Terkirim",
  in_review: "Sedang diperiksa",
  needs_revision: "Perlu perbaikan",
  verified: "Berkas terverifikasi",
  test_scheduled: "Jadwal tes",
  accepted: "Diterima",
  waitlisted: "Daftar tunggu",
  rejected: "Tidak diterima",
  re_registration: "Daftar ulang",
  enrolled: "Siswa aktif",
  withdrawn: "Mengundurkan diri",
};

export const STATUS_TONE: Record<Status, string> = {
  draft: "muted",
  submitted: "info",
  in_review: "info",
  needs_revision: "warn",
  verified: "info",
  test_scheduled: "info",
  accepted: "ok",
  waitlisted: "warn",
  rejected: "danger",
  re_registration: "info",
  enrolled: "ok",
  withdrawn: "muted",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status as Status] ?? status;
}

export function statusTone(status: string): string {
  return STATUS_TONE[status as Status] ?? "muted";
}

export function isEditable(status: string): boolean {
  return ["draft", "needs_revision"].includes(status);
}
