import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { genOrderNo } from "@/lib/utils";

const schema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().nullable(),
        customDesignId: z.string().nullable(),
        name: z.string(),
        qty: z.number().int().min(1).max(99),
        phoneModel: z.string().optional(),
        image: z.string().optional(),
      })
    )
    .min(1, "Sepet boş"),
  shipping: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(7),
    city: z.string().min(2),
    district: z.string().min(2),
    line: z.string().min(5),
  }),
  saveAddress: z.boolean().optional(),
  addressTitle: z.string().optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz sipariş" },
      { status: 400 }
    );
  }
  const { items, shipping, saveAddress, addressTitle } = parsed.data;
  const session = await getSession();
  const settings = await getSettings();

  // Resolve prices & stock from DB (never trust client)
  type Line = {
    productId: string | null;
    customDesignId: string | null;
    name: string;
    qty: number;
    unitPrice: number;
    image: string | null;
  };
  const lines: Line[] = [];

  for (const it of items) {
    if (it.productId) {
      const product = await prisma.product.findUnique({ where: { id: it.productId } });
      if (!product || !product.isActive) {
        return NextResponse.json({ error: `Ürün bulunamadı: ${it.name}` }, { status: 400 });
      }
      if (product.stock < it.qty) {
        return NextResponse.json(
          { error: `${product.name} için yeterli stok yok (kalan: ${product.stock})` },
          { status: 409 }
        );
      }
      lines.push({
        productId: product.id,
        customDesignId: null,
        name: it.phoneModel ? `${product.name} — ${it.phoneModel}` : product.name,
        qty: it.qty,
        unitPrice: product.price,
        image: it.image ?? null,
      });
    } else if (it.customDesignId) {
      const design = await prisma.customDesign.findUnique({ where: { id: it.customDesignId } });
      if (!design) {
        return NextResponse.json({ error: "Özel tasarım bulunamadı" }, { status: 400 });
      }
      lines.push({
        productId: null,
        customDesignId: design.id,
        name: `Özel Tasarım — ${design.basePhoneModel}`,
        qty: it.qty,
        unitPrice: design.price,
        image: design.previewUrl ?? it.image ?? null,
      });
    }
  }

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const shippingFee = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = subtotal + shippingFee;

  const order = await prisma.$transaction(async (tx) => {
    // decrement stock
    for (const l of lines) {
      if (l.productId) {
        await tx.product.update({
          where: { id: l.productId },
          data: { stock: { decrement: l.qty } },
        });
      }
    }

    let addressId: string | null = null;
    if (session && saveAddress) {
      const addr = await tx.address.create({
        data: {
          userId: session.id,
          title: addressTitle || "Adres",
          fullName: shipping.fullName,
          phone: shipping.phone,
          city: shipping.city,
          district: shipping.district,
          line: shipping.line,
        },
      });
      addressId = addr.id;
    }

    return tx.order.create({
      data: {
        orderNo: genOrderNo(),
        userId: session?.id ?? null,
        addressId,
        shipName: shipping.fullName,
        shipPhone: shipping.phone,
        shipCity: shipping.city,
        shipDistrict: shipping.district,
        shipLine: shipping.line,
        subtotal,
        shippingFee,
        total,
        status: "PAID", // demo payment auto-confirmed
        paymentMethod: "DEMO",
        items: {
          create: lines.map((l) => ({
            productId: l.productId,
            customDesignId: l.customDesignId,
            name: l.name,
            qty: l.qty,
            unitPrice: l.unitPrice,
            image: l.image,
          })),
        },
      },
    });
  });

  return NextResponse.json({ ok: true, orderNo: order.orderNo, id: order.id });
}
