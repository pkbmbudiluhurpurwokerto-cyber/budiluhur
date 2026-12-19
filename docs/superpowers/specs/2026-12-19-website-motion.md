# Motion & Typography Specification

## Goal

Meningkatkan kualitas visual seluruh situs Budi Luhur dengan animasi teks dan elemen yang elegan, cepat dipahami, konsisten, serta tetap nyaman bagi pengguna mobile dan pengguna dengan prefers-reduced-motion.

## Approved Direction

Gunakan efek berikut secara terbatas:

- **Mask Reveal:** judul utama dan judul bagian saat pertama kali masuk viewport.
- **Tracking:** transisi letter-spacing pada eyebrow dan judul bagian yang relevan.
- **Letter Wave:** hanya pada frasa accent hero, bukan seluruh heading.
- **Highlighter Wipe:** garis highlight halus di bawah frasa accent, bukan badge atau tombol.
- **Blur-In:** untuk kartu berisi informasi dan panel status.
- **Counting:** angka statistik, kuota, dan ringkasan dashboard dengan animasi naik sekali.
- **Spring Pop:** tombol utama, badge status, dan kartu interaktif dengan gerakan singkat.
- **Text Morph/Scramble:** opsional hanya untuk label status yang berubah dari server; tidak dipakai berulang atau pada teks panjang.

Tidak digunakan:

- Typewriter karena menambah waktu baca.
- Animasi endless pada indikator dekoratif.
- Efek scramble pada judul, formulir, atau paragraf.
- Bounce besar, parallax agresif, atau animasi lintas halaman yang berat.

## Global Constraints

- CSS animation/transition boleh mengubah opacity, transform, filter, letter-spacing, dan width.
- Hindari layout shift.
- Durasi animasi: 350–700 ms untuk entrance; 120–220 ms untuk hover/tap.
- Spring pop hanya satu gerakan singkat, tidak berulang.
- Semua motion menghormati `prefers-reduced-motion: reduce`.
- Tidak menambah dependensi pihak ketiga.
- Komponen memakai React/Next.js dan CSS yang sudah ada.
- Tidak mengubah copy atau alur bisnis.

## Placement

### Public Website

- Hero: mask reveal untuk judul, letter wave pada frasa akademik/karakter, highlighter wipe pada frasa accent.
- Proof strip: counting pada angka statistik.
- Section heading: tracking dan blur-in sekali saat masuk viewport.
- CTA: spring pop ringan saat hover dan tap.
- Kartu program, alur, fasilitas, dan konten: blur-in dengan stagger pendek.

### Applicant Portal

- Banner status: blur-in + spring pop sekali saat status dimuat atau berubah.
- Progress step: tracking dan transisi glow state yang sangat halus.
- Status sync label: morph/scramble singkat hanya saat label status berubah.

### Admin Dashboard

- KPI: counting pada angka ringkasan.
- Filter/status badge: spring pop ringan saat dipilih.
- Kartu periode dan kuota: blur-in ringan saat halaman dimuat.
- Tidak ada motion pada daftar panjang agar performa tetap stabil.

## Acceptance

- Animasi berhenti atau langsung tampil saat reduced motion aktif.
- Tidak ada horizontal overflow setelah motion aktif.
- Judul dan tombol tetap terbaca sebelum animasi selesai.
- Halaman dashboard dan mobile tidak mengalami gerakan berlebih.
- Build dan typecheck berhasil.
