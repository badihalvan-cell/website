"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export function SalesChart({ data }: { data: { label: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.15)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "var(--muted)" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} tickLine={false} axisLine={false} width={50} />
        <Tooltip
          contentStyle={{
            background: "var(--card-solid)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            fontSize: 13,
          }}
          labelStyle={{ color: "var(--foreground)" }}
          formatter={(v) => [`${Number(v).toLocaleString("tr-TR")} ₺`, "Ciro"]}
        />
        <Area type="monotone" dataKey="total" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#fill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
