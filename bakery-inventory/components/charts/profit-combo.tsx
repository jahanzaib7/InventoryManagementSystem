"use client"

import { Bar, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, ComposedChart } from "recharts"

export function ProfitCombo({
  data,
}: {
  data: { date: string; revenue: number; cost: number; profit: number }[]
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="revenue" fill="oklch(var(--chart-2))" />
          <Bar dataKey="cost" fill="oklch(var(--chart-3))" />
          <Line type="monotone" dataKey="profit" stroke="oklch(var(--chart-4))" strokeWidth={2} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
