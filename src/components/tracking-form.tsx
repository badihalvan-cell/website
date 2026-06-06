"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "./ui/button";

export function TrackingForm({ initial }: { initial?: string }) {
  const router = useRouter();
  const [no, setNo] = useState(initial ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (no.trim()) router.push(`/kargo-takip?no=${encodeURIComponent(no.trim())}`);
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="orderno" className="text-[13px] font-medium text-foreground/80 mb-1.5 block">
        Sipariş numarası
      </label>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted" />
          <input
            id="orderno"
            value={no}
            onChange={(e) => setNo(e.target.value)}
            placeholder="KLF-20260101-XXXXX"
            autoComplete="off"
            className="w-full h-12 pl-11 pr-3 rounded-xl border border-border bg-foreground/[0.03] text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent placeholder:text-muted/60"
          />
        </div>
        <Button type="submit" size="lg" className="sm:w-auto">
          Sorgula
        </Button>
      </div>
      <p className="text-xs text-muted mt-2">
        Sipariş numaranı sipariş onay ekranında ve hesabındaki “Siparişlerim” bölümünde bulabilirsin.
      </p>
    </form>
  );
}
