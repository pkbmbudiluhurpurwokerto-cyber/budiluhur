"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  const [showPassword, setShowPassword] = useState(false);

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
        <div className="password-field">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
          />
          <button
            className="password-toggle"
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-pressed={showPassword}
            title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A11 11 0 0 1 12 4c5.5 0 9 6 9 6a16 16 0 0 1-3.1 3.7M6.6 6.6C4.3 8.2 3 10 3 10s3.5 6 9 6c1.2 0 2.3-.3 3.3-.7" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            )}
          </button>
        </div>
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
