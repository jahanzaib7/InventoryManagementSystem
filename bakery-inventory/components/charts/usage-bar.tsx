"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

export function UsageBar({ data }: { data: { ingredient: string; qty: number }[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="ingredient" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="qty" fill="oklch(var(--chart-1))" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
