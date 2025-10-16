"use client"

import AppShell from "@/components/app-shell"
import { useProducts, useRole, useCategories, type Product } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Image from "next/image"
import { useState } from "react"

export default function ProductsPage() {
  const { products, add, update } = useProducts()
  const { role } = useRole()
  const { categories } = useCategories()
  const canEdit = role === "Admin"

  const [form, setForm] = useState<Omit<Product, "id">>({
    name: "",
    category: categories[0]?.name ?? "Breads",
    price: 0,
    stock: 0,
    imageUrl: "/bakery-product-photo.jpg",
  })

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Catalog</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="border rounded-lg overflow-hidden bg-card">
                  <Image
                    src={p.imageUrl || "/placeholder.svg"}
                    width={400}
                    height={300}
                    alt={`${p.name} photo`}
                    className="w-full h-28 object-cover"
                  />
                  <div className="p-3 space-y-1">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-sm text-muted-foreground">{p.category}</div>
                    <div className="flex items-center justify-between text-sm">
                      <span>${p.price.toFixed(2)}</span>
                      <span>Stock: {p.stock}</span>
                    </div>
                    {canEdit && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={
                          () => update({ ...p, stock: p.stock + 1 }) // quick restock +1
                        }
                      >
                        +1 Stock
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{canEdit ? "Add Product" : "View Only"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Banana Bread"
                  disabled={!canEdit}
                />
              </div>
              <div>
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v: any) => setForm((f) => ({ ...f, category: v }))}
                  disabled={!canEdit}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length > 0 ? (
                      categories.map((c) => (
                        <SelectItem key={c.id} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))
                    ) : (
                      <>
                        <SelectItem value="Cakes">Cakes</SelectItem>
                        <SelectItem value="Pastries">Pastries</SelectItem>
                        <SelectItem value="Breads">Breads</SelectItem>
                        <SelectItem value="Cookies">Cookies</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Price</Label>
                <Input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                  placeholder="0.00"
                  disabled={!canEdit}
                />
              </div>
              <div>
                <Label>Stock</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
                  placeholder="0"
                  disabled={!canEdit}
                />
              </div>
              <div className="col-span-2">
                <Label>Image URL</Label>
                <Input
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="/bustling-bakery.png"
                  disabled={!canEdit}
                />
              </div>
            </div>
            <Button
              onClick={() => {
                if (!canEdit) return
                if (!form.name) return
                add(form)
                setForm({
                  name: "",
                  category: categories[0]?.name ?? "Breads",
                  price: 0,
                  stock: 0,
                  imageUrl: "/bakery-product-photo.jpg",
                })
              }}
              disabled={!canEdit}
            >
              Add Product
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
