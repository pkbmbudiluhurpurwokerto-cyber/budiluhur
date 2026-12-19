# budiluhur

Sistem sekolah digital PKBM Budi Luhur Purwokerto — fase 1:
website publik, PPDB online, akun pendaftar, dan dasbor admin TU.

Dibangun dengan Node.js (Next.js App Router, TypeScript), Prisma, dan SQLite.
Siap dijalankan di Fly.io dengan volume penyimpanan tetap.

## Menjalankan di komputer

```bash
npm install
cp .env.example .env      # lalu isi SESSION_SECRET
npx prisma migrate dev    # membuat prisma/dev.db
npm run db:seed           # admin + periode PPDB + data demo fiktif
npm run dev
```

Buka http://127.0.0.1:3000.

Akun bawaan seed (ganti sebelum dipakai nyata):

- Admin TU: `admin@budiluhur.test` / `GantiSaya123!`
- Pendaftar demo: `wali.demo@contoh.test` / `Demo12345!`

## Struktur

```
src/app            halaman publik, portal pendaftar, dasbor admin, API
src/app/actions     server action (validasi + simpan)
src/components      formulir interaktif
src/lib             auth, guard akses, Prisma, unggahan, status
src/content         teks situs (sementara, sebelum CMS)
prisma              skema, migrasi, seed
docs                catatan keputusan
```

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | server pengembangan |
| `npm run build` | build produksi |
| `npm run typecheck` | cek tipe TypeScript |
| `npm run db:seed` | isi admin, periode, data demo |
| `npx prisma migrate dev` | buat migrasi baru saat skema berubah |

Berkas unggahan disimpan di `UPLOAD_DIR` (bawaan `./data/uploads`) dan hanya
bisa dibuka lewat `/api/dokumen/[id]` oleh pemilik berkas atau staf sekolah.

## Deploy ke Fly.io

Sekali saja:

```bash
fly auth login
fly launch --no-deploy --name budiluhur --region sin   # pakai fly.toml yang sudah ada
fly volumes create data --region sin --size 1
fly secrets set SESSION_SECRET="$(openssl rand -hex 32)"
fly secrets set ADMIN_EMAIL="admin@sekolah..." ADMIN_PASSWORD="kata-sandi-kuat"
fly deploy
```

Saat start, container menjalankan `prisma migrate deploy` lalu seed (aman diulang),
kemudian `next start`.

Catatan: SQLite memakai satu mesin dan satu volume. Cukup untuk skala sekolah.
Bila nanti butuh beberapa mesin, pindah ke PostgreSQL (lihat `docs/keputusan.md`).

## Peran pengguna

| Peran | Akses utama |
|---|---|
| Super Admin | Semua fitur, periode/kuota, pendaftar, pesan, dan konfigurasi akun |
| Admin TU | Mengelola periode/kuota, pendaftar, validasi, status, dan pesan |
| Panitia PPDB | Melihat dan memvalidasi pendaftar serta mengubah status pendaftaran |
| Kepala Sekolah | Melihat dasbor, pendaftar, dan laporan tanpa mengubah konfigurasi |
| Pendaftar | Mengisi F-PD, mengunggah berkas, mengirim dan memantau pendaftaran |

Role disimpan pada field `role` tabel `User` dan harus berupa salah satu dari nilai di atas.
