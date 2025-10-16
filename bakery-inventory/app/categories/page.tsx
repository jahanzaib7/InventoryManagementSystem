"use client"

import AppShell from "@/components/app-shell"
import { useCategories, useProducts, useRole, type Category } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMemo, useState } from "react"

export default function CategoriesPage() {
  const { categories, add, update } = useCategories()
  const { products } = useProducts()
  const { role } = useRole()
  const canEdit = role === "Admin"

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    products.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1))
    return map
  }, [products])

  const [newName, setNewName] = useState("")

  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-balance">Product Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="w-28 text-right">Products</TableHead>
                  <TableHead className="w-40">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((c) => (
                  <CategoryRow key={c.id} cat={c} count={counts.get(c.name) ?? 0} canEdit={canEdit} onSave={update} />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{canEdit ? "Add Category" : "View Only"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Muffins"
                disabled={!canEdit}
              />
            </div>
            <Button
              onClick={() => {
                if (!canEdit) return
                const name = newName.trim()
                if (!name) return
                add({ name })
                setNewName("")
              }}
              disabled={!canEdit}
            >
              Add Category
            </Button>
            <p className="text-xs text-muted-foreground">
              Admins can add or rename categories. Staff have read-only access.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}

function CategoryRow({
  cat,
  count,
  canEdit,
  onSave,
}: {
  cat: Category
  count: number
  canEdit: boolean
  onSave: (c: Category) => void
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(cat.name)
  return (
    <TableRow>
      <TableCell>
        {editing ? (
          <Input value={name} onChange={(e) => setName(e.target.value)} disabled={!canEdit} />
        ) : (
          <span className="font-medium">{cat.name}</span>
        )}
      </TableCell>
      <TableCell className="text-right">{count}</TableCell>
      <TableCell>
        {canEdit ? (
          editing ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => {
                  const n = name.trim()
                  if (!n) return
                  onSave({ ...cat, name: n })
                  setEditing(false)
                }}
              >
                Save
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setName(cat.name)
                  setEditing(false)
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
              Rename
            </Button>
          )
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>
    </TableRow>
  )
}
