"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { requireAdmin } from "@/lib/auth/session";
import { convertToWebp, detectImageKind } from "@/lib/uploads/images";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "events");

export type EventUploadResult =
  | { ok: true; path: string }
  | { ok: false; error: string };

export async function uploadEventImage(
  formData: FormData,
): Promise<EventUploadResult> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose an image to upload." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Images must be 15 MB or smaller." };
  }

  const input = Buffer.from(await file.arrayBuffer());
  const kind = detectImageKind(input);
  if (!kind) {
    return {
      ok: false,
      error: "Only JPG, PNG, WebP, AVIF and SVG images are allowed.",
    };
  }

  let output: Buffer;
  try {
    output = await convertToWebp(input, kind);
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "This image could not be processed.",
    };
  }

  const fileName = `${randomUUID()}.webp`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, fileName), output);

  return { ok: true, path: `/uploads/events/${fileName}` };
}

