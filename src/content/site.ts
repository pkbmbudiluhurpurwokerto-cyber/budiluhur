export const school = {
  name: "PKBM Budi Luhur Purwokerto",
  shortName: "Budi Luhur",
  unit: "Budi Luhur Boarding School / Pondok Pesantren Baitul Mahmud",
  address:
    "Jl. Depok RT 004/001, Desa Pekaja, Kecamatan Kalibagor, Kabupaten Banyumas, Jawa Tengah 53191",
  email: "pkbmbudiluhurpurwokerto@gmail.com",
  phone: "0281-6541021",
  npsn: "P9998036",
  accreditation: "C",
  status: "Swasta",
  foundation: "Yayasan Haji Muhammad Mahmud",
  mapUrl: "https://www.google.com/maps?q=-7.4705,109.2825",
  officialProfileUrl:
    "https://sekolah.data.kemendikdasmen.go.id/profil-sekolah/893100E8-52FF-4512-A998-8B8E5D63C610",
  tagline:
    "Unggul dalam prestasi selaras dengan budi pekerti yang luhur.",
  description:
    "Wadah pembinaan bagi anak-anak Muslim untuk mempelajari, memahami, dan menghafal Al-Qur'an dan Al-Hadis melalui sistem asrama, dipadukan dengan program PKBM.",
  vision:
    "Unggul dalam prestasi selaras dengan budi pekerti yang luhur",
  missions: [
    "Mewujudkan generasi penerus bangsa yang profesional dan religius serta sukses dunia dan akhirat.",
    "Memberi pelayanan dan membantu masyarakat dalam bidang pendidikan serta pemahaman agama Islam.",
    "Menyelenggarakan pendidikan yang sistematis, terarah, dan profesional.",
    "Membina dan melatih kemampuan membaca, menghafal, memahami, serta mengamalkan Al-Qur'an dengan baik dan benar.",
  ],
  stats: {
    students: 181,
    maleStudents: 94,
    femaleStudents: 87,
    teachers: 12,
    groups: 15,
    classrooms: 9,
    library: 1,
    landArea: 584,
  },
};

// Kontak panitia PPDB. Nomor WhatsApp disimpan dalam format internasional tanpa tanda baca.
export const ppdbContacts = [
  { label: "Panitia PPDB 1", wa: "62895359785655", waDisplay: "+62 895-3597-85655" },
  { label: "Panitia PPDB 2", wa: "6281380466479", waDisplay: "+62 813-8046-6479" },
];

export const socialLinks = {
  instagram: "https://www.instagram.com/budiluhur_boardingschool/",
  instagramHandle: "@budiluhur_boardingschool",
  youtube: "https://www.youtube.com/channel/UCtb94AXWkkQ4A-yiIvf4u7Q",
};

export const programs = [
  {
    code: "PAUD",
    title: "PAUD",
    age: "Usia 3–6 tahun",
    summary:
      "Pendidikan anak usia dini melalui bermain sambil belajar untuk pengembangan karakter dan keterampilan dasar.",
    points: ["Belajar sambil bermain", "Pengembangan karakter", "Keterampilan dasar"],
  },
  {
    code: "TK A",
    title: "TK A",
    age: "Usia 4–5 tahun",
    summary:
      "Pengenalan angka, huruf, dan keterampilan sosial dengan metode yang menyenangkan.",
    points: ["Pengenalan angka dan huruf", "Keterampilan sosial", "Pembiasaan ibadah"],
  },
  {
    code: "TK B",
    title: "TK B",
    age: "Usia 5–6 tahun",
    summary:
      "Persiapan memasuki SD melalui pengembangan membaca, menulis, dan berhitung.",
    points: ["Persiapan kelas 1", "Membaca dan menulis", "Berhitung"],
  },
  {
    code: "Paket A",
    title: "Paket A",
    age: "Setara SD",
    summary:
      "Pendidikan kesetaraan setara SD untuk anak usia 7–12 tahun yang belum menyelesaikan pendidikan formal.",
    points: ["Dasar membaca, menulis, dan berhitung", "Ijazah kesetaraan", "Pembinaan tahfidz"],
  },
  {
    code: "Paket B",
    title: "Paket B",
    age: "Setara SMP",
    summary:
      "Pendidikan kesetaraan setara SMP untuk siswa berusia 12–15 tahun yang tidak dapat melanjutkan pendidikan formal.",
    points: ["Materi sains, sosial, dan bahasa", "Ijazah kesetaraan", "Pembinaan karakter"],
  },
  {
    code: "Paket C",
    title: "Paket C",
    age: "Setara SMA",
    summary:
      "Pendidikan kesetaraan setara SMA untuk peserta usia 15 tahun ke atas yang ingin menyelesaikan pendidikan menengah.",
    points: ["Persiapan melanjutkan pendidikan", "Keterampilan untuk dunia kerja", "Ijazah kesetaraan"],
  },
];

export const advantages = [
  {
    title: "Ijazah resmi PKBM",
    text: "Lulusan mendapat ijazah kesetaraan yang diakui, di samping ijazah mubaligh/mubalighot.",
  },
  {
    title: "Hafalan Al-Qur'an dan Hadis",
    text: "Setoran harian bersama ustadz, dengan catatan kemajuan yang dapat dipantau wali.",
  },
  {
    title: "Asrama terpadu",
    text: "Pembina asrama mendampingi jadwal harian, ibadah, dan belajar malam.",
  },
  {
    title: "Biaya terjangkau",
    text: "Dikelola yayasan, dengan keringanan bagi keluarga yang membutuhkan.",
  },
];

export const facilities = [
  "Masjid",
  "Asrama putri",
  "Perpustakaan",
  "Ruang kelas",
  "Lapangan upacara",
  "Ruang guru",
];

export const admissionSteps = [
  { title: "Buat akun", text: "Daftar dengan email dan kata sandi, lalu isi formulir pendaftaran." },
  { title: "Unggah berkas", text: "Unggah KK, akta lahir, ijazah/rapor, pas foto, dan KTP wali." },
  { title: "Verifikasi", text: "Admin TU memeriksa kelengkapan berkas dan menghubungi wali." },
  { title: "Tes baca & wawancara", text: "Tes baca Al-Qur'an dan wawancara bersama wali." },
  { title: "Pengumuman", text: "Hasil kelulusan diumumkan di akun pendaftar." },
  { title: "Daftar ulang", text: "Unggah bukti transfer, lalu terima NIS dan kartu siswa." },
];

export const admissionRequirements = [
  "Salinan Kartu Keluarga (KK)",
  "Salinan akta kelahiran",
  "Ijazah atau rapor terakhir",
  "Pas foto ukuran 3x4",
  "KTP wali / orang tua",
  "Surat pindah (bila pindahan)",
  "Bukti transfer biaya pendaftaran",
];

export const faqs = [
  {
    q: "Apa itu PKBM Budi Luhur?",
    a: "PKBM Budi Luhur merupakan lembaga pendidikan kesetaraan yang memadukan pembelajaran umum dengan pembinaan tahfidz Al-Qur'an dan Al-Hadis melalui Budi Luhur Boarding School / Pondok Pesantren Baitul Mahmud.",
  },
  {
    q: "Apakah lulusan PKBM mendapat ijazah resmi?",
    a: "Ya. PKBM Budi Luhur Purwokerto menerbitkan ijazah kesetaraan Paket A, B, dan C yang diakui negara, di samping ijazah mubaligh/mubalighot.",
  },
  {
    q: "Apakah siswa wajib mondok?",
    a: "Tidak wajib. Saat mendaftar, wali dapat memilih asrama atau non-asrama. Pembinaan tahfidz tetap diberikan untuk keduanya.",
  },
  {
    q: "Berapa usia minimal pendaftar?",
    a: "PAUD mulai usia 3 tahun, TK A usia 4 tahun, TK B usia 5 tahun. Paket A sampai C terbuka untuk semua usia sesuai jenjang.",
  },
  {
    q: "Bagaimana cara mengetahui hasil seleksi?",
    a: "Hasil seleksi tampil di akun pendaftar dan dihubungi admin melalui WhatsApp pada nomor wali.",
  },
  {
    q: "Berkas apa saja yang disiapkan?",
    a: "KK, akta lahir, ijazah atau rapor terakhir, pas foto, dan KTP wali. Surat pindah hanya bila pindahan dari sekolah lain.",
  },
  {
    q: "Apakah ada keringanan biaya?",
    a: "Ada. Wali dapat menyampaikan permohonan keringanan kepada admin TU saat verifikasi berkas.",
  },
  {
    q: "Apa akreditasi PKBM Budi Luhur?",
    a: "Profil Kemendikdasmen mencantumkan akreditasi C dan status sekolah swasta.",
  },
  {
    q: "Berapa NPSN lembaga ini?",
    a: "NPSN PKBM Budi Luhur adalah P9998036.",
  },
];
