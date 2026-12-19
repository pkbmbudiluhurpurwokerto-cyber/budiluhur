import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { getActivePeriod, getAdmissionStatus } from "@/lib/admission";
import { formatDateTime } from "@/lib/format";
import { canManage } from "@/lib/roles";
import { PeriodForm } from "@/components/period-form";
import { AdminShell } from "@/components/admin-shell";

export const metadata: Metadata = { title: "Pengaturan PPDB | Admin" };

export default async function SettingsPage() {
  const user = await requireAdmin();
  const [period, admission, pendingCount, unreadMessages] = await Promise.all([
    getActivePeriod(),
    getAdmissionStatus(),
    prisma.applicant.count({ where: { status: { in: ["submitted", "in_review"] } } }),
    prisma.contactMessage.count({ where: { handled: false } }),
  ]);

  return (
    <AdminShell
      user={user}
      activeTab="pengaturan"
      title="Pengaturan PPDB"
      subtitle="Atur jadwal gelombang pendaftaran, status buka/tutup, dan kuota per jenjang."
      pendingCount={pendingCount}
      unreadMessages={unreadMessages}
      admissionOpen={admission.open}
      canManage={canManage(user.role)}
    >
      <div className="portal-grid-wide">
        <article className="card">
          <h2>Periode &amp; Kuota</h2>
          <PeriodForm
            initial={{
              id: period?.id ?? "",
              name: period?.name ?? "PPDB Gelombang 1",
              opensAt: period ? period.opensAt.toISOString().slice(0, 16) : "",
              closesAt: period
                ? period.closesAt.toISOString().slice(0, 16)
                : "",
              isOpen: period?.isOpen ?? false,
              quotas:
                period?.quotas.map((q) => ({
                  program: q.program,
                  quota: q.quota,
                })) ?? [],
            }}
          />
        </article>

        <aside className="stack">
          <article className="card">
            <div className="spread" style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: "1.05rem", margin: 0 }}>Status Aktif</h2>
              <span
                className={`badge ${admission.open ? "badge-ok" : "badge-danger"}`}
              >
                {admission.open ? "Pendaftaran Dibuka" : "Ditutup"}
              </span>
            </div>
            <dl className="kv" style={{ gridTemplateColumns: "100px 1fr" }}>
              <dt>Periode</dt>
              <dd>{period?.name ?? "-"}</dd>
              <dt>Buka</dt>
              <dd className="tabular">{formatDateTime(period?.opensAt)}</dd>
              <dt>Tutup</dt>
              <dd className="tabular">{formatDateTime(period?.closesAt)}</dd>
            </dl>
          </article>

          <article className="card card-soft">
            <h3>Panduan Aktivasi</h3>
            <p className="small muted" style={{ margin: 0 }}>
              Pendaftaran online terbuka apabila kotak{" "}
              <strong>Terima pendaftaran baru</strong> dicentang dan waktu saat
              ini berada di antara tanggal buka dan tanggal tutup.
            </p>
          </article>
        </aside>
      </div>
    </AdminShell>
  );
}
