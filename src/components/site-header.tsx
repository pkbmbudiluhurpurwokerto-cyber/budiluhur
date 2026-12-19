"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type HeaderUser = {
  name: string;
  isStaff: boolean;
} | null;

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/program", label: "Program" },
  { href: "/ppdb", label: "SPMB / PPDB" },
  { href: "/faq", label: "FAQ" },
  { href: "/kontak", label: "Kontak" },
] as const;

export function SiteHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close drawer automatically on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on Escape & lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className={`site-header ${open ? "is-menu-open" : ""}`}>
      <div className="wrap bar">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="brand-logo"
            src="/logo.webp"
            alt="Logo PKBM Budi Luhur"
            width={38}
            height={38}
          />
          <span>
            PKBM Budi Luhur
            <small>Purwokerto</small>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="nav" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? "is-active" : undefined}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          {user ? (
            <Link
              href={user.isStaff ? "/admin" : "/akun"}
              className="btn btn-sm btn-header"
            >
              {user.isStaff ? "Dasbor" : user.name.split(" ")[0]}
            </Link>
          ) : (
            <>
              <Link href="/masuk" className="nav-login-link">
                Masuk
              </Link>
              <Link href="/ppdb/daftar" className="btn btn-sm btn-header">
                Daftar PPDB
              </Link>
            </>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span className={`hamburger-lines ${open ? "is-open" : ""}`} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {open ? (
        <div
          className="mobile-nav-backdrop"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      ) : null}

      {/* Mobile Slide-down Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer ${open ? "is-open" : ""}`}
        aria-hidden={!open}
      >
        <nav className="mobile-nav-links" aria-label="Menu utama mobile">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`mobile-nav-link ${isActive(item.href) ? "is-active" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span>{item.label}</span>
              <span className="mobile-nav-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>

        <div className="mobile-drawer-actions">
          {user ? (
            <Link
              href={user.isStaff ? "/admin" : "/akun"}
              className="btn btn-header"
              style={{ width: "100%" }}
              onClick={() => setOpen(false)}
            >
              {user.isStaff ? "Buka Dasbor Admin" : `Portal ${user.name.split(" ")[0]}`}
            </Link>
          ) : (
            <>
              <Link
                href="/ppdb/daftar"
                className="btn btn-header"
                style={{ width: "100%" }}
                onClick={() => setOpen(false)}
              >
                Daftar PPDB Sekarang
              </Link>
              <Link
                href="/masuk"
                className="btn mobile-btn-secondary"
                style={{ width: "100%" }}
                onClick={() => setOpen(false)}
              >
                Masuk Akun
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
