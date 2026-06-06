import { SHIPPING_STEPS, ORDER_STATUS } from "@/lib/utils";
import { Check, CreditCard, Package, Truck, Home, XCircle } from "lucide-react";

const ICONS = [CreditCard, Package, Truck, Home];

export function TrackingTimeline({ status }: { status: string }) {
  if (status === "CANCELLED") {
    return (
      <div className="glass rounded-2xl p-5 flex items-center gap-3 text-danger">
        <XCircle className="size-6" />
        <p className="font-semibold">Bu sipariş iptal edilmiştir.</p>
      </div>
    );
  }
  const current = ORDER_STATUS[status]?.step ?? 1;

  return (
    <div className="relative">
      <div className="flex justify-between">
        {SHIPPING_STEPS.map((step, i) => {
          const stepIndex = i + 1; // PAID=1 ... DELIVERED=4
          const done = current >= stepIndex;
          const active = current === stepIndex;
          const Icon = ICONS[i];
          return (
            <div key={step.key} className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div
                className={`grid place-items-center size-11 rounded-full border-2 transition-colors ${
                  done
                    ? "gradient-primary text-white border-transparent"
                    : "glass border-border text-muted"
                } ${active ? "ring-4 ring-primary/25" : ""}`}
              >
                {done && !active ? <Check className="size-5" /> : <Icon className="size-5" />}
              </div>
              <p className={`text-xs text-center font-medium ${done ? "text-foreground" : "text-muted"}`}>
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
      {/* progress line */}
      <div className="absolute top-5 left-[12%] right-[12%] h-0.5 bg-border -z-0">
        <div
          className="h-full gradient-primary transition-all duration-500"
          style={{ width: `${Math.max(0, (current - 1) / (SHIPPING_STEPS.length - 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}
