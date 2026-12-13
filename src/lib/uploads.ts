import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_BYTES } from "./validation";

export function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR ?? "./data/uploads");
}

export async function saveUpload(file: File): Promise<{
  storedName: string;
  size: number;
  mimeType: string;
  originalName: string;
}> {
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) {
    throw new Error("Berkas harus PDF, JPG, atau PNG.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran berkas maksimal 2 MB.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const ext = file.type === "application/pdf" ? ".pdf" : file.type === "image/png" ? ".png" : ".jpg";
  const storedName = `${randomBytes(16).toString("hex")}${ext}`;
  await writeFile(path.join(dir, storedName), bytes);
  return {
    storedName,
    size: bytes.length,
    mimeType: file.type,
    originalName: file.name.slice(0, 150) || `berkas${ext}`,
  };
}

export function uploadPath(storedName: string): string {
  const safe = path.basename(storedName);
  return path.join(uploadDir(), safe);
}
