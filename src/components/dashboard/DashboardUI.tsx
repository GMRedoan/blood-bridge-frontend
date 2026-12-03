"use client";

import { ReactNode, useId } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Animate from "@/components/Reusable/Animate";
import { tooltipStyle } from "../Shared/Constants";
import { progressOf } from "../Shared/utils";
import { formatMoney } from "@/lib/formatMoney";

export const Empty = ({ text }: { text: string }) => (
  <p className="py-10 text-center text-sm text-muted-foreground">{text}</p>
);

export const ChartCard = ({
  title,
  sub,
  className = "",
  children,
}: {
  title: string;
  sub?: string;
  className?: string;
  children: ReactNode;
}) => (
  <Animate
    type="fadeUp"
    className={`rounded-2xl border bg-card p-5 ${className}`}
  >
    <h3 className="font-semibold text-foreground">{title}</h3>
    {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    <div className="mt-4">{children}</div>
  </Animate>
);

export interface StatItem {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
}

export const StatGrid = ({ items }: { items: StatItem[] }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {items.map(({ icon: Icon, label, value, hint }) => (
      <Animate
        key={label}
        type="fadeUp"
        className="group relative overflow-hidden rounded-2xl border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        />

        <Icon
          aria-hidden
          className="pointer-events-none absolute -bottom-4 -right-4 h-24 w-24 -rotate-12 text-primary/5 transition-all duration-500 group-hover:-rotate-6 group-hover:scale-110 group-hover:text-primary/10"
        />

        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-linear-to-r from-primary to-primary/20 transition-transform duration-500 group-hover:scale-x-100"
        />

        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/30">
              <Icon className="h-5 w-5" />
            </div>
          </div>

          <p className="mt-4 truncate text-3xl font-bold tracking-tight text-foreground">
            {value}
          </p>

          {hint && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary/60 transition-transform duration-300 group-hover:scale-150" />
              {hint}
            </p>
          )}
        </div>
      </Animate>
    ))}
  </div>
);

export const WelcomeBanner = ({
  icon: Icon,
  badge,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon;
  badge: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) => (
  <Animate
    type="fadeUp"
    className="relative overflow-hidden rounded-3xl border bg-linear-to-br from-primary/15 via-card to-card p-6 sm:p-8"
  >
    <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
    <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Icon className="h-3.5 w-3.5" /> {badge}
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  </Animate>
);

interface TrendChartProps {
  data: Record<string, string | number>[];
  kind?: "area" | "bar";
  xKey?: string; // "month" by default, "name" for categories
  dataKey?: string; // "value" by default
  label?: string; // tooltip label
  format?: (n: number) => string;
  height?: string; // tailwind height class
}
 
export const TrendChart = ({
  data,
  kind = "area",
  xKey = "month",
  dataKey = "value",
  label,
  format,
  height = "h-56",
}: TrendChartProps) => {
  const gradientId = useId().replace(/:/g, "");
  const margin = { left: -15, right: 8 };

  const axes = (
    <>
      <CartesianGrid
        vertical={false}
        stroke="var(--border)"
        strokeDasharray="3 3"
      />
      <XAxis dataKey={xKey} tickLine={false} axisLine={false} fontSize={12} />
      <YAxis
        allowDecimals={false}
        tickLine={false}
        axisLine={false}
        fontSize={12}
      />
      <Tooltip
        contentStyle={tooltipStyle}
        cursor={{ fill: "var(--secondary)" }}
        formatter={(v) => (format ? format(Number(v)) : Number(v))}
      />
    </>
  );

  return (
    <div className={height}>
      <ResponsiveContainer width="100%" height="100%">
        {kind === "area" ? (
          <AreaChart data={data} margin={margin}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--primary)" stopOpacity={0.4} />
                <stop offset="1" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            {axes}
            <Area
              type="monotone"
              dataKey={dataKey}
              name={label}
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
            />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={margin}>
            {axes}
            <Bar
              dataKey={dataKey}
              name={label}
              fill="var(--primary)"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export const Donut = ({
  data,
  colorOf,
}: {
  data: { name: string; value: number }[];
  colorOf: (name: string, index: number) => string;
}) =>
  data.length === 0 ? (
    <Empty text="No data yet." />
  ) : (
    <div className="flex h-56 items-center">
      <div className="h-full w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="60%"
              outerRadius="90%"
              paddingAngle={3}
              stroke="none"
            >
              {data.map((d, i) => (
                <Cell key={d.name} fill={colorOf(d.name, i)} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-1/2 space-y-2">
        {data.map((d, i) => (
          <li
            key={d.name}
            className="flex items-center justify-between text-sm"
          >
            <span className="flex items-center gap-2 capitalize text-foreground">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: colorOf(d.name, i) }}
              />
              {d.name.toLowerCase()}
            </span>
            <span className="font-semibold text-foreground">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );

export const ListCard = ({
  title,
  icon: Icon,
  href,
  empty,
  isEmpty,
  children,
}: {
  title: string;
  icon: LucideIcon;
  href?: string;
  empty: string;
  isEmpty: boolean;
  children: ReactNode;
}) => (
  <Animate type="fadeUp" className="rounded-2xl border bg-card p-5">
    <div className="flex items-center justify-between">
      <h3 className="flex items-center gap-2 font-semibold text-foreground">
        <Icon className="h-4 w-4 text-primary" /> {title}
      </h3>
      {href && (
        <Link
          href={href}
          className="group flex items-center gap-1 text-xs font-semibold text-primary"
        >
          View all{" "}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
    <div className="mt-4 space-y-3">
      {isEmpty ? <Empty text={empty} /> : children}
    </div>
  </Animate>
);

export const ProgressList = ({
  campaigns,
}: {
  campaigns: {
    id: string;
    title: string;
    raisedAmount: number;
    targetAmount: number;
    status?: string;
  }[];
}) => (
  <div className="space-y-4">
    {campaigns.map((c) => {
      const p = progressOf(c.raisedAmount, c.targetAmount);
      return (
        <div key={c.id}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <p className="truncate font-semibold text-foreground">{c.title}</p>
            <span className="shrink-0 text-xs font-bold text-primary">
              {p}%
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${p}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatMoney(c.raisedAmount)} of {formatMoney(c.targetAmount)}
            {c.status ? ` · ${c.status.toLowerCase()}` : ""}
          </p>
        </div>
      );
    })}
  </div>
);
