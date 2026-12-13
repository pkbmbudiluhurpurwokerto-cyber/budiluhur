"use server";

import { prisma } from "@/lib/prisma";
import { contactSchema, firstErrors } from "@/lib/validation";
import type { FormState } from "@/lib/form";

export async function sendContactMessage(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: String(formData.get("phone") ?? "").trim() || undefined,
    message: formData.get("message"),
    company: formData.get("company") ?? "",
  });
  if (!parsed.success) {
    return { errors: firstErrors(parsed.error) };
  }
  if (parsed.data.company) {
    return { ok: true, message: "Pesan terkirim. Terima kasih." };
  }

  await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? null,
      message: parsed.data.message,
    },
  });

  return { ok: true, message: "Pesan terkirim. Admin akan menghubungi Anda." };
}
