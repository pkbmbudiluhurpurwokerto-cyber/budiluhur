import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { statusLabel, statusTone } from "@/lib/status";
import { formatBytes, formatDate, formatDateTime } from "@/lib/format";
import { DOCUMENT_KINDS } from "@/lib/validation";
import { canManage } from "@/lib/roles";
import { StatusForm } from "@/components/status-form";

export const metadata: Metadata = { title: "Detail pendaftar" };

const docLabel = (kind: string) =>
  DOCUMENT_KINDS.find((item) => item.value === kind)?.label ?? kind;

export default async function ApplicantDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireStaff();
  const { id } = await params;

  const applicant = await prisma.applicant.findUnique({
    where: { id },
    include: {
      user: { select: { email: true, createdAt: true } },
      documents: { orderBy: { uploadedAt: "desc" } },
      history: { orderBy: { createdAt: "desc" }, include: { changedBy: true } },
      period: true,
    },
  });
  if (!applicant) notFound();

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <Link href="/admin" className="small">
            ← Kembali ke daftar
          </Link>
          <div className="spread" style={{ marginTop: 8 }}>
            <div>
              <h1 style={{ marginBottom: 4 }}>{applicant.fullName ?? "Tanpa nama"}</h1>
              <p className="small muted" style={{ margin: 0 }}>
                {applicant.registrationNo ?? "Belum ada nomor"} · {applicant.user.email}
              </p>
            </div>
            <span className={`badge badge-${statusTone(applicant.status)}`}>
              {statusLabel(applicant.status)}
            </span>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap grid grid-2" style={{ alignItems: "start" }}>
          <div className="stack">
            <article className="card">
              <h2>Data pendaftar</h2>
              <dl className="kv">
                <dt>Program</dt>
                <dd>{applicant.program ?? "-"}</dd>
                <dt>Tempat, tanggal lahir</dt>
                <dd>
                  {applicant.birthPlace ?? "-"}, {formatDate(applicant.birthDate)}
                </dd>
                <dt>Jenis kelamin</dt>
                <dd>{applicant.gender === "P" ? "Perempuan" : applicant.gender === "L" ? "Laki-laki" : "-"}</dd>
                <dt>NIK</dt>
                <dd>{applicant.nik ?? "-"}</dd>
                <dt>NISN</dt>
                <dd>{applicant.nisn ?? "-"}</dd>
                <dt>Alamat</dt>
                <dd>{applicant.address ?? "-"}</dd>
                <dt>WhatsApp wali</dt>
                <dd>{applicant.waNumber ?? "-"}</dd>
                <dt>Email</dt>
                <dd>{applicant.email ?? "-"}</dd>
                <dt>Ayah</dt>
                <dd>{applicant.fatherName ?? "-"}</dd>
                <dt>Ibu</dt>
                <dd>{applicant.motherName ?? "-"}</dd>
                <dt>Wali</dt>
                <dd>{applicant.guardianName ?? "-"}</dd>
                <dt>Sekolah asal</dt>
                <dd>{applicant.previousSchool ?? "-"}</dd>
                <dt>Tempat tinggal</dt>
                <dd>{applicant.boarding ? "Asrama" : "Non-asrama"}</dd>
                <dt>Ukuran seragam</dt>
                <dd>{applicant.uniformSize ?? "-"}</dd>
                <dt>Kebutuhan khusus</dt>
                <dd>{applicant.specialNeeds ?? "-"}</dd>
                <dt>Periode</dt>
                <dd>{applicant.period?.name ?? "-"}</dd>
                <dt>Dikirim</dt>
                <dd>{formatDateTime(applicant.submittedAt)}</dd>
              </dl>
            </article>

            <article className="card">
              <h2>Berkas</h2>
              {applicant.documents.length === 0 ? (
                <p className="small muted">Belum ada berkas.</p>
              ) : (
                applicant.documents.map((doc) => (
                  <div className="doc-row" key={doc.id}>
                    <div>
                      <strong className="small">{docLabel(doc.kind)}</strong>
                      <div className="tiny muted">
                        {doc.originalName} · {formatBytes(doc.size)} ·{" "}
                        {formatDateTime(doc.uploadedAt)}
                      </div>
                    </div>
                    <a
                      className="btn btn-ghost btn-sm"
                      href={`/api/dokumen/${doc.id}`}
                      target="_blank"
                      rel="noopener"
                    >
                      Buka
                    </a>
                  </div>
                ))
              )}
            </article>
          </div>

          <div className="stack">
            <article className="card">
              <h2>Ubah status</h2>
              <StatusForm
                applicantId={applicant.id}
                currentStatus={applicant.status}
                canManage={canManage(user.role)}
              />
            </article>

            <article className="card">
              <h2>Riwayat status</h2>
              <ul className="timeline small">
                {applicant.history.length === 0 ? (
                  <li>
                    <strong>{statusLabel(applicant.status)}</strong>
                    <div className="muted">Belum ada perubahan status.</div>
                  </li>
                ) : (
                  applicant.history.map((item) => (
                    <li key={item.id}>
                      <strong>{statusLabel(item.toStatus)}</strong>
                      <div className="muted tiny">
                        {formatDateTime(item.createdAt)}
                        {item.changedBy ? ` · ${item.changedBy.name}` : ""}
                      </div>
                      {item.note ? <div className="small muted">{item.note}</div> : null}
                    </li>
                  ))
                )}
              </ul>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
