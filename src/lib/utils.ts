import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function parseJSON<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function genOrderNo() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `KLF-${stamp}-${rand}`;
}

export const ORDER_STATUS: Record<string, { label: string; step: number; color: string }> = {
  PENDING: { label: "Onay Bekliyor", step: 0, color: "text-amber-400" },
  PAID: { label: "Ödeme Alındı", step: 1, color: "text-sky-400" },
  PREPARING: { label: "Hazırlanıyor", step: 2, color: "text-indigo-400" },
  SHIPPED: { label: "Kargoya Verildi", step: 3, color: "text-violet-400" },
  DELIVERED: { label: "Teslim Edildi", step: 4, color: "text-emerald-400" },
  CANCELLED: { label: "İptal Edildi", step: -1, color: "text-rose-400" },
};

export const SHIPPING_STEPS = [
  { key: "PAID", label: "Ödeme Alındı" },
  { key: "PREPARING", label: "Hazırlanıyor" },
  { key: "SHIPPED", label: "Kargoda" },
  { key: "DELIVERED", label: "Teslim Edildi" },
];
