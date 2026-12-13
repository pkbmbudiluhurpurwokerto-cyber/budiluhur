import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/guards";
import { getActivePeriod } from "@/lib/admission";
import { PeriodForm } from "@/components/period-form";

export const metadata: Metadata = { title: "Pengaturan PPDB" };

export default async function SettingsPage() {
  await requireAdmin();
  const period = await getActivePeriod();

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <Link href="/admin" className="small">
            ← Kembali ke daftar
          </Link>
          <h1 style={{ marginTop: 8 }}>Pengaturan PPDB</h1>
          <p className="small muted" style={{ margin: 0 }}>
            Atur periode pendaftaran, status buka/tutup, dan kuota tiap program.
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap wrap-narrow">
          <article className="card">
            <PeriodForm
              initial={{
                id: period?.id ?? "",
                name: period?.name ?? "PPDB Gelombang 1",
                opensAt: period ? period.opensAt.toISOString().slice(0, 16) : "",
                closesAt: period ? period.closesAt.toISOString().slice(0, 16) : "",
                isOpen: period?.isOpen ?? false,
                quotas: period?.quotas.map((q) => ({ program: q.program, quota: q.quota })) ?? [],
              }}
            />
          </article>
        </div>
      </section>
    </>
  );
}
