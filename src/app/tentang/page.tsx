import type { Metadata } from "next";
import { school } from "@/content/site";

export const metadata: Metadata = { title: "Tentang" };

export default function AboutPage() {
  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Profil lembaga</p>
          <h1>Tentang PKBM Budi Luhur Purwokerto</h1>
          <p className="lead" style={{ maxWidth: "60ch" }}>
            Sekolah PAUD, TK, dan pendidikan kesetaraan di Purwokerto yang
            memadukan kurikulum nasional, pembinaan karakter, dan Al-Qur&apos;an.
            Siswa dapat memilih sekolah harian non-asrama atau tinggal di asrama
            sesuai kebutuhan keluarga.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap grid grid-2" style={{ alignItems: "start" }}>
          <div className="stack">
            <article className="card">
              <h2>Visi</h2>
              <p className="muted">{school.vision}</p>
              <h2 style={{ marginTop: 20 }}>Misi</h2>
              <ol className="muted" style={{ margin: 0, paddingLeft: 18 }}>
                {school.missions.map((mission) => (
                  <li key={mission} style={{ marginBottom: 6 }}>
                    {mission}
                  </li>
                ))}
              </ol>
            </article>

            <article className="card">
              <h2>Pembinaan &amp; Jalur Belajar</h2>
              <p className="muted" style={{ margin: 0 }}>
                Peserta didik dibimbing oleh guru PKBM dan pembina sekolah.
                Tersedia pilihan jalur <strong>non-asrama</strong> (sekolah
                harian pulang-pergi) maupun <strong>asrama</strong> di lingkungan sekolah dengan jadwal belajar terpadu,
                pembiasaan ibadah, dan
                setoran hafalan Al-Qur&apos;an.
              </p>
            </article>
          </div>

          <div className="stack">
            <article className="card">
              <h2>Profil resmi</h2>
              <dl className="kv">
                <dt>NPSN</dt><dd className="mono">{school.npsn}</dd>
                <dt>Status</dt><dd>{school.status}</dd>
                <dt>Akreditasi</dt><dd>{school.accreditation}</dd>
                <dt>Bentuk pendidikan</dt><dd>PKBM</dd>
                <dt>Yayasan pembina</dt><dd>{school.foundation}</dd>
                <dt>Telepon</dt><dd className="mono">{school.phone}</dd>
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
          </div>
        </div>
      </section>
    </>
  );
}
