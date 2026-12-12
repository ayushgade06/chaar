"use client";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Stream } from "@rules/catalog";
import { STREAM_STYLE } from "../stream";

const axis = { fontSize: 11, fill: "#7b7f87" };
const tip = { contentStyle: { borderRadius: 8, border: "1px solid #dcd8cc", background: "#fff", fontSize: 12 }, cursor: { fill: "rgb(20 22 26 / 0.04)" } };
const fmtWeek = (w: string) => new Date(w).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function TrendChart({ data }: { data: { week: string; pct_segregated: number; mean_score: number; scans: number }[] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#e5e1d5" vertical={false} />
        <XAxis dataKey="week" tickFormatter={fmtWeek} tick={axis} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={axis} axisLine={false} tickLine={false} />
        <Tooltip {...tip} labelFormatter={(l) => `Week of ${fmtWeek(String(l))}`} formatter={(v, n) => [`${Math.round(Number(v))}${n === "pct_segregated" ? "%" : ""}`, n === "pct_segregated" ? "Bags segregated" : "Mean score"]} />
        <Line type="monotone" dataKey="pct_segregated" stroke="#2e9e5b" strokeWidth={2.5} dot={{ r: 3, fill: "#fff", strokeWidth: 2 }} isAnimationActive />
        <Line type="monotone" dataKey="mean_score" stroke="#14161a" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function StreamContamination({ data }: { data: { stream: string; scans: number; pctContaminated: number }[] }) {
  if (!data.length) return <Empty />;
  const order = ["wet", "dry", "sanitary", "special_care"];
  const rows = [...data].sort((a, b) => order.indexOf(a.stream) - order.indexOf(b.stream));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <XAxis type="number" domain={[0, 100]} tick={axis} axisLine={false} tickLine={false} unit="%" />
        <YAxis type="category" dataKey="stream" tick={axis} axisLine={false} tickLine={false} width={84} tickFormatter={(s) => (s === "special_care" ? "Special care" : s[0].toUpperCase() + s.slice(1))} />
        <Tooltip {...tip} formatter={(v) => [`${Math.round(Number(v))}%`, "Bags with a misplaced item"]} />
        <Bar dataKey="pctContaminated" radius={[0, 4, 4, 0]} barSize={18}>
          {rows.map((r) => <Cell key={r.stream} fill={STREAM_STYLE[r.stream as Stream]?.hex ?? "#999"} stroke={r.stream === "special_care" ? "#14161a" : undefined} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CoverageChart({ data }: { data: { day: string; scans: number }[] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
        <XAxis dataKey="day" tick={axis} axisLine={false} tickLine={false} tickFormatter={(d) => new Date(d).getDate().toString()} />
        <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip {...tip} formatter={(v) => [v, "Bags checked"]} />
        <Bar dataKey="scans" fill="#14161a" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function Empty() {
  return <div className="grid h-[180px] place-items-center text-sm text-ink-3">No scans in this period yet.</div>;
}
