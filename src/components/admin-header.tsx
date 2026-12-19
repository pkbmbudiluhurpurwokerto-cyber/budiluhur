import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { canManage, ROLE_LABELS, type Role } from "@/lib/roles";

export async function AdminHeader({
  user,
  activeTab,
  title,
  subtitle,
  pendingCount = 0,
  unreadMessages = 0,
  admissionOpen,
  backHref,
  backLabel,
  exportStatus,
  rightAction,
}: {
  user: { email: string; role: Role };
  activeTab: "pendaftar" | "pesan" | "pengaturan";
  title: string;
  subtitle?: string;
  pendingCount?: number;
  unreadMessages?: number;
  admissionOpen?: boolean;
  backHref?: string;
  backLabel?: string;
  exportStatus?: string;
  rightAction?: React.ReactNode;
}) {
  const manager = canManage(user.role);

  return (
    <section className="portal-head admin-head">
      <div className="wrap">
        {backHref ? (
          <Link href={backHref} className="admin-back-link small">
            {backLabel ?? "← Kembali"}
          </Link>
        ) : (
          <p className="eyebrow">
            Portal Staf · {ROLE_LABELS[user.role]}
          </p>
        )}

        <div className="spread" style={{ marginTop: backHref ? 10 : 0, gap: 16 }}>
          <div>
            <h1 style={{ marginBottom: 4 }}>{title}</h1>
            <p className="small muted" style={{ margin: 0 }}>
              {subtitle ?? user.email}
            </p>
          </div>

          <div className="row" style={{ gap: 10 }}>
            {rightAction}
            <a
              href={`/api/admin/export-fpd${exportStatus ? `?status=${encodeURIComponent(exportStatus)}` : ""}`}
              className="btn btn-sm admin-btn-subtle"
            >
              Ekspor CSV F-PD ↓
            </a>
            <form action={logoutAction}>
              <button className="btn btn-sm admin-btn-logout" type="submit">
                Keluar
              </button>
            </form>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Menu admin">
          <Link
            href="/admin"
            className={`admin-nav-item ${activeTab === "pendaftar" ? "is-active" : ""}`}
          >
            <span>Pendaftar PPDB</span>
            {pendingCount > 0 ? (
              <span className="admin-nav-pill">{pendingCount}</span>
            ) : null}
          </Link>

          <Link
            href="/admin/pesan"
            className={`admin-nav-item ${activeTab === "pesan" ? "is-active" : ""}`}
          >
            <span>Pesan Kontak</span>
            {unreadMessages > 0 ? (
              <span className="admin-nav-pill is-amber">{unreadMessages}</span>
            ) : null}
          </Link>

          {manager ? (
            <Link
              href="/admin/pengaturan"
              className={`admin-nav-item ${activeTab === "pengaturan" ? "is-active" : ""}`}
            >
              <span>Pengaturan PPDB</span>
              {typeof admissionOpen === "boolean" ? (
                <span
                  className={`admin-nav-status ${admissionOpen ? "is-open" : "is-closed"}`}
                >
                  {admissionOpen ? "Buka" : "Tutup"}
                </span>
              ) : null}
            </Link>
          ) : null}
        </nav>
      </div>
    </section>
  );
}
