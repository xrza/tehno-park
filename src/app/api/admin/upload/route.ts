import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getUploadsDir } from "@/lib/db";
import { canAccess } from "@/lib/roles";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || (!canAccess(user.role, "news") && !canAccess(user.role, "spaces"))) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Допустимы только JPG, PNG или WebP" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Максимальный размер файла — 8 МБ" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(getUploadsDir(), filename);
  fs.writeFileSync(fullPath, buffer);

  return NextResponse.json({ url: `/api/uploads/${filename}` });
}
