"use client";

import { useActionState, useState } from "react";
import { saveApplicant } from "@/app/actions/ppdb";
import type { FormState } from "@/lib/form";
import { PROGRAMS } from "@/lib/validation";
import {
  ACHIEVEMENT_LEVELS,
  ACHIEVEMENT_TYPES,
  EDUCATION_OPTIONS,
  INCOME_OPTIONS,
  JOB_OPTIONS,
  KIP_REJECT_REASONS,
  LIVING_TYPES,
  PIP_REASONS,
  RELIGIONS,
  SCHOLARSHIP_TYPES,
  SPECIAL_NEEDS_OPTIONS,
  TRANSPORT_OPTIONS,
  UNIFORM_SIZES,
  getFpdCompletion,
  type AchievementItem,
  type FpdData,
  type ScholarshipItem,
} from "@/lib/fpd";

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

const STEPS = [
  { id: 0, label: "Program" },
  { id: 1, label: "Identitas" },
  { id: 2, label: "Alamat" },
  { id: 3, label: "Bansos / PIP" },
  { id: 4, label: "Orang Tua" },
  { id: 5, label: "Wali" },
  { id: 6, label: "Periodik & Prestasi" },
] as const;

const initial: FormState = {};

export function ApplicantForm({
  initialValues,
  initialFpd,
  disabled,
}: {
  initialValues: ApplicantValues;
  initialFpd: FpdData;
  disabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(saveApplicant, initial);
  const [step, setStep] = useState(0);
  const [base, setBase] = useState<ApplicantValues>(initialValues);
  const [fpd, setFpd] = useState<FpdData>(initialFpd);

  const setBaseField = <K extends keyof ApplicantValues>(
    key: K,
    val: ApplicantValues[K],
  ) => setBase((prev) => ({ ...prev, [key]: val }));

  const setFpdField = <K extends keyof FpdData>(key: K, val: FpdData[K]) =>
    setFpd((prev) => ({ ...prev, [key]: val }));

  const addAchievement = () => {
    if (fpd.achievements.length >= 6) return;
    setFpdField("achievements", [
      ...fpd.achievements,
      { type: "", level: "", name: "", year: "", organizer: "" },
    ]);
  };

  const updateAchievement = (
    idx: number,
    key: keyof AchievementItem,
    val: string,
  ) => {
    const next = fpd.achievements.map((item, i) =>
      i === idx ? { ...item, [key]: val } : item,
    );
    setFpdField("achievements", next);
  };

  const removeAchievement = (idx: number) => {
    setFpdField(
      "achievements",
      fpd.achievements.filter((_, i) => i !== idx),
    );
  };

  const addScholarship = () => {
    if (fpd.scholarships.length >= 6) return;
    setFpdField("scholarships", [
      ...fpd.scholarships,
      { type: "", source: "", startYear: "", endYear: "" },
    ]);
  };

  const updateScholarship = (
    idx: number,
    key: keyof ScholarshipItem,
    val: string,
  ) => {
    const next = fpd.scholarships.map((item, i) =>
      i === idx ? { ...item, [key]: val } : item,
    );
    setFpdField("scholarships", next);
  };

  const removeScholarship = (idx: number) => {
    setFpdField(
      "scholarships",
      fpd.scholarships.filter((_, i) => i !== idx),
    );
  };

  const completion = getFpdCompletion(base, fpd);
  const fpdJson = JSON.stringify(fpd);

  return (
    <form action={formAction} className="form wizard-wrap" noValidate>
      {/* Hidden canonical inputs so switching steps NEVER loses data */}
      <input type="hidden" name="fullName" value={base.fullName} />
      <input type="hidden" name="nik" value={base.nik} />
      <input type="hidden" name="nisn" value={base.nisn} />
      <input type="hidden" name="birthPlace" value={base.birthPlace} />
      <input type="hidden" name="birthDate" value={base.birthDate} />
      <input type="hidden" name="gender" value={base.gender} />
      <input type="hidden" name="address" value={base.address} />
      <input type="hidden" name="waNumber" value={base.waNumber} />
      <input type="hidden" name="email" value={base.email} />
      <input type="hidden" name="fatherName" value={base.fatherName} />
      <input type="hidden" name="motherName" value={base.motherName} />
      <input type="hidden" name="guardianName" value={base.guardianName} />
      <input type="hidden" name="program" value={base.program} />
      <input type="hidden" name="previousSchool" value={base.previousSchool} />
      <input type="hidden" name="boarding" value={base.boarding} />
      <input type="hidden" name="uniformSize" value={base.uniformSize} />
      <input type="hidden" name="specialNeeds" value={base.specialNeeds} />
      <input type="hidden" name="fpdJson" value={fpdJson} />

      {/* Completion progress */}
      <div className="wizard-progress">
        <div className="wizard-progress-head">
          <strong>Kelengkapan Formulir Dapodik (F-PD)</strong>
          <span className="mono">
            {completion.filled}/{completion.total} · {completion.percent}%
          </span>
        </div>
        <div className="wizard-progress-rail" aria-hidden="true">
          <div
            className="wizard-progress-fill"
            style={{ width: `${completion.percent}%` }}
          />
        </div>
      </div>

      {/* Step navigation pills */}
      <div className="wizard-tabs" role="tablist" aria-label="Bagian formulir F-PD">
        {STEPS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={step === item.id}
            className={`wizard-tab ${step === item.id ? "is-active" : ""}`}
            onClick={() => setStep(item.id)}
          >
            <span className="wizard-tab-num">{item.id + 1}</span>
            {item.label}
          </button>
        ))}
      </div>

      {state.ok ? <div className="alert alert-ok">{state.message}</div> : null}
      {!state.ok && state.message ? (
        <div className="alert alert-error">{state.message}</div>
      ) : null}

      {/* STEP 1: PROGRAM & REGISTRASI */}
      {step === 0 ? (
        <fieldset className="fieldset wizard-panel" disabled={disabled}>
          <legend>1. Registrasi Program &amp; Pilihan Asrama</legend>
          <p className="fieldset-hint">
            Sesuai bagian atas Formulir Peserta Didik (F-PD) PKBM Budi Luhur.
          </p>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="w_program">Program *</label>
              <select
                id="w_program"
                value={base.program}
                onChange={(e) => setBaseField("program", e.target.value)}
              >
                <option value="">Pilih program</option>
                {PROGRAMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {state.errors?.program ? (
                <span className="field-error">{state.errors.program}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_tingkat">Tingkat / Kelas Tujuan</label>
              <input
                id="w_tingkat"
                type="text"
                placeholder="Contoh: Kelas 7 / Paket B Setara SMP"
                value={fpd.tingkat}
                onChange={(e) => setFpdField("tingkat", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_uniformSize">Ukuran Seragam</label>
              <select
                id="w_uniformSize"
                value={base.uniformSize}
                onChange={(e) => setBaseField("uniformSize", e.target.value)}
              >
                <option value="">Pilih ukuran</option>
                {UNIFORM_SIZES.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Pilihan Tempat Tinggal</label>
              <div className="radio-row">
                <label>
                  <input
                    type="radio"
                    name="_boarding_ui"
                    checked={base.boarding !== "tidak"}
                    onChange={() => setBaseField("boarding", "ya")}
                  />
                  Asrama (Pondok)
                </label>
                <label>
                  <input
                    type="radio"
                    name="_boarding_ui"
                    checked={base.boarding === "tidak"}
                    onChange={() => setBaseField("boarding", "tidak")}
                  />
                  Non-asrama
                </label>
              </div>
            </div>
          </div>
        </fieldset>
      ) : null}

      {/* STEP 2: IDENTITAS PESERTA DIDIK (F-PD a–j) */}
      {step === 1 ? (
        <fieldset className="fieldset wizard-panel" disabled={disabled}>
          <legend>2. Identitas Peserta Didik (F-PD a–j)</legend>
          <p className="fieldset-hint">
            Isi sesuai Akta Kelahiran, Kartu Keluarga, dan Ijazah jenjang sebelumnya.
          </p>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="w_fullName">a. Nama Lengkap *</label>
              <input
                id="w_fullName"
                type="text"
                value={base.fullName}
                onChange={(e) => setBaseField("fullName", e.target.value)}
              />
              {state.errors?.fullName ? (
                <span className="field-error">{state.errors.fullName}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_gender">b. Jenis Kelamin *</label>
              <select
                id="w_gender"
                value={base.gender || "L"}
                onChange={(e) => setBaseField("gender", e.target.value)}
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_nisn">c. NISN (10 digit)</label>
              <input
                id="w_nisn"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={base.nisn}
                onChange={(e) => setBaseField("nisn", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_nik">g. NIK (16 digit)</label>
              <input
                id="w_nik"
                type="text"
                inputMode="numeric"
                maxLength={16}
                value={base.nik}
                onChange={(e) => setBaseField("nik", e.target.value)}
              />
              {state.errors?.nik ? (
                <span className="field-error">{state.errors.nik}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_birthPlace">h. Tempat Lahir *</label>
              <input
                id="w_birthPlace"
                type="text"
                value={base.birthPlace}
                onChange={(e) => setBaseField("birthPlace", e.target.value)}
              />
              {state.errors?.birthPlace ? (
                <span className="field-error">{state.errors.birthPlace}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_birthDate">h. Tanggal Lahir *</label>
              <input
                id="w_birthDate"
                type="date"
                value={base.birthDate}
                onChange={(e) => setBaseField("birthDate", e.target.value)}
              />
              {state.errors?.birthDate ? (
                <span className="field-error">{state.errors.birthDate}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_aktaRegNo">No. Registrasi Akta Lahir</label>
              <input
                id="w_aktaRegNo"
                type="text"
                value={fpd.aktaRegNo}
                onChange={(e) => setFpdField("aktaRegNo", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_religion">i. Agama</label>
              <select
                id="w_religion"
                value={fpd.religion}
                onChange={(e) => setFpdField("religion", e.target.value)}
              >
                {RELIGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_specialNeeds">j. Berkebutuhan Khusus</label>
              <select
                id="w_specialNeeds"
                value={base.specialNeeds || "Tidak ada"}
                onChange={(e) => setBaseField("specialNeeds", e.target.value)}
              >
                {SPECIAL_NEEDS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_previousSchool">Nama Sekolah Asal</label>
              <input
                id="w_previousSchool"
                type="text"
                value={base.previousSchool}
                onChange={(e) => setBaseField("previousSchool", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_prevNpsn">NPSN Sekolah Asal (8 digit)</label>
              <input
                id="w_prevNpsn"
                type="text"
                inputMode="numeric"
                maxLength={16}
                value={fpd.previousSchoolNpsn}
                onChange={(e) =>
                  setFpdField("previousSchoolNpsn", e.target.value)
                }
              />
            </div>
            <div className="field">
              <label htmlFor="w_ijazahNo">e. Nomor Seri Ijazah Sebelumnya</label>
              <input
                id="w_ijazahNo"
                type="text"
                value={fpd.ijazahNo}
                onChange={(e) => setFpdField("ijazahNo", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_skhunNo">e. Nomor Seri SKHUN Sebelumnya</label>
              <input
                id="w_skhunNo"
                type="text"
                value={fpd.skhunNo}
                onChange={(e) => setFpdField("skhunNo", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_unNo">f. No. Ujian Nasional Sebelumnya</label>
              <input
                id="w_unNo"
                type="text"
                value={fpd.unNo}
                onChange={(e) => setFpdField("unNo", e.target.value)}
              />
            </div>
          </div>
        </fieldset>
      ) : null}

      {/* STEP 3: ALAMAT, KONTAK & TRANSPORTASI (F-PD g–o) */}
      {step === 2 ? (
        <fieldset className="fieldset wizard-panel" disabled={disabled}>
          <legend>3. Alamat Tempat Tinggal, Kontak &amp; Transportasi (F-PD g–o)</legend>
          <div className="field" style={{ marginBottom: 14 }}>
            <label htmlFor="w_address">Alamat Jalan / Tempat Tinggal Lengkap *</label>
            <textarea
              id="w_address"
              value={base.address}
              onChange={(e) => setBaseField("address", e.target.value)}
              style={{ minHeight: 80 }}
            />
            {state.errors?.address ? (
              <span className="field-error">{state.errors.address}</span>
            ) : null}
          </div>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="w_dusun">Dusun</label>
              <input
                id="w_dusun"
                type="text"
                value={fpd.dusun}
                onChange={(e) => setFpdField("dusun", e.target.value)}
              />
            </div>
            <div className="grid grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label htmlFor="w_rt">RT</label>
                <input
                  id="w_rt"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={fpd.rt}
                  onChange={(e) => setFpdField("rt", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="w_rw">RW</label>
                <input
                  id="w_rw"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={fpd.rw}
                  onChange={(e) => setFpdField("rw", e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="w_village">Kelurahan / Desa</label>
              <input
                id="w_village"
                type="text"
                value={fpd.village}
                onChange={(e) => setFpdField("village", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_postalCode">Kode Pos</label>
              <input
                id="w_postalCode"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={fpd.postalCode}
                onChange={(e) => setFpdField("postalCode", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_district">Kecamatan</label>
              <input
                id="w_district"
                type="text"
                value={fpd.district}
                onChange={(e) => setFpdField("district", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_city">Kabupaten / Kota</label>
              <input
                id="w_city"
                type="text"
                value={fpd.city}
                onChange={(e) => setFpdField("city", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_province">Provinsi</label>
              <input
                id="w_province"
                type="text"
                value={fpd.province}
                onChange={(e) => setFpdField("province", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_livingType">m. Jenis Tinggal</label>
              <select
                id="w_livingType"
                value={fpd.livingType}
                onChange={(e) => setFpdField("livingType", e.target.value)}
              >
                {LIVING_TYPES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_transport">l. Alat Transportasi ke Sekolah</label>
              <select
                id="w_transport"
                value={fpd.transport}
                onChange={(e) => setFpdField("transport", e.target.value)}
              >
                {TRANSPORT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_homePhone">n. No. Telepon Rumah</label>
              <input
                id="w_homePhone"
                type="tel"
                value={fpd.homePhone}
                onChange={(e) => setFpdField("homePhone", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_waNumber">n. No. HP / WhatsApp Wali</label>
              <input
                id="w_waNumber"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={base.waNumber}
                onChange={(e) => setBaseField("waNumber", e.target.value)}
              />
              {state.errors?.waNumber ? (
                <span className="field-error">{state.errors.waNumber}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_email">o. Email Pribadi *</label>
              <input
                id="w_email"
                type="email"
                value={base.email}
                onChange={(e) => setBaseField("email", e.target.value)}
              />
              {state.errors?.email ? (
                <span className="field-error">{state.errors.email}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="w_lat">Lintang (opsional)</label>
              <input
                id="w_lat"
                type="text"
                placeholder="-7.4705"
                value={fpd.latitude}
                onChange={(e) => setFpdField("latitude", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_lng">Bujur (opsional)</label>
              <input
                id="w_lng"
                type="text"
                placeholder="109.2825"
                value={fpd.longitude}
                onChange={(e) => setFpdField("longitude", e.target.value)}
              />
            </div>
          </div>
        </fieldset>
      ) : null}

      {/* STEP 4: BANTUAN SOSIAL, PIP & KIP (F-PD p–q) */}
      {step === 3 ? (
        <fieldset className="fieldset wizard-panel" disabled={disabled}>
          <legend>4. Bantuan Sosial, KKS, KPS/PKH, PIP &amp; KIP (F-PD p–q)</legend>
          <p className="fieldset-hint">
            Kosongkan nomor kartu apabila tidak memiliki bantuan sosial terkait.
          </p>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="w_kksNo">p. No. KKS (Kartu Keluarga Sejahtera)</label>
              <input
                id="w_kksNo"
                type="text"
                value={fpd.kksNo}
                onChange={(e) => setFpdField("kksNo", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_isKps">q. Penerima KPS / PKH?</label>
              <select
                id="w_isKps"
                value={fpd.isKpsRecipient}
                onChange={(e) =>
                  setFpdField(
                    "isKpsRecipient",
                    e.target.value === "ya" ? "ya" : "tidak",
                  )
                }
              >
                <option value="tidak">Tidak</option>
                <option value="ya">Ya</option>
              </select>
            </div>
            {fpd.isKpsRecipient === "ya" ? (
              <div className="field">
                <label htmlFor="w_kpsNo">No. KPS / PKH</label>
                <input
                  id="w_kpsNo"
                  type="text"
                  value={fpd.kpsNo}
                  onChange={(e) => setFpdField("kpsNo", e.target.value)}
                />
              </div>
            ) : null}
            <div className="field">
              <label htmlFor="w_isPip">Usulan Sekolah Layak PIP?</label>
              <select
                id="w_isPip"
                value={fpd.isPipEligible}
                onChange={(e) =>
                  setFpdField(
                    "isPipEligible",
                    e.target.value === "ya" ? "ya" : "tidak",
                  )
                }
              >
                <option value="tidak">Tidak</option>
                <option value="ya">Ya</option>
              </select>
            </div>
            {fpd.isPipEligible === "ya" ? (
              <div className="field">
                <label htmlFor="w_pipReason">Alasan Layak PIP</label>
                <select
                  id="w_pipReason"
                  value={fpd.pipReason}
                  onChange={(e) => setFpdField("pipReason", e.target.value)}
                >
                  <option value="">Pilih alasan</option>
                  {PIP_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="field">
              <label htmlFor="w_isKip">Penerima KIP (Kartu Indonesia Pintar)?</label>
              <select
                id="w_isKip"
                value={fpd.isKipRecipient}
                onChange={(e) =>
                  setFpdField(
                    "isKipRecipient",
                    e.target.value === "ya" ? "ya" : "tidak",
                  )
                }
              >
                <option value="tidak">Tidak</option>
                <option value="ya">Ya</option>
              </select>
            </div>
            {fpd.isKipRecipient === "ya" ? (
              <>
                <div className="field">
                  <label htmlFor="w_kipNo">No. KIP</label>
                  <input
                    id="w_kipNo"
                    type="text"
                    value={fpd.kipNo}
                    onChange={(e) => setFpdField("kipNo", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="w_kipName">Nama Tertera di KIP</label>
                  <input
                    id="w_kipName"
                    type="text"
                    value={fpd.kipName}
                    onChange={(e) => setFpdField("kipName", e.target.value)}
                  />
                </div>
              </>
            ) : (
              <div className="field">
                <label htmlFor="w_kipReject">Alasan Menolak KIP (bila ada)</label>
                <select
                  id="w_kipReject"
                  value={fpd.kipRejectReason}
                  onChange={(e) =>
                    setFpdField("kipRejectReason", e.target.value)
                  }
                >
                  <option value="">Tidak ada / tidak menolak</option>
                  {KIP_REJECT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </fieldset>
      ) : null}

      {/* STEP 5: DATA AYAH & IBU KANDUNG (F-PD r–s) */}
      {step === 4 ? (
        <div className="stack wizard-panel">
          <fieldset className="fieldset" disabled={disabled}>
            <legend>5a. Data Ayah Kandung (F-PD r)</legend>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="w_fatherName">Nama Ayah Kandung *</label>
                <input
                  id="w_fatherName"
                  type="text"
                  value={base.fatherName}
                  onChange={(e) => setBaseField("fatherName", e.target.value)}
                />
                {state.errors?.fatherName ? (
                  <span className="field-error">{state.errors.fatherName}</span>
                ) : null}
              </div>
              <div className="field">
                <label htmlFor="w_fatherBirthYear">Tahun Lahir Ayah</label>
                <input
                  id="w_fatherBirthYear"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="Contoh: 1982"
                  value={fpd.fatherBirthYear}
                  onChange={(e) =>
                    setFpdField("fatherBirthYear", e.target.value)
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="w_fatherSpecialNeeds">Berkebutuhan Khusus</label>
                <select
                  id="w_fatherSpecialNeeds"
                  value={fpd.fatherSpecialNeeds || "Tidak ada"}
                  onChange={(e) =>
                    setFpdField("fatherSpecialNeeds", e.target.value)
                  }
                >
                  {SPECIAL_NEEDS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="w_fatherJob">Pekerjaan Ayah</label>
                <select
                  id="w_fatherJob"
                  value={fpd.fatherJob}
                  onChange={(e) => setFpdField("fatherJob", e.target.value)}
                >
                  <option value="">Pilih pekerjaan</option>
                  {JOB_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="w_fatherEducation">Pendidikan Terakhir</label>
                <select
                  id="w_fatherEducation"
                  value={fpd.fatherEducation}
                  onChange={(e) =>
                    setFpdField("fatherEducation", e.target.value)
                  }
                >
                  <option value="">Pilih pendidikan</option>
                  {EDUCATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="w_fatherIncome">Penghasilan Bulanan</label>
                <select
                  id="w_fatherIncome"
                  value={fpd.fatherIncome}
                  onChange={(e) => setFpdField("fatherIncome", e.target.value)}
                >
                  <option value="">Pilih penghasilan</option>
                  {INCOME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset className="fieldset" disabled={disabled}>
            <legend>5b. Data Ibu Kandung (F-PD s)</legend>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="w_motherName">Nama Ibu Kandung *</label>
                <input
                  id="w_motherName"
                  type="text"
                  value={base.motherName}
                  onChange={(e) => setBaseField("motherName", e.target.value)}
                />
                {state.errors?.motherName ? (
                  <span className="field-error">{state.errors.motherName}</span>
                ) : null}
              </div>
              <div className="field">
                <label htmlFor="w_motherBirthYear">Tahun Lahir Ibu</label>
                <input
                  id="w_motherBirthYear"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="Contoh: 1985"
                  value={fpd.motherBirthYear}
                  onChange={(e) =>
                    setFpdField("motherBirthYear", e.target.value)
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="w_motherSpecialNeeds">Berkebutuhan Khusus</label>
                <select
                  id="w_motherSpecialNeeds"
                  value={fpd.motherSpecialNeeds || "Tidak ada"}
                  onChange={(e) =>
                    setFpdField("motherSpecialNeeds", e.target.value)
                  }
                >
                  {SPECIAL_NEEDS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="w_motherJob">Pekerjaan Ibu</label>
                <select
                  id="w_motherJob"
                  value={fpd.motherJob}
                  onChange={(e) => setFpdField("motherJob", e.target.value)}
                >
                  <option value="">Pilih pekerjaan</option>
                  {JOB_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="w_motherEducation">Pendidikan Terakhir</label>
                <select
                  id="w_motherEducation"
                  value={fpd.motherEducation}
                  onChange={(e) =>
                    setFpdField("motherEducation", e.target.value)
                  }
                >
                  <option value="">Pilih pendidikan</option>
                  {EDUCATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="w_motherIncome">Penghasilan Bulanan</label>
                <select
                  id="w_motherIncome"
                  value={fpd.motherIncome}
                  onChange={(e) => setFpdField("motherIncome", e.target.value)}
                >
                  <option value="">Pilih penghasilan</option>
                  {INCOME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>
        </div>
      ) : null}

      {/* STEP 6: DATA WALI (F-PD t) */}
      {step === 5 ? (
        <fieldset className="fieldset wizard-panel" disabled={disabled}>
          <legend>6. Data Wali (F-PD t — opsional)</legend>
          <p className="fieldset-hint">
            Isi hanya apabila peserta didik tinggal bersama wali selain orang tua kandung.
          </p>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="w_guardianName">Nama Wali</label>
              <input
                id="w_guardianName"
                type="text"
                value={base.guardianName}
                onChange={(e) => setBaseField("guardianName", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="w_guardianBirthYear">Tahun Lahir Wali</label>
              <input
                id="w_guardianBirthYear"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={fpd.guardianBirthYear}
                onChange={(e) =>
                  setFpdField("guardianBirthYear", e.target.value)
                }
              />
            </div>
            <div className="field">
              <label htmlFor="w_guardianJob">Pekerjaan Wali</label>
              <select
                id="w_guardianJob"
                value={fpd.guardianJob}
                onChange={(e) => setFpdField("guardianJob", e.target.value)}
              >
                <option value="">Pilih pekerjaan</option>
                {JOB_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_guardianEducation">Pendidikan Wali</label>
              <select
                id="w_guardianEducation"
                value={fpd.guardianEducation}
                onChange={(e) =>
                  setFpdField("guardianEducation", e.target.value)
                }
              >
                <option value="">Pilih pendidikan</option>
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="w_guardianIncome">Penghasilan Bulanan Wali</label>
              <select
                id="w_guardianIncome"
                value={fpd.guardianIncome}
                onChange={(e) => setFpdField("guardianIncome", e.target.value)}
              >
                <option value="">Pilih penghasilan</option>
                {INCOME_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>
      ) : null}

      {/* STEP 7: DATA PERIODIK, PRESTASI, BEASISWA & PERNYATAAN (F-PD u–aa) */}
      {step === 6 ? (
        <div className="stack wizard-panel">
          <fieldset className="fieldset" disabled={disabled}>
            <legend>7a. Data Periodik Peserta Didik (F-PD u–y)</legend>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="w_heightCm">u. Tinggi Badan (cm)</label>
                <input
                  id="w_heightCm"
                  type="number"
                  inputMode="numeric"
                  min={40}
                  max={250}
                  placeholder="Contoh: 150"
                  value={fpd.heightCm}
                  onChange={(e) => setFpdField("heightCm", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="w_weightKg">v. Berat Badan (kg)</label>
                <input
                  id="w_weightKg"
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={200}
                  placeholder="Contoh: 45"
                  value={fpd.weightKg}
                  onChange={(e) => setFpdField("weightKg", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="w_distanceType">w. Jarak Tempat Tinggal ke Sekolah</label>
                <select
                  id="w_distanceType"
                  value={fpd.distanceType}
                  onChange={(e) =>
                    setFpdField(
                      "distanceType",
                      e.target.value === "lebih_1km"
                        ? "lebih_1km"
                        : "kurang_1km",
                    )
                  }
                >
                  <option value="kurang_1km">Kurang dari 1 km</option>
                  <option value="lebih_1km">Lebih dari 1 km</option>
                </select>
              </div>
              {fpd.distanceType === "lebih_1km" ? (
                <div className="field">
                  <label htmlFor="w_distanceKm">Sebutkan Jarak (km)</label>
                  <input
                    id="w_distanceKm"
                    type="text"
                    inputMode="decimal"
                    value={fpd.distanceKm}
                    onChange={(e) => setFpdField("distanceKm", e.target.value)}
                  />
                </div>
              ) : null}
              <div className="field">
                <label htmlFor="w_travelType">x. Waktu Tempuh Berangkat</label>
                <select
                  id="w_travelType"
                  value={fpd.travelTimeType}
                  onChange={(e) =>
                    setFpdField(
                      "travelTimeType",
                      e.target.value === "lebih_60m"
                        ? "lebih_60m"
                        : "kurang_60m",
                    )
                  }
                >
                  <option value="kurang_60m">Kurang dari 60 menit</option>
                  <option value="lebih_60m">Lebih dari 60 menit</option>
                </select>
              </div>
              {fpd.travelTimeType === "lebih_60m" ? (
                <div className="field">
                  <label htmlFor="w_travelMin">Sebutkan Waktu (menit)</label>
                  <input
                    id="w_travelMin"
                    type="text"
                    inputMode="numeric"
                    value={fpd.travelTimeMin}
                    onChange={(e) =>
                      setFpdField("travelTimeMin", e.target.value)
                    }
                  />
                </div>
              ) : null}
              <div className="field">
                <label htmlFor="w_siblingsCount">y. Jumlah Saudara Kandung</label>
                <input
                  id="w_siblingsCount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={20}
                  value={fpd.siblingsCount}
                  onChange={(e) =>
                    setFpdField("siblingsCount", e.target.value)
                  }
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="fieldset" disabled={disabled}>
            <legend>7b. Data Prestasi (F-PD z — opsional)</legend>
            {fpd.achievements.length === 0 ? (
              <p className="small muted">Belum ada catatan prestasi.</p>
            ) : (
              <div className="stack" style={{ gap: 12, marginBottom: 12 }}>
                {fpd.achievements.map((item, idx) => (
                  <div className="repeat-card" key={idx}>
                    <div className="grid grid-2">
                      <div className="field">
                        <label>Jenis Prestasi</label>
                        <select
                          value={item.type}
                          onChange={(e) =>
                            updateAchievement(idx, "type", e.target.value)
                          }
                        >
                          <option value="">Pilih jenis</option>
                          {ACHIEVEMENT_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Tingkat</label>
                        <select
                          value={item.level}
                          onChange={(e) =>
                            updateAchievement(idx, "level", e.target.value)
                          }
                        >
                          <option value="">Pilih tingkat</option>
                          {ACHIEVEMENT_LEVELS.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Nama Prestasi</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            updateAchievement(idx, "name", e.target.value)
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Tahun</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={item.year}
                          onChange={(e) =>
                            updateAchievement(idx, "year", e.target.value)
                          }
                        />
                      </div>
                    </div>
                    <div className="spread">
                      <div className="field" style={{ flex: 1, minWidth: 200 }}>
                        <label>Penyelenggara</label>
                        <input
                          type="text"
                          value={item.organizer}
                          onChange={(e) =>
                            updateAchievement(idx, "organizer", e.target.value)
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        style={{ alignSelf: "flex-end" }}
                        onClick={() => removeAchievement(idx)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {fpd.achievements.length < 6 ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={addAchievement}
              >
                + Tambah prestasi
              </button>
            ) : null}
          </fieldset>

          <fieldset className="fieldset" disabled={disabled}>
            <legend>7c. Data Beasiswa (F-PD aa — opsional)</legend>
            {fpd.scholarships.length === 0 ? (
              <p className="small muted">Belum ada riwayat beasiswa.</p>
            ) : (
              <div className="stack" style={{ gap: 12, marginBottom: 12 }}>
                {fpd.scholarships.map((item, idx) => (
                  <div className="repeat-card" key={idx}>
                    <div className="grid grid-2">
                      <div className="field">
                        <label>Jenis Beasiswa</label>
                        <select
                          value={item.type}
                          onChange={(e) =>
                            updateScholarship(idx, "type", e.target.value)
                          }
                        >
                          <option value="">Pilih jenis</option>
                          {SCHOLARSHIP_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Penyelenggara / Sumber</label>
                        <input
                          type="text"
                          value={item.source}
                          onChange={(e) =>
                            updateScholarship(idx, "source", e.target.value)
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Tahun Mulai</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={item.startYear}
                          onChange={(e) =>
                            updateScholarship(idx, "startYear", e.target.value)
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Tahun Selesai</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={item.endYear}
                          onChange={(e) =>
                            updateScholarship(idx, "endYear", e.target.value)
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeScholarship(idx)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {fpd.scholarships.length < 6 ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={addScholarship}
              >
                + Tambah beasiswa
              </button>
            ) : null}
          </fieldset>

          <label className="truth-check">
            <input
              type="checkbox"
              disabled={disabled}
              checked={fpd.dataTruthConfirmed}
              onChange={(e) =>
                setFpdField("dataTruthConfirmed", e.target.checked)
              }
            />
            <span>
              <strong>Pernyataan Kebenaran Data (F-PD):</strong> Yang bertanda
              tangan Orang Tua/Wali atau Calon Peserta Didik bertanggung jawab
              secara hukum terhadap kebenaran seluruh data yang tercantum.
            </span>
          </label>
        </div>
      ) : null}

      {/* Wizard Prev / Save / Next bar */}
      <div className="wizard-nav">
        <div className="row" style={{ gap: 8 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            ← Sebelumnya
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Selanjutnya →
            </button>
          ) : null}
        </div>

        <button className="btn" type="submit" disabled={pending || disabled}>
          {pending ? "Menyimpan..." : "Simpan data F-PD"}
        </button>
      </div>
    </form>
  );
}
