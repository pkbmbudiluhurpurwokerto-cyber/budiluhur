import type { Metadata } from "next";
import { school } from "@/content/site";

export const metadata: Metadata = { title: "Tentang" };

export default function AboutPage() {
  return (
    <>
      <section className="portal-head">
        <div className="wrap wrap-narrow">
          <p className="eyebrow">Profil lembaga</p>
          <h1>Tentang PKBM Budi Luhur Purwokerto</h1>
          <p className="lead">
            {school.description}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap wrap-narrow stack">
          <article className="card">
            <h2>Visi</h2>
            <p className="muted">{school.vision}</p>
            <h2 style={{ marginTop: 20 }}>Misi</h2>
            <ol className="muted" style={{ margin: 0 }}>
              {school.missions.map((mission) => (
                <li key={mission}>{mission}</li>
              ))}
            </ol>
          </article>

          <article className="card">
            <h2>Profil resmi</h2>
            <dl className="kv">
              <dt>NPSN</dt><dd className="mono">{school.npsn}</dd>
              <dt>Status</dt><dd>{school.status}</dd>
              <dt>Akreditasi</dt><dd>{school.accreditation}</dd>
              <dt>Bentuk pendidikan</dt><dd>PKBM</dd>
              <dt>Yayasan pembina</dt><dd>{school.foundation}</dd>
              <dt>Telepon</dt><dd>{school.phone}</dd>
            </dl>
          </article>

          <article className="card">
            <h2>Lokasi</h2>
            <p className="muted">{school.address}</p>
            <div className="row" style={{ marginTop: 16 }}>
              <a href={school.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                Buka peta ↗
              </a>
              <a href={school.officialProfileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                Profil resmi Kemendikdasmen ↗
              </a>
            </div>
          </article>

          <article className="card">
            <h2>Pembinaan</h2>
            <p className="muted">
              Peserta didik dibimbing oleh guru PKBM, ustadz tahfidz, dan pembina asrama.
              Kegiatan harian mencakup belajar pagi, ibadah berjamaah, belajar malam, dan
              setoran hafalan.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
