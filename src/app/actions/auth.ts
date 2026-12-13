"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { firstErrors, loginSchema, registerSchema } from "@/lib/validation";
import type { FormState } from "@/lib/form";
import { getAdmissionStatus } from "@/lib/admission";

export async function registerAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: String(formData.get("email") ?? "").toLowerCase(),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) {
    return { errors: firstErrors(parsed.error), values: { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? "") } };
  }
  if (formData.get("consent") !== "on") {
    return { errors: { consent: "Persetujuan pemrosesan data wajib dicentang." } };
  }

  const admission = await getAdmissionStatus();
  if (!admission.open) {
    return { message: "Pendaftaran sedang ditutup. Hubungi admin sekolah." };
  }

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) {
    return { errors: { email: "Email sudah terdaftar. Silakan masuk." } };
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: "pendaftar",
      applicant: {
        create: {
          periodId: admission.period?.id,
          email: parsed.data.email,
        },
      },
    },
  });

  await prisma.consent.create({
    data: { userId: user.id, purpose: "ppdb_data", version: "v1" },
  });
  if (formData.get("wa_consent") === "on") {
    await prisma.consent.create({
      data: { userId: user.id, purpose: "whatsapp_notification", version: "v1" },
    });
  }

  await createSession(user.id);
  redirect("/akun");
}

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").toLowerCase(),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { errors: firstErrors(parsed.error) };
  }
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return { message: "Email atau kata sandi salah." };
  }
  await createSession(user.id);
  redirect(user.role === "pendaftar" ? "/akun" : "/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
