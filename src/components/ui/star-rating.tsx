"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  value,
  size = 16,
  onChange,
  className,
}: {
  value: number;
  size?: number;
  onChange?: (v: number) => void;
  className?: string;
}) {
  const interactive = !!onChange;
  return (
    <div className={cn("inline-flex items-center gap-0.5", className)} role={interactive ? "radiogroup" : undefined}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.round(value);
        const StarEl = (
          <Star
            style={{ width: size, height: size }}
            className={cn(
              "transition-colors",
              filled ? "fill-amber-400 text-amber-400" : "text-foreground/25"
            )}
          />
        );
        return interactive ? (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            className="cursor-pointer hover:scale-110 transition-transform"
            aria-label={`${i} yıldız`}
          >
            {StarEl}
          </button>
        ) : (
          <span key={i}>{StarEl}</span>
        );
      })}
    </div>
  );
}
