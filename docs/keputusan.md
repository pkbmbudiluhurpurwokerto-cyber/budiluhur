# Catatan keputusan — Fase 1

Tanggal: 13 Desember 2026. Dokumen ini mencatat asumsi yang dipakai saat membangun
irisan pertama, supaya mudah ditinjau bersama pemilik.

## Ruang lingkup rilis ini

1. Website publik: beranda, tentang, program, PPDB, FAQ, kontak.
2. PPDB online: akun pendaftar, formulir, unggah berkas privat, kirim pendaftaran,
   nomor pendaftaran, riwayat status.
3. Dasbor admin TU: daftar pendaftar, filter status, detail, ubah status + catatan,
   pengaturan periode dan kuota.
4. Persetujuan (consent) pemrosesan data dan notifikasi WhatsApp dicatat di tabel
   `Consent`.
5. Audit log sederhana (`AuditLog`) untuk unggah berkas, ubah data, kirim, ubah status.

## Asumsi yang diambil (default skill)

- Nama lembaga: PKBM Budi Luhur Purwokerto. Nama aplikasi `budiluhur` (dapat diganti).
- Zona waktu penyimpanan UTC, tampilan WIB.
- ID memakai `cuid()` (SQLite tidak mendukung `gen_random_uuid()` tanpa ekstensi).
  Skema tetap memakai kolom teks UUID-like; mudah dipindah ke PostgreSQL kelak.
- Istilah UI: "siswa" dan "pendaftar".
- WhatsApp: jalur `wa.me` manual (tautan disiapkan), belum ada pengiriman otomatis.
- Data demo fiktif: `wali.demo@contoh.test` / `Demo12345!`.

## Penyimpangan dari blueprint §6 (perlu persetujuan)

| Blueprint | Dipakai sekarang | Alasan |
|---|---|---|
| Supabase (Postgres + Auth + Storage + RLS) | PostgreSQL belum; SQLite + Prisma, auth sendiri (cookie bertanda tangan, scrypt), berkas di volume lokal | Belum ada akun Supabase; aplikasi harus jalan di Fly.io tanpa layanan luar. Otorisasi ditegakkan di server (guard per halaman/aksi), bukan RLS. |
| Next.js di Netlify/Vercel | Next.js di Fly.io | Permintaan pemilik. |
| CMS halaman (ubah teks dari admin) | Konten di `src/content/site.ts` | Agar irisan PPDB selesai utuh lebih dulu. CMS masuk rilis berikut. |
| Tailwind + shadcn/ui | CSS global sendiri (`src/app/globals.css`) | Tanpa konfigurasi tambahan, lebih mudah dirawat satu orang. |

Rencana pindah ke PostgreSQL: ganti `provider` di `prisma/schema.prisma`, set
`DATABASE_URL`, buat migrasi baru, lalu pindahkan `UPLOAD_DIR` ke object storage.
Semua akses data sudah lewat Prisma, jadi perubahan terbatas.

## Yang belum dikerjakan (fase berikut)

- CMS halaman, berita, galeri, dan pengaturan situs.
- Bukti pendaftaran PDF + QR verifikasi, ekspor Excel.
- Absensi kartu NFC/QR, sesi, PWA scanner, firmware ESP32.
- Laporan WhatsApp otomatis (outbox + worker), tautan laporan wali.
- Akademik (jadwal, nilai, rapor), asrama, tahfidz, keuangan.
- Rate limit/CAPTCHA produksi, 2FA admin, uji beban, backup terjadwal.

## Keputusan yang masih menunggu pemilik (§13 skill)

1. Apakah pindah ke Supabase (Postgres + RLS) sebelum ada data nyata?
2. Siapa yang merawat aplikasi setelah rilis?
3. Prioritas fase berikutnya: absensi atau CMS/website?
4. Jumlah siswa dan titik scan (untuk biaya WhatsApp dan perangkat).
5. Kartu: NTAG/MIFARE 13,56 MHz atau sudah punya kartu 125 kHz?
6. Jamaah salat diabsen atau tidak?
7. Siswa asrama boleh membawa HP?
8. Aturan izin pulang dan jam bebas keluar.
9. Format rapor per program.
10. Domain resmi (mis. `pkbmbudiluhur.sch.id`).
