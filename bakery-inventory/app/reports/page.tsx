"use client"

import AppShell from "@/components/app-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useIngredients, useOrders, usePurchases, useUsage, profitSeries, usageSeriesByIngredient } from "@/lib/data"
import { ProfitCombo } from "@/components/charts/profit-combo"
import { UsageBar } from "@/components/charts/usage-bar"

export default function ReportsPage() {
  const { orders } = useOrders()
  const { purchases } = usePurchases()
  const { usage } = useUsage()
  const { ingredients } = useIngredients()

  const profit = profitSeries(orders, purchases, 7)
  const usageData = usageSeriesByIngredient(usage, ingredients)

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Daily Profit Margin (7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfitCombo data={profit} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ingredient Consumption</CardTitle>
          </CardHeader>
          <CardContent>
            <UsageBar data={usageData} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
