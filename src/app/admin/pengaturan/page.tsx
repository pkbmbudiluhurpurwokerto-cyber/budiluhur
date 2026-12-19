import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { getActivePeriod, getAdmissionStatus } from "@/lib/admission";
import { formatDateTime } from "@/lib/format";
import { canManageSystem } from "@/lib/roles";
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
      canManage={canManageSystem(user.role)}
    >
      <div className="portal-grid-wide">
        <article className="card period-settings-card spring-pop">
          <div className="period-card-heading">
            <div>
              <span className="period-card-eyebrow">Konfigurasi penerimaan</span>
              <h2>Periode &amp; Kuota</h2>
            </div>
            <span className={`period-live-dot ${admission.open ? "is-live" : ""}`}>
              <span />{admission.open ? "Aktif" : "Tidak aktif"}
            </span>
          </div>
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
          <article className="card period-summary-card">
            <div className="period-summary-heading">
              <div>
                <span className="period-card-eyebrow">Ringkasan</span>
                <h2>Status aktif</h2>
              </div>
              <span className={`period-status-pill ${admission.open ? "is-open" : "is-closed"}`}>
                <span />{admission.open ? "Dibuka" : "Ditutup"}
              </span>
            </div>
            <dl className="period-summary-list">
              <div><dt>Periode</dt><dd>{period?.name ?? "Belum diatur"}</dd></div>
              <div><dt>Mulai</dt><dd className="tabular">{formatDateTime(period?.opensAt)}</dd></div>
              <div><dt>Selesai</dt><dd className="tabular">{formatDateTime(period?.closesAt)}</dd></div>
            </dl>
          </article>

          <article className="card period-guide-card">
            <div className="period-guide-icon" aria-hidden="true">i</div>
            <div>
              <h3>Panduan aktivasi</h3>
              <p>Pendaftaran terbuka saat status aktif sekaligus waktu saat ini berada di antara jadwal mulai dan selesai.</p>
            </div>
          </article>
        </aside>
      </div>
    </AdminShell>
  );
}
