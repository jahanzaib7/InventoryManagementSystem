"use client"

import AppShell from "@/components/app-shell"
import { useProducts, recordOrder } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useMemo, useState } from "react"
import Image from "next/image"
import { useToast } from "@/hooks/use-toast"

type CartItem = { productId: string; quantity: number }

export default function SalesPage() {
  const { products } = useProducts()
  const [query, setQuery] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const { toast } = useToast()

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase()),
      ),
    [products, query],
  )

  const addToCart = (productId: string) => {
    setCart((c) => {
      const ix = c.findIndex((i) => i.productId === productId)
      if (ix >= 0) {
        const next = [...c]
        next[ix] = { ...next[ix], quantity: next[ix].quantity + 1 }
        return next
      }
      return [...c, { productId, quantity: 1 }]
    })
  }

  const total = useMemo(
    () =>
      cart.reduce((sum, ci) => {
        const p = products.find((x) => x.id === ci.productId)
        return sum + (p ? p.price * ci.quantity : 0)
      }, 0),
    [cart, products],
  )

  const complete = () => {
    if (cart.length === 0) return
    const order = recordOrder(cart)
    setCart([])
    toast({
      title: "Order Completed",
      description: `Order ${order.id.slice(0, 6)} • Total $${order.total.toFixed(2)}`,
    })
  }

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-balance">Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Search by name or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p.id)}
                  className="text-left border rounded-lg overflow-hidden bg-card hover:bg-accent/40 transition"
                >
                  <Image
                    src={p.imageUrl || "/placeholder.svg"}
                    width={400}
                    height={300}
                    alt={`${p.name} photo`}
                    className="w-full h-24 object-cover"
                  />
                  <div className="p-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-sm text-muted-foreground">{p.category}</div>
                    <div className="flex items-center justify-between text-sm">
                      <span>${p.price.toFixed(2)}</span>
                      <span>Stock {p.stock}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-1/2">Item</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cart.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground">
                      No items. Click products to add.
                    </TableCell>
                  </TableRow>
                )}
                {cart.map((ci) => {
                  const p = products.find((x) => x.id === ci.productId)
                  if (!p) return null
                  return (
                    <TableRow key={ci.productId}>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="secondary"
                            onClick={() =>
                              setCart((c) =>
                                c
                                  .map((x) =>
                                    x.productId === ci.productId ? { ...x, quantity: Math.max(0, x.quantity - 1) } : x,
                                  )
                                  .filter((x) => x.quantity > 0),
                              )
                            }
                          >
                            -
                          </Button>
                          <span>{ci.quantity}</span>
                          <Button
                            size="icon"
                            variant="secondary"
                            onClick={() =>
                              setCart((c) =>
                                c.map((x) => (x.productId === ci.productId ? { ...x, quantity: x.quantity + 1 } : x)),
                              )
                            }
                          >
                            +
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>${(p.price * ci.quantity).toFixed(2)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Total</div>
              <div className="text-xl font-semibold">${total.toFixed(2)}</div>
            </div>
            <Button className="w-full" onClick={complete} disabled={cart.length === 0}>
              Complete Order
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
