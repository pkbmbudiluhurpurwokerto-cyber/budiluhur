import { readFile } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { uploadPath } from "@/lib/uploads";
import { isStaff } from "@/lib/roles";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return new Response("Tidak punya akses.", { status: 401 });

  const { id } = await params;
  const doc = await prisma.document.findUnique({
    where: { id },
    include: { applicant: { select: { userId: true } } },
  });
  if (!doc) return new Response("Berkas tidak ditemukan.", { status: 404 });

  const allowed = isStaff(user.role) || doc.applicant.userId === user.id;
  if (!allowed) return new Response("Tidak punya akses.", { status: 403 });

  try {
    const file = await readFile(uploadPath(doc.storedName));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Disposition": `inline; filename="${encodeURIComponent(doc.originalName)}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Berkas tidak tersedia di penyimpanan.", { status: 410 });
  }
}
