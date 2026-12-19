"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { canManage, canManageSystem } from "@/lib/roles";
import { firstErrors, PROGRAMS, statusChangeSchema } from "@/lib/validation";
import type { FormState } from "@/lib/form";
import { writeAudit } from "@/lib/audit";

export async function changeStatus(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return { message: "Tidak memiliki akses." };

  const applicantId = String(formData.get("applicantId") ?? "");
  const parsed = statusChangeSchema.safeParse({
    status: formData.get("status"),
    note: String(formData.get("note") ?? "").trim() || undefined,
  });
  if (!parsed.success) return { errors: firstErrors(parsed.error) };

  if (parsed.data.status === "needs_revision" && !parsed.data.note) {
    return { errors: { note: "Catatan perbaikan wajib diisi agar pendaftar mengetahui data atau berkas yang harus diperbaiki." } };
  }

  const applicant = await prisma.applicant.findUnique({ where: { id: applicantId } });
  if (!applicant) return { message: "Data pendaftar tidak ditemukan." };

  await prisma.$transaction([
    prisma.applicant.update({
      where: { id: applicant.id },
      data: { status: parsed.data.status },
    }),
    prisma.statusHistory.create({
      data: {
        applicantId: applicant.id,
        fromStatus: applicant.status,
        toStatus: parsed.data.status,
        note: parsed.data.note,
        changedById: user.id,
      },
    }),
  ]);

  await writeAudit(user.id, "applicant.status", "applicant", applicant.id, {
    from: applicant.status,
    to: parsed.data.status,
  });
  revalidatePath("/admin");
  revalidatePath(`/admin/pendaftar/${applicant.id}`);
  revalidatePath("/akun");
  revalidatePath("/akun/bukti");
  return { ok: true, message: "Status diperbarui." };
}

export async function savePeriod(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user || !canManageSystem(user.role)) return { message: "Tidak memiliki akses." };

  const name = String(formData.get("name") ?? "").trim();
  const opensAt = String(formData.get("opensAt") ?? "");
  const closesAt = String(formData.get("closesAt") ?? "");
  const isOpen = formData.get("isOpen") === "on";

  if (name.length < 3) return { errors: { name: "Nama periode minimal 3 karakter." } };
  const opens = new Date(opensAt);
  const closes = new Date(closesAt);
  if (Number.isNaN(opens.getTime()) || Number.isNaN(closes.getTime())) {
    return { message: "Tanggal periode tidak valid." };
  }
  if (closes <= opens) {
    return { message: "Tanggal tutup harus setelah tanggal buka." };
  }

  const periodId = String(formData.get("periodId") ?? "");

  const quotas = PROGRAMS.map((program) => ({
    program,
    quota: Math.max(0, Number(formData.get(`quota_${program}`) ?? 0) || 0),
  }));

  const period = periodId
    ? await prisma.admissionPeriod.update({
        where: { id: periodId },
        data: { name, opensAt: opens, closesAt: closes, isOpen },
      })
    : await prisma.admissionPeriod.create({
        data: { name, opensAt: opens, closesAt: closes, isOpen },
      });

  for (const q of quotas) {
    await prisma.admissionQuota.upsert({
      where: { periodId_program: { periodId: period.id, program: q.program } },
      update: { quota: q.quota },
      create: { periodId: period.id, program: q.program, quota: q.quota },
    });
  }

  await writeAudit(user.id, "period.save", "admission_period", period.id);
  revalidatePath("/admin");
  revalidatePath("/admin/pengaturan");
  revalidatePath("/ppdb");
  return { ok: true, message: "Pengaturan PPDB tersimpan." };
}

export async function toggleContactHandled(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !canManage(user.role)) return;

  const id = String(formData.get("id") ?? "");
  const handled = String(formData.get("handled") ?? "") === "true";
  if (!id) return;

  await prisma.contactMessage.update({
    where: { id },
    data: { handled: !handled },
  });

  await writeAudit(user.id, "contact.toggle", "contact_message", id, {
    handled: !handled,
  });
  revalidatePath("/admin/pesan");
}
