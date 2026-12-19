import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ppdbContacts, school, socialLinks } from "@/content/site";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/roles";
import { ScrollProgress } from "@/components/motion-primitives";

export const metadata: Metadata = {
  title: {
    default: `${school.name} | Sekolah dan Pesantren`,
    template: `%s | ${school.name}`,
  },
  description: school.description,
  metadataBase: new URL("https://budiluhur.fly.dev"),
  icons: { icon: "/logo.webp" },
  openGraph: {
    title: school.name,
    description: school.description,
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500..700;1,9..144,500..700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        <ScrollProgress />
        <header className="site-header">
          <div className="wrap bar">
            <Link href="/" className="brand">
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

            <nav className="nav" aria-label="Menu utama">
              <Link href="/">Beranda</Link>
              <Link href="/tentang">Tentang</Link>
              <Link href="/program">Program</Link>
              <Link href="/ppdb">SPMB / PPDB</Link>
              <Link href="/faq">FAQ</Link>
              <Link href="/kontak">Kontak</Link>
            </nav>

            <div className="header-actions">
              {user ? (
                <Link
                  href={isStaff(user.role) ? "/admin" : "/akun"}
                  className="btn btn-sm btn-header"
                >
                  {isStaff(user.role) ? "Dasbor" : user.name.split(" ")[0]}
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
            </div>
          </div>
        </header>

        <main id="main-content">{children}</main>

        <footer className="site-footer">
          <div className="wrap">
            <div className="footer-top">
              <div>
                <div className="footer-brand">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo.webp" alt="" width={44} height={44} />
                  <div>
                    <strong>{school.name}</strong>
                    <span>{school.unit}</span>
                  </div>
                </div>
                <p className="footer-summary">{school.tagline}</p>
                <p className="footer-meta mono">
                  NPSN {school.npsn} · Akreditasi {school.accreditation} ·{" "}
                  {school.status}
                </p>
              </div>

              <div className="footer-cols">
                <div>
                  <h4>Lembaga</h4>
                  <ul>
                    <li>
                      <Link href="/tentang">Profil &amp; Visi Misi</Link>
                    </li>
                    <li>
                      <Link href="/program">Program Pendidikan</Link>
                    </li>
                    <li>
                      <Link href="/faq">Pertanyaan Umum</Link>
                    </li>
                    <li>
                      <a
                        href={school.officialProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Data Kemendikdasmen
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4>Penerimaan</h4>
                  <ul>
                    <li>
                      <Link href="/ppdb">Informasi SPMB / PPDB</Link>
                    </li>
                    <li>
                      <Link href="/ppdb/daftar">Formulir Online (F-PD)</Link>
                    </li>
                    <li>
                      <Link href="/masuk">Portal Akun</Link>
                    </li>
                    <li>
                      <Link href="/kontak">Hubungi Panitia</Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4>Alamat &amp; Kontak</h4>
                  <p className="footer-address">{school.address}</p>
                  <ul>
                    {ppdbContacts.map((contact) => (
                      <li key={contact.wa}>
                        <a
                          href={`https://wa.me/${contact.wa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          WA: {contact.waDisplay}
                        </a>
                      </li>
                    ))}
                    <li>
                      <a href={`mailto:${school.email}`}>{school.email}</a>
                    </li>
                    <li>Telp. {school.phone}</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <span>
                © {new Date().getFullYear()} {school.name} · {school.foundation}
              </span>
              <div className="footer-socials">
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram ({socialLinks.instagramHandle})
                </a>
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  YouTube
                </a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
