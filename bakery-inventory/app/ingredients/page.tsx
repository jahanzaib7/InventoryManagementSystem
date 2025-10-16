"use client"

import AppShell from "@/components/app-shell"
import { useIngredients, useRole, type Ingredient } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useState } from "react"

export default function IngredientsPage() {
  const { ingredients, add, update } = useIngredients()
  const { role } = useRole()
  const [form, setForm] = useState<Omit<Ingredient, "id">>({
    name: "",
    quantity: 0,
    unit: "kg",
    reorderLevel: 0,
    supplier: "",
  })

  const canEdit = role === "Admin"

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ingredients</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Reorder</TableHead>
                  <TableHead>Supplier</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ingredients.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell>{i.name}</TableCell>
                    <TableCell>{i.quantity}</TableCell>
                    <TableCell>{i.unit}</TableCell>
                    <TableCell>{i.reorderLevel}</TableCell>
                    <TableCell>{i.supplier}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{canEdit ? "Add Ingredient" : "View Only"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Flour"
                  disabled={!canEdit}
                />
              </div>
              <div>
                <Label>Quantity</Label>
                <Input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
                  placeholder="0"
                  disabled={!canEdit}
                />
              </div>
              <div>
                <Label>Unit</Label>
                <Select
                  value={form.unit}
                  onValueChange={(v: any) => setForm((f) => ({ ...f, unit: v }))}
                  disabled={!canEdit}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="liters">liters</SelectItem>
                    <SelectItem value="pcs">pcs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Reorder Level</Label>
                <Input
                  type="number"
                  value={form.reorderLevel}
                  onChange={(e) => setForm((f) => ({ ...f, reorderLevel: Number(e.target.value) }))}
                  placeholder="10"
                  disabled={!canEdit}
                />
              </div>
              <div className="col-span-2">
                <Label>Supplier</Label>
                <Input
                  value={form.supplier}
                  onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
                  placeholder="Golden Mills Co."
                  disabled={!canEdit}
                />
              </div>
            </div>
            <Button
              onClick={() => {
                if (!canEdit) return
                if (!form.name) return
                add(form)
                setForm({ name: "", quantity: 0, unit: "kg", reorderLevel: 0, supplier: "" })
              }}
              disabled={!canEdit}
            >
              Add Ingredient
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
