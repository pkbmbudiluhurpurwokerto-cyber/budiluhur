import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/guards";
import { isStaff } from "@/lib/roles";
import { formatDate, formatDateTime } from "@/lib/format";
import { statusLabel } from "@/lib/status";
import { school } from "@/content/site";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Bukti Pendaftaran PPDB" };

/**
 * Deterministic crisp SVG verification matrix derived from registration number
 * (no external API call or third-party QR CDN required).
 */
function VerificationMatrix({ code }: { code: string }) {
  const size = 11;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inCorner =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      if (inCorner) {
        cells.push(true);
      } else {
        hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
        cells.push((hash & 1) === 1);
      }
    }
  }

  return (
    <svg
      width="88"
      height="88"
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Kode verifikasi ${code}`}
      style={{
        background: "#fff",
        padding: 4,
        border: "1px solid #d1d5db",
        borderRadius: 6,
      }}
    >
      {cells.map((on, idx) =>
        on ? (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width="0.9"
            height="0.9"
            fill="#064E3B"
          />
        ) : null,
      )}
    </svg>
  );
}

export default async function RegistrationProofPage() {
  const user = await requireUser();
  if (isStaff(user.role)) redirect("/admin");
  if (!user.applicantId) redirect("/masuk");

  const applicant = await prisma.applicant.findUnique({
    where: { id: user.applicantId },
    include: { period: true, documents: true },
  });
  if (!applicant) redirect("/masuk");

  const regNo = applicant.registrationNo ?? "BELUM-DIKIRIM";

  return (
    <section className="section" style={{ paddingTop: 36 }}>
      <div className="wrap" style={{ maxWidth: 820 }}>
        <div className="spread no-print" style={{ marginBottom: 20 }}>
          <Link href="/akun" className="btn btn-outline btn-sm">
            ← Kembali ke Portal
          </Link>
          <PrintButton label="Cetak / Simpan PDF" />
        </div>

        <article className="card print-sheet">
          <div className="spread" style={{ borderBottom: "2px solid #064E3B", paddingBottom: 18, marginBottom: 22 }}>
            <div className="row" style={{ gap: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.webp" alt="Logo Sekolah" width={54} height={54} />
              <div>
                <strong style={{ display: "block", fontSize: "1.15rem", color: "#064E3B" }}>
                  {school.name}
                </strong>
                <span className="small muted">
                  {school.unit} · NPSN {school.npsn}
                </span>
                <div className="tiny muted">{school.address}</div>
              </div>
            </div>
            <VerificationMatrix code={regNo} />
          </div>

          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <h1 style={{ fontSize: "1.45rem", marginBottom: 4 }}>
              BUKTI PENDAFTARAN PESERTA DIDIK BARU
            </h1>
            <p className="small muted" style={{ margin: 0 }}>
              {applicant.period?.name ?? "PPDB"} · Status:{" "}
              <strong>{statusLabel(applicant.status)}</strong>
            </p>
          </div>

          <dl className="kv" style={{ marginBottom: 24 }}>
            <dt>Nomor Pendaftaran</dt>
            <dd className="tabular" style={{ fontSize: "1.05rem", color: "#064E3B" }}>
              {regNo}
            </dd>
            <dt>Nama Lengkap</dt>
            <dd>{applicant.fullName ?? "-"}</dd>
            <dt>NIK / NISN</dt>
            <dd className="tabular">
              {applicant.nik ?? "-"} / {applicant.nisn ?? "-"}
            </dd>
            <dt>Tempat, Tanggal Lahir</dt>
            <dd>
              {applicant.birthPlace ?? "-"}, {formatDate(applicant.birthDate)}
            </dd>
            <dt>Program Pilihan</dt>
            <dd>{applicant.program ?? "-"}</dd>
            <dt>Jalur Sekolah</dt>
            <dd>
              {applicant.boarding
                ? "Asrama Sekolah"
                : "Non-Asrama (Sekolah Harian)"}
            </dd>
            <dt>Nama Ayah / Ibu</dt>
            <dd>
              {applicant.fatherName ?? "-"} / {applicant.motherName ?? "-"}
            </dd>
            <dt>WhatsApp Wali</dt>
            <dd className="tabular">{applicant.waNumber ?? "-"}</dd>
            <dt>Tanggal Kirim</dt>
            <dd className="tabular">{formatDateTime(applicant.submittedAt)}</dd>
            <dt>Jumlah Berkas</dt>
            <dd className="tabular">{applicant.documents.length} berkas terunggah</dd>
          </dl>

          <div
            className="alert alert-info small"
            style={{ marginBottom: 0 }}
          >
            Simpan bukti pendaftaran ini untuk keperluan verifikasi dan daftar
            ulang di kantor Tata Usaha {school.name}.
          </div>
        </article>
      </div>
    </section>
  );
}
