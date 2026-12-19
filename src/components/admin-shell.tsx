"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { ROLES, ROLE_LABELS, type Role } from "@/lib/roles";

export function AdminShell({
  user,
  activeTab,
  title,
  subtitle,
  pendingCount = 0,
  unreadMessages = 0,
  admissionOpen,
  canManage,
  settingsCanManage = canManage,
  exportStatus,
  searchQuery = "",
  showSearch = false,
  rightAction,
  children,
}: {
  user: { name: string; email: string; role: Role };
  activeTab: "pendaftar" | "pesan" | "pengaturan";
  title: string;
  subtitle?: string;
  pendingCount?: number;
  unreadMessages?: number;
  admissionOpen?: boolean;
  canManage: boolean;
  settingsCanManage?: boolean;
  exportStatus?: string;
  searchQuery?: string;
  showSearch?: boolean;
  rightAction?: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [activeTab, title]);

  const isHead = user.role === ROLES.KEPALA_SEKOLAH;
  const isPanitia = user.role === ROLES.PANITIA_PPDB;
  const portalLabel = isHead
    ? "Portal Pengawas PPDB"
    : isPanitia
      ? "Portal Panitia PPDB"
      : "Portal Operator";
  const applicantLabel = isHead
    ? "Ringkasan Pendaftar"
    : isPanitia
      ? "Verifikasi Pendaftar"
      : "Pendaftar PPDB";
  const navigationLabel = isHead
    ? "Ringkasan & Laporan"
    : isPanitia
      ? "Kerja Panitia"
      : "Manajemen PPDB";

  return (
    <div className={`admin-layout role-${user.role} ${collapsed ? "is-collapsed" : ""}`}>
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen ? (
        <div
          className="admin-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      {/* Left Collapsible Sidebar */}
      <aside
        className={`admin-sidebar ${mobileOpen ? "is-mobile-open" : ""}`}
        aria-label="Navigasi Admin"
      >
        <div className="admin-sidebar-head">
          <Link href="/admin" className="admin-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="Logo Budi Luhur" width={34} height={34} />
            <div className="admin-brand-text">
              <strong>Budi Luhur</strong>
              <span>{portalLabel}</span>
            </div>
          </Link>
          <button
            type="button"
            className="admin-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        <nav className="admin-side-nav">
          <div className="admin-side-group">
            <span className="admin-side-label">{navigationLabel}</span>
            <Link
              href="/admin"
              className={`admin-side-link ${activeTab === "pendaftar" ? "is-active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="admin-side-text">{applicantLabel}</span>
              {pendingCount > 0 ? (
                <span className="admin-side-badge">{pendingCount}</span>
              ) : null}
            </Link>

            {!isHead && !isPanitia ? (
              <Link
                href="/admin/pesan"
                className={`admin-side-link ${activeTab === "pesan" ? "is-active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="admin-side-text">Pesan Kontak</span>
                {unreadMessages > 0 ? (
                  <span className="admin-side-badge is-warn">{unreadMessages}</span>
                ) : null}
              </Link>
            ) : null}
          </div>

          <div className="admin-side-group">
            <span className="admin-side-label">Sistem &amp; Ekspor</span>
            {settingsCanManage ? (
              <Link
                href="/admin/pengaturan"
                className={`admin-side-link ${activeTab === "pengaturan" ? "is-active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="admin-side-text">Periode &amp; Kuota</span>
                {typeof admissionOpen === "boolean" ? (
                  <span
                    className={`admin-side-dot ${admissionOpen ? "is-open" : ""}`}
                    title={admissionOpen ? "PPDB Dibuka" : "PPDB Ditutup"}
                  />
                ) : null}
              </Link>
            ) : null}

            {!isHead ? (
              <a
                href={`/api/admin/export-fpd${exportStatus ? `?status=${encodeURIComponent(exportStatus)}` : ""}`}
                className="admin-side-link"
              >
                <span className="admin-side-text">Ekspor CSV F-PD ↓</span>
              </a>
            ) : null}

            <Link href="/" className="admin-side-link">
              <span className="admin-side-text">Lihat Website Publik ↗</span>
            </Link>
          </div>
        </nav>

        <div className="admin-sidebar-foot">
          <div className="admin-user-meta">
            <strong>{user.name}</strong>
            <span>{ROLE_LABELS[user.role]}</span>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-sm admin-btn-logout-dark" style={{ width: "100%" }}>
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Buka menu sidebar admin"
            >
              ☰
            </button>
            <div>
              <h1 className="admin-topbar-title">{title}</h1>
              {subtitle ? (
                <p className="admin-topbar-sub">{subtitle}</p>
              ) : null}
            </div>
          </div>

          <div className="admin-topbar-right">
            {showSearch && activeTab === "pendaftar" ? (
              <form action="/admin" method="get" className="admin-global-search">
                <input
                  type="search"
                  name="q"
                  defaultValue={searchQuery}
                  placeholder="Cari nama, no. daftar, NISN..."
                  aria-label="Pencarian cepat pendaftar"
                />
              </form>
            ) : null}
            {rightAction}
          </div>
        </header>

        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
