import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { statusLabel, statusTone } from "@/lib/status";
import { formatBytes, formatDate, formatDateTime, toWaUrl } from "@/lib/format";
import { DOCUMENT_KINDS } from "@/lib/validation";
import { getFpdCompletion, parseFpd } from "@/lib/fpd";
import { canManage } from "@/lib/roles";
import { getAdmissionStatus } from "@/lib/admission";
import { StatusForm } from "@/components/status-form";
import { AdminHeader } from "@/components/admin-header";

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

  return (
    <>
      <AdminHeader
        user={user}
        activeTab="pendaftar"
        title={applicant.fullName ?? "Pendaftar Tanpa Nama"}
        subtitle={`${applicant.registrationNo ?? "Belum bernomor"} · ${applicant.user.email}`}
        pendingCount={pendingCount}
        unreadMessages={unreadMessages}
        admissionOpen={admission.open}
        backHref="/admin"
        backLabel="← Kembali ke daftar pendaftar"
        rightAction={
          <div className="row" style={{ gap: 8 }}>
            <span className={`badge badge-${statusTone(applicant.status)}`}>
              {statusLabel(applicant.status)}
            </span>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-header"
              >
                Chat WA Wali ↗
              </a>
            ) : null}
          </div>
        }
      />

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap portal-grid-wide">
          <div className="stack">
            <article className="card">
              <h2>Identitas &amp; Program (F-PD)</h2>
              <dl className="kv">
                <dt>Program / Tingkat</dt>
                <dd>
                  {applicant.program ?? "-"}
                  {fpd.tingkat ? ` · ${fpd.tingkat}` : ""}
                </dd>
                <dt>Tempat tinggal</dt>
                <dd>{applicant.boarding ? "Asrama" : "Non-asrama"}</dd>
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
                <dd className="mono">{applicant.nik || "-"}</dd>
                <dt>NISN</dt>
                <dd className="mono">{applicant.nisn || "-"}</dd>
                <dt>No. Reg Akta Lahir</dt>
                <dd className="mono">{fpd.aktaRegNo || "-"}</dd>
                <dt>Berkebutuhan khusus</dt>
                <dd>{applicant.specialNeeds || "-"}</dd>
                <dt>Sekolah asal</dt>
                <dd>
                  {applicant.previousSchool || "-"}
                  {fpd.previousSchoolNpsn
                    ? ` (NPSN: ${fpd.previousSchoolNpsn})`
                    : ""}
                </dd>
                <dt>No. Seri Ijazah</dt>
                <dd className="mono">{fpd.ijazahNo || "-"}</dd>
                <dt>No. Seri SKHUN</dt>
                <dd className="mono">{fpd.skhunNo || "-"}</dd>
                <dt>No. Ujian Nasional</dt>
                <dd className="mono">{fpd.unNo || "-"}</dd>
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
                <dd>
                  {fpd.dusun || "-"} · RT {fpd.rt || "-"} / RW {fpd.rw || "-"}
                </dd>
                <dt>Desa / Kelurahan</dt>
                <dd>
                  {fpd.village || "-"}
                  {fpd.postalCode ? ` (${fpd.postalCode})` : ""}
                </dd>
                <dt>Kecamatan</dt>
                <dd>{fpd.district || "-"}</dd>
                <dt>Kabupaten / Kota</dt>
                <dd>{fpd.city || "-"}</dd>
                <dt>Provinsi</dt>
                <dd>{fpd.province || "-"}</dd>
                <dt>Jenis tinggal</dt>
                <dd>{fpd.livingType || "-"}</dd>
                <dt>Transportasi</dt>
                <dd>{fpd.transport || "-"}</dd>
                <dt>Telp Rumah / WA</dt>
                <dd className="mono">
                  {fpd.homePhone || "-"} / {applicant.waNumber || "-"}
                </dd>
                <dt>Email</dt>
                <dd>{applicant.email || "-"}</dd>
                <dt>Koordinat</dt>
                <dd className="mono">
                  {fpd.latitude || "-"}, {fpd.longitude || "-"}
                </dd>
              </dl>
            </article>

            <article className="card">
              <h2>Bantuan Sosial, PIP &amp; KIP</h2>
              <dl className="kv">
                <dt>No. KKS</dt>
                <dd className="mono">{fpd.kksNo || "-"}</dd>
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
                  {[
                    fpd.fatherJob,
                    fpd.fatherEducation,
                    fpd.fatherIncome,
                    fpd.fatherSpecialNeeds &&
                    fpd.fatherSpecialNeeds !== "Tidak ada"
                      ? `KB: ${fpd.fatherSpecialNeeds}`
                      : "",
                  ]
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
                  {[
                    fpd.motherJob,
                    fpd.motherEducation,
                    fpd.motherIncome,
                    fpd.motherSpecialNeeds &&
                    fpd.motherSpecialNeeds !== "Tidak ada"
                      ? `KB: ${fpd.motherSpecialNeeds}`
                      : "",
                  ]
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
                <dd className="mono">
                  {fpd.heightCm || "-"} cm / {fpd.weightKg || "-"} kg
                </dd>
                <dt>Jarak ke sekolah</dt>
                <dd>
                  {fpd.distanceType === "lebih_1km"
                    ? `Lebih dari 1 km (${fpd.distanceKm || "-"} km)`
                    : "Kurang dari 1 km"}
                </dd>
                <dt>Waktu tempuh</dt>
                <dd>
                  {fpd.travelTimeType === "lebih_60m"
                    ? `Lebih dari 60 menit (${fpd.travelTimeMin || "-"} menit)`
                    : "Kurang dari 60 menit"}
                </dd>
                <dt>Saudara kandung</dt>
                <dd className="mono">{fpd.siblingsCount || "-"}</dd>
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
                      rel="noopener noreferrer"
                    >
                      Buka
                    </a>
                  </div>
                ))
              )}
            </article>
          </div>

          <aside className="stack">
            <article className="card">
              <div className="spread" style={{ marginBottom: 10 }}>
                <h2 style={{ fontSize: "1.08rem", margin: 0 }}>
                  Ringkasan Kelengkapan
                </h2>
                <span className="mono small">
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
      </section>
    </>
  );
}
