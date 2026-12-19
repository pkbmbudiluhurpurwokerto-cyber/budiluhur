"use client";

import { usePathname } from "next/navigation";
import { ppdbContacts } from "@/content/site";

export function FloatingWa() {
  const pathname = usePathname();

  // Hide on admin & applicant portals so it never overlaps form action bars
  if (pathname.startsWith("/admin") || pathname.startsWith("/akun")) {
    return null;
  }

  const primary = ppdbContacts[0];
  const message = encodeURIComponent(
    "Halo Panitia PPDB PKBM Budi Luhur Purwokerto, saya ingin bertanya mengenai pendaftaran sekolah.",
  );

  return (
    <a
      href={`https://wa.me/${primary.wa}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="floating-wa"
      aria-label="Hubungi Panitia PPDB via WhatsApp"
    >
      <span className="floating-wa-dot" aria-hidden="true" />
      <span>Tanya PPDB via WA</span>
    </a>
  );
}
