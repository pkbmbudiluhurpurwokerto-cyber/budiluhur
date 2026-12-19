"use client";

import { useActionState, useState } from "react";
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
  const [isOpen, setIsOpen] = useState(period.isOpen);

  return (
    <form action={formAction} className="period-form">
      {period.id ? <input type="hidden" name="periodId" value={period.id} /> : null}
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {state.message && !state.ok ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}

      <section className="period-section">
        <div className="period-section-heading">
          <div className="period-section-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" />
            </svg>
          </div>
          <div>
            <h3>Informasi periode</h3>
            <p>Nama gelombang dan jadwal penerimaan pendaftar.</p>
          </div>
        </div>

        <div className="period-fields">
          <div className="field">
            <label htmlFor="name">Nama periode</label>
            <input id="name" name="name" defaultValue={period.name} required />
            {state.errors?.name ? <span className="field-error">{state.errors.name}</span> : null}
          </div>

          <div className="grid period-date-grid">
            <div className="field">
              <label htmlFor="opensAt">Tanggal dibuka</label>
              <input
                id="opensAt"
                name="opensAt"
                type="datetime-local"
                defaultValue={period.opensAt}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="closesAt">Tanggal ditutup</label>
              <input
                id="closesAt"
                name="closesAt"
                type="datetime-local"
                defaultValue={period.closesAt}
                required
              />
            </div>
          </div>
        </div>
      </section>

      <section className="period-section">
        <div className="period-status-row">
          <div>
            <h3>Status pendaftaran</h3>
            <p>Aktifkan penerimaan pendaftar baru.</p>
          </div>
          <label className="period-switch">
            <input
              type="checkbox"
              name="isOpen"
              defaultChecked={period.isOpen}
              onChange={(event) => setIsOpen(event.target.checked)}
            />
            <span className="period-switch-track"><span /></span>
            <span className="period-switch-label">{isOpen ? "Dibuka" : "Ditutup"}</span>
          </label>
        </div>
      </section>

      <section className="period-section">
        <div className="period-section-heading">
          <div className="period-section-icon period-section-icon-accent" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </svg>
          </div>
          <div>
            <h3>Kuota per program</h3>
            <p>Masukkan batas maksimum pendaftar untuk setiap jenjang.</p>
          </div>
        </div>

        <div className="quota-grid">
          {PROGRAMS.map((program) => (
            <label className="quota-card" htmlFor={`quota_${program}`} key={program}>
              <span className="quota-program">
                <span className="quota-program-dot" />
                {program}
              </span>
              <span className="quota-input-wrap">
                <input
                  id={`quota_${program}`}
                  name={`quota_${program}`}
                  type="number"
                  min={0}
                  defaultValue={period.quotas.find((q) => q.program === program)?.quota ?? 0}
                  aria-label={`Kuota ${program}`}
                />
                <span>kursi</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="period-form-footer">
        <p className="tiny muted">Jadwal memakai zona waktu peramban dan ditampilkan dalam WIB.</p>
        <button className="btn period-save-btn" type="submit" disabled={pending}>
          {pending ? (
            "Menyimpan..."
          ) : (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4h12l2 2v14H5V4Zm3 0v6h8V4M8 20v-6h8v6" />
              </svg>
              Simpan pengaturan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
