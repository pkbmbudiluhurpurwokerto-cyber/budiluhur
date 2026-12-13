"use client";

import { useActionState } from "react";
import { submitApplication } from "@/app/actions/ppdb";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function FinalizeForm({ disabled }: { disabled: boolean }) {
  const [state, formAction, pending] = useActionState(submitApplication, initial);

  if (disabled) return null;

  return (
    <form action={formAction} className="stack">
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {state.message && !state.ok ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}
      <div className="alert alert-info small">
        Periksa kembali data dan berkas. Setelah dikirim, formulir tidak dapat diubah sampai
        admin membuka perbaikan.
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim pendaftaran"}
      </button>
    </form>
  );
}
