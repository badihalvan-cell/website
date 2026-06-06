import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden } from "@/lib/admin";

const schema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().min(5).optional(),
  price: z.number().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  categoryId: z.string().nullable().optional(),
  phoneModels: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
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
  if (d.name !== undefined) data.name = d.name;
  if (d.description !== undefined) data.description = d.description;
  if (d.price !== undefined) data.price = d.price;
  if (d.stock !== undefined) data.stock = d.stock;
  if (d.categoryId !== undefined) data.categoryId = d.categoryId || null;
  if (d.featured !== undefined) data.featured = d.featured;
  if (d.isActive !== undefined) data.isActive = d.isActive;
  if (d.phoneModels !== undefined) data.phoneModels = JSON.stringify(d.phoneModels);
  if (d.images !== undefined) data.images = JSON.stringify(d.images);

  await prisma.product.update({ where: { id }, data });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return forbidden();
  const { id } = await params;
  // soft delete if referenced by orders, else hard delete
  const refCount = await prisma.orderItem.count({ where: { productId: id } });
  if (refCount > 0) {
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ ok: true, softDeleted: true });
  }
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
