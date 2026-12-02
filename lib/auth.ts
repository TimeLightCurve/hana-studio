import "server-only";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
export const cookieName = "hana_editor";
export const sessionSeconds = 8 * 60 * 60;

export function matches(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
export function sessionToken(expires: number) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("Admin password is missing");
  const signature = createHmac("sha256", password)
    .update("editor:" + expires)
    .digest("base64url");
  return expires + "." + signature;
}
export async function authenticated() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const expires = Number(token.split(".")[0]);
  return (
    Number.isSafeInteger(expires) &&
    expires > Date.now() &&
    matches(token, sessionToken(expires))
  );
}
