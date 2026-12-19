import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { STATUSES, statusLabel, statusTone } from "@/lib/status";
import { formatDateTime, toWaUrl } from "@/lib/format";
import { PROGRAMS } from "@/lib/validation";
import { getFpdCompletion, parseFpd } from "@/lib/fpd";
import { getAdmissionStatus } from "@/lib/admission";
import { AdminHeader } from "@/components/admin-header";

export const metadata: Metadata = { title: "Dasbor Admin PPDB" };

type Search = { status?: string; program?: string; q?: string };

const QUICK_FILTERS = [
  { key: "", label: "Semua terkirim" },
  { key: "submitted", label: "Terkirim" },
  { key: "in_review", label: "Diperiksa" },
  { key: "needs_revision", label: "Perlu revisi" },
  { key: "verified", label: "Terverifikasi" },
  { key: "accepted", label: "Diterima" },
  { key: "enrolled", label: "Siswa aktif" },
  { key: "draft", label: "Draf" },
] as const;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const user = await requireStaff();
  const { status, program, q } = await searchParams;

  const activeStatus =
    status && STATUSES.includes(status as (typeof STATUSES)[number])
      ? status
      : "";
  const activeProgram =
    program && PROGRAMS.includes(program as (typeof PROGRAMS)[number])
      ? program
      : "";

  const [applicants, counts, unreadMessages, admission, recentHistory] =
    await Promise.all([
      prisma.applicant.findMany({
        where: {
          ...(activeStatus ? { status: activeStatus } : { status: { not: "draft" } }),
          ...(activeProgram ? { program: activeProgram } : {}),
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
        include: {
          user: { select: { email: true } },
          period: true,
          _count: { select: { documents: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 100,
      }),
      prisma.applicant.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.contactMessage.count({ where: { handled: false } }),
      getAdmissionStatus(),
      prisma.statusHistory.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: {
          applicant: { select: { id: true, fullName: true, registrationNo: true } },
          changedBy: { select: { name: true } },
        },
      }),
    ]);

  const countFor = (s: string) =>
    counts.find((c) => c.status === s)?._count._all ?? 0;

  const totalSubmitted = counts
    .filter((c) => c.status !== "draft")
    .reduce((total, c) => total + c._count._all, 0);
  const pendingReview = countFor("submitted") + countFor("in_review");
  const totalAccepted =
    countFor("accepted") + countFor("re_registration") + countFor("enrolled");
  const totalDrafts = countFor("draft");

  const buildFilterHref = (nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (activeProgram) params.set("program", activeProgram);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  return (
    <>
      <AdminHeader
        user={user}
        activeTab="pendaftar"
        title="Pendaftar PPDB"
        subtitle={`${admission.period?.name ?? "Periode aktif"} · ${user.email}`}
        pendingCount={pendingReview}
        unreadMessages={unreadMessages}
        admissionOpen={admission.open}
        exportStatus={activeStatus || undefined}
      />

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap stack" style={{ gap: 22 }}>
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-4" style={{ gap: 14 }}>
            <div className="kpi-card">
              <span className="kpi-label">Total terkirim</span>
              <strong className="kpi-value">{totalSubmitted}</strong>
              <span className="tiny muted">Pendaftar aktif diproses</span>
            </div>
            <div
              className={`kpi-card ${pendingReview > 0 ? "kpi-highlight" : ""}`}
            >
              <span className="kpi-label">Perlu diperiksa</span>
              <strong className="kpi-value">{pendingReview}</strong>
              <span className="tiny muted">
                {countFor("submitted")} baru · {countFor("in_review")} diperiksa
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Diterima &amp; aktif</span>
              <strong className="kpi-value">{totalAccepted}</strong>
              <span className="tiny muted">
                {countFor("enrolled")} sudah siswa aktif
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Masih draf</span>
              <strong className="kpi-value">{totalDrafts}</strong>
              <span className="tiny muted">Belum klik kirim pendaftaran</span>
            </div>
          </div>

          <div className="admin-workspace-grid">
            {/* Main Table Workspace */}
            <div className="stack" style={{ minWidth: 0 }}>
              {/* Quick Filter Chips */}
              <div className="admin-chips" role="navigation" aria-label="Filter status cepat">
                {QUICK_FILTERS.map((item) => {
                  const isActive = activeStatus === item.key;
                  const count =
                    item.key === "" ? totalSubmitted : countFor(item.key);
                  return (
                    <Link
                      key={item.key || "all"}
                      href={buildFilterHref(item.key)}
                      className={`admin-chip ${isActive ? "is-active" : ""}`}
                    >
                      <span>{item.label}</span>
                      <span className="admin-chip-count">{count}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Search + Program Filter */}
              <form className="admin-filter-bar" method="get">
                <input
                  type="text"
                  name="q"
                  placeholder="Cari nama, nomor pendaftaran, email..."
                  defaultValue={q ?? ""}
                  style={{ flex: "1 1 220px" }}
                />
                <select
                  name="program"
                  defaultValue={activeProgram}
                  style={{ flex: "0 1 170px" }}
                >
                  <option value="">Semua program</option>
                  {PROGRAMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  name="status"
                  defaultValue={activeStatus}
                  style={{ flex: "0 1 190px" }}
                >
                  <option value="">Semua terkirim</option>
                  {STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {statusLabel(item)}
                    </option>
                  ))}
                </select>
                <button className="btn btn-sm" type="submit">
                  Terapkan
                </button>
                {activeStatus || activeProgram || q ? (
                  <Link href="/admin" className="btn btn-ghost btn-sm">
                    Reset
                  </Link>
                ) : null}
              </form>

              {/* Applicants Table */}
              {applicants.length === 0 ? (
                <div className="card">
                  <p className="muted" style={{ margin: 0 }}>
                    Tidak ada pendaftar yang cocok dengan filter ini.
                  </p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Pendaftar</th>
                        <th>Program &amp; Jalur</th>
                        <th>F-PD &amp; Berkas</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applicants.map((applicant) => {
                        const fpd = parseFpd(applicant.fpdData);
                        const completion = getFpdCompletion(applicant, fpd);
                        const waUrl = toWaUrl(applicant.waNumber);
                        return (
                          <tr key={applicant.id}>
                            <td>
                              <Link
                                href={`/admin/pendaftar/${applicant.id}`}
                                className="admin-row-name"
                              >
                                {applicant.fullName ?? applicant.user.email}
                              </Link>
                              <div className="tiny muted mono">
                                {applicant.registrationNo ?? "Draf"} ·{" "}
                                {formatDateTime(applicant.updatedAt)}
                              </div>
                              <div className="tiny muted">
                                {applicant.user.email}
                              </div>
                            </td>
                            <td>
                              <strong>{applicant.program ?? "-"}</strong>
                              <div className="tiny muted">
                                {applicant.boarding ? "Asrama" : "Non-asrama"}
                              </div>
                            </td>
                            <td>
                              <div className="admin-mini-prog">
                                <div className="admin-mini-rail">
                                  <div
                                    className="admin-mini-fill"
                                    style={{ width: `${completion.percent}%` }}
                                  />
                                </div>
                                <span className="tiny mono">
                                  {completion.percent}%
                                </span>
                              </div>
                              <div className="tiny muted">
                                {applicant._count.documents} berkas terunggah
                              </div>
                            </td>
                            <td>
                              <span
                                className={`badge badge-${statusTone(applicant.status)}`}
                              >
                                {statusLabel(applicant.status)}
                              </span>
                            </td>
                            <td>
                              <div className="row" style={{ gap: 6 }}>
                                <Link
                                  href={`/admin/pendaftar/${applicant.id}`}
                                  className="btn btn-outline btn-sm"
                                >
                                  Periksa
                                </Link>
                                {waUrl ? (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-ghost btn-sm"
                                    title="Chat WhatsApp wali"
                                  >
                                    WA ↗
                                  </a>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Sidebar: Live Quotas + Recent Activity */}
            <aside className="stack">
              <article className="card">
                <div className="spread" style={{ marginBottom: 14 }}>
                  <h2 style={{ fontSize: "1.1rem", margin: 0 }}>
                    Kuota Program
                  </h2>
                  <span
                    className={`badge ${admission.open ? "badge-ok" : "badge-muted"}`}
                  >
                    {admission.open ? "Dibuka" : "Ditutup"}
                  </span>
                </div>

                {admission.quotas.length === 0 ? (
                  <p className="small muted">Kuota belum diatur.</p>
                ) : (
                  <div className="stack" style={{ gap: 12 }}>
                    {admission.quotas.map((qItem) => {
                      const pct =
                        qItem.quota > 0
                          ? Math.min(
                              100,
                              Math.round((qItem.used / qItem.quota) * 100),
                            )
                          : 0;
                      return (
                        <div key={qItem.program}>
                          <div className="spread tiny" style={{ marginBottom: 4 }}>
                            <strong>{qItem.program}</strong>
                            <span className="mono muted">
                              {qItem.used}/{qItem.quota}
                            </span>
                          </div>
                          <div className="admin-mini-rail" style={{ width: "100%" }}>
                            <div
                              className={`admin-mini-fill ${qItem.full ? "is-full" : ""}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>

              <article className="card">
                <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>
                  Aktivitas Terbaru
                </h2>
                {recentHistory.length === 0 ? (
                  <p className="small muted" style={{ margin: 0 }}>
                    Belum ada aktivitas perubahan status.
                  </p>
                ) : (
                  <ul className="timeline small">
                    {recentHistory.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/admin/pendaftar/${item.applicant.id}`}
                          style={{ fontWeight: 600, textDecoration: "none" }}
                        >
                          {item.applicant.fullName ??
                            item.applicant.registrationNo ??
                            "Pendaftar"}
                        </Link>
                        <div className="tiny">
                          → <strong>{statusLabel(item.toStatus)}</strong>
                        </div>
                        <div className="tiny muted">
                          {formatDateTime(item.createdAt)}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
