import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/guards";
import { isEditable, statusLabel, statusTone } from "@/lib/status";
import { toDateInput, formatDateTime, formatBytes } from "@/lib/format";
import { DOCUMENT_KINDS } from "@/lib/validation";
import { parseFpd } from "@/lib/fpd";
import { ApplicantForm, type ApplicantValues } from "@/components/applicant-form";
import { DocumentUpload } from "@/components/document-upload";
import { FinalizeForm } from "@/components/finalize-form";
import { deleteDocument } from "@/app/actions/ppdb";
import { logoutAction } from "@/app/actions/auth";
import { isStaff } from "@/lib/roles";

export const metadata: Metadata = { title: "Akun pendaftar" };

const docLabel = (kind: string) =>
  DOCUMENT_KINDS.find((item) => item.value === kind)?.label ?? kind;

export default async function ApplicantDashboard() {
  const user = await requireUser();
  if (isStaff(user.role)) redirect("/admin");
  if (!user.applicantId) redirect("/masuk");

  const applicant = await prisma.applicant.findUnique({
    where: { id: user.applicantId },
    include: {
      documents: { orderBy: { uploadedAt: "desc" } },
      history: { orderBy: { createdAt: "desc" } },
      period: true,
    },
  });
  if (!applicant) redirect("/masuk");

  const editable = isEditable(applicant.status);
  const initialFpd = parseFpd(applicant.fpdData);

  const progressSteps = [
    { label: "Draf & F-PD" },
    { label: "Terkirim" },
    { label: "Verifikasi" },
    { label: "Hasil Seleksi" },
    { label: "Daftar Ulang" },
  ];
  const currentStep = (() => {
    switch (applicant.status) {
      case "draft":
      case "needs_revision":
        return 0;
      case "submitted":
      case "in_review":
        return 1;
      case "verified":
      case "test_scheduled":
        return 2;
      case "accepted":
      case "waitlisted":
      case "rejected":
        return 3;
      case "re_registration":
      case "enrolled":
        return 4;
      default:
        return 0;
    }
  })();

  const values: ApplicantValues = {
    fullName: applicant.fullName ?? "",
    nik: applicant.nik ?? "",
    nisn: applicant.nisn ?? "",
    birthPlace: applicant.birthPlace ?? "",
    birthDate: toDateInput(applicant.birthDate),
    gender: applicant.gender ?? "L",
    address: applicant.address ?? "",
    waNumber: applicant.waNumber ?? "",
    email: applicant.email ?? user.email,
    fatherName: applicant.fatherName ?? "",
    motherName: applicant.motherName ?? "",
    guardianName: applicant.guardianName ?? "",
    program: applicant.program ?? "",
    previousSchool: applicant.previousSchool ?? "",
    boarding: applicant.boarding ? "ya" : "tidak",
    uniformSize: applicant.uniformSize ?? "",
    specialNeeds: applicant.specialNeeds ?? "Tidak ada",
  };

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <div className="spread">
            <div>
              <p className="eyebrow">Portal Pendaftar · F-PD Dapodik</p>
              <h1 style={{ marginBottom: 6 }}>
                {applicant.fullName ?? user.name}
              </h1>
              <p className="small muted" style={{ margin: 0 }}>
                {applicant.registrationNo ? (
                  <>
                    Nomor pendaftaran:{" "}
                    <strong className="mono">{applicant.registrationNo}</strong>
                  </>
                ) : (
                  "Nomor pendaftaran dibuat otomatis setelah formulir dikirim."
                )}
              </p>
            </div>
            <div className="stack" style={{ justifyItems: "end" }}>
              <span className={`badge badge-${statusTone(applicant.status)}`}>
                {statusLabel(applicant.status)}
              </span>
              <form action={logoutAction}>
                <button className="btn btn-ghost btn-sm" type="submit">
                  Keluar
                </button>
              </form>
            </div>
          </div>

          <div className="progress-track" aria-label="Tahapan pendaftaran">
            {progressSteps.map((step, index) => {
              const stateClass =
                index < currentStep
                  ? "is-done"
                  : index === currentStep
                  ? "is-current"
                  : "";
              return (
                <div className={`progress-step ${stateClass}`} key={step.label}>
                  <div className="progress-bar" aria-hidden="true" />
                  <span>
                    {index + 1}. {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap portal-grid-wide">
          <article className="card">
            <h2>Formulir Peserta Didik (F-PD)</h2>
            <p className="small muted" style={{ marginBottom: 18 }}>
              Lengkapi 7 bagian sesuai format resmi Dapodik. Anda dapat berpindah
              langkah tanpa kehilangan isian, lalu tekan{" "}
              <strong>Simpan data F-PD</strong> kapan saja.
            </p>
            <ApplicantForm
              initialValues={values}
              initialFpd={initialFpd}
              disabled={!editable}
            />
          </article>

          <div className="stack">
            <article className="card">
              <h2>Status pendaftaran</h2>
              <ul className="timeline small">
                {applicant.history.length === 0 ? (
                  <li>
                    <strong>Draf</strong>
                    <div className="muted">Formulir belum dikirim.</div>
                  </li>
                ) : (
                  applicant.history.map((item) => (
                    <li key={item.id}>
                      <strong>{statusLabel(item.toStatus)}</strong>
                      <div className="muted tiny">
                        {formatDateTime(item.createdAt)}
                      </div>
                      {item.note ? (
                        <div className="muted small">{item.note}</div>
                      ) : null}
                    </li>
                  ))
                )}
              </ul>
              <div style={{ marginTop: 14 }}>
                {editable ? <FinalizeForm disabled={false} /> : null}
              </div>
              {applicant.status === "needs_revision" ? (
                <div className="alert alert-warn small" style={{ marginTop: 12 }}>
                  Admin meminta perbaikan. Ubah data atau berkas, simpan, lalu
                  kirim ulang.
                </div>
              ) : null}
            </article>

            <article className="card">
              <h2>Berkas</h2>
              <p className="small muted">
                Wajib sebelum kirim: <strong>Kartu Keluarga</strong> dan{" "}
                <strong>Akta Lahir</strong>. Format PDF, JPG, atau PNG, maks 2
                MB.
              </p>
              {applicant.documents.length === 0 ? (
                <p className="small muted">Belum ada berkas terunggah.</p>
              ) : (
                <div>
                  {applicant.documents.map((doc) => (
                    <div className="doc-row" key={doc.id}>
                      <div>
                        <strong className="small">{docLabel(doc.kind)}</strong>
                        <div className="tiny muted">
                          {doc.originalName} · {formatBytes(doc.size)} ·{" "}
                          {formatDateTime(doc.uploadedAt)}
                        </div>
                      </div>
                      <div className="row" style={{ gap: 8 }}>
                        <a
                          className="btn btn-ghost btn-sm"
                          href={`/api/dokumen/${doc.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Lihat
                        </a>
                        {editable ? (
                          <form action={deleteDocument}>
                            <input type="hidden" name="id" value={doc.id} />
                            <button className="btn btn-danger btn-sm" type="submit">
                              Hapus
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 18 }}>
                <DocumentUpload disabled={!editable} />
              </div>
            </article>

            <article className="card card-soft">
              <h3>Butuh bantuan?</h3>
              <p className="small muted">
                Hubungi admin TU lewat halaman <Link href="/kontak">kontak</Link>{" "}
                atau WhatsApp panitia dengan menyebutkan nomor pendaftaran Anda.
              </p>
              <p className="tiny muted mono" style={{ margin: 0 }}>
                Periode: {applicant.period?.name ?? "-"}
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
