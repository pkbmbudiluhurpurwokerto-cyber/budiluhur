"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initial);

  return (
    <form action={formAction} className="form">
      {state.message ? <div className="alert alert-error">{state.message}</div> : null}

      <div className="field">
        <label htmlFor="name">Nama pendaftar akun</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={state.values?.name}
          autoComplete="name"
        />
        <span className="hint">Nama wali atau pendaftar yang mengelola akun ini.</span>
        {state.errors?.name ? <span className="field-error">{state.errors.name}</span> : null}
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          defaultValue={state.values?.email}
          autoComplete="email"
        />
        <span className="hint">Email dipakai untuk masuk. Gunakan email yang aktif.</span>
        {state.errors?.email ? <span className="field-error">{state.errors.email}</span> : null}
      </div>

      <div className="field">
        <label htmlFor="password">Kata sandi</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <span className="hint">Minimal 8 karakter.</span>
        {state.errors?.password ? (
          <span className="field-error">{state.errors.password}</span>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="confirm">Ulangi kata sandi</label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        {state.errors?.confirm ? (
          <span className="field-error">{state.errors.confirm}</span>
        ) : null}
      </div>

      <label className="row small" style={{ alignItems: "flex-start", gap: 10 }}>
        <input type="checkbox" name="consent" required style={{ marginTop: 5 }} />
        <span>
          Saya sebagai wali/pendaftar menyetujui data anak diproses untuk keperluan PPDB dan
          administrasi sekolah.
        </span>
      </label>
      {state.errors?.consent ? <span className="field-error">{state.errors.consent}</span> : null}

      <label className="row small" style={{ alignItems: "flex-start", gap: 10 }}>
        <input type="checkbox" name="wa_consent" style={{ marginTop: 5 }} />
        <span>Saya bersedia menerima informasi sekolah lewat WhatsApp.</span>
      </label>

      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Membuat akun..." : "Buat akun & lanjut isi formulir"}
      </button>
    </form>
  );
}
