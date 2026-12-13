import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { school } from "@/content/site";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/roles";

export const metadata: Metadata = {
  title: {
    default: `${school.name} — Sekolah & Pesantren`,
    template: `%s — ${school.name}`,
  },
  description: school.tagline,
  metadataBase: new URL("https://budiluhur.fly.dev"),
  openGraph: {
    title: school.name,
    description: school.tagline,
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  return (
    <html lang="id">
      <body>
        <header className="site-header">
          <div className="wrap bar">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                BL
              </span>
              <span>
                PKBM Budi Luhur
                <small>Purwokerto</small>
              </span>
            </Link>
            <div className="header-actions">
              {user ? (
                <Link href={isStaff(user.role) ? "/admin" : "/akun"} className="btn btn-sm">
                  {user.name.split(" ")[0]}
                </Link>
              ) : (
                <Link href="/masuk" className="btn btn-sm">
                  Masuk
                </Link>
              )}
            </div>
            <nav className="nav" aria-label="Menu utama">
              <Link href="/">Beranda</Link>
              <Link href="/tentang">Tentang</Link>
              <Link href="/program">Program</Link>
              <Link href="/ppdb">PPDB</Link>
              <Link href="/faq">FAQ</Link>
              <Link href="/kontak">Kontak</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <div className="grid grid-3">
              <div>
                <h4>Alamat</h4>
                <p className="small" style={{ margin: 0 }}>
                  {school.address}
                </p>
              </div>
              <div>
                <h4>Kontak</h4>
                <ul>
                  <li>
                    WhatsApp:{" "}
                    <a href={`https://wa.me/${school.wa}`} target="_blank" rel="noopener">
                      {school.waDisplay}
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${school.email}`}>{school.email}</a>
                  </li>
                </ul>
              </div>
              <div>
                <h4>Tautan</h4>
                <ul>
                  <li>
                    <Link href="/ppdb">Pendaftaran PPDB</Link>
                  </li>
                  <li>
                    <Link href="/masuk">Masuk akun</Link>
                  </li>
                  <li>
                    <Link href="/tentang">Profil lembaga</Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <span>
                © {new Date().getFullYear()} {school.name}
              </span>
              <span>Sistem sekolah digital — fase 1</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
