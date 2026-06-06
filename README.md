# KILIFIM — Telefon Kılıfı E-Ticaret Sitesi

Telefon kılıfı basma işin için geliştirilen, tam çalışan modern e-ticaret sitesi.
Animasyonlu vitrin, sepet, üyelik, kargo takip, yorum/yıldız, pop-up reklam,
"kendi kılıfını yap" tasarım stüdyosu, stok yönetimi ve her şeyi yöneten bir
**admin panel** içerir.

## Teknolojiler
- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** + **Framer Motion** (animasyonlar)
- **Prisma + SQLite** (kurulum gerektirmeyen yerel veritabanı)
- Hafif kendi **JWT auth** (jose + bcrypt, httpOnly cookie) — rol bazlı (CUSTOMER/ADMIN)
- **Zustand** (sepet), **Recharts** (admin grafikleri), **Lucide** (ikonlar)
- Tasarım dili: ui-ux-pro-max + taste-skill → "Liquid Glass" / Inter

## Hızlı Başlangıç

```bash
npm install                # bağımlılıklar
npx prisma migrate dev     # veritabanını oluştur (ilk kez)
npm run db:seed            # örnek ürün/kullanıcı/yorum verisi
npm run dev                # http://localhost:3000
```

> Not: `npm install` zaten yapıldı ve veritabanı seed'lendi. Direkt `npm run dev` çalıştırabilirsin.

### Demo Hesaplar
| Rol | E-posta | Şifre |
|-----|---------|-------|
| **Admin** | `admin@kilifim.com` | `admin123` |
| Müşteri | `ayse@example.com` | `müşteri123` |

## Özellikler

### Müşteri Tarafı
- **Ana sayfa** — dönen 3D kılıf animasyonu, öne çıkanlar, kategoriler, kampanya bandı, **pop-up reklam**
- **Mağaza** (`/urunler`) — kategori / telefon modeli / fiyat filtreleri
- **Ürün detay** (`/urun/[slug]`) — galeri, **yıldızlı yorum** ekleme & listeleme, sepete ekleme
- **Kendi Kılıfını Yap** (`/kendi-kilifini-yap`) — görsel yükle, yazı ekle, sürükle-konumla, canlı önizleme
- **Sepet** (`/sepet`) — adet güncelleme, ücretsiz kargo barı
- **Ödeme** (`/odeme`) — adres + **demo ödeme** (gerçek kart çekimi yok), stok otomatik düşer
- **Hesabım** (`/hesap`) — profil, siparişler, adresler
- **Kargo Takip** (`/kargo-takip`) — sipariş no ile durum zaman çizelgesi
- Giriş / Kayıt, **koyu/aydınlık mod**, responsive

### Admin Panel (`/admin`, sadece ADMIN)
- **Genel Bakış** — ciro/sipariş/stok özetleri + 7 günlük ciro grafiği
- **Ürünler** — ekle / düzenle / sil, öne çıkan işaretleme
- **Stok** — hızlı stok güncelleme + düşük stok uyarısı
- **Siparişler** — durum değiştirme + **kargo firması / takip no** girme
- **Yorumlar** — onay / yayından kaldırma / silme (moderasyon)
- **Reklamlar** — pop-up reklam oluştur / yayınla / durdur / sil
- **Ayarlar** — marka adı, slogan, kargo ücreti, banner, destek telefonu

## Komutlar
- `npm run dev` — geliştirme sunucusu
- `npm run build` — production derlemesi
- `npm run db:seed` — örnek verileri yeniden yükle
- `npm run db:reset` — veritabanını sıfırla + seed
- `npx prisma studio` — veritabanını görsel arayüzde incele

## Notlar
- **Demo ödeme**, sonradan iyzico / PayTR / Stripe entegre edilebilecek şekilde
  `/api/orders` içinde soyutlanmıştır.
- Yüklenen görseller `public/uploads/` altına, ürün görselleri `public/cases/`
  altındaki offline SVG'lere kaydedilir.
- Marka adı/slogan/kargo ayarları admin panelden değiştirilebilir.
