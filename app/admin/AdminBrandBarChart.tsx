"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type BrandStockDatum = { brand: string; count: number };

export default function AdminBrandBarChart({ data }: { data: BrandStockDatum[] }) {
  return (
    <div className="adminChartPlot" role="img" aria-label="Bar chart showing laptop quantities by brand">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="brand" tickLine={false} />
          <YAxis allowDecimals={false} domain={[0, "dataMax + 1"]} />
          <Tooltip />
          <Bar dataKey="count" name="Laptops in stock" fill="#2563eb" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
