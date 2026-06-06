import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const overlaySchema = z.object({
  type: z.enum(["text", "image"]),
  value: z.string(),
  x: z.number(),
  y: z.number(),
  scale: z.number(),
  rotation: z.number().optional(),
  color: z.string().optional(),
  size: z.number().optional(),
});

const schema = z.object({
  basePhoneModel: z.string().min(1),
  baseColor: z.string().min(1),
  imageUrl: z.string().nullable().optional(),
  previewUrl: z.string().nullable().optional(),
  overlays: z.array(overlaySchema).default([]),
  price: z.number().min(1).default(199),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz tasarım" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const session = await getSession();

  const design = await prisma.customDesign.create({
    data: {
      userId: session?.id ?? null,
      basePhoneModel: d.basePhoneModel,
      baseColor: d.baseColor,
      imageUrl: d.imageUrl ?? null,
      previewUrl: d.previewUrl ?? d.imageUrl ?? null,
      overlays: JSON.stringify(d.overlays),
      price: d.price,
    },
  });

  return NextResponse.json({
    ok: true,
    id: design.id,
    price: design.price,
    previewUrl: design.previewUrl,
  });
}
