"use client";

import { useActionState } from "react";
import { savePeriod } from "@/app/actions/admin";
import type { FormState } from "@/lib/form";
import { PROGRAMS } from "@/lib/validation";

const initial: FormState = {};

export type PeriodInitial = {
  id: string;
  name: string;
  opensAt: string;
  closesAt: string;
  isOpen: boolean;
  quotas: { program: string; quota: number }[];
};

export function PeriodForm({ initial: period }: { initial: PeriodInitial }) {
  const [state, formAction, pending] = useActionState(savePeriod, initial);

  return (
    <form action={formAction} className="form">
      {period.id ? <input type="hidden" name="periodId" value={period.id} /> : null}
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {state.message && !state.ok ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}

      <div className="field">
        <label htmlFor="name">Nama periode</label>
        <input id="name" name="name" defaultValue={period.name} required />
        {state.errors?.name ? <span className="field-error">{state.errors.name}</span> : null}
      </div>

      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="opensAt">Buka</label>
          <input
            id="opensAt"
            name="opensAt"
            type="datetime-local"
            defaultValue={period.opensAt}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="closesAt">Tutup</label>
          <input
            id="closesAt"
            name="closesAt"
            type="datetime-local"
            defaultValue={period.closesAt}
            required
          />
        </div>
      </div>

      <label className="row" style={{ gap: 10 }}>
        <input type="checkbox" name="isOpen" defaultChecked={period.isOpen} />
        <span className="small">Terima pendaftaran baru</span>
      </label>

      <fieldset className="fieldset">
        <legend>Kuota per program</legend>
        <div className="grid grid-2">
          {PROGRAMS.map((program) => (
            <div className="field" key={program}>
              <label htmlFor={`quota_${program}`}>{program}</label>
              <input
                id={`quota_${program}`}
                name={`quota_${program}`}
                type="number"
                min={0}
                defaultValue={
                  period.quotas.find((q) => q.program === program)?.quota ?? 0
                }
              />
            </div>
          ))}
        </div>
      </fieldset>

      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan pengaturan"}
      </button>
      <p className="tiny muted" style={{ margin: 0 }}>
        Jam memakai zona waktu peramban. Data disimpan dalam UTC dan ditampilkan dalam WIB.
      </p>
    </form>
  );
}
