import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden } from "@/lib/admin";

const schema = z.object({
  title: z.string().min(2).optional(),
  text: z.string().optional(),
  linkUrl: z.string().nullable().optional(),
  linkLabel: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz" }, { status: 400 });
  const d = parsed.data;

  if (d.isActive === true) {
    await prisma.popupAd.updateMany({ where: { id: { not: id } }, data: { isActive: false } });
  }
  const data: Record<string, unknown> = {};
  for (const k of ["title", "text", "linkLabel", "isActive"] as const) {
    if (d[k] !== undefined) data[k] = d[k];
  }
  if (d.linkUrl !== undefined) data.linkUrl = d.linkUrl || null;

  await prisma.popupAd.update({ where: { id }, data });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden();
  const { id } = await params;
  await prisma.popupAd.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
