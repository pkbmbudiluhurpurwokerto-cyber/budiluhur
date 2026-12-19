import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/guards";
import { isEditable, statusLabel, statusTone } from "@/lib/status";
import { toDateInput, formatDateTime, formatBytes } from "@/lib/format";
import { DOCUMENT_KINDS } from "@/lib/validation";
import { getFpdCompletion, parseFpd } from "@/lib/fpd";
import { ApplicantForm, type ApplicantValues } from "@/components/applicant-form";
import { DocumentUpload } from "@/components/document-upload";
import { FinalizeForm } from "@/components/finalize-form";
import { DeleteDocButton } from "@/components/delete-doc-button";
import { logoutAction } from "@/app/actions/auth";
import { isStaff } from "@/lib/roles";
import { ApplicantStatusSync } from "@/components/applicant-status-sync";

export const metadata: Metadata = { title: "Portal Pendaftar" };

const docLabel = (kind: string) =>
  DOCUMENT_KINDS.find((item) => item.value === kind)?.label ?? kind;

function getStatusGuidance(status: string, hasRequiredDocs: boolean) {
  switch (status) {
    case "draft":
      return {
        tone: hasRequiredDocs ? "info" : "warn",
        title: hasRequiredDocs
          ? "Formulir & berkas dasar siap dikirim"
          : "Langkah berikutnya: lengkapi biodata & unggah KK + Akta Lahir",
        desc: hasRequiredDocs
          ? "Pastikan seluruh 7 langkah F-PD sudah benar dan pernyataan di Langkah 7 dicentang, lalu klik Kirim Pendaftaran."
          : "Isi Formulir Peserta Didik (F-PD) di bawah secara bertahap dan unggah Kartu Keluarga serta Akta Lahir.",
      };
    case "needs_revision":
      return {
        tone: "warn",
        title: "Ada catatan perbaikan dari panitia sekolah",
        desc: "Silakan periksa catatan di Riwayat Status, perbaiki data atau berkas yang diminta, lalu kirim ulang.",
      };
    case "submitted":
    case "in_review":
      return {
        tone: "info",
        title: "Berkas Anda sedang diverifikasi panitia PPDB",
        desc: "Tim Tata Usaha sedang memeriksa kesesuaian data dan dokumen. Pantau halaman ini atau WhatsApp wali untuk pembaruan.",
      };
    case "verified":
    case "test_scheduled":
      return {
        tone: "info",
        title: "Berkas terverifikasi — ikuti tahap wawancara / tes",
        desc: "Panitia akan menghubungi nomor WhatsApp wali untuk jadwal wawancara dan penentuan penempatan.",
      };
    case "accepted":
    case "re_registration":
      return {
        tone: "ok",
        title: "Selamat! Anda dinyatakan diterima di PKBM Budi Luhur",
        desc: "Silakan cetak bukti pendaftaran dan unggah bukti daftar ulang (jika ada) atau hubungi Tata Usaha sekolah.",
      };
    case "enrolled":
      return {
        tone: "ok",
        title: "Pendaftaran selesai — berstatus Siswa Aktif",
        desc: "Selamat bergabung di PKBM Budi Luhur Purwokerto. Anda tetap dapat mencetak bukti pendaftaran dari halaman ini.",
      };
    case "waitlisted":
      return {
        tone: "warn",
        title: "Anda masuk dalam daftar tunggu",
        desc: "Panitia akan menghubungi wali apabila tersedia kursi pada program yang dipilih.",
      };
    case "rejected":
      return {
        tone: "danger",
        title: "Mohon maaf, pendaftaran belum dapat diterima",
        desc: "Silakan baca catatan panitia atau hubungi bagian Tata Usaha sekolah untuk informasi lebih lanjut.",
      };
    default:
      return {
        tone: "info",
        title: statusLabel(status),
        desc: "Pantau terus perkembangan pendaftaran Anda di portal ini.",
      };
  }
}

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
  const docKinds = new Set(applicant.documents.map((d) => d.kind));
  const hasRequiredDocs = docKinds.has("kk") && docKinds.has("akta");
  const guidance = getStatusGuidance(applicant.status, hasRequiredDocs);

  const progressSteps = [
    { label: "1. Isi Biodata" },
    { label: "2. Unggah Berkas" },
    { label: "3. Verifikasi Panitia" },
    { label: "4. Pengumuman" },
    { label: "5. Daftar Ulang" },
  ];

  const currentStep = (() => {
    switch (applicant.status) {
      case "draft":
      case "needs_revision":
        return hasRequiredDocs ? 1 : 0;
      case "submitted":
      case "in_review":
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

  const completion = getFpdCompletion(values, initialFpd);

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <div className="spread">
            <div>
              <p className="eyebrow">Portal Siswa Baru (PPDB)</p>
              <h1 style={{ marginBottom: 6 }}>
                {applicant.fullName ?? user.name}
              </h1>
              <p className="small muted tabular" style={{ margin: 0 }}>
                {applicant.registrationNo
                  ? `Nomor pendaftaran: ${applicant.registrationNo}`
                  : "Nomor pendaftaran dibuat otomatis setelah formulir dikirim."}
                {applicant.program ? ` · ${applicant.program}` : ""}
              </p>
            </div>
            <div className="row" style={{ gap: 10 }}>
              <span className={`badge badge-${statusTone(applicant.status)}`}>
                {statusLabel(applicant.status)}
              </span>
              {applicant.registrationNo ? (
                <Link href="/akun/bukti" className="btn btn-sm btn-accent">
                  Cetak Bukti Daftar
                </Link>
              ) : null}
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
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap stack" style={{ gap: 22 }}>
          {/* Prominent Status Guidance Banner */}
          <div className={`status-banner spring-pop is-${guidance.tone}`}>
            <div className="spread" style={{ gap: 16 }}>
              <div>
                <strong style={{ display: "block", fontSize: "1.02rem", marginBottom: 4 }}>
                  {guidance.title}
                </strong>
                <p className="small" style={{ margin: 0 }}>
                  {guidance.desc}
                </p>
              </div>
              <div className="tabular small" style={{ textAlign: "right", flexShrink: 0 }}>
                <strong>Kelengkapan F-PD: {completion.percent}%</strong>
                <div className="tiny muted">
                  Berkas wajib: {hasRequiredDocs ? "Lengkap" : "Belum lengkap"}
                </div>
              </div>
            </div>
          </div>

          <ApplicantStatusSync
            status={applicant.status}
            statusLabel={statusLabel(applicant.status)}
            note={applicant.history[0]?.note}
            updatedAt={applicant.history[0]?.createdAt}
          />

          <div className="portal-grid-wide">
            <article className="card">
              <h2>Formulir Peserta Didik (F-PD)</h2>
              <p className="small muted" style={{ marginBottom: 18 }}>
                Lengkapi 7 bagian formulir bertahap sesuai standar Dapodik
                sekolah. Anda dapat berpindah langkah kapan saja lalu tekan{" "}
                <strong>Simpan data F-PD</strong>.
              </p>
              <ApplicantForm
                initialValues={values}
                initialFpd={initialFpd}
                disabled={!editable}
              />
            </article>

            <div className="stack">
              <article className="card">
                <h2>Kirim &amp; Riwayat Status</h2>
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
              </article>

              <article className="card">
                <h2>Unggah Berkas</h2>
                <p className="small muted">
                  Wajib sebelum kirim: <strong>Kartu Keluarga</strong> dan{" "}
                  <strong>Akta Lahir</strong>. Format PDF, JPG, atau PNG, maks
                  2 MB.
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
                            <DeleteDocButton
                              id={doc.id}
                              label={docLabel(doc.kind)}
                            />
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
                  Hubungi admin Tata Usaha lewat halaman{" "}
                  <Link href="/kontak">Kontak</Link> atau tombol WhatsApp
                  sekolah dengan menyebutkan nomor pendaftaran Anda.
                </p>
                <p className="tiny muted tabular" style={{ margin: 0 }}>
                  Periode: {applicant.period?.name ?? "-"}
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
