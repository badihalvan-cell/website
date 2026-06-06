import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden } from "@/lib/admin";

const schema = z.object({
  status: z.enum(["PENDING", "PAID", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  trackingNumber: z.string().nullable().optional(),
  carrier: z.string().nullable().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const d = parsed.data;
  const data: Record<string, unknown> = {};
  if (d.status !== undefined) data.status = d.status;
  if (d.trackingNumber !== undefined) data.trackingNumber = d.trackingNumber || null;
  if (d.carrier !== undefined) data.carrier = d.carrier || null;

  await prisma.order.update({ where: { id }, data });
  return NextResponse.json({ ok: true });
}
