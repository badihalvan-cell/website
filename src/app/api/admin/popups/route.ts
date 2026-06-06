import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden } from "@/lib/admin";

const schema = z.object({
  title: z.string().min(2),
  text: z.string().default(""),
  imageUrl: z.string().nullable().optional(),
  linkUrl: z.string().nullable().optional(),
  linkLabel: z.string().default("Keşfet"),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  if (!(await requireAdmin())) return forbidden();
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const d = parsed.data;
  // only one active popup at a time — deactivate others if this is active
  if (d.isActive) {
    await prisma.popupAd.updateMany({ data: { isActive: false } });
  }
  const popup = await prisma.popupAd.create({
    data: {
      title: d.title,
      text: d.text,
      imageUrl: d.imageUrl || null,
      linkUrl: d.linkUrl || null,
      linkLabel: d.linkLabel,
      isActive: d.isActive,
    },
  });
  return NextResponse.json({ ok: true, id: popup.id });
}
