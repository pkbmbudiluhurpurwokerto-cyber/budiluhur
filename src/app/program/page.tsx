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
        <div className="wrap wrap-narrow">
          <p className="eyebrow">Program pendidikan</p>
          <h1>PAUD sampai Paket C</h1>
          <p className="lead">
            Setiap program memadukan kurikulum kesetaraan dengan pembinaan tahfidz dan
            kegiatan asrama.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="grid grid-2">
            {programs.map((program) => {
              const quota = admission.quotas.find((q) => q.program === program.code);
              return (
                <article className="card" key={program.code}>
                  <div className="spread">
                    <h2 style={{ margin: 0 }}>{program.title}</h2>
                    <span className="badge badge-muted">{program.age}</span>
                  </div>
                  <p className="muted" style={{ marginTop: 10 }}>
                    {program.summary}
                  </p>
                  <ul className="small muted">
                    {program.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {quota ? (
                    <p className="small">
                      Kuota: {quota.used}/{quota.quota} kursi
                      {quota.full ? (
                        <span className="badge badge-warn" style={{ marginLeft: 8 }}>
                          Penuh
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>

          <div className="card card-soft" style={{ marginTop: 28 }}>
            <h2>Syarat pendaftaran</h2>
            <ul className="muted">
              {admissionRequirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link href="/ppdb" className="btn">
              Lihat alur PPDB
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
