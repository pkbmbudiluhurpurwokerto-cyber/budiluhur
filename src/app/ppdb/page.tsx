import type { Metadata } from "next";
import Link from "next/link";
import { admissionRequirements, admissionSteps, ppdbContacts } from "@/content/site";
import { getAdmissionStatus } from "@/lib/admission";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "PPDB" };

export default async function PpdbPage() {
  const admission = await getAdmissionStatus();

  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Penerimaan peserta didik baru</p>
          <div className="spread">
            <div>
              <h1>{admission.period?.name ?? "PPDB"}</h1>
              <p className="lead" style={{ maxWidth: "58ch" }}>
                Pendaftaran dilakukan online. Wali membuat akun, mengisi formulir Dapodik (F-PD), lalu mengunggah berkas.
              </p>
            </div>
            <div>
              {admission.open ? (
                <span className="badge badge-ok">Pendaftaran dibuka</span>
              ) : (
                <span className="badge badge-danger">Pendaftaran ditutup</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-2" style={{ alignItems: "start" }}>
          <article className="card">
            <h2>Jadwal</h2>
            <dl className="kv">
              <dt>Periode</dt>
              <dd>{admission.period?.name ?? "-"}</dd>
              <dt>Tanggal buka</dt>
              <dd>{formatDate(admission.period?.opensAt)}</dd>
              <dt>Tanggal tutup</dt>
              <dd>{formatDate(admission.period?.closesAt)}</dd>
              <dt>Status</dt>
              <dd>{admission.open ? "Dibuka" : "Ditutup"}</dd>
            </dl>
            <div className="row" style={{ marginTop: 20 }}>
              {admission.open ? (
                <>
                  <Link href="/ppdb/daftar" className="btn">
                    Daftar sekarang
                  </Link>
                  <Link href="/masuk" className="btn btn-outline">
                    Cek status akun
                  </Link>
                </>
              ) : (
                <Link href="/kontak" className="btn btn-outline">
                  Hubungi admin
                </Link>
              )}
            </div>
          </article>

          <article className="card">
            <h2>Kuota per program</h2>
            {admission.quotas.length === 0 ? (
              <p className="muted small">Kuota belum diatur. Hubungi admin sekolah.</p>
            ) : (
              <div className="table-wrap">
                <table style={{ minWidth: 0 }}>
                  <thead>
                    <tr>
                      <th>Program</th>
                      <th>Terisi</th>
                      <th>Kuota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admission.quotas.map((q) => (
                      <tr key={q.program}>
                        <td>{q.program}</td>
                        <td>{q.used}</td>
                        <td>
                          {q.quota}{" "}
                          {q.full ? <span className="badge badge-warn">Penuh</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <article className="card">
            <h2>Alur pendaftaran</h2>
            <div className="steps">
              {admissionSteps.map((step) => (
                <div className="step" key={step.title}>
                  <div>
                    <strong>{step.title}</strong>
                    <p className="muted small" style={{ margin: 0 }}>
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="card">
            <h2>Berkas yang disiapkan</h2>
            <ul className="muted">
              {admissionRequirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="small muted">
              Berkas PDF, JPG, atau PNG dengan ukuran maksimal 2 MB per berkas. Pertanyaan
              hubungi panitia PPDB:
            </p>
            <ul className="small">
              {ppdbContacts.map((contact) => (
                <li key={contact.wa}>
                  <a href={`https://wa.me/${contact.wa}`} target="_blank" rel="noopener noreferrer" className="mono">
                    {contact.waDisplay}
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>
    </>
  );
}
