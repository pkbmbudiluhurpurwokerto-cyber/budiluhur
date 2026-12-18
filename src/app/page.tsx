import Link from "next/link";
import { advantages, facilities, programs, school } from "@/content/site";
import { getAdmissionStatus } from "@/lib/admission";

export default async function HomePage() {
  const admission = await getAdmissionStatus();

  return (
    <>
      <section className="hero">
        <div className="hero-watermark" aria-hidden="true">
          BL
        </div>
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">{school.vision}</p>
            <h1>Hafalan Al-Qur&apos;an berpadu ijazah resmi</h1>
            <p className="lead">
              {school.description} Tersedia pendidikan PAUD, TK, Paket A, Paket B, dan Paket C.
            </p>
            <div className="hero-actions">
              <Link href="/ppdb" className="btn">
                Daftar PPDB
              </Link>
              <Link href="/program" className="btn btn-outline">
                Lihat program
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <strong>6</strong>
                <span>Program pendidikan</span>
              </div>
              <div>
                <strong>2</strong>
                <span>Jalur: asrama & non-asrama</span>
              </div>
              <div>
                <strong>{admission.open ? "Buka" : "Tutup"}</strong>
                <span>Status PPDB saat ini</span>
              </div>
            </div>
          </div>
          <div className="hero-identity" aria-label="Budi Luhur Boarding School">
            <div className="hero-dossier">
              <span className="hero-dossier-label">Profil lembaga</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.webp" alt="Logo Budi Luhur" width={120} height={120} />
              <strong>PKBM Budi Luhur</strong>
              <span>P9998036 · Akreditasi C</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Mengapa Budi Luhur</p>
            <h2>Pendidikan agama dan ijazah berjalan bersama</h2>
            <p className="lead">
              Peserta didik menghafal Al-Qur&apos;an dan Hadis, sekaligus menempuh pendidikan
              kesetaraan agar lulusan memiliki ijazah resmi.
            </p>
          </div>
          <div className="grid grid-2">
            {advantages.map((item) => (
              <article className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p className="muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Program</p>
            <h2>Dari usia dini sampai dewasa</h2>
          </div>
          <div className="grid grid-3">
            {programs.map((program) => (
              <article className="card" key={program.code}>
                <span className="badge badge-info">{program.age}</span>
                <h3 style={{ marginTop: 10 }}>{program.title}</h3>
                <p className="muted small">{program.summary}</p>
              </article>
            ))}
          </div>
          <div className="row" style={{ marginTop: 24 }}>
            <Link href="/program" className="btn btn-outline">
              Detail program
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <p className="eyebrow">Fasilitas</p>
            <h2>Lingkungan belajar dan asrama</h2>
            <p className="muted">
              Kegiatan belajar berlangsung di lingkungan pesantren, dengan pembinaan harian
              dari para ustadz dan pembina asrama.
            </p>
            <ul>
              {facilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="card card-soft">
            <h3>{admission.period?.name ?? "PPDB"}</h3>
            {admission.open ? (
              <>
                <p className="muted small">
                  Pendaftaran dibuka sampai {admission.closesAtText}. Isi formulir langsung
                  dari HP.
                </p>
                <Link href="/ppdb/daftar" className="btn">
                  Mulai pendaftaran
                </Link>
              </>
            ) : (
              <>
                <p className="muted small">
                  Pendaftaran sedang ditutup. Hubungi admin untuk informasi gelombang
                  berikutnya.
                </p>
                <Link href="/kontak" className="btn btn-outline">
                  Hubungi admin
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="official-profile-title">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Profil resmi</p>
            <h2 id="official-profile-title">Data lembaga Budi Luhur</h2>
          </div>
          <dl className="official-profile-grid">
            <div><dt>NPSN</dt><dd>{school.npsn}</dd></div>
            <div><dt>Akreditasi</dt><dd>{school.accreditation}</dd></div>
            <div><dt>Peserta didik</dt><dd>{school.stats.students}</dd></div>
            <div><dt>Guru</dt><dd>{school.stats.teachers}</dd></div>
            <div><dt>Rombongan belajar</dt><dd>{school.stats.groups}</dd></div>
            <div><dt>Ruang kelas</dt><dd>{school.stats.classrooms}</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}
