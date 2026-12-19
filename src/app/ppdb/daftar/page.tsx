import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/register-form";
import { getAdmissionStatus } from "@/lib/admission";
import { getCurrentUser } from "@/lib/auth";
import { admissionRequirements } from "@/content/site";

export const metadata: Metadata = { title: "Daftar PPDB" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "pendaftar" ? "/akun" : "/admin");

  const admission = await getAdmissionStatus();

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Langkah 1 dari 2 · SPMB / PPDB</p>
          <h1>Buat Akun Pendaftar</h1>
          <p className="lead">
            Akun digunakan untuk mengisi Formulir Dapodik (F-PD), mengunggah
            berkas, dan memantau hasil seleksi.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap auth-grid">
          {admission.open ? (
            <div className="card">
              <h2 style={{ fontSize: "1.3rem", marginBottom: 16 }}>
                Registrasi Akun Wali / Siswa
              </h2>
              <RegisterForm />
              <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>
                Sudah punya akun? <Link href="/masuk">Masuk di sini</Link>.
              </p>
            </div>
          ) : (
            <div className="card stack">
              <div className="alert alert-warn">
                Pendaftaran sedang ditutup. Pendaftaran baru dibuka kembali pada
                gelombang berikutnya.
              </div>
              <Link href="/kontak" className="btn btn-outline">
                Hubungi admin
              </Link>
            </div>
          )}

          <aside className="auth-aside">
            <p className="eyebrow" style={{ color: "#f3cf8c" }}>
              Yang Perlu Disiapkan
            </p>
            <h3 style={{ fontSize: "1.18rem" }}>Berkas &amp; Data F-PD</h3>
            <p>
              Setelah membuat akun, Anda dapat langsung mengisi formulir
              Dapodik F-PD bertahap dan mengunggah dokumen berikut (maks 2 MB per
              berkas):
            </p>
            <ul>
              {admissionRequirements.map((req) => (
                <li key={req}>{req}</li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
