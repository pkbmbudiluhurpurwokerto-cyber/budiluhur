"use client";

import { useActionState } from "react";
import { saveApplicant } from "@/app/actions/ppdb";
import type { FormState } from "@/lib/form";
import { PROGRAMS } from "@/lib/validation";

export type ApplicantValues = {
  fullName: string;
  nik: string;
  nisn: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  address: string;
  waNumber: string;
  email: string;
  fatherName: string;
  motherName: string;
  guardianName: string;
  program: string;
  previousSchool: string;
  boarding: string;
  uniformSize: string;
  specialNeeds: string;
};

const initial: FormState = {};

export function ApplicantForm({
  initialValues,
  disabled,
}: {
  initialValues: ApplicantValues;
  disabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(saveApplicant, initial);
  const value = (key: keyof ApplicantValues) =>
    state.values?.[key] ?? initialValues[key] ?? "";

  return (
    <form action={formAction} className="form">
      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {!state.ok && state.message ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}

      <fieldset className="fieldset" disabled={disabled}>
        <legend>Data calon peserta didik</legend>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="fullName">Nama lengkap</label>
            <input id="fullName" name="fullName" defaultValue={value("fullName")} required />
            {state.errors?.fullName ? (
              <span className="field-error">{state.errors.fullName}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="nik">NIK (opsional)</label>
            <input id="nik" name="nik" inputMode="numeric" defaultValue={value("nik")} />
            {state.errors?.nik ? <span className="field-error">{state.errors.nik}</span> : null}
          </div>
          <div className="field">
            <label htmlFor="nisn">NISN (opsional)</label>
            <input id="nisn" name="nisn" inputMode="numeric" defaultValue={value("nisn")} />
          </div>
          <div className="field">
            <label htmlFor="birthPlace">Tempat lahir</label>
            <input
              id="birthPlace"
              name="birthPlace"
              defaultValue={value("birthPlace")}
              required
            />
            {state.errors?.birthPlace ? (
              <span className="field-error">{state.errors.birthPlace}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="birthDate">Tanggal lahir</label>
            <input
              id="birthDate"
              name="birthDate"
              type="date"
              defaultValue={value("birthDate")}
              required
            />
            {state.errors?.birthDate ? (
              <span className="field-error">{state.errors.birthDate}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="gender">Jenis kelamin</label>
            <select id="gender" name="gender" defaultValue={value("gender") || "L"} required>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="fieldset" disabled={disabled}>
        <legend>Kontak dan alamat</legend>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={value("email")}
              required
            />
            {state.errors?.email ? (
              <span className="field-error">{state.errors.email}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="waNumber">Nomor WhatsApp wali</label>
            <input
              id="waNumber"
              name="waNumber"
              type="tel"
              inputMode="tel"
              placeholder="08xxxxxxxxxx"
              defaultValue={value("waNumber")}
            />
            {state.errors?.waNumber ? (
              <span className="field-error">{state.errors.waNumber}</span>
            ) : null}
          </div>
        </div>
        <div className="field">
          <label htmlFor="address">Alamat lengkap</label>
          <textarea id="address" name="address" defaultValue={value("address")} required />
          {state.errors?.address ? (
            <span className="field-error">{state.errors.address}</span>
          ) : null}
        </div>
      </fieldset>

      <fieldset className="fieldset" disabled={disabled}>
        <legend>Data orang tua / wali</legend>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="fatherName">Nama ayah</label>
            <input
              id="fatherName"
              name="fatherName"
              defaultValue={value("fatherName")}
              required
            />
            {state.errors?.fatherName ? (
              <span className="field-error">{state.errors.fatherName}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="motherName">Nama ibu</label>
            <input
              id="motherName"
              name="motherName"
              defaultValue={value("motherName")}
              required
            />
            {state.errors?.motherName ? (
              <span className="field-error">{state.errors.motherName}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="guardianName">Nama wali (bila bukan orang tua)</label>
            <input id="guardianName" name="guardianName" defaultValue={value("guardianName")} />
          </div>
        </div>
      </fieldset>

      <fieldset className="fieldset" disabled={disabled}>
        <legend>Pilihan program</legend>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="program">Program</label>
            <select id="program" name="program" defaultValue={value("program")} required>
              <option value="">Pilih program</option>
              {PROGRAMS.map((program) => (
                <option key={program} value={program}>
                  {program}
                </option>
              ))}
            </select>
            {state.errors?.program ? (
              <span className="field-error">{state.errors.program}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="previousSchool">Sekolah asal / terakhir</label>
            <input id="previousSchool" name="previousSchool" defaultValue={value("previousSchool")} />
          </div>
          <div className="field">
            <label htmlFor="uniformSize">Ukuran seragam</label>
            <input
              id="uniformSize"
              name="uniformSize"
              placeholder="Contoh: M / 12"
              defaultValue={value("uniformSize")}
            />
          </div>
        </div>
        <div className="field">
          <span className="hint" style={{ fontWeight: 600, color: "var(--ink)" }}>
            Pilihan tempat tinggal
          </span>
          <div className="radio-row">
            <label>
              <input
                type="radio"
                name="boarding"
                value="ya"
                defaultChecked={value("boarding") !== "tidak"}
              />
              Asrama
            </label>
            <label>
              <input
                type="radio"
                name="boarding"
                value="tidak"
                defaultChecked={value("boarding") === "tidak"}
              />
              Non-asrama
            </label>
          </div>
        </div>
        <div className="field">
          <label htmlFor="specialNeeds">Kebutuhan khusus / catatan kesehatan (opsional)</label>
          <textarea
            id="specialNeeds"
            name="specialNeeds"
            defaultValue={value("specialNeeds")}
            style={{ minHeight: 80 }}
          />
        </div>
      </fieldset>

      <div className="row">
        <button className="btn" type="submit" disabled={pending || disabled}>
          {pending ? "Menyimpan..." : "Simpan data"}
        </button>
        <span className="small muted">Data dapat disimpan sebagian dan dilanjutkan nanti.</span>
      </div>
    </form>
  );
}
