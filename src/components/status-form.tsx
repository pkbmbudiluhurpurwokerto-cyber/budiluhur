"use client";

import { useActionState } from "react";
import { changeStatus } from "@/app/actions/admin";
import type { FormState } from "@/lib/form";
import { STATUSES, STATUS_LABELS } from "@/lib/status";

const initial: FormState = {};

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

  if (!canManage) {
    return <p className="small muted">Hanya admin TU yang dapat mengubah status.</p>;
  }

  return (
    <form action={formAction} className="form">
      <input type="hidden" name="applicantId" value={applicantId} />
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {state.message && !state.ok ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}
      <div className="field">
        <label htmlFor="status">Status baru</label>
        <select id="status" name="status" defaultValue={currentStatus}>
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
        <label htmlFor="note">Catatan untuk pendaftar (opsional)</label>
        <textarea id="note" name="note" style={{ minHeight: 80 }} />
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Ubah status"}
      </button>
    </form>
  );
}
