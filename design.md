# Arah Visual dari Screenshot

> Spec ini diekstrak dari satu screenshot hero. Bagian di bawah viewport tidak terlihat dan tidak diinferensikan.

## Identity

- Kontras dramatis, gelap, dan teater.
- Latar visual yang kuat mendukung identitas judul, bukan menjadi dekorasi acak.
- Header tipis dan tenang di atas hero.
- Persona: edukatif, tegas, teknologi-aman, dengan aksen hijau-teal-sage.

## Palet

```css
:root {
  --color-bg: #062a20;
  --color-surface: #0f4b39;
  --color-surface-strong: #04231b;
  --color-primary: #11a08a;
  --color-primary-hover: #2bc0a4;
  --color-accent: #d9e6b8;
  --color-text: #fffdf7;
  --color-muted: #d3e6db;
  --color-line: rgba(255, 255, 255, 0.14);
}
```

Palet di atas menyesuaikan komposisi dramatis screenshot dengan identitas hijau-teal-sage Budi Luhur.

## Tipografi

```css
:root {
  --font-body: "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-heading: "Segoe UI", system-ui, -apple-system, sans-serif;
  --text-eyebrow: 0.68rem;
  --text-body: 0.92rem;
  --text-lead: 1rem;
  --text-h1: clamp(2rem, 5vw, 3.25rem);
}
```

- Judul: berat, terpusat, dua tingkat hierarki.
- Body: ringkas, satu sampai tiga baris pada desktop.
- Label navigasi: kecil dan konsisten.

## Layout

- Header berposisi di atas hero dengan tinggi visual sekitar 58 px.
- Navigasi utama dipusatkan dengan tindakan sekunder di ujung kanan.
- Hero mengambil hampir seluruh viewport terlihat.
- Konten hero dipusatkan secara horizontal dan vertikal.
- Lebar konten utama sekitar 680 px.
- CTA utama dan sekunder ditempatkan berdampingan pada desktop serta bertumpuk pada layar sempit.

## Komponen

### Header

- Latar gelap, hampir solid.
- Navigasi kecil dengan jarak antar tautan yang lapang.
- Tindakan login atau daftar menonjol sebagai tombol sekunder.

### Hero

- Gambar latar atau visual dramatis boleh digunakan hanya jika mendukung konteks produk.
- Overlay gelap dibutuhkan untuk menjaga teks tetap kontras.
- Judul menggunakan satu pesan utama yang pendek.
- Subjudul lebih pendek dan tidak mengulang judul.
- Dua CTA maksimal: satu utama, satu sekunder.

### Tombol

```css
:root {
  --radius-button: 999px;
  --button-height: 44px;
  --button-padding-inline: 18px;
}
```

- CTA utama memakai aksen teal dengan teks hijau tua.
- CTA sekunder memakai latar transparan atau gelap dengan border tipis.
- Target sentuh minimum 44 x 44 px.
- Bentuk pill pada CTA dibenarkan karena hierarki tombol tunggal, bukan diterapkan pada seluruh komponen.

### Radius dan Shadow

```css
:root {
  --radius-panel: 12px;
  --radius-control: 8px;
  --shadow-panel: 0 16px 40px rgba(0, 0, 0, 0.22);
}
```

- Bayangan digunakan untuk elevasi yang nyata, bukan setiap kartu.
- Radius panel kecil dan terukur.
- Tidak memakai bento, card grid, atau ornamentasi berlebihan pada hero.

## Texture and Atmosphere

- Latar tidak boleh menjadi grid biru-ungu atau mesh default.
- Gunakan satu visual utama: foto, ilustrasi, atau pemandangan dengan hubungan nyata terhadap merek.
- Overlay gelap diperlukan untuk kontrast.
- Satu aksen hangat dapat dipakai pada judul atau CTA.

## Responsive Direction

- Pada tablet, teks tetap terpusat dan media latar tidak boleh memotong garis judul secara tidak sengaja.
- Pada ponsel, header menjadikan navigasi sekunder mudah ditemukan.
- Judul turun ke ukuran fluid dan CTA bertumpuk.
- Tidak ada horizontal overflow.
- Gambar latar harus memenuhi area tanpa mengganggu keterbacaan teks.

## Accessibility

- Teks putih atas latar visual memerlukan overlay dan pemeriksaan area terburuk.
- Teks normal tetap memenuhi kontras minimum 4.5:1.
- Komponen interaktif memenuhi fokus dan target sentuh minimum.
- Motion latar dan entrance harus mendukung setting prefers-reduced-motion.

## Deviations

- Screenshot hanya menampilkan satu viewport hero.
- Bagian footer, section, dan komponen setelah hero belum diketahui.
- Nilai hex di atas merupakan estimasi visual, bukan hasil pengukuran DOM.
- Gambar latar tidak dapat dipakai sebagai aset proyek; gunakan aset resmi atau foto yang memiliki izin.
