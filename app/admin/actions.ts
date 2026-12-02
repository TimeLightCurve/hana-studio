"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import {
  authenticated,
  cookieName,
  matches,
  sessionSeconds,
  sessionToken,
} from "@/lib/auth";
import { directory, publish, schema } from "@/lib/store";

let failures = 0;
let resetAt = 0;
export async function login(_: string, form: FormData) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password)
    return "Set ADMIN_PASSWORD on the server to enable the editor.";
  if (Date.now() >= resetAt) {
    failures = 0;
    resetAt = Date.now() + 60000;
  }
  if (failures >= 10) return "Too many attempts. Try again in one minute.";
  if (!matches(String(form.get("password") || ""), password)) {
    failures++;
    return "That password didn’t match. Try again.";
  }
  failures = 0;
  (await cookies()).set(
    cookieName,
    sessionToken(Date.now() + sessionSeconds * 1000),
    {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: sessionSeconds,
    },
  );
  redirect("/admin");
}
export async function logout() {
  (await cookies()).delete(cookieName);
  redirect("/admin");
}

export async function saveContent(revision: string, draft: unknown) {
  if (!(await authenticated()))
    return { error: "Your session expired. Sign in again to publish." };
  const parsed = schema.safeParse(draft);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.path.join(" → ") + ": " + issue.message };
  }
  const next = await publish(revision, parsed.data);
  if (!next)
    return {
      error:
        "Another editor published changes. Reload to review the latest version.",
    };
  revalidatePath("/");
  revalidatePath("/work/[slug]", "page");
  return { revision: next };
}

export async function uploadImage(form: FormData) {
  if (!(await authenticated()))
    return { error: "Sign in again before uploading." };
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > 8 * 1024 * 1024)
    return { error: "Choose an image under 8 MB." };
  const buffer = Buffer.from(await file.arrayBuffer());
  let output: Buffer;
  try {
    const photo = sharp(buffer, { limitInputPixels: 40000000 });
    const info = await photo.metadata();
    if (!["jpeg", "png", "webp"].includes(info.format || ""))
      return { error: "Choose a JPEG, PNG, or WebP image." };
    output = await photo
      .rotate()
      .resize({
        width: 1800,
        height: 1800,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    return { error: "This image could not be opened. Choose another file." };
  }
  const name = randomUUID() + ".webp";
  await mkdir(path.join(directory, "uploads"), { recursive: true });
  await writeFile(path.join(directory, "uploads", name), output);
  return { url: "/media/" + name };
}
