"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  MessageSquare,
  Megaphone,
  Settings,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Genel Bakış", icon: LayoutDashboard, exact: true },
  { href: "/admin/urunler", label: "Ürünler", icon: Package },
  { href: "/admin/tasarim-yukle", label: "Tasarım Yükle", icon: Wand2 },
  { href: "/admin/stok", label: "Stok", icon: Boxes },
  { href: "/admin/siparisler", label: "Siparişler", icon: ShoppingCart },
  { href: "/admin/yorumlar", label: "Yorumlar", icon: MessageSquare },
  { href: "/admin/reklamlar", label: "Reklamlar", icon: Megaphone },
  { href: "/admin/ayarlar", label: "Ayarlar", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
      {ITEMS.map((it) => {
        const active = it.exact ? pathname === it.href : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0",
              active
                ? "gradient-primary text-white shadow-lg shadow-primary/25"
                : "text-muted hover:text-foreground hover:bg-foreground/5"
            )}
          >
            <it.icon className="size-5" /> {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
