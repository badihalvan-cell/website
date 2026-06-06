import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden, slugify } from "@/lib/admin";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(5),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  categoryId: z.string().nullable().optional(),
  phoneModels: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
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
  let slug = slugify(d.name);
  // ensure unique slug
  if (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  }
  const images = d.images.length ? d.images : ["/cases/matte-black-kilif.svg"];

  const product = await prisma.product.create({
    data: {
      name: d.name,
      slug,
      description: d.description,
      price: d.price,
      stock: d.stock,
      categoryId: d.categoryId || null,
      phoneModels: JSON.stringify(d.phoneModels),
      images: JSON.stringify(images),
      featured: d.featured,
      isActive: d.isActive,
    },
  });
  return NextResponse.json({ ok: true, id: product.id });
}
