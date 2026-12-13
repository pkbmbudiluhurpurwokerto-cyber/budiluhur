import { z } from "zod";

export const PROGRAMS = ["PAUD", "TK A", "TK B", "Paket A", "Paket B", "Paket C"] as const;
export type Program = (typeof PROGRAMS)[number];

export const DOCUMENT_KINDS = [
  { value: "kk", label: "Kartu Keluarga (KK)" },
  { value: "akta", label: "Akta Lahir" },
  { value: "ijazah", label: "Ijazah / rapor terakhir" },
  { value: "foto", label: "Pas foto" },
  { value: "ktp_wali", label: "KTP wali / orang tua" },
  { value: "surat_pindah", label: "Surat pindah (bila ada)" },
  { value: "bukti_transfer", label: "Bukti transfer pendaftaran" },
] as const;

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter.`)
    .optional()
    .transform((v) => (v === "" ? undefined : v));

const phone = z
  .string()
  .trim()
  .min(9, "Nomor WA minimal 9 angka.")
  .max(20, "Nomor WA terlalu panjang.")
  .regex(/^[0-9+\s-]+$/, "Nomor WA hanya boleh angka, spasi, + atau -.")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const applicantSchema = z.object({
  fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter.").max(120),
  nik: optionalText(16),
  nisn: optionalText(10),
  birthPlace: z.string().trim().min(2, "Tempat lahir wajib diisi.").max(80),
  birthDate: z
    .string()
    .trim()
    .min(1, "Tanggal lahir wajib diisi.")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), "Tanggal lahir tidak valid.")
    .refine((v) => new Date(v) < new Date(), "Tanggal lahir harus di masa lalu."),
  gender: z.enum(["L", "P"], { message: "Pilih jenis kelamin." }),
  address: z.string().trim().min(10, "Alamat minimal 10 karakter.").max(500),
  waNumber: phone,
  email: z.string().trim().email("Format email tidak valid.").max(120),
  fatherName: z.string().trim().min(2, "Nama ayah wajib diisi.").max(120),
  motherName: z.string().trim().min(2, "Nama ibu wajib diisi.").max(120),
  guardianName: optionalText(120),
  program: z.enum(PROGRAMS, { message: "Pilih program." }),
  previousSchool: optionalText(150),
  boarding: z.enum(["ya", "tidak"]).default("ya"),
  uniformSize: optionalText(20),
  specialNeeds: optionalText(300),
});

export type ApplicantInput = z.infer<typeof applicantSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
    email: z.string().trim().email("Format email tidak valid.").max(120),
    password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(72),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Kata sandi dan ulangi kata sandi tidak sama.",
    path: ["confirm"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi.").max(120),
  email: z.string().trim().email("Format email tidak valid.").max(120),
  phone: phone,
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(2000),
  company: z.string().max(0).optional(), // honeypot
});

export const statusChangeSchema = z.object({
  status: z.enum([
    "submitted",
    "in_review",
    "needs_revision",
    "verified",
    "test_scheduled",
    "accepted",
    "waitlisted",
    "rejected",
    "re_registration",
    "enrolled",
    "withdrawn",
  ]),
  note: z.string().trim().max(500).optional(),
});

export function firstErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
