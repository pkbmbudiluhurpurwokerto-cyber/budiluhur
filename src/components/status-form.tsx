"use client";

import { useActionState, useState } from "react";
import { changeStatus } from "@/app/actions/admin";
import type { FormState } from "@/lib/form";
import { STATUSES, STATUS_LABELS } from "@/lib/status";

const initial: FormState = {};
const DESTRUCTIVE_OR_CRITICAL = new Set(["rejected", "withdrawn", "accepted", "enrolled"]);

export function StatusForm({
  applicantId,
  currentStatus,
  canManage,
}: {
  applicantId: string;
  currentStatus: string;
  canManage: boolean;
}) {
  const [state, formAction, pending] = useActionState(changeStatus, initial);
  const [selectedStatus, setSelectedStatus] = useState(
    currentStatus === "draft" ? "submitted" : currentStatus,
  );
  const [confirming, setConfirming] = useState(false);

  if (!canManage) {
    return (
      <p className="small muted">
        Hanya Admin TU yang dapat mengubah status pendaftaran.
      </p>
    );
  }

  const needsConfirm =
    selectedStatus !== currentStatus &&
    DESTRUCTIVE_OR_CRITICAL.has(selectedStatus);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (needsConfirm && !confirming) {
      e.preventDefault();
      setConfirming(true);
    } else {
      setConfirming(false);
    }
  };

  return (
    <form action={formAction} onSubmit={handleSubmit} className="form">
      <input type="hidden" name="applicantId" value={applicantId} />
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {state.message && !state.ok ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}

      <div className="field">
        <label htmlFor="status">Status pendaftaran baru</label>
        <select
          id="status"
          name="status"
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            setConfirming(false);
          }}
        >
          {STATUSES.filter((s) => s !== "draft").map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        {state.errors?.status ? (
          <span className="field-error">{state.errors.status}</span>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="note">Catatan / alasan untuk pendaftar</label>
        <textarea
          id="note"
          name="note"
          required={selectedStatus === "needs_revision"}
          placeholder={
            selectedStatus === "needs_revision"
              ? "Wajib: sebutkan berkas atau data yang harus diperbaiki..."
              : "Contoh: Berkas KK buram, mohon unggah ulang atau jadwal tes hari Senin..."
          }
          style={{ minHeight: 84 }}
        />
        {state.errors?.note ? (
          <span className="field-error">{state.errors.note}</span>
        ) : null}
      </div>

      {confirming ? (
        <div className="alert alert-warn stack" style={{ gap: 10 }}>
          <div className="small">
            <strong>Konfirmasi Perubahan Status:</strong> Anda akan mengubah
            status menjadi{" "}
            <strong>
              {STATUS_LABELS[selectedStatus as keyof typeof STATUS_LABELS] ??
                selectedStatus}
            </strong>
            . Lanjutkan?
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-sm" type="submit" disabled={pending}>
              {pending ? "Menyimpan..." : "Ya, Konfirmasi"}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirming(false)}
            >
              Batal
            </button>
          </div>
        </div>
      ) : (
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Perubahan Status"}
        </button>
      )}
    </form>
  );
}
