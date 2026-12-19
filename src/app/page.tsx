import Link from "next/link";
import {
  admissionSteps,
  advantages,
  facilities,
  programs,
  school,
} from "@/content/site";
import { getAdmissionStatus } from "@/lib/admission";
import {
  CopyNpsnBar,
  CountUp,
  HeroParallax,
  Reveal,
  SpotlightCard,
} from "@/components/motion-primitives";

const portalRoles = [
  {
    name: "Calon Siswa / Wali",
    desc: "Formulir Dapodik F-PD online, unggah berkas, dan pantau status seleksi.",
  },
  {
    name: "Admin Sekolah",
    desc: "Verifikasi berkas, kuota, data master, dan ekspor CSV Dapodik.",
  },
  {
    name: "Kepala Sekolah",
    desc: "Ringkasan KPI lembaga, tinjauan rapor, dan pengesahan hasil akhir.",
  },
  {
    name: "Guru / Wali Kelas",
    desc: "Absensi harian, input nilai, catatan sikap, dan draf rapor.",
  },
  {
    name: "Siswa & Orang Tua",
    desc: "Pantau jadwal, riwayat kehadiran, nilai, dan rapor digital resmi.",
  },
];

export default async function HomePage() {
  const admission = await getAdmissionStatus();

  return (
    <>
      {/* Full-bleed atmospheric cinematic hero */}
      <section className="hero-cinema">
        <HeroParallax
          src="/hero-banyumas.svg"
          alt="Lanskap perbukitan berkabut Banyumas saat fajar"
        />
        <div className="hero-scrim" aria-hidden="true" />

        <div className="wrap hero-inner">
          <Link href="/ppdb" className="hero-pill hero-stagger-1">
            <span
              className={`hero-pill-dot ${admission.open ? "" : "is-closed"}`}
              aria-hidden="true"
            />
            <strong>
              {admission.open
                ? `${admission.period?.name ?? "PPDB"} Dibuka`
                : "PPDB Sedang Ditutup"}
            </strong>
            <span className="hero-pill-sep">|</span>
            <span className="hero-pill-muted">
              Formulir Dapodik F-PD Online →
            </span>
          </Link>

          <h1 className="hero-title hero-stagger-2">
            Hafalan Al-Qur&apos;an berpadu{" "}
            <span className="serif-accent">ijazah resmi</span>
          </h1>

          <p className="hero-subtitle hero-stagger-3">
            {school.name} — {school.unit}. Menyelenggarakan pendidikan PAUD, TK
            A, TK B, Paket A, Paket B, dan Paket C melalui sistem asrama maupun
            non-asrama di Purwokerto.
          </p>

          <div className="hero-stagger-4" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
            <CopyNpsnBar
              npsn={school.npsn}
              ctaHref={admission.open ? "/ppdb/daftar" : "/ppdb"}
              ctaLabel={admission.open ? "Daftar PPDB" : "Info PPDB"}
            />
          </div>

          <div className="hero-chips hero-stagger-4" aria-label="Pilih program">
            {programs.map((program) => (
              <Link
                key={program.code}
                href={`/program#${program.code.toLowerCase().replace(/\s+/g, "-")}`}
                className="hero-chip"
              >
                {program.title}
              </Link>
            ))}
          </div>

          {/* 4 Frosted-glass metric cards — 100% real official school data */}
          <div className="hero-glass-grid hero-stagger-5">
            <SpotlightCard className="hero-glass-card">
              <div className="hero-glass-top">
                <span className="hero-glass-icon">01</span>
                <span className="hero-glass-tag">Kemendikdasmen</span>
              </div>
              <div className="hero-glass-value">
                <CountUp value={school.stats.students} />
              </div>
              <div className="hero-glass-label">Peserta Didik Aktif</div>
              <p className="hero-glass-desc">
                {school.stats.maleStudents} laki-laki &amp;{" "}
                {school.stats.femaleStudents} perempuan terdaftar resmi.
              </p>
            </SpotlightCard>

            <SpotlightCard className="hero-glass-card">
              <div className="hero-glass-top">
                <span className="hero-glass-icon">02</span>
                <span className="hero-glass-tag">Pengajar</span>
              </div>
              <div className="hero-glass-value">
                <CountUp value={school.stats.teachers} />
              </div>
              <div className="hero-glass-label">Tenaga Pendidik</div>
              <p className="hero-glass-desc">
                Guru PKBM, ustadz tahfidz, dan pembina asrama berpengalaman.
              </p>
            </SpotlightCard>

            <SpotlightCard className="hero-glass-card">
              <div className="hero-glass-top">
                <span className="hero-glass-icon">03</span>
                <span className="hero-glass-tag">Rombel</span>
              </div>
              <div className="hero-glass-value">
                <CountUp value={school.stats.groups} />
              </div>
              <div className="hero-glass-label">Rombongan Belajar</div>
              <p className="hero-glass-desc">
                {school.stats.classrooms} ruang kelas dan {programs.length}{" "}
                program jenjang pendidikan.
              </p>
            </SpotlightCard>

            <SpotlightCard className="hero-glass-card">
              <div className="hero-glass-top">
                <span className="hero-glass-icon">04</span>
                <span className="hero-glass-tag is-amber">Terakreditasi</span>
              </div>
              <div className="hero-glass-value">{school.accreditation}</div>
              <div className="hero-glass-label">Akreditasi Lembaga</div>
              <p className="hero-glass-desc">
                NPSN {school.npsn} · Status {school.status} di Kab. Banyumas.
              </p>
            </SpotlightCard>
          </div>

          <div className="hero-footnote hero-stagger-5">
            <span>
              <strong>Standar Formulir Dapodik (F-PD):</strong> identitas
              lengkap, alamat, data orang tua/wali, bantuan sosial PIP/KIP, data
              periodik, prestasi, hingga beasiswa.
            </span>
          </div>
        </div>
      </section>

      {/* Advantages Bento */}
      <section className="section">
        <div className="wrap">
          <Reveal className="section-head">
            <p className="eyebrow">Keunggulan</p>
            <h2>Pendidikan agama dan ijazah berjalan bersama</h2>
            <p className="lead">
              Peserta didik menghafal Al-Qur&apos;an dan Al-Hadis, sekaligus
              menempuh pendidikan kesetaraan agar lulusan memiliki ijazah resmi
              yang diakui negara.
            </p>
          </Reveal>
          <div className="bento-grid">
            {advantages.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <SpotlightCard className="bento-card" style={{ height: "100%" }}>
                  <span className="bento-num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="section section-soft" id="program">
        <div className="wrap">
          <div className="section-head-split">
            <Reveal className="section-head">
              <p className="eyebrow">Program pendidikan</p>
              <h2>Dari usia dini sampai dewasa</h2>
            </Reveal>
            <Reveal delay={100}>
              <Link href="/program" className="btn btn-outline btn-sm">
                Detail kuota &amp; syarat →
              </Link>
            </Reveal>
          </div>

          <div className="program-grid">
            {programs.map((program, index) => {
              const quota = admission.quotas.find(
                (q) => q.program === program.code,
              );
              return (
                <Reveal key={program.code} delay={index * 55}>
                  <SpotlightCard
                    className="program-card"
                    style={{ height: "100%" }}
                  >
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
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPMB / PPDB Flow */}
      <section className="section">
        <div className="wrap">
          <div className="section-head-split">
            <Reveal className="section-head">
              <p className="eyebrow">Alur SPMB / PPDB</p>
              <h2>Enam langkah terstruktur sampai diterima</h2>
              <p className="lead">
                Seluruh proses dari pembuatan akun, pengisian formulir lengkap
                format Dapodik F-PD, unggah berkas, hingga pengumuman hasil
                dipantau dalam satu portal.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <Link href="/ppdb" className="btn btn-outline btn-sm">
                Panduan lengkap →
              </Link>
            </Reveal>
          </div>

          <div className="flow-grid">
            {admissionSteps.map((step, index) => (
              <Reveal key={step.title} delay={index * 55}>
                <article className="flow-step" style={{ height: "100%" }}>
                  <span className="flow-step-num">Langkah {index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Role digital school ecosystem */}
      <section className="section section-dark">
        <div className="wrap">
          <Reveal className="section-head">
            <p className="eyebrow" style={{ color: "#f3cf8c" }}>
              Ekosistem sekolah digital
            </p>
            <h2>Terintegrasi untuk 5 peran pengguna</h2>
            <p className="lead" style={{ color: "rgba(210, 224, 217, 0.78)" }}>
              Dirancang bertahap dari SPMB/PPDB online &amp; Dapodik F-PD menuju
              data master, absensi harian, penilaian, dan rapor digital resmi.
            </p>
          </Reveal>
          <div className="role-grid">
            {portalRoles.map((role, index) => (
              <Reveal key={role.name} delay={index * 60}>
                <div className="role-card" style={{ height: "100%" }}>
                  <strong>{role.name}</strong>
                  <span>{role.desc}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & Admission CTA */}
      <section className="section">
        <div
          className="wrap grid grid-2"
          style={{ alignItems: "start", gap: 36 }}
        >
          <Reveal direction="left">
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
          </Reveal>

          <Reveal direction="right" delay={90}>
            <div className="cta-panel">
              <p className="eyebrow" style={{ color: "#f3cf8c" }}>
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
                    Batas akhir pendaftaran:{" "}
                    <strong style={{ color: "#fff" }}>
                      {admission.closesAtText}
                    </strong>
                    . Siapkan KK, akta lahir, dan rapor/ijazah terakhir — isi
                    formulir Dapodik F-PD langsung dari HP.
                  </p>
                  <div className="row" style={{ marginTop: 22 }}>
                    <Link href="/ppdb/daftar" className="btn btn-cta-light">
                      Mulai pendaftaran →
                    </Link>
                    <Link href="/masuk" className="btn btn-cta-outline">
                      Masuk akun
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Hubungi panitia PPDB untuk jadwal pembukaan gelombang
                    berikutnya dan persyaratan berkas.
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
          </Reveal>
        </div>
      </section>

      {/* Official school profile data */}
      <section
        className="section section-soft"
        aria-labelledby="official-profile-title"
      >
        <div className="wrap">
          <div className="section-head-split">
            <Reveal className="section-head">
              <p className="eyebrow">Profil resmi</p>
              <h2 id="official-profile-title">Data lembaga Budi Luhur</h2>
            </Reveal>
            <Reveal delay={100}>
              <a
                href={school.officialProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                Verifikasi Kemendikdasmen ↗
              </a>
            </Reveal>
          </div>
          <Reveal delay={80}>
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
          </Reveal>
        </div>
      </section>
    </>
  );
}
