import Link from "next/link";
import {
  admissionSteps,
  advantages,
  facilities,
  programs,
  school,
} from "@/content/site";
import { getAdmissionStatus } from "@/lib/admission";
import { CountUp, LetterWave, Reveal } from "@/components/motion-primitives";

export default async function HomePage() {
  const admission = await getAdmissionStatus();

  return (
    <>
      {/* 60:40 Asymmetric Split Editorial Hero on warm off-white cream */}
      <section className="hero-editorial">
        <div className="wrap hero-split">
          <div className="hero-split-copy">
            {/* Maksimal 1 status badge di atas judul utama */}
            <span
              className={`hero-status-badge spring-pop hero-stagger-1 ${
                admission.open ? "is-open" : "is-closed"
              }`}
            >
              <span className="hero-status-dot" aria-hidden="true" />
              {admission.open
                ? `${admission.period?.name ?? "PPDB"} Sedang Dibuka`
                : "Pendaftaran Gelombang Ini Ditutup"}
            </span>

            <Reveal direction="mask" delay={120}>
              <h1 className="hero-editorial-title hero-stagger-2">
                Belajar seimbang:{" "}
                <span className="serif-italic highlighter-wipe">
                  <LetterWave text="akademik, karakter" />
                </span>
                {" "}&amp; Al-Qur&apos;an
              </h1>
            </Reveal>

            <p className="hero-editorial-lead hero-stagger-3">
              {school.description} Pilih <strong>sekolah harian non-asrama</strong>{" "}
              atau <strong>tinggal di asrama</strong> sesuai kebutuhan keluarga,
              dengan pendaftaran online yang mudah.
            </p>

            <div className="hero-editorial-actions hero-stagger-4">
              <Link
                href={admission.open ? "/ppdb/daftar" : "/ppdb"}
                className="btn btn-accent"
              >
                {admission.open ? "Daftar PPDB Sekarang" : "Info & Jadwal PPDB"}
              </Link>
              <Link href="/tentang" className="btn btn-outline">
                Lihat Profil &amp; Program
              </Link>
            </div>

            {/* Daftar jenjang bersih dengan pemisah titik (tanpa pill-itis) */}
            <p className="hero-programs-line hero-stagger-5">
              PAUD • TK A • TK B • Paket A (Setara SD) • Paket B (Setara SMP) •
              Paket C (Setara SMA)
            </p>
          </div>

          <div className="hero-split-media hero-stagger-3">
            <div className="hero-arch-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hero-school.svg"
                alt="Suasana halaman sekolah PKBM Budi Luhur Purwokerto"
                className="hero-arch-img"
              />
            </div>
            <div className="hero-media-caption">
              <strong>Asrama &amp; Non-Asrama</strong>
              <span>
                Lingkungan belajar kondusif · Ijazah kesetaraan resmi diakui
                negara
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Strip (Angka real sekolah dengan tabular-nums) */}
      <section className="proof-strip" aria-label="Statistik sekolah">
        <div className="wrap proof-grid">
          <Reveal className="proof-item">
            <strong className="tabular">
              <CountUp value={school.stats.students} />
            </strong>
            <span>Peserta didik aktif</span>
          </Reveal>
          <Reveal delay={60} className="proof-item">
            <strong className="tabular">
              <CountUp value={school.stats.teachers} />
            </strong>
            <span>Guru &amp; pembina</span>
          </Reveal>
          <Reveal delay={120} className="proof-item">
            <strong className="tabular">{programs.length}</strong>
            <span>Jenjang PAUD – Paket C</span>
          </Reveal>
          <Reveal delay={180} className="proof-item">
            <strong className="tabular">2 Jalur</strong>
            <span>Asrama &amp; Non-Asrama</span>
          </Reveal>
        </div>
      </section>

      {/* Keunggulan Sekolah */}
      <section className="section">
        <div className="wrap">
          <Reveal className="section-head">
            <p className="eyebrow-clean">Mengapa Memilih Budi Luhur</p>
            <h2>Sekolah ramah keluarga dengan dua pilihan belajar</h2>
            <p className="lead">
              Kami mendampingi siswa menempuh pendidikan kesetaraan berijazah
              resmi sekaligus membina adab dan hafalan Al-Qur&apos;an secara
              terarah.
            </p>
          </Reveal>

          <div className="grid grid-2">
            {advantages.map((item, index) => (
              <Reveal key={item.title} delay={index * 60}>
                <article className="card editorial-card" style={{ height: "100%" }}>
                  <h3>{item.title}</h3>
                  <p className="muted" style={{ margin: 0 }}>
                    {item.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Program Pendidikan */}
      <section className="section section-soft" id="program">
        <div className="wrap">
          <div className="section-head-split">
            <Reveal className="section-head">
              <p className="eyebrow-clean">Program Pendidikan</p>
              <h2>Dari usia dini hingga setara SMA</h2>
            </Reveal>
            <Reveal delay={80}>
              <Link href="/program" className="btn btn-outline btn-sm">
                Lihat Kuota &amp; Syarat →
              </Link>
            </Reveal>
          </div>

          <div className="program-grid">
            {programs.map((program, index) => {
              const quota = admission.quotas.find(
                (q) => q.program === program.code,
              );
              return (
                <Reveal key={program.code} delay={index * 50}>
                  <article className="program-card" style={{ height: "100%" }}>
                    <div className="program-card-top">
                      <span className="program-age">{program.age}</span>
                      {quota ? (
                        <span
                          className={`badge tabular ${
                            quota.full ? "badge-warn" : "badge-info"
                          }`}
                        >
                          {quota.full
                            ? "Kuota Penuh"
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
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Alur Pendaftaran PPDB */}
      <section className="section">
        <div className="wrap">
          <div className="section-head-split">
            <Reveal className="section-head">
              <p className="eyebrow-clean">Alur Pendaftaran PPDB</p>
              <h2>Enam langkah jelas untuk orang tua &amp; siswa</h2>
              <p className="lead">
                Formulir biodata disusun bertahap sesuai format resmi Dapodik
                (F-PD) agar mudah diisi langsung dari HP.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <Link href="/ppdb" className="btn btn-outline btn-sm">
                Panduan Lengkap →
              </Link>
            </Reveal>
          </div>

          <div className="flow-grid">
            {admissionSteps.map((step, index) => (
              <Reveal key={step.title} delay={index * 50}>
                <article className="flow-step" style={{ height: "100%" }}>
                  <span className="flow-step-num tabular">
                    Langkah {index + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Fasilitas Sekolah & Ajakan PPDB */}
      <section className="section section-soft">
        <div
          className="wrap grid grid-2"
          style={{ alignItems: "start", gap: 36 }}
        >
          <Reveal direction="left">
            <p className="eyebrow-clean">Fasilitas Sekolah</p>
            <h2>Lingkungan belajar nyaman dan aman</h2>
            <p className="muted">
              Didukung ruang kelas kondusif, perpustakaan, serta pilihan asrama
              bagi keluarga yang menginginkan pembinaan dan tinggal di sekolah.
            </p>
            <ul className="facility-list">
              {facilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal direction="right" delay={80}>
            <div className="cta-emerald-panel">
              <p className="cta-eyebrow">
                {admission.period?.name ?? "Penerimaan Siswa Baru"}
              </p>
              <h3>
                {admission.open
                  ? "Pendaftaran siswa baru sedang dibuka"
                  : "Pendaftaran gelombang ini sedang ditutup"}
              </h3>
              {admission.open ? (
                <>
                  <p>
                    Batas akhir pendaftaran:{" "}
                    <strong>{admission.closesAtText}</strong>. Siapkan Kartu
                    Keluarga, akta lahir, dan rapor/ijazah terakhir untuk
                    mengisi formulir online.
                  </p>
                  <div className="row" style={{ marginTop: 22 }}>
                    <Link href="/ppdb/daftar" className="btn btn-accent">
                      Daftar PPDB Sekarang →
                    </Link>
                    <Link href="/masuk" className="btn btn-emerald-ghost">
                      Login Portal
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Hubungi panitia PPDB sekolah untuk informasi pembukaan
                    gelombang berikutnya dan persyaratan masuk.
                  </p>
                  <div className="row" style={{ marginTop: 22 }}>
                    <Link href="/kontak" className="btn btn-accent">
                      Hubungi Panitia
                    </Link>
                    <Link href="/faq" className="btn btn-emerald-ghost">
                      Baca FAQ
                    </Link>
                  </div>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
