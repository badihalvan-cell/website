import { prisma } from "./prisma";

export type SiteSettings = {
  brandName: string;
  tagline: string;
  shippingFee: number;
  freeShippingThreshold: number;
  bannerText: string;
  supportPhone: string;
};

const DEFAULTS: SiteSettings = {
  brandName: "blockcase",
  tagline: "Telefonun kadar özel kılıflar",
  shippingFee: 49.9,
  freeShippingThreshold: 500,
  bannerText: "500₺ ve üzeri alışverişlerde KARGO BEDAVA",
  supportPhone: "0850 000 00 00",
};

export async function getSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    brandName: map.brandName ?? DEFAULTS.brandName,
    tagline: map.tagline ?? DEFAULTS.tagline,
    shippingFee: map.shippingFee ? parseFloat(map.shippingFee) : DEFAULTS.shippingFee,
    freeShippingThreshold: map.freeShippingThreshold
      ? parseFloat(map.freeShippingThreshold)
      : DEFAULTS.freeShippingThreshold,
    bannerText: map.bannerText ?? DEFAULTS.bannerText,
    supportPhone: map.supportPhone ?? DEFAULTS.supportPhone,
  };
}
