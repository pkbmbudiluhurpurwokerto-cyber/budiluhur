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
            {school.unit}. Kami memadukan pendidikan kesetaraan dengan pembinaan hafalan
            Al-Qur&apos;an dan Hadis dalam lingkungan asrama.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap wrap-narrow stack">
          <article className="card">
            <h2>Visi</h2>
            <p className="muted">
              Menjadi lembaga pendidikan yang melahirkan generasi penghafal Al-Qur&apos;an,
              berakhlak mulia, dan memiliki ijazah resmi untuk melanjutkan pendidikan.
            </p>
            <h2 style={{ marginTop: 20 }}>Misi</h2>
            <ul className="muted" style={{ margin: 0 }}>
              <li>Menyelenggarakan pendidikan kesetaraan Paket A, B, dan C.</li>
              <li>Membina hafalan Al-Qur&apos;an dan Hadis dengan pendampingan harian.</li>
              <li>Mendidik kemandirian peserta melalui kehidupan asrama.</li>
              <li>Melibatkan wali dalam memantau perkembangan peserta didik.</li>
            </ul>
          </article>

          <article className="card">
            <h2>Lokasi</h2>
            <p className="muted">{school.address}</p>
            <a href={school.mapUrl} target="_blank" rel="noopener" className="btn btn-outline btn-sm">
              Buka peta
            </a>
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
