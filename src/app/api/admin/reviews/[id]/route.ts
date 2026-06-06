import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden } from "@/lib/admin";

const schema = z.object({ isApproved: z.boolean() });

async function recomputeRating(productId: string) {
  const approved = await prisma.review.findMany({
    where: { productId, isApproved: true },
    select: { rating: true },
  });
  const count = approved.length;
  const avg = count ? approved.reduce((s, r) => s + r.rating, 0) / count : 0;
  await prisma.product.update({
    where: { id: productId },
    data: { ratingAvg: Math.round(avg * 10) / 10, ratingCount: count },
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Geçersiz" }, { status: 400 });

  const review = await prisma.review.update({
    where: { id },
    data: { isApproved: parsed.data.isApproved },
  });
  await recomputeRating(review.productId);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden();
  const { id } = await params;
  const review = await prisma.review.delete({ where: { id } });
  await recomputeRating(review.productId);
  return NextResponse.json({ ok: true });
}
