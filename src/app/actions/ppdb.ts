"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { applicantSchema, DOCUMENT_KINDS, firstErrors } from "@/lib/validation";
import { EMPTY_FPD, fpdSchema, parseFpd } from "@/lib/fpd";
import type { FormState } from "@/lib/form";
import { isEditable } from "@/lib/status";
import { saveUpload } from "@/lib/uploads";
import { writeAudit } from "@/lib/audit";
import { getAdmissionStatus } from "@/lib/admission";

async function currentApplicant() {
  const user = await getCurrentUser();
  if (!user || user.role !== "pendaftar" || !user.applicantId) return null;
  const applicant = await prisma.applicant.findUnique({
    where: { id: user.applicantId },
  });
  if (!applicant) return null;
  return { user, applicant };
}

export async function saveApplicant(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const ctx = await currentApplicant();
  if (!ctx) return { message: "Sesi berakhir. Silakan masuk kembali." };
  if (!isEditable(ctx.applicant.status)) {
    return { message: "Formulir tidak dapat diubah pada status ini." };
  }

  const raw = Object.fromEntries(
    [
      "fullName",
      "nik",
      "nisn",
      "birthPlace",
      "birthDate",
      "gender",
      "address",
      "waNumber",
      "email",
      "fatherName",
      "motherName",
      "guardianName",
      "program",
      "previousSchool",
      "boarding",
      "uniformSize",
      "specialNeeds",
    ].map((key) => [key, String(formData.get(key) ?? "").trim()]),
  );

  const parsed = applicantSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      errors: firstErrors(parsed.error),
      values: raw,
      message: "Periksa kembali kolom wajib yang belum lengkap atau salah format.",
    };
  }

  let fpdParsed = EMPTY_FPD;
  const rawFpdJson = formData.get("fpdJson");
  if (typeof rawFpdJson === "string" && rawFpdJson.length > 0) {
    try {
      const json = JSON.parse(rawFpdJson);
      const checked = fpdSchema.safeParse({ ...EMPTY_FPD, ...(json ?? {}) });
      if (!checked.success) {
        return {
          errors: firstErrors(checked.error),
          values: raw,
          message: "Sebagian data tambahan Dapodik F-PD belum valid. Periksa kembali isian.",
        };
      }
      fpdParsed = checked.data;
    } catch {
      return {
        values: raw,
        message: "Format data formulir F-PD tidak valid. Coba simpan ulang.",
      };
    }
  } else {
    fpdParsed = parseFpd(ctx.applicant.fpdData);
  }

  const data = parsed.data;
  await prisma.applicant.update({
    where: { id: ctx.applicant.id },
    data: {
      fullName: data.fullName,
      nik: data.nik ?? null,
      nisn: data.nisn ?? null,
      birthPlace: data.birthPlace,
      birthDate: new Date(data.birthDate),
      gender: data.gender,
      address: data.address,
      waNumber: data.waNumber ?? null,
      email: data.email,
      fatherName: data.fatherName,
      motherName: data.motherName,
      guardianName: data.guardianName ?? null,
      program: data.program,
      previousSchool: data.previousSchool ?? null,
      boarding: data.boarding === "ya",
      uniformSize: data.uniformSize ?? null,
      specialNeeds: data.specialNeeds ?? null,
      fpdData: JSON.stringify(fpdParsed),
    },
  });

  await writeAudit(ctx.user.id, "applicant.update", "applicant", ctx.applicant.id);
  revalidatePath("/akun");
  revalidatePath("/admin");
  revalidatePath(`/admin/pendaftar/${ctx.applicant.id}`);
  return { ok: true, message: "Seluruh data formulir F-PD berhasil disimpan." };
}

export async function submitApplication(
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  const ctx = await currentApplicant();
  if (!ctx) return { message: "Sesi berakhir. Silakan masuk kembali." };
  if (!isEditable(ctx.applicant.status)) {
    return { message: "Pendaftaran sudah dikirim." };
  }

  const admission = await getAdmissionStatus();
  if (!admission.open) {
    return { message: "Periode pendaftaran sudah ditutup. Hubungi admin sekolah." };
  }

  const quota = admission.quotas.find((q) => q.program === ctx.applicant.program);
  if (quota?.full) {
    return { message: `Kuota program ${quota.program} sudah penuh. Hubungi admin.` };
  }

  const required = [
    "fullName",
    "birthPlace",
    "birthDate",
    "gender",
    "address",
    "email",
    "fatherName",
    "motherName",
    "program",
  ] as const;
  const missing = required.filter((field) => !ctx.applicant[field]);
  if (missing.length > 0) {
    return { message: "Lengkapi dulu data diri dan data orang tua, lalu tekan Simpan." };
  }

  const fpd = parseFpd(ctx.applicant.fpdData);
  if (!fpd.dataTruthConfirmed) {
    return {
      message:
        "Centang pernyataan kebenaran data di Langkah 7 (Data Periodik) lalu simpan formulir sebelum mengirim.",
    };
  }

  const docs = await prisma.document.findMany({
    where: { applicantId: ctx.applicant.id },
    select: { kind: true },
  });
  const kinds = new Set(docs.map((d) => d.kind));
  if (!kinds.has("kk") || !kinds.has("akta")) {
    return { message: "Unggah Kartu Keluarga dan akta lahir sebelum mengirim." };
  }

  const year = new Date().getFullYear();
  const registrationNo = ctx.applicant.registrationNo ??
    `BL-${year}-${String((await prisma.applicant.count({ where: { registrationNo: { not: null } } })) + 1).padStart(4, "0")}`;

  await prisma.$transaction([
    prisma.applicant.update({
      where: { id: ctx.applicant.id },
      data: { status: "submitted", submittedAt: new Date(), registrationNo },
    }),
    prisma.statusHistory.create({
      data: {
        applicantId: ctx.applicant.id,
        fromStatus: ctx.applicant.status,
        toStatus: "submitted",
        note: "Dikirim oleh pendaftar (Formulir Dapodik F-PD).",
        changedById: ctx.user.id,
      },
    }),
  ]);

  await writeAudit(ctx.user.id, "applicant.submit", "applicant", ctx.applicant.id, {
    registrationNo,
  });
  revalidatePath("/akun");
  revalidatePath("/admin");
  revalidatePath(`/admin/pendaftar/${ctx.applicant.id}`);
  return {
    ok: true,
    message: `Pendaftaran terkirim. Nomor pendaftaran: ${registrationNo}.`,
  };
}

export async function uploadDocument(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const ctx = await currentApplicant();
  if (!ctx) return { message: "Sesi berakhir. Silakan masuk kembali." };
  if (!isEditable(ctx.applicant.status)) {
    return { message: "Berkas tidak dapat diubah pada status ini." };
  }

  const kind = String(formData.get("kind") ?? "");
  if (!DOCUMENT_KINDS.some((k) => k.value === kind)) {
    return { errors: { kind: "Pilih jenis berkas." } };
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { errors: { file: "Pilih berkas yang akan diunggah." } };
  }

  try {
    const saved = await saveUpload(file);
    await prisma.document.create({
      data: {
        applicantId: ctx.applicant.id,
        kind,
        originalName: saved.originalName,
        storedName: saved.storedName,
        mimeType: saved.mimeType,
        size: saved.size,
        uploadedById: ctx.user.id,
      },
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Gagal mengunggah berkas." };
  }

  await writeAudit(ctx.user.id, "document.upload", "applicant", ctx.applicant.id, { kind });
  revalidatePath("/akun");
  return { ok: true, message: "Berkas terunggah." };
}

export async function deleteDocument(formData: FormData): Promise<void> {
  const ctx = await currentApplicant();
  if (!ctx || !isEditable(ctx.applicant.status)) return;
  const id = String(formData.get("id") ?? "");
  const doc = await prisma.document.findFirst({
    where: { id, applicantId: ctx.applicant.id },
  });
  if (!doc) return;
  await prisma.document.delete({ where: { id: doc.id } });
  await writeAudit(ctx.user.id, "document.delete", "document", doc.id);
  revalidatePath("/akun");
}
