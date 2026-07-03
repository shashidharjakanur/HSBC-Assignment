"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatCurrency } from "@/lib/format";

type PriceBarChartItem = {
  label: string;
  value: number;
};

export function PriceBarChart({ data }: { data: PriceBarChartItem[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <CartesianGrid stroke="#d8dee9" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`}
            tickLine={false}
            axisLine={false}
            width={54}
          />
          <Tooltip
            cursor={{ fill: "#f5f7fb" }}
            formatter={(value) => [formatCurrency(Number(value)), "Price"]}
            contentStyle={{
              border: "1px solid #d8dee9",
              borderRadius: "6px",
              boxShadow: "0 12px 30px rgba(31, 41, 51, 0.08)"
            }}
          />
          <Bar dataKey="value" fill="#0f766e" maxBarSize={42} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
