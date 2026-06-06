import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

const PHONE_MODELS = [
  "iPhone 15 Pro Max",
  "iPhone 15",
  "iPhone 14",
  "iPhone 13",
  "Samsung Galaxy S24 Ultra",
  "Samsung Galaxy S23",
  "Samsung Galaxy A54",
  "Xiaomi 14",
  "Xiaomi Redmi Note 13",
];

// ---- SVG case generator (offline product images) ----
function caseSvg(c1: string, c2: string, label: string, motif: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.10"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="#0b1020"/>
  <g>
    <rect x="150" y="80" width="300" height="640" rx="60" fill="url(#g)"/>
    <rect x="150" y="80" width="300" height="640" rx="60" fill="url(#sheen)"/>
    <rect x="150" y="80" width="300" height="640" rx="60" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>
    <!-- camera island -->
    <rect x="180" y="110" width="120" height="120" rx="28" fill="#000" fill-opacity="0.25"/>
    <circle cx="215" cy="145" r="20" fill="#0b1020" stroke="#ffffff" stroke-opacity="0.3" stroke-width="3"/>
    <circle cx="265" cy="145" r="20" fill="#0b1020" stroke="#ffffff" stroke-opacity="0.3" stroke-width="3"/>
    <circle cx="215" cy="195" r="20" fill="#0b1020" stroke="#ffffff" stroke-opacity="0.3" stroke-width="3"/>
    ${motif}
    <text x="300" y="690" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="#ffffff" fill-opacity="0.9" text-anchor="middle">${label}</text>
  </g>
</svg>`;
}

const MOTIFS: Record<string, string> = {
  blobs: `<circle cx="370" cy="400" r="70" fill="#ffffff" fill-opacity="0.18"/><circle cx="240" cy="520" r="50" fill="#ffffff" fill-opacity="0.14"/>`,
  waves: `<path d="M150 460 Q300 380 450 460 T450 560 Q300 520 150 560 Z" fill="#ffffff" fill-opacity="0.16"/>`,
  grid: `<g stroke="#ffffff" stroke-opacity="0.18"><line x1="200" y1="300" x2="200" y2="660"/><line x1="300" y1="300" x2="300" y2="660"/><line x1="400" y1="300" x2="400" y2="660"/><line x1="180" y1="380" x2="420" y2="380"/><line x1="180" y1="480" x2="420" y2="480"/><line x1="180" y1="580" x2="420" y2="580"/></g>`,
  star: `<path d="M300 360 l24 70 h74 l-60 44 23 70 -61 -44 -61 44 23 -70 -60 -44 h74 z" fill="#ffffff" fill-opacity="0.22"/>`,
  none: ``,
};

type Seed = {
  name: string;
  price: number;
  stock: number;
  category: string;
  c1: string;
  c2: string;
  motif: keyof typeof MOTIFS;
  featured?: boolean;
  models: string[];
};

const PRODUCTS: Seed[] = [
  { name: "Aurora Glass Kılıf", price: 249, stock: 40, category: "premium", c1: "#7C3AED", c2: "#22D3EE", motif: "blobs", featured: true, models: ["iPhone 15 Pro Max", "iPhone 15", "Samsung Galaxy S24 Ultra"] },
  { name: "Neon Drift Kılıf", price: 199, stock: 25, category: "renkli", c1: "#F472B6", c2: "#8B5CF6", motif: "waves", featured: true, models: ["iPhone 15", "iPhone 14", "Xiaomi 14"] },
  { name: "Carbon Pro Kılıf", price: 299, stock: 60, category: "premium", c1: "#111827", c2: "#374151", motif: "grid", featured: true, models: ["iPhone 15 Pro Max", "Samsung Galaxy S24 Ultra"] },
  { name: "Sunset Bloom Kılıf", price: 219, stock: 18, category: "renkli", c1: "#FB7185", c2: "#FBBF24", motif: "blobs", featured: true, models: ["iPhone 14", "iPhone 13", "Samsung Galaxy A54"] },
  { name: "Mint Breeze Kılıf", price: 189, stock: 35, category: "pastel", c1: "#34D399", c2: "#A7F3D0", motif: "waves", models: ["iPhone 13", "Xiaomi Redmi Note 13"] },
  { name: "Galaxy Star Kılıf", price: 259, stock: 22, category: "premium", c1: "#312E81", c2: "#6D28D9", motif: "star", featured: true, models: ["Samsung Galaxy S24 Ultra", "Samsung Galaxy S23"] },
  { name: "Ocean Wave Kılıf", price: 209, stock: 30, category: "renkli", c1: "#0EA5E9", c2: "#22D3EE", motif: "waves", models: ["iPhone 15", "Samsung Galaxy S23"] },
  { name: "Rose Gold Kılıf", price: 279, stock: 14, category: "premium", c1: "#F9A8D4", c2: "#FBCFE8", motif: "star", models: ["iPhone 15 Pro Max", "iPhone 15"] },
  { name: "Matte Black Kılıf", price: 179, stock: 80, category: "klasik", c1: "#0F172A", c2: "#1E293B", motif: "none", models: PHONE_MODELS },
  { name: "Lavender Mist Kılıf", price: 199, stock: 27, category: "pastel", c1: "#C4B5FD", c2: "#DDD6FE", motif: "blobs", models: ["iPhone 14", "Xiaomi 14"] },
  { name: "Cyber Grid Kılıf", price: 239, stock: 19, category: "renkli", c1: "#06B6D4", c2: "#3B82F6", motif: "grid", featured: true, models: ["Xiaomi 14", "Samsung Galaxy S23"] },
  { name: "Coral Pop Kılıf", price: 189, stock: 33, category: "renkli", c1: "#FB923C", c2: "#F87171", motif: "blobs", models: ["iPhone 13", "Samsung Galaxy A54"] },
];

const CATEGORIES = [
  { name: "Premium", slug: "premium" },
  { name: "Renkli", slug: "renkli" },
  { name: "Pastel", slug: "pastel" },
  { name: "Klasik", slug: "klasik" },
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function main() {
  // clean
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.customDesign.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.popupAd.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.user.deleteMany();

  // images dir
  const imgDir = path.join(process.cwd(), "public", "cases");
  fs.mkdirSync(imgDir, { recursive: true });

  // categories
  const catMap: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const created = await prisma.category.create({ data: c });
    catMap[c.slug] = created.id;
  }

  // users
  const adminPass = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: { name: "Yönetici", email: "admin@kilifim.com", passwordHash: adminPass, role: "ADMIN" },
  });
  const custPass = await bcrypt.hash("müşteri123", 10);
  const customer = await prisma.user.create({
    data: { name: "Ayşe Yılmaz", email: "ayse@example.com", passwordHash: custPass, role: "CUSTOMER", phone: "0532 000 00 00" },
  });
  await prisma.address.create({
    data: { userId: customer.id, title: "Ev", fullName: "Ayşe Yılmaz", phone: "0532 000 00 00", city: "İstanbul", district: "Kadıköy", line: "Caferağa Mah. Moda Cad. No:1 D:5", zip: "34710" },
  });

  const sampleComments = [
    { name: "Mehmet K.", rating: 5, comment: "Kalitesi harika, baskı çok net. Kesinlikle tavsiye ederim!" },
    { name: "Zeynep A.", rating: 4, comment: "Çok beğendim, kargo biraz geç geldi ama ürün süper." },
    { name: "Can D.", rating: 5, comment: "Telefonuma tam oturdu, rengi fotoğraftaki gibi." },
    { name: "Elif S.", rating: 5, comment: "Arkadaşlarım çok beğendi, ben de aldım bayıldım." },
  ];

  // Real product photos (from public/images) used as the product gallery.
  const REAL_PHOTOS = [
    "/images/deniz_mockup.jpg",
    "/images/marakesh.jpg",
    "/images/bb.jpg",
    "/images/f.jpg",
    "/images/vc.jpg",
    "/images/vcc.jpg",
    "/images/melting-heart.jpg",
  ];

  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const slug = slugify(p.name);
    // give each product a real photo + a second one for the gallery, cycled
    const img1 = REAL_PHOTOS[i % REAL_PHOTOS.length];
    const img2 = REAL_PHOTOS[(i + 3) % REAL_PHOTOS.length];
    const images = [img1, img2];

    // pick reviews
    const n = 2 + Math.floor(Math.random() * 3);
    const chosen = [...sampleComments].sort(() => Math.random() - 0.5).slice(0, n);
    const ratingAvg = chosen.reduce((s, r) => s + r.rating, 0) / chosen.length;

    await prisma.product.create({
      data: {
        name: p.name,
        slug,
        description: `${p.name}, darbelere karşı koruma sağlayan esnek malzemeden üretilmiştir. Yüksek çözünürlüklü baskı solmaz, kameralar ve tuşlar için hassas kesimlere sahiptir. Kablosuz şarj uyumludur.`,
        price: p.price,
        stock: p.stock,
        images: JSON.stringify(images),
        phoneModels: JSON.stringify(p.models),
        categoryId: catMap[p.category],
        featured: !!p.featured,
        ratingAvg: Math.round(ratingAvg * 10) / 10,
        ratingCount: chosen.length,
        reviews: {
          create: chosen.map((r) => ({
            authorName: r.name,
            rating: r.rating,
            comment: r.comment,
            isApproved: true,
            userId: Math.random() > 0.5 ? customer.id : null,
          })),
        },
      },
    });
  }

  // popup ad
  await prisma.popupAd.create({
    data: {
      title: "🎉 İlk Siparişe Özel %15 İndirim!",
      text: "Yeni üyelere özel: KILIF15 kodu ile tüm kılıflarda geçerli sürpriz indirim seni bekliyor.",
      linkUrl: "/urunler",
      linkLabel: "Alışverişe Başla",
      isActive: true,
    },
  });

  // settings
  const settings: Record<string, string> = {
    brandName: "blockcase",
    tagline: "Telefonun kadar özel kılıflar",
    shippingFee: "49.90",
    freeShippingThreshold: "500",
    bannerText: "500₺ ve üzeri alışverişlerde KARGO BEDAVA 🚚",
    supportPhone: "0850 000 00 00",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.create({ data: { key, value } });
  }

  console.log("✓ Seed tamamlandı");
  console.log("  Admin:    admin@kilifim.com / admin123");
  console.log("  Müşteri:  ayse@example.com / müşteri123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
