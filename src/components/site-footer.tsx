"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ppdbContacts, school, socialLinks } from "@/content/site";

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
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
            <p className="footer-meta tabular">
              NPSN {school.npsn} · Akreditasi {school.accreditation} · {school.status}
            </p>
          </div>

          <div className="footer-cols">
            <div>
              <h4>Sekolah</h4>
              <ul>
                <li>
                  <Link href="/tentang">Profil &amp; Visi Misi</Link>
                </li>
                <li>
                  <Link href="/program">Program PAUD – Paket C</Link>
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
                    Data Kemendikdasmen ↗
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4>Penerimaan Siswa</h4>
              <ul>
                <li>
                  <Link href="/ppdb">Info &amp; Jadwal PPDB</Link>
                </li>
                <li>
                  <Link href="/ppdb/daftar">Daftar Online (F-PD)</Link>
                </li>
                <li>
                  <Link href="/masuk">Login Portal</Link>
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
                <li>
                  <a
                    href={school.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lihat di Google Maps ↗
                  </a>
                </li>
                {ppdbContacts.map((contact) => (
                  <li key={contact.wa}>
                    <a
                      href={`https://wa.me/${contact.wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tabular"
                    >
                      WA: {contact.waDisplay}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${school.email}`}>{school.email}</a>
                </li>
                <li className="tabular">Telp. {school.phone}</li>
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
  );
}
