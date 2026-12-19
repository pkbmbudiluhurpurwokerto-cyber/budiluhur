import type { Metadata } from "next";
import Link from "next/link";
import { admissionRequirements, programs } from "@/content/site";
import { getAdmissionStatus } from "@/lib/admission";

export const metadata: Metadata = { title: "Program" };

export default async function ProgramPage() {
  const admission = await getAdmissionStatus();

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Program pendidikan</p>
          <h1>PAUD sampai Paket C</h1>
          <p className="lead" style={{ maxWidth: "58ch" }}>
            Setiap program memadukan kurikulum nasional dengan pembinaan
            karakter dan Al-Qur&apos;an, tersedia dalam jalur asrama maupun
            non-asrama.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="program-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
            {programs.map((program) => {
              const quota = admission.quotas.find((q) => q.program === program.code);
              return (
                <article
                  className="program-card"
                  key={program.code}
                  id={program.code.toLowerCase().replace(/\s+/g, "-")}
                >
                  <div className="program-card-top">
                    <span className="program-age">{program.age}</span>
                    {quota ? (
                      <span className={`badge tabular ${quota.full ? "badge-warn" : "badge-info"}`}>
                        {quota.full ? "Penuh" : `${quota.used}/${quota.quota} kursi`}
                      </span>
                    ) : null}
                  </div>
                  <h3>{program.title}</h3>
                  <p>{program.summary}</p>
                  <ul className="program-card-points">
                    {program.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          <div className="cta-emerald-panel" style={{ marginTop: 32 }}>
            <p className="cta-eyebrow">Persyaratan Pendaftaran</p>
            <h3>Syarat pendaftaran PPDB</h3>
            <ul className="facility-list" style={{ marginTop: 14, marginBottom: 22 }}>
              {admissionRequirements.map((item) => (
                <li key={item} style={{ color: "#ecfdf5", borderBottomColor: "rgba(255,255,255,0.14)" }}>
                  {item}
                </li>
              ))}
            </ul>
            <div className="row">
              <Link href="/ppdb/daftar" className="btn btn-accent">
                Daftar PPDB Sekarang
              </Link>
              <Link href="/ppdb" className="btn btn-emerald-ghost">
                Lihat Alur PPDB
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
