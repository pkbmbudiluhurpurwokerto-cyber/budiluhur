import Link from "next/link";
import {
  admissionSteps,
  advantages,
  facilities,
  programs,
  school,
} from "@/content/site";
import { getAdmissionStatus } from "@/lib/admission";

const portalRoles = [
  {
    name: "Calon Siswa / Wali",
    desc: "Pendaftaran SPMB/PPDB online, unggah berkas, dan pantau status seleksi.",
  },
  {
    name: "Admin Sekolah",
    desc: "Verifikasi berkas, kelola kuota, data master, dan penerimaan daftar ulang.",
  },
  {
    name: "Kepala Sekolah",
    desc: "Ringkasan KPI lembaga, tinjauan rapor, dan pengesahan hasil akhir.",
  },
  {
    name: "Guru / Wali Kelas",
    desc: "Input absensi harian, penilaian, catatan perkembangan, dan draf rapor.",
  },
  {
    name: "Siswa & Orang Tua",
    desc: "Akses jadwal, riwayat nilai, kehadiran, dan rapor digital resmi.",
  },
];

export default async function HomePage() {
  const admission = await getAdmissionStatus();

  return (
    <>
      {/* Hero: Editorial split with institution ledger */}
      <section className="hero">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">{school.vision}</p>
            <h1>
              Hafalan Al-Qur&apos;an berpadu <em>ijazah resmi</em>
            </h1>
            <p className="lead">
              {school.description} Menyelenggarakan pendidikan PAUD, TK A, TK B,
              Paket A, Paket B, dan Paket C di Purwokerto.
            </p>
            <div className="hero-actions">
              <Link
                href={admission.open ? "/ppdb/daftar" : "/ppdb"}
                className="btn btn-hero-primary"
              >
                {admission.open ? "Daftar SPMB / PPDB" : "Informasi PPDB"}
              </Link>
              <Link href="/program" className="btn btn-hero-secondary">
                Lihat 6 program
              </Link>
            </div>
          </div>

          <aside className="hero-ledger" aria-label="Ringkasan resmi lembaga">
            <div className="hero-ledger-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.webp"
                alt="Logo PKBM Budi Luhur"
                width={52}
                height={52}
              />
              <div>
                <strong>{school.name}</strong>
                <span>Pondok Pesantren Baitul Mahmud</span>
              </div>
            </div>

            <dl className="hero-ledger-rows">
              <div className="hero-ledger-row">
                <dt>NPSN</dt>
                <dd className="mono">{school.npsn}</dd>
              </div>
              <div className="hero-ledger-row">
                <dt>Akreditasi</dt>
                <dd>{school.accreditation}</dd>
              </div>
              <div className="hero-ledger-row">
                <dt>Jalur belajar</dt>
                <dd>Asrama &amp; Non-Asrama</dd>
              </div>
              <div className="hero-ledger-row">
                <dt>Periode</dt>
                <dd>{admission.period?.name ?? "PPDB"}</dd>
              </div>
              <div className="hero-ledger-row">
                <dt>Status</dt>
                <dd>
                  <span
                    className={`hero-ledger-status ${
                      admission.open ? "is-open" : "is-closed"
                    }`}
                  >
                    <span className="hero-ledger-dot" aria-hidden="true" />
                    {admission.open ? "Dibuka" : "Ditutup"}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="hero-ledger-foot">
              <span className="tiny" style={{ color: "#aebfb5" }}>
                {admission.open && admission.closesAtText
                  ? `Tutup: ${admission.closesAtText}`
                  : "Kalibagor, Banyumas"}
              </span>
              <Link href="/ppdb">Detail alur →</Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Metrics strip from official Kemendikdasmen data */}
      <section className="metrics-strip" aria-label="Statistik resmi lembaga">
        <div className="wrap metrics-grid">
          <div className="metric-item">
            <strong>{school.stats.students}</strong>
            <span>Peserta didik aktif</span>
          </div>
          <div className="metric-item">
            <strong>{school.stats.teachers}</strong>
            <span>Tenaga pendidik</span>
          </div>
          <div className="metric-item">
            <strong>{school.stats.groups}</strong>
            <span>Rombongan belajar</span>
          </div>
          <div className="metric-item">
            <strong>{programs.length}</strong>
            <span>Jenjang PAUD – Paket C</span>
          </div>
        </div>
      </section>

      {/* Advantages: Numbered editorial index */}
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Mengapa Budi Luhur</p>
            <h2>Pendidikan agama dan ijazah berjalan bersama</h2>
            <p className="lead">
              Peserta didik menghafal Al-Qur&apos;an dan Al-Hadis, sekaligus
              menempuh pendidikan kesetaraan agar lulusan memiliki ijazah resmi
              yang diakui negara.
            </p>
          </div>
          <div className="feature-list">
            {advantages.map((item, index) => (
              <article className="feature-item" key={item.title}>
                <span className="feature-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Programs: Hairline catalog grid */}
      <section className="section section-soft">
        <div className="wrap">
          <div className="section-head-split">
            <div className="section-head">
              <p className="eyebrow">Program pendidikan</p>
              <h2>Dari usia dini sampai dewasa</h2>
            </div>
            <Link href="/program" className="btn btn-outline btn-sm">
              Lihat kuota &amp; syarat →
            </Link>
          </div>
          <div className="program-grid">
            {programs.map((program) => {
              const quota = admission.quotas.find(
                (q) => q.program === program.code
              );
              return (
                <article className="program-card" key={program.code}>
                  <div className="program-card-top">
                    <span className="program-card-code">{program.age}</span>
                    {quota ? (
                      <span
                        className={`badge ${
                          quota.full ? "badge-warn" : "badge-info"
                        }`}
                      >
                        {quota.full
                          ? "Penuh"
                          : `${quota.used}/${quota.quota} kursi`}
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
        </div>
      </section>

      {/* SPMB / PPDB Flow preview */}
      <section className="section">
        <div className="wrap">
          <div className="section-head-split">
            <div className="section-head">
              <p className="eyebrow">Alur SPMB / PPDB</p>
              <h2>Enam langkah pendaftaran online</h2>
              <p className="lead">
                Semua tahapan dari pembuatan akun, unggah berkas, verifikasi
                admin, hingga pengumuman dapat dipantau dari satu portal.
              </p>
            </div>
            <Link href="/ppdb" className="btn btn-outline btn-sm">
              Buka halaman PPDB →
            </Link>
          </div>
          <div className="flow-grid">
            {admissionSteps.map((step, index) => (
              <article className="flow-step" key={step.title}>
                <span className="flow-step-num">
                  Langkah {index + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Portal Roles strip (aligned with system blueprint in prompt) */}
      <section className="section section-dark">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow" style={{ color: "#dcc28c" }}>
              Ekosistem sekolah digital
            </p>
            <h2>Dirancang terintegrasi untuk 5 peran pengguna</h2>
            <p className="lead" style={{ color: "#b6c7bd" }}>
              Dibangun bertahap mulai dari portal publik dan SPMB/PPDB online,
              menuju manajemen akademik, absensi, penilaian, dan rapor digital.
            </p>
          </div>
          <div className="role-grid">
            {portalRoles.map((role) => (
              <div className="role-card" key={role.name}>
                <strong>{role.name}</strong>
                <span>{role.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & Admission CTA */}
      <section className="section">
        <div className="wrap grid grid-2" style={{ alignItems: "start", gap: 36 }}>
          <div>
            <p className="eyebrow">Fasilitas</p>
            <h2>Lingkungan belajar dan asrama</h2>
            <p className="muted">
              Kegiatan belajar berlangsung di lingkungan pesantren dengan
              pembinaan harian dari para ustadz, guru PKBM, dan pembina asrama.
            </p>
            <ul className="facility-list">
              {facilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="cta-panel">
            <p className="eyebrow" style={{ color: "#dcc28c" }}>
              {admission.period?.name ?? "PPDB"}
            </p>
            <h3>
              {admission.open
                ? "Pendaftaran peserta didik baru sedang dibuka"
                : "Pendaftaran gelombang ini sedang ditutup"}
            </h3>
            {admission.open ? (
              <>
                <p>
                  Pendaftaran dibuka sampai{" "}
                  <strong style={{ color: "#fff" }}>
                    {admission.closesAtText}
                  </strong>
                  . Buat akun, isi formulir, dan unggah berkas langsung dari
                  ponsel atau komputer.
                </p>
                <div className="row" style={{ marginTop: 22 }}>
                  <Link href="/ppdb/daftar" className="btn btn-cta-light">
                    Mulai pendaftaran
                  </Link>
                  <Link href="/masuk" className="btn btn-cta-outline">
                    Masuk akun
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p>
                  Hubungi panitia PPDB untuk informasi jadwal pembukaan
                  gelombang berikutnya dan persyaratan berkas.
                </p>
                <div className="row" style={{ marginTop: 22 }}>
                  <Link href="/kontak" className="btn btn-cta-light">
                    Hubungi panitia
                  </Link>
                  <Link href="/faq" className="btn btn-cta-outline">
                    Baca FAQ
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Official school profile data */}
      <section
        className="section section-soft"
        aria-labelledby="official-profile-title"
      >
        <div className="wrap">
          <div className="section-head-split">
            <div className="section-head">
              <p className="eyebrow">Profil resmi</p>
              <h2 id="official-profile-title">Data lembaga Budi Luhur</h2>
            </div>
            <a
              href={school.officialProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              Verifikasi Kemendikdasmen ↗
            </a>
          </div>
          <dl className="official-profile-grid">
            <div>
              <dt>NPSN</dt>
              <dd>{school.npsn}</dd>
            </div>
            <div>
              <dt>Akreditasi</dt>
              <dd>{school.accreditation}</dd>
            </div>
            <div>
              <dt>Peserta didik</dt>
              <dd>{school.stats.students}</dd>
            </div>
            <div>
              <dt>Guru</dt>
              <dd>{school.stats.teachers}</dd>
            </div>
            <div>
              <dt>Rombel</dt>
              <dd>{school.stats.groups}</dd>
            </div>
            <div>
              <dt>Ruang kelas</dt>
              <dd>{school.stats.classrooms}</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
