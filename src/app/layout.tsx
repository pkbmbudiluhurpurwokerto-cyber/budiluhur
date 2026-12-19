import type { Metadata } from "next";
import "./globals.css";
import { school } from "@/content/site";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/roles";
import { ScrollProgress } from "@/components/motion-primitives";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FloatingWa } from "@/components/floating-wa";

export const metadata: Metadata = {
  title: {
    default: `${school.name} | Sekolah PAUD, TK & Kesetaraan`,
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        <ScrollProgress />
        <SiteHeader
          user={
            user
              ? { name: user.name, isStaff: isStaff(user.role) }
              : null
          }
        />

        <main id="main-content">{children}</main>

        <SiteFooter />
        <FloatingWa />
      </body>
    </html>
  );
}
