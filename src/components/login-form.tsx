"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form action={formAction} className="form">
      {state.message ? <div className="alert alert-error">{state.message}</div> : null}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        {state.errors?.email ? <span className="field-error">{state.errors.email}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="password">Kata sandi</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        {state.errors?.password ? (
          <span className="field-error">{state.errors.password}</span>
        ) : null}
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Masuk"}
      </button>
      <p className="small muted" style={{ margin: 0 }}>
        Belum punya akun pendaftar? <a href="/ppdb/daftar">Daftar PPDB</a>
      </p>
    </form>
  );
}
