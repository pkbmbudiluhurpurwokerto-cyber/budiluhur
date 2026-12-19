import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { STATUSES, statusLabel, statusTone } from "@/lib/status";
import { formatDateTime } from "@/lib/format";
import { logoutAction } from "@/app/actions/auth";
import { canManage, ROLE_LABELS } from "@/lib/roles";

export const metadata: Metadata = { title: "Dasbor admin" };

type Search = { status?: string; q?: string };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const user = await requireStaff();
  const { status, q } = await searchParams;

  const applicants = await prisma.applicant.findMany({
    where: {
      ...(status && STATUSES.includes(status as (typeof STATUSES)[number])
        ? { status }
        : { status: { not: "draft" } }),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q } },
              { registrationNo: { contains: q } },
              { user: { email: { contains: q } } },
            ],
          }
        : {}),
    },
    include: { user: { select: { email: true } }, period: true },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  const counts = await prisma.applicant.groupBy({
    by: ["status"],
    _count: { _all: true },
  });

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <div className="spread">
            <div>
              <p className="eyebrow">Dasbor</p>
              <h1 style={{ marginBottom: 4 }}>Pendaftar PPDB</h1>
              <p className="small muted" style={{ margin: 0 }}>
                {ROLE_LABELS[user.role]} · {user.email}
              </p>
            </div>
            <div className="row">
              <a
                href={`/api/admin/export-fpd${status ? `?status=${encodeURIComponent(status)}` : ""}`}
                className="btn btn-outline btn-sm"
              >
                Ekspor CSV F-PD ↓
              </a>
              {canManage(user.role) ? (
                <Link href="/admin/pengaturan" className="btn btn-ghost btn-sm">
                  Pengaturan PPDB
                </Link>
              ) : null}
              <form action={logoutAction}>
                <button className="btn btn-ghost btn-sm" type="submit">
                  Keluar
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap stack">
          <div className="grid grid-3">
            <div className="kpi-card">
              <span className="kpi-label">Total terkirim</span>
              <strong className="kpi-value">
                {counts
                  .filter((c) => c.status !== "draft")
                  .reduce((total, c) => total + c._count._all, 0)}
              </strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Perlu diperiksa</span>
              <strong className="kpi-value">
                {counts.find((c) => c.status === "submitted")?._count._all ?? 0}
              </strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Diterima</span>
              <strong className="kpi-value">
                {(counts.find((c) => c.status === "accepted")?._count._all ?? 0) +
                  (counts.find((c) => c.status === "re_registration")?._count._all ?? 0) +
                  (counts.find((c) => c.status === "enrolled")?._count._all ?? 0)}
              </strong>
            </div>
          </div>

          <form className="row" method="get">
            <input
              type="text"
              name="q"
              placeholder="Cari nama, nomor pendaftaran, email"
              defaultValue={q ?? ""}
              style={{ maxWidth: 340 }}
            />
            <select name="status" defaultValue={status ?? ""} style={{ maxWidth: 220 }}>
              <option value="">Semua status (kecuali draf)</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {statusLabel(item)}
                </option>
              ))}
            </select>
            <button className="btn btn-outline btn-sm" type="submit">
              Cari
            </button>
          </form>

          {applicants.length === 0 ? (
            <div className="card">
              <p className="muted" style={{ margin: 0 }}>
                Belum ada pendaftar pada filter ini.
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nomor</th>
                    <th>Nama</th>
                    <th>Program</th>
                    <th>Status</th>
                    <th>Diperbarui</th>
                  </tr>
                </thead>
                <tbody>
                  {applicants.map((applicant) => (
                    <tr key={applicant.id}>
                      <td>
                        <Link href={`/admin/pendaftar/${applicant.id}`} className="mono small">
                          {applicant.registrationNo ?? "Draf"}
                        </Link>
                      </td>
                      <td>
                        <Link href={`/admin/pendaftar/${applicant.id}`}>
                          {applicant.fullName ?? applicant.user.email}
                        </Link>
                        <div className="tiny muted">{applicant.user.email}</div>
                      </td>
                      <td>{applicant.program ?? "-"}</td>
                      <td>
                        <span className={`badge badge-${statusTone(applicant.status)}`}>
                          {statusLabel(applicant.status)}
                        </span>
                      </td>
                      <td className="small">{formatDateTime(applicant.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
