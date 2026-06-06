import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const schema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3, "Yorum en az 3 karakter olmalı").max(600),
  authorName: z.string().min(2).max(60).optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz bilgi" },
      { status: 400 }
    );
  }
  const { productId, rating, comment, authorName } = parsed.data;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return NextResponse.json({ error: "Ürün bulunamadı" }, { status: 404 });

  const session = await getSession();
  const name = session?.name || authorName || "Misafir";

  await prisma.review.create({
    data: {
      productId,
      userId: session?.id ?? null,
      authorName: name,
      rating,
      comment,
      isApproved: false, // moderation by admin
    },
  });

  return NextResponse.json({
    ok: true,
    message: "Yorumun alındı! Onaylandıktan sonra yayınlanacak.",
  });
}
