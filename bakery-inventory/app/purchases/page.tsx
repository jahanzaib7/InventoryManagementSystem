"use client"

import AppShell from "@/components/app-shell"
import { useIngredients, usePurchases } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { useRole } from "@/lib/data"

export default function PurchasesPage() {
  const { purchases, add } = usePurchases()
  const { ingredients } = useIngredients()
  const { role } = useRole()
  const canEdit = role === "Admin"

  const [form, setForm] = useState({
    ingredientId: ingredients[0]?.id ?? "",
    quantity: 0,
    unitCost: 0,
    vendor: "",
  })

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Purchase Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Ingredient</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Unit Cost</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Vendor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchases.map((p) => {
                  const ing = ingredients.find((i) => i.id === p.ingredientId)
                  return (
                    <TableRow key={p.id}>
                      <TableCell>{new Date(p.date).toLocaleString()}</TableCell>
                      <TableCell>{ing?.name ?? p.ingredientId}</TableCell>
                      <TableCell>{p.quantity}</TableCell>
                      <TableCell>${p.unitCost.toFixed(2)}</TableCell>
                      <TableCell>${p.totalCost.toFixed(2)}</TableCell>
                      <TableCell>{p.vendor}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{canEdit ? "Add Purchase" : "View Only"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Ingredient</Label>
                <Select
                  value={form.ingredientId}
                  onValueChange={(v) => setForm((f) => ({ ...f, ingredientId: v }))}
                  disabled={!canEdit}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ingredients.map((i) => (
                      <SelectItem key={i.id} value={i.id}>
                        {i.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Quantity</Label>
                <Input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
                  disabled={!canEdit}
                />
              </div>
              <div>
                <Label>Unit Cost</Label>
                <Input
                  type="number"
                  value={form.unitCost}
                  onChange={(e) => setForm((f) => ({ ...f, unitCost: Number(e.target.value) }))}
                  disabled={!canEdit}
                />
              </div>
              <div className="col-span-2">
                <Label>Vendor</Label>
                <Input
                  value={form.vendor}
                  onChange={(e) => setForm((f) => ({ ...f, vendor: e.target.value }))}
                  placeholder="Acme Supplies"
                  disabled={!canEdit}
                />
              </div>
            </div>
            <Button
              onClick={() => {
                if (!canEdit) return
                if (!form.ingredientId || form.quantity <= 0) return
                add(form)
                setForm({
                  ingredientId: ingredients[0]?.id ?? "",
                  quantity: 0,
                  unitCost: 0,
                  vendor: "",
                })
              }}
              disabled={!canEdit}
            >
              Add Purchase
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
