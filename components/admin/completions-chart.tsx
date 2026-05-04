"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp } from "lucide-react"

export type MonthlyCompletion = {
  month: string  // e.g. "Jan", "Feb"
  count: number
}

type Props = { data: MonthlyCompletion[] }

export function CompletionsChart({ data }: Props) {
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b px-5 py-3">
        <TrendingUp className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Monthly Completions</h2>
        <span className="ml-auto text-xs text-muted-foreground">Last 6 months</span>
      </div>
      <div className="px-2 py-4">
        {data.every((d) => d.count === 0) ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No completions in the last 6 months yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.5rem",
                  border: "1px solid hsl(var(--border))",
                  background: "hsl(var(--card))",
                  color: "hsl(var(--card-foreground))",
                  fontSize: 12,
                }}
                cursor={{ fill: "hsl(var(--accent))" }}
                formatter={(value) => [Number(value ?? 0), "Completions"]}
              />
              <Bar
                dataKey="count"
                radius={[4, 4, 0, 0]}
                className="fill-primary"
                fill="currentColor"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
