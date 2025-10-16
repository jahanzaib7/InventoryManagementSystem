"use client"

import AppShell from "@/components/app-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useIngredients, useOrders, useProducts, lowStock, revenueSeries } from "@/lib/data"

export default function DashboardPage() {
  const { orders } = useOrders()
  const { ingredients } = useIngredients()
  const { products } = useProducts()

  const today = new Date()
  const itemsBakedToday =
    orders
      .filter((o) => new Date(o.date).toDateString() === today.toDateString())
      .reduce((sum, o) => sum + o.items.reduce((s, it) => s + it.quantity, 0), 0) || 0

  const salesToday =
    orders
      .filter((o) => new Date(o.date).toDateString() === today.toDateString())
      .reduce((sum, o) => sum + o.total, 0) || 0

  const low = lowStock(ingredients)
  const rev = revenueSeries(orders, 7)

  return (
    <AppShell>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Items Baked Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{itemsBakedToday}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Sales Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">${salesToday.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Low-Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{low.length}</div>
            <div className="text-sm text-muted-foreground">Ingredients near reorder</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">SKUs In Catalog</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{products.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-balance">Daily Revenue (7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Inline small chart to avoid extra imports here */}
            {/* Reuse revenue chart */}
            {/* Import local component */}
            <Revenue />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Low-Stock Ingredients</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ingredient</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Reorder</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {low.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      All good. No low-stock items.
                    </TableCell>
                  </TableRow>
                )}
                {low.map((i) => (
                  <TableRow key={i.id} className="bg-accent/30">
                    <TableCell>{i.name}</TableCell>
                    <TableCell>{i.quantity}</TableCell>
                    <TableCell>{i.unit}</TableCell>
                    <TableCell>{i.reorderLevel}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}

import { RevenueLine } from "@/components/charts/revenue-line"
import { revenueSeries as revenueSeriesFn } from "@/lib/data"
function Revenue() {
  const { orders } = useOrders()
  const data = revenueSeriesFn(orders, 7)
  return <RevenueLine data={data} />
}
