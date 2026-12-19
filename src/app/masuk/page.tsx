import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/roles";
import { ppdbContacts, school } from "@/content/site";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(isStaff(user.role) ? "/admin" : "/akun");

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Portal Akun</p>
          <h1>Masuk ke Sistem Budi Luhur</h1>
          <p className="lead">
            Untuk calon peserta didik/wali, admin TU, dan kepala sekolah.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap auth-grid">
          <div className="card">
            <h2 style={{ fontSize: "1.3rem", marginBottom: 16 }}>
              Masuk dengan Email
            </h2>
            <LoginForm />
          </div>

          <aside className="auth-aside">
            <p className="eyebrow" style={{ color: "#9be8cc" }}>
              Informasi Akses
            </p>
            <h3 style={{ fontSize: "1.2rem" }}>{school.name}</h3>
            <p>
              Setelah masuk, pendaftar akan diarahkan ke portal Formulir
              Peserta Didik (F-PD), sedangkan staf TU &amp; kepala sekolah masuk
              ke dasbor admin.
            </p>
            <ul>
              <li>Pendaftar baru dapat membuat akun lewat menu Daftar PPDB.</li>
              <li>Data formulir tersimpan aman dan dapat dilanjutkan kapan saja.</li>
              <li>
                Kendala login? Hubungi{" "}
                <Link href="/kontak" style={{ color: "#f3cf8c" }}>
                  panitia PPDB
                </Link>{" "}
                ({ppdbContacts[0].waDisplay}).
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
