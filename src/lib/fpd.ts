import { z } from "zod";

export const RELIGIONS = [
  "Islam",
  "Kristen",
  "Katolik",
  "Hindu",
  "Buddha",
  "Khonghucu",
  "Kepercayaan kepada Tuhan YME",
] as const;

export const SPECIAL_NEEDS_OPTIONS = [
  "Tidak ada",
  "Netra",
  "Rungu",
  "Grahita ringan",
  "Grahita sedang",
  "Daksa ringan",
  "Daksa sedang",
  "Laras",
  "Wicara",
  "Tuna ganda",
  "Hiperaktif",
  "Cerdas istimewa",
  "Bakat istimewa",
  "Kesulitan belajar",
  "Indigo",
  "Down syndrome",
  "Autis",
] as const;

export const LIVING_TYPES = [
  "Bersama orang tua",
  "Wali",
  "Kost",
  "Asrama",
  "Panti asuhan",
  "Pesantren",
  "Lainnya",
] as const;

export const TRANSPORT_OPTIONS = [
  "Jalan kaki",
  "Kendaraan pribadi",
  "Kendaraan umum / angkot",
  "Jemputan sekolah",
  "Sepeda",
  "Sepeda motor",
  "Ojek",
  "Lainnya",
] as const;

export const EDUCATION_OPTIONS = [
  "Tidak sekolah",
  "Putus SD",
  "SD / sederajat",
  "SMP / sederajat",
  "SMA / sederajat",
  "D1",
  "D2",
  "D3",
  "D4 / S1",
  "S2",
  "S3",
] as const;

export const JOB_OPTIONS = [
  "Tidak bekerja",
  "Nelayan",
  "Petani",
  "Peternak",
  "PNS / TNI / Polri",
  "Karyawan Swasta",
  "Pedagang Kecil",
  "Pedagang Besar",
  "Wiraswasta",
  "Wirausaha",
  "Buruh",
  "Pensiunan",
  "Tenaga Kerja Indonesia",
  "Karyawan BUMN",
  "Tidak dapat diterapkan",
  "Sudah meninggal",
  "Lainnya",
] as const;

export const INCOME_OPTIONS = [
  "Tidak Berpenghasilan",
  "< Rp500.000",
  "Rp500.000 – Rp999.999",
  "Rp1.000.000 – Rp1.999.999",
  "Rp2.000.000 – Rp4.999.999",
  "Rp5.000.000 – Rp20.000.000",
  "> Rp20.000.000",
] as const;

export const ACHIEVEMENT_TYPES = [
  "Sains",
  "Seni",
  "Olahraga",
  "Keagamaan / Tahfidz",
  "Lainnya",
] as const;

export const ACHIEVEMENT_LEVELS = [
  "Sekolah",
  "Kecamatan",
  "Kabupaten / Kota",
  "Provinsi",
  "Nasional",
  "Internasional",
] as const;

export const SCHOLARSHIP_TYPES = [
  "Anak berprestasi",
  "Anak miskin / KIP",
  "Pendidikan",
  "Unggulan",
  "Yayasan / Pondok",
  "Lainnya",
] as const;

export const UNIFORM_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;

export const PIP_REASONS = [
  "Pemegang PKH/KPS/KKS",
  "Penerima BSM 2014",
  "Yatim piatu / panti asuhan / panti sosial",
  "Dampak bencana alam",
  "Pernah drop out",
  "Siswa miskin / rentan miskin",
  "Daerah konflik",
  "Keluarga terpidana",
  "Kelainan fisik",
] as const;

export const KIP_REJECT_REASONS = [
  "Dilarang pemda karena menerima bantuan serupa",
  "Menolak",
  "Sudah mampu",
] as const;

export const achievementSchema = z.object({
  type: z.string().trim().max(60).default(""),
  level: z.string().trim().max(60).default(""),
  name: z.string().trim().max(160).default(""),
  year: z.string().trim().max(4).default(""),
  organizer: z.string().trim().max(160).default(""),
});

export const scholarshipSchema = z.object({
  type: z.string().trim().max(60).default(""),
  source: z.string().trim().max(160).default(""),
  startYear: z.string().trim().max(4).default(""),
  endYear: z.string().trim().max(4).default(""),
});

const s = (max: number) => z.string().trim().max(max).default("");

export const fpdSchema = z.object({
  // Header registrasi
  tingkat: s(30),

  // Identitas tambahan peserta didik (F-PD c-j)
  aktaRegNo: s(60),
  religion: s(40),
  ijazahNo: s(60),
  skhunNo: s(60),
  unNo: s(60),
  previousSchoolNpsn: s(16),

  // Alamat terstruktur & transportasi (F-PD g-o)
  dusun: s(80),
  rt: s(6),
  rw: s(6),
  village: s(80),
  postalCode: s(10),
  district: s(80),
  city: s(80),
  province: s(80),
  livingType: s(60),
  transport: s(60),
  homePhone: s(24),
  latitude: s(30),
  longitude: s(30),

  // Bantuan sosial & PIP/KIP (F-PD p-q)
  kksNo: s(40),
  isKpsRecipient: z.enum(["ya", "tidak"]).default("tidak"),
  kpsNo: s(40),
  isPipEligible: z.enum(["ya", "tidak"]).default("tidak"),
  pipReason: s(120),
  isKipRecipient: z.enum(["ya", "tidak"]).default("tidak"),
  kipNo: s(40),
  kipName: s(120),
  kipRejectReason: s(120),

  // Ayah kandung (F-PD r)
  fatherBirthYear: s(4),
  fatherSpecialNeeds: s(60),
  fatherJob: s(60),
  fatherEducation: s(40),
  fatherIncome: s(60),

  // Ibu kandung (F-PD s)
  motherBirthYear: s(4),
  motherSpecialNeeds: s(60),
  motherJob: s(60),
  motherEducation: s(40),
  motherIncome: s(60),

  // Wali (F-PD t)
  guardianBirthYear: s(4),
  guardianJob: s(60),
  guardianEducation: s(40),
  guardianIncome: s(60),

  // Data periodik (F-PD u-y)
  heightCm: s(6),
  weightKg: s(6),
  distanceType: z.enum(["kurang_1km", "lebih_1km"]).default("kurang_1km"),
  distanceKm: s(8),
  travelTimeType: z.enum(["kurang_60m", "lebih_60m"]).default("kurang_60m"),
  travelTimeMin: s(8),
  siblingsCount: s(4),

  // Prestasi (F-PD z) & Beasiswa (F-PD aa)
  achievements: z.array(achievementSchema).max(6).default([]),
  scholarships: z.array(scholarshipSchema).max(6).default([]),

  // Pernyataan kebenaran data
  dataTruthConfirmed: z.boolean().default(false),
});

export type AchievementItem = z.infer<typeof achievementSchema>;
export type ScholarshipItem = z.infer<typeof scholarshipSchema>;
export type FpdData = z.infer<typeof fpdSchema>;

export const EMPTY_FPD: FpdData = {
  tingkat: "",
  aktaRegNo: "",
  religion: "Islam",
  ijazahNo: "",
  skhunNo: "",
  unNo: "",
  previousSchoolNpsn: "",
  dusun: "",
  rt: "",
  rw: "",
  village: "",
  postalCode: "",
  district: "",
  city: "",
  province: "",
  livingType: "Bersama orang tua",
  transport: "Sepeda motor",
  homePhone: "",
  latitude: "",
  longitude: "",
  kksNo: "",
  isKpsRecipient: "tidak",
  kpsNo: "",
  isPipEligible: "tidak",
  pipReason: "",
  isKipRecipient: "tidak",
  kipNo: "",
  kipName: "",
  kipRejectReason: "",
  fatherBirthYear: "",
  fatherSpecialNeeds: "Tidak ada",
  fatherJob: "",
  fatherEducation: "",
  fatherIncome: "",
  motherBirthYear: "",
  motherSpecialNeeds: "Tidak ada",
  motherJob: "",
  motherEducation: "",
  motherIncome: "",
  guardianBirthYear: "",
  guardianJob: "",
  guardianEducation: "",
  guardianIncome: "",
  heightCm: "",
  weightKg: "",
  distanceType: "kurang_1km",
  distanceKm: "",
  travelTimeType: "kurang_60m",
  travelTimeMin: "",
  siblingsCount: "",
  achievements: [],
  scholarships: [],
  dataTruthConfirmed: false,
};

export function parseFpd(raw: string | null | undefined): FpdData {
  if (!raw) return { ...EMPTY_FPD };
  try {
    const parsed = JSON.parse(raw);
    const result = fpdSchema.safeParse({ ...EMPTY_FPD, ...(parsed ?? {}) });
    if (result.success) return result.data;
  } catch {
    // Fallback to empty defaults if stored JSON is malformed
  }
  return { ...EMPTY_FPD };
}

export function getFpdCompletion(
  base: {
    fullName?: string | null;
    gender?: string | null;
    nik?: string | null;
    birthPlace?: string | null;
    birthDate?: Date | string | null;
    address?: string | null;
    waNumber?: string | null;
    email?: string | null;
    fatherName?: string | null;
    motherName?: string | null;
    program?: string | null;
  },
  fpd: FpdData,
): { filled: number; total: number; percent: number } {
  const checks = [
    Boolean(base.program),
    Boolean(base.fullName),
    Boolean(base.gender),
    Boolean(base.nik),
    Boolean(base.birthPlace),
    Boolean(base.birthDate),
    Boolean(fpd.religion),
    Boolean(base.address),
    Boolean(fpd.village),
    Boolean(fpd.district),
    Boolean(fpd.city),
    Boolean(base.waNumber),
    Boolean(base.email),
    Boolean(base.fatherName),
    Boolean(fpd.fatherJob),
    Boolean(base.motherName),
    Boolean(fpd.motherJob),
    Boolean(fpd.heightCm && fpd.weightKg),
    Boolean(fpd.dataTruthConfirmed),
  ];
  const filled = checks.filter(Boolean).length;
  const total = checks.length;
  return { filled, total, percent: Math.round((filled / total) * 100) };
}
