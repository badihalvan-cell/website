import { NextResponse } from "next/server";
import { z } from "zod";
import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbidden, slugify } from "@/lib/admin";
import { buildMockupSvg } from "@/lib/case-mockup";

export const runtime = "nodejs";

const schema = z.object({
  designUrl: z.string().min(1), // path under /uploads returned by /api/upload
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.number().min(0),
  stock: z.number().int().min(0).default(25),
  categoryId: z.string().nullable().optional(),
  phoneModels: z.array(z.string()).default([]),
  baseColor: z.string().default("#111827"),
  featured: z.boolean().default(false),
});

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
};

export async function POST(request: Request) {
  if (!(await requireAdmin())) return forbidden();

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Geçersiz bilgi" }, { status: 400 });
  }
  const d = parsed.data;

  // Only allow design files that live in our uploads folder.
  const rel = d.designUrl.replace(/^\/+/, "");
  if (!rel.startsWith("uploads/")) {
    return NextResponse.json({ error: "Geçersiz tasarım dosyası" }, { status: 400 });
  }
  const filePath = path.join(process.cwd(), "public", rel);
  let dataUri: string;
  try {
    const bytes = await readFile(filePath);
    const ext = (rel.split(".").pop() || "png").toLowerCase();
    const mime = MIME[ext] ?? "image/png";
    dataUri = `data:${mime};base64,${bytes.toString("base64")}`;
  } catch {
    return NextResponse.json({ error: "Tasarım dosyası bulunamadı, tekrar yükleyin" }, { status: 400 });
  }

  // Bake the self-contained case mockup (design embedded as data URI),
  // using the first compatible model so listing/cart art shows a real iPhone too.
  const previewModel = d.phoneModels[0] ?? "iPhone 15 Pro Max";
  const svg = buildMockupSvg(dataUri, d.baseColor, previewModel);
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const mockupName = `mockup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.svg`;
  await writeFile(path.join(uploadsDir, mockupName), svg, "utf8");
  const mockupUrl = `/uploads/${mockupName}`;

  // Unique slug
  let slug = slugify(d.name);
  if (!slug) slug = `kilif-${Math.random().toString(36).slice(2, 6)}`;
  if (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const product = await prisma.product.create({
    data: {
      name: d.name,
      slug,
      description:
        d.description ||
        `${d.name}, yüklediğin tasarımın yüksek çözünürlüklü baskısıyla üretilen, darbeye dayanıklı premium telefon kılıfı. Kameralar ve tuşlar için hassas kesim, kablosuz şarj uyumlu.`,
      price: d.price,
      stock: d.stock,
      // mockup first (shown everywhere), original flat design kept as 2nd gallery image
      images: JSON.stringify([mockupUrl, d.designUrl]),
      phoneModels: JSON.stringify(d.phoneModels),
      categoryId: d.categoryId || null,
      featured: d.featured,
      isActive: true,
      designUrl: d.designUrl,
      baseColor: d.baseColor,
    },
  });

  return NextResponse.json({ ok: true, id: product.id, slug, mockupUrl });
}
