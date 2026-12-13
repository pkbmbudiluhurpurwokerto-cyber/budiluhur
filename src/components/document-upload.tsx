"use client";

import { useActionState } from "react";
import { uploadDocument } from "@/app/actions/ppdb";
import type { FormState } from "@/lib/form";
import { DOCUMENT_KINDS } from "@/lib/validation";

const initial: FormState = {};

export function DocumentUpload({ disabled }: { disabled: boolean }) {
  const [state, formAction, pending] = useActionState(uploadDocument, initial);

  return (
    <form action={formAction} className="form">
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {state.message && !state.ok ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}
      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="kind">Jenis berkas</label>
          <select id="kind" name="kind" required disabled={disabled}>
            <option value="">Pilih jenis berkas</option>
            {DOCUMENT_KINDS.map((kind) => (
              <option key={kind.value} value={kind.value}>
                {kind.label}
              </option>
            ))}
          </select>
          {state.errors?.kind ? <span className="field-error">{state.errors.kind}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="file">Berkas (PDF, JPG, PNG — maks 2 MB)</label>
          <input
            id="file"
            name="file"
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            required
            disabled={disabled}
          />
          {state.errors?.file ? <span className="field-error">{state.errors.file}</span> : null}
        </div>
      </div>
      <div className="row">
        <button className="btn btn-outline" type="submit" disabled={pending || disabled}>
          {pending ? "Mengunggah..." : "Unggah berkas"}
        </button>
        <span className="small muted">Berkas disimpan privat. Hanya admin sekolah yang dapat membuka.</span>
      </div>
    </form>
  );
}
