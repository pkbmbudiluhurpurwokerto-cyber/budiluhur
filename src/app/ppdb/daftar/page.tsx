import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/register-form";
import { getAdmissionStatus } from "@/lib/admission";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Daftar PPDB" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "pendaftar" ? "/akun" : "/admin");

  const admission = await getAdmissionStatus();

  return (
    <section className="section">
      <div className="wrap wrap-narrow">
        <p className="eyebrow">Langkah 1 dari 2</p>
        <h1>Buat akun pendaftar</h1>
        <p className="lead">
          Akun ini dipakai untuk mengisi formulir, mengunggah berkas, dan melihat hasil seleksi.
        </p>

        {admission.open ? (
          <div className="card" style={{ marginTop: 20 }}>
            <RegisterForm />
            <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>
              Sudah punya akun? <Link href="/masuk">Masuk di sini</Link>.
            </p>
          </div>
        ) : (
          <div className="stack" style={{ marginTop: 20 }}>
            <div className="alert alert-warn">
              Pendaftaran sedang ditutup. Pendaftaran baru dibuka kembali pada gelombang
              berikutnya.
            </div>
            <Link href="/kontak" className="btn btn-outline">
              Hubungi admin
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
