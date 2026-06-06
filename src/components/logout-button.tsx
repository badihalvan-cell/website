"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="inline-flex items-center gap-2 px-3.5 h-10 rounded-xl glass text-sm font-medium text-danger hover:border-danger/40 transition-colors cursor-pointer"
    >
      <LogOut className="size-4" /> Çıkış
    </button>
  );
}
