import { NextResponse } from "next/server";
import { getSession } from "./auth";

/** Returns the session if the user is an admin, otherwise null. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export function forbidden() {
  return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
