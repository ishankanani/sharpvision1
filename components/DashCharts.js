"use client";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell,
} from "recharts";

const C = { forest: "#0E5239", amber: "#E29A2B", sky: "#3E7CB1", coral: "#DC6B4A", violet: "#7C5CBF" };
const GRID = "#EFE8D8";

export function PlanDonut({ data }) {
  const colors = [C.violet, C.sky, C.amber];
  const total = data.reduce((s, d) => s + d.count, 0);
  if (!total) return <div className="grid place-items-center h-[220px] text-ink-muted text-sm">No schools yet</div>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="plan" innerRadius={58} outerRadius={88} paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function RevenueBars({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => "₹" + v / 1000 + "k"} />
        <Tooltip formatter={(v) => "₹" + Number(v).toLocaleString("en-IN")} />
        <Bar dataKey="value" fill={C.forest} radius={[8, 8, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StudentBars({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} fontSize={12} />
        <YAxis type="category" dataKey="name" width={70} tickLine={false} axisLine={false} fontSize={12} />
        <Tooltip />
        <Bar dataKey="avg" fill={C.amber} radius={[0, 8, 8, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}
