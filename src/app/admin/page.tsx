import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { STATUSES, statusLabel, statusTone } from "@/lib/status";
import { formatDateTime, toWaUrl } from "@/lib/format";
import { PROGRAMS } from "@/lib/validation";
import { getFpdCompletion, parseFpd } from "@/lib/fpd";
import { getAdmissionStatus } from "@/lib/admission";
import { canManage, canManageSystem, ROLES } from "@/lib/roles";
import { AdminShell } from "@/components/admin-shell";
import { CountUp } from "@/components/motion-primitives";

export const metadata: Metadata = { title: "Dasbor Admin PPDB" };

type Search = {
  status?: string;
  program?: string;
  jalur?: string;
  sort?: string;
  q?: string;
};

const QUICK_FILTERS = [
  { key: "", label: "Semua terkirim" },
  { key: "submitted", label: "Baru masuk" },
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
  const { status, program, jalur, sort, q } = await searchParams;

  const activeStatus =
    status && STATUSES.includes(status as (typeof STATUSES)[number])
      ? status
      : "";
  const activeProgram =
    program && PROGRAMS.includes(program as (typeof PROGRAMS)[number])
      ? program
      : "";
  const activeJalur =
    jalur === "asrama" || jalur === "non_asrama" ? jalur : "";
  const activeSort =
    sort === "nama" || sort === "nomor" || sort === "kelengkapan"
      ? sort
      : "terbaru";

  const orderBy =
    activeSort === "nama"
      ? ({ fullName: "asc" } as const)
      : activeSort === "nomor"
      ? ({ registrationNo: "asc" } as const)
      : ({ updatedAt: "desc" } as const);

  const [rawApplicants, counts, unreadMessages, admission, recentHistory] =
    await Promise.all([
      prisma.applicant.findMany({
        where: {
          ...(activeStatus ? { status: activeStatus } : { status: { not: "draft" } }),
          ...(activeProgram ? { program: activeProgram } : {}),
          ...(activeJalur === "asrama"
            ? { boarding: true }
            : activeJalur === "non_asrama"
            ? { boarding: false }
            : {}),
          ...(q
            ? {
                OR: [
                  { fullName: { contains: q } },
                  { registrationNo: { contains: q } },
                  { nisn: { contains: q } },
                  { nik: { contains: q } },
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
        orderBy,
        take: 120,
      }),
      prisma.applicant.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.contactMessage.count({ where: { handled: false } }),
      getAdmissionStatus(),
      prisma.statusHistory.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          applicant: { select: { id: true, fullName: true, registrationNo: true } },
        },
      }),
    ]);

  const enriched = rawApplicants.map((a) => ({
    ...a,
    completion: getFpdCompletion(a, parseFpd(a.fpdData)),
  }));

  const applicants =
    activeSort === "kelengkapan"
      ? [...enriched].sort(
          (a, b) => b.completion.percent - a.completion.percent,
        )
      : enriched;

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
    if (activeJalur) params.set("jalur", activeJalur);
    if (activeSort !== "terbaru") params.set("sort", activeSort);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  const roleTitle =
    user.role === ROLES.PANITIA_PPDB
      ? "Verifikasi Pendaftar PPDB"
      : user.role === ROLES.KEPALA_SEKOLAH
      ? "Ringkasan Pendaftar PPDB"
      : "Pendaftar PPDB";

  const roleSubtitle =
    user.role === ROLES.PANITIA_PPDB
      ? "Periksa berkas, catatan revisi, dan status calon peserta didik."
      : user.role === ROLES.KEPALA_SEKOLAH
      ? "Pantau perkembangan penerimaan dan laporan PPDB secara ringkas."
      : `${admission.period?.name ?? "Periode aktif"} · Kelola berkas & status siswa baru`;

  return (
    <AdminShell
      user={user}
      activeTab="pendaftar"
      title={roleTitle}
      subtitle={roleSubtitle}
      pendingCount={pendingReview}
      unreadMessages={unreadMessages}
      admissionOpen={admission.open}
      canManage={canManage(user.role)}
      settingsCanManage={canManageSystem(user.role)}
      exportStatus={activeStatus || undefined}
      searchQuery={q ?? ""}
      showSearch
      rightAction={
        canManage(user.role) ? (
          <a
            href={`/api/admin/export-fpd${activeStatus ? `?status=${encodeURIComponent(activeStatus)}` : ""}`}
            className="btn btn-sm btn-outline"
          >
            Ekspor CSV F-PD ↓
          </a>
        ) : null
      }
    >
      <div className="stack" style={{ gap: 20 }}>
        {/* 4 KPI Summary Cards */}
        <div className="grid grid-4" style={{ gap: 14 }}>
          <div className="kpi-card">
            <span className="kpi-label">Total terkirim</span>
            <strong className="kpi-value tabular">
              <CountUp value={totalSubmitted} />
            </strong>
            <span className="tiny muted">Pendaftar masuk</span>
          </div>
          <div
            className={`kpi-card ${pendingReview > 0 ? "kpi-highlight" : ""}`}
          >
            <span className="kpi-label">Menunggu verifikasi</span>
            <strong className="kpi-value tabular">
              <CountUp value={pendingReview} />
            </strong>
            <span className="tiny muted tabular">
              {countFor("submitted")} baru · {countFor("in_review")} diperiksa
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Diterima &amp; aktif</span>
            <strong className="kpi-value tabular">
              <CountUp value={totalAccepted} />
            </strong>
            <span className="tiny muted tabular">
              {countFor("enrolled")} siswa aktif
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Masih draf</span>
            <strong className="kpi-value tabular">
              <CountUp value={totalDrafts} />
            </strong>
            <span className="tiny muted">Belum klik kirim</span>
          </div>
        </div>

        <div className="admin-workspace-grid">
          <div className="stack" style={{ minWidth: 0 }}>
            {/* Quick Status Filter Pills */}
            <div className="admin-chips" role="navigation" aria-label="Filter status cepat">
              {QUICK_FILTERS.map((item) => {
                const isActive = activeStatus === item.key;
                const count =
                  item.key === "" ? totalSubmitted : countFor(item.key);
                return (
                  <Link
                    key={item.key || "all"}
                    href={buildFilterHref(item.key)}
                    className={`admin-chip ${isActive ? "is-active spring-pop" : ""}`}
                  >
                    <span>{item.label}</span>
                    <span className="admin-chip-count tabular">{count}</span>
                  </Link>
                );
              })}
            </div>

            {/* Multi-level Filter & Sort Bar */}
            <form className="admin-filter-bar" method="get">
              <input
                type="text"
                name="q"
                placeholder="Nama, No. Daftar, NISN, atau email..."
                defaultValue={q ?? ""}
                style={{ flex: "1 1 200px" }}
              />
              <select
                name="program"
                defaultValue={activeProgram}
                style={{ flex: "0 1 150px" }}
              >
                <option value="">Semua program</option>
                {PROGRAMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                name="jalur"
                defaultValue={activeJalur}
                style={{ flex: "0 1 150px" }}
              >
                <option value="">Semua jalur</option>
                <option value="asrama">Asrama</option>
                <option value="non_asrama">Non-Asrama</option>
              </select>
              <select
                name="sort"
                defaultValue={activeSort}
                style={{ flex: "0 1 160px" }}
              >
                <option value="terbaru">Urut: Terbaru</option>
                <option value="nama">Urut: Nama A–Z</option>
                <option value="nomor">Urut: No. Daftar</option>
                <option value="kelengkapan">Urut: F-PD %</option>
              </select>
              {activeStatus ? (
                <input type="hidden" name="status" value={activeStatus} />
              ) : null}
              <button className="btn btn-sm" type="submit">
                Filter
              </button>
              {activeStatus || activeProgram || activeJalur || activeSort !== "terbaru" || q ? (
                <Link href="/admin" className="btn btn-ghost btn-sm">
                  Reset
                </Link>
              ) : null}
            </form>

            {/* Data Table or Friendly Empty State */}
            {applicants.length === 0 ? (
              <div className="card empty-box">
                <strong style={{ display: "block", marginBottom: 6 }}>
                  Belum ada data pendaftar pada filter ini
                </strong>
                <p className="small muted" style={{ marginBottom: 14 }}>
                  Coba ubah kata kunci pencarian atau tampilkan semua status.
                </p>
                <Link href="/admin" className="btn btn-outline btn-sm">
                  Tampilkan Semua Terkirim
                </Link>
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
                            <div className="tiny muted tabular">
                              {applicant.registrationNo ?? "Draf"} ·{" "}
                              {formatDateTime(applicant.updatedAt)}
                            </div>
                            <div className="tiny muted">{applicant.user.email}</div>
                          </td>
                          <td>
                            <strong>{applicant.program ?? "-"}</strong>
                            <div className="tiny muted">
                              {applicant.boarding ? "Asrama" : "Non-Asrama"}
                            </div>
                          </td>
                          <td>
                            <div className="admin-mini-prog">
                              <div className="admin-mini-rail">
                                <div
                                  className="admin-mini-fill"
                                  style={{
                                    width: `${applicant.completion.percent}%`,
                                  }}
                                />
                              </div>
                              <span className="tiny tabular">
                                {applicant.completion.percent}%
                              </span>
                            </div>
                            <div className="tiny muted tabular">
                              {applicant._count.documents} berkas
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

          {/* Right Panel: Quotas & Recent Logs */}
          <aside className="stack">
            <article className="card">
              <div className="spread" style={{ marginBottom: 14 }}>
                <h2 style={{ fontSize: "1.05rem", margin: 0 }}>Kuota Program</h2>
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
                          <span className="tabular muted">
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
              <h2 style={{ fontSize: "1.05rem", marginBottom: 14 }}>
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
    </AdminShell>
  );
}
