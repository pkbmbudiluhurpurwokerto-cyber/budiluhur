import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/roles";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(isStaff(user.role) ? "/admin" : "/akun");

  return (
    <section className="section">
      <div className="wrap wrap-narrow">
        <p className="eyebrow">Akun sekolah</p>
        <h1>Masuk</h1>
        <p className="lead">
          Gunakan email dan kata sandi akun Anda. Admin TU dan kepala sekolah memakai halaman
          ini juga.
        </p>
        <div className="card" style={{ marginTop: 20 }}>
          <LoginForm />
        </div>
      </div>
    </section>
  );
}
