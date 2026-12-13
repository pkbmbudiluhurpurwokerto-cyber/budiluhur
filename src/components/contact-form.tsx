"use client";

import { useActionState } from "react";
import { sendContactMessage } from "@/app/actions/contact";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initial);

  return (
    <form action={formAction} className="form">
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {!state.ok && state.message ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}

      <div className="field">
        <label htmlFor="c-name">Nama</label>
        <input id="c-name" name="name" type="text" required />
        {state.errors?.name ? <span className="field-error">{state.errors.name}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="c-email">Email</label>
        <input id="c-email" name="email" type="email" required />
        {state.errors?.email ? <span className="field-error">{state.errors.email}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="c-phone">Nomor WhatsApp (opsional)</label>
        <input id="c-phone" name="phone" type="tel" inputMode="tel" />
        {state.errors?.phone ? <span className="field-error">{state.errors.phone}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="c-message">Pesan</label>
        <textarea id="c-message" name="message" required minLength={10} />
        {state.errors?.message ? (
          <span className="field-error">{state.errors.message}</span>
        ) : null}
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label htmlFor="company">Perusahaan</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim pesan"}
      </button>
    </form>
  );
}
