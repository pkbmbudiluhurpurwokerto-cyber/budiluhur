import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { statusLabel, statusTone } from "@/lib/status";
import { formatBytes, formatDate, formatDateTime, toWaUrl } from "@/lib/format";
import { DOCUMENT_KINDS } from "@/lib/validation";
import { getFpdCompletion, parseFpd } from "@/lib/fpd";
import { canManage, canManageSystem } from "@/lib/roles";
import { getAdmissionStatus } from "@/lib/admission";
import { StatusForm } from "@/components/status-form";
import { AdminShell } from "@/components/admin-shell";
import { AdminDocVerifier } from "@/components/admin-doc-verifier";

export const metadata: Metadata = { title: "Detail Pendaftar | Admin" };

const docLabel = (kind: string) =>
  DOCUMENT_KINDS.find((item) => item.value === kind)?.label ?? kind;

export default async function ApplicantDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireStaff();
  const { id } = await params;

  const [applicant, pendingCount, unreadMessages, admission] = await Promise.all([
    prisma.applicant.findUnique({
      where: { id },
      include: {
        user: { select: { email: true, createdAt: true } },
        documents: { orderBy: { uploadedAt: "desc" } },
        history: { orderBy: { createdAt: "desc" }, include: { changedBy: true } },
        period: true,
      },
    }),
    prisma.applicant.count({ where: { status: { in: ["submitted", "in_review"] } } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    getAdmissionStatus(),
  ]);
  if (!applicant) notFound();

  const fpd = parseFpd(applicant.fpdData);
  const completion = getFpdCompletion(applicant, fpd);
  const waUrl = toWaUrl(applicant.waNumber);
  const uploadedKinds = new Set(applicant.documents.map((d) => d.kind));
  const manager = canManage(user.role);

  const verifierDocs = applicant.documents.map((doc) => ({
    id: doc.id,
    kindLabel: docLabel(doc.kind),
    originalName: doc.originalName,
    mimeType: doc.mimeType,
    sizeText: formatBytes(doc.size),
    uploadedAtText: formatDateTime(doc.uploadedAt),
  }));

  return (
    <AdminShell
      user={user}
      activeTab="pendaftar"
      title={applicant.fullName ?? "Pendaftar Tanpa Nama"}
      subtitle={`${applicant.registrationNo ?? "Belum bernomor"} · ${applicant.user.email}`}
      pendingCount={pendingCount}
      unreadMessages={unreadMessages}
      admissionOpen={admission.open}
      canManage={manager}
      settingsCanManage={canManageSystem(user.role)}
      rightAction={
        <div className="row" style={{ gap: 8 }}>
          <Link href="/admin" className="btn btn-ghost btn-sm">
            ← Daftar
          </Link>
          <span className={`badge badge-${statusTone(applicant.status)}`}>
            {statusLabel(applicant.status)}
          </span>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-accent"
            >
              Chat WA Wali ↗
            </a>
          ) : null}
        </div>
      }
    >
      <div className="portal-grid-wide">
        <div className="stack">
          <AdminDocVerifier
            applicantId={applicant.id}
            applicantName={applicant.fullName ?? applicant.user.email}
            registrationNo={applicant.registrationNo ?? "Belum bernomor"}
            program={applicant.program ?? "-"}
            boarding={applicant.boarding}
            currentStatus={applicant.status}
            canManage={manager}
            documents={verifierDocs}
          />

          <article className="card">
            <h2>Identitas &amp; Program (F-PD)</h2>
            <dl className="kv">
              <dt>Program / Tingkat</dt>
              <dd>
                {applicant.program ?? "-"}
                {fpd.tingkat ? ` · ${fpd.tingkat}` : ""}
              </dd>
              <dt>Jalur Sekolah</dt>
              <dd>{applicant.boarding ? "Asrama Sekolah" : "Non-Asrama (Sekolah Harian)"}</dd>
              <dt>Ukuran seragam</dt>
              <dd>{applicant.uniformSize || "-"}</dd>
              <dt>Tempat, tanggal lahir</dt>
              <dd>
                {applicant.birthPlace ?? "-"}, {formatDate(applicant.birthDate)}
              </dd>
              <dt>Jenis kelamin</dt>
              <dd>
                {applicant.gender === "P"
                  ? "Perempuan"
                  : applicant.gender === "L"
                  ? "Laki-laki"
                  : "-"}
              </dd>
              <dt>Agama</dt>
              <dd>{fpd.religion || "-"}</dd>
              <dt>NIK</dt>
              <dd className="tabular">{applicant.nik || "-"}</dd>
              <dt>NISN</dt>
              <dd className="tabular">{applicant.nisn || "-"}</dd>
              <dt>No. Reg Akta Lahir</dt>
              <dd className="tabular">{fpd.aktaRegNo || "-"}</dd>
              <dt>Berkebutuhan khusus</dt>
              <dd>{applicant.specialNeeds || "-"}</dd>
              <dt>Sekolah asal</dt>
              <dd>
                {applicant.previousSchool || "-"}
                {fpd.previousSchoolNpsn
                  ? ` (NPSN: ${fpd.previousSchoolNpsn})`
                  : ""}
              </dd>
              <dt>No. Seri Ijazah / SKHUN / UN</dt>
              <dd className="tabular">
                {[fpd.ijazahNo, fpd.skhunNo, fpd.unNo].filter(Boolean).join(" · ") || "-"}
              </dd>
              <dt>Periode</dt>
              <dd>{applicant.period?.name ?? "-"}</dd>
              <dt>Dikirim</dt>
              <dd>{formatDateTime(applicant.submittedAt)}</dd>
            </dl>
          </article>

          <article className="card">
            <h2>Alamat &amp; Transportasi</h2>
            <dl className="kv">
              <dt>Alamat jalan</dt>
              <dd>{applicant.address || "-"}</dd>
              <dt>Dusun / RT / RW</dt>
              <dd className="tabular">
                {fpd.dusun || "-"} · RT {fpd.rt || "-"} / RW {fpd.rw || "-"}
              </dd>
              <dt>Desa / Kode Pos</dt>
              <dd>
                {fpd.village || "-"}
                {fpd.postalCode ? ` (${fpd.postalCode})` : ""}
              </dd>
              <dt>Kecamatan / Kab / Prov</dt>
              <dd>
                {[fpd.district, fpd.city, fpd.province].filter(Boolean).join(", ") || "-"}
              </dd>
              <dt>Jenis tinggal</dt>
              <dd>{fpd.livingType || "-"}</dd>
              <dt>Transportasi</dt>
              <dd>{fpd.transport || "-"}</dd>
              <dt>Telp Rumah / WA</dt>
              <dd className="tabular">
                {fpd.homePhone || "-"} / {applicant.waNumber || "-"}
              </dd>
              <dt>Email</dt>
              <dd>{applicant.email || "-"}</dd>
            </dl>
          </article>

          <article className="card">
            <h2>Bantuan Sosial, PIP &amp; KIP</h2>
            <dl className="kv">
              <dt>No. KKS</dt>
              <dd className="tabular">{fpd.kksNo || "-"}</dd>
              <dt>Penerima KPS / PKH</dt>
              <dd>
                {fpd.isKpsRecipient === "ya"
                  ? `Ya (${fpd.kpsNo || "-"})`
                  : "Tidak"}
              </dd>
              <dt>Usulan Layak PIP</dt>
              <dd>
                {fpd.isPipEligible === "ya"
                  ? `Ya — ${fpd.pipReason || "-"}`
                  : "Tidak"}
              </dd>
              <dt>Penerima KIP</dt>
              <dd>
                {fpd.isKipRecipient === "ya"
                  ? `Ya · ${fpd.kipNo || "-"} (${fpd.kipName || "-"})`
                  : `Tidak${fpd.kipRejectReason ? ` (${fpd.kipRejectReason})` : ""}`}
              </dd>
            </dl>
          </article>

          <article className="card">
            <h2>Data Orang Tua &amp; Wali</h2>
            <dl className="kv">
              <dt>Ayah kandung</dt>
              <dd>
                {applicant.fatherName || "-"}
                {fpd.fatherBirthYear ? ` (Lahir ${fpd.fatherBirthYear})` : ""}
              </dd>
              <dt>Detail ayah</dt>
              <dd>
                {[fpd.fatherJob, fpd.fatherEducation, fpd.fatherIncome]
                  .filter(Boolean)
                  .join(" · ") || "-"}
              </dd>
              <dt>Ibu kandung</dt>
              <dd>
                {applicant.motherName || "-"}
                {fpd.motherBirthYear ? ` (Lahir ${fpd.motherBirthYear})` : ""}
              </dd>
              <dt>Detail ibu</dt>
              <dd>
                {[fpd.motherJob, fpd.motherEducation, fpd.motherIncome]
                  .filter(Boolean)
                  .join(" · ") || "-"}
              </dd>
              <dt>Wali</dt>
              <dd>
                {applicant.guardianName || "-"}
                {fpd.guardianBirthYear
                  ? ` (Lahir ${fpd.guardianBirthYear})`
                  : ""}
              </dd>
              <dt>Detail wali</dt>
              <dd>
                {[fpd.guardianJob, fpd.guardianEducation, fpd.guardianIncome]
                  .filter(Boolean)
                  .join(" · ") || "-"}
              </dd>
            </dl>
          </article>

          <article className="card">
            <h2>Data Periodik, Prestasi &amp; Beasiswa</h2>
            <dl className="kv">
              <dt>Tinggi / Berat</dt>
              <dd className="tabular">
                {fpd.heightCm || "-"} cm / {fpd.weightKg || "-"} kg
              </dd>
              <dt>Jarak &amp; Waktu Tempuh</dt>
              <dd>
                {fpd.distanceType === "lebih_1km"
                  ? `> 1 km (${fpd.distanceKm || "-"} km)`
                  : "< 1 km"}{" "}
                ·{" "}
                {fpd.travelTimeType === "lebih_60m"
                  ? `> 60 mnt (${fpd.travelTimeMin || "-"} mnt)`
                  : "< 60 mnt"}
              </dd>
              <dt>Saudara kandung</dt>
              <dd className="tabular">{fpd.siblingsCount || "-"}</dd>
              <dt>Prestasi</dt>
              <dd>
                {fpd.achievements.length === 0
                  ? "-"
                  : fpd.achievements
                      .map(
                        (x) =>
                          `${x.type || "-"} (${x.level || "-"}): ${x.name || "-"} [${x.year || "-"}]`,
                      )
                      .join("; ")}
              </dd>
              <dt>Beasiswa</dt>
              <dd>
                {fpd.scholarships.length === 0
                  ? "-"
                  : fpd.scholarships
                      .map(
                        (x) =>
                          `${x.type || "-"}: ${x.source || "-"} (${x.startYear || "-"}-${x.endYear || "-"})`,
                      )
                      .join("; ")}
              </dd>
              <dt>Pernyataan data</dt>
              <dd>
                {fpd.dataTruthConfirmed
                  ? "Disetujui orang tua/wali"
                  : "Belum dicentang"}
              </dd>
            </dl>
          </article>
        </div>

        <aside className="stack">
          <article className="card">
            <div className="spread" style={{ marginBottom: 10 }}>
              <h2 style={{ fontSize: "1.05rem", margin: 0 }}>
                Ringkasan Kelengkapan
              </h2>
              <span className="tabular small">
                <strong>{completion.percent}%</strong>
              </span>
            </div>
            <div className="admin-mini-rail" style={{ width: "100%", marginBottom: 14 }}>
              <div
                className="admin-mini-fill"
                style={{ width: `${completion.percent}%` }}
              />
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <div className="spread tiny">
                <span>Kartu Keluarga (wajib)</span>
                <span
                  className={`badge ${uploadedKinds.has("kk") ? "badge-ok" : "badge-warn"}`}
                >
                  {uploadedKinds.has("kk") ? "Ada" : "Belum"}
                </span>
              </div>
              <div className="spread tiny">
                <span>Akta Lahir (wajib)</span>
                <span
                  className={`badge ${uploadedKinds.has("akta") ? "badge-ok" : "badge-warn"}`}
                >
                  {uploadedKinds.has("akta") ? "Ada" : "Belum"}
                </span>
              </div>
              <div className="spread tiny">
                <span>Ijazah / Rapor</span>
                <span
                  className={`badge ${uploadedKinds.has("ijazah") ? "badge-ok" : "badge-muted"}`}
                >
                  {uploadedKinds.has("ijazah") ? "Ada" : "Kosong"}
                </span>
              </div>
              <div className="spread tiny">
                <span>Pas Foto</span>
                <span
                  className={`badge ${uploadedKinds.has("foto") ? "badge-ok" : "badge-muted"}`}
                >
                  {uploadedKinds.has("foto") ? "Ada" : "Kosong"}
                </span>
              </div>
            </div>
          </article>

          <article className="card">
            <h2>Validasi &amp; Status</h2>
            <StatusForm
              applicantId={applicant.id}
              currentStatus={applicant.status}
              canManage={manager}
            />
          </article>

          <article className="card">
            <h2>Riwayat Status</h2>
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
                    {item.note ? (
                      <div className="small muted">{item.note}</div>
                    ) : null}
                  </li>
                ))
              )}
            </ul>
          </article>
        </aside>
      </div>
    </AdminShell>
  );
}
