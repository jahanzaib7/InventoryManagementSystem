"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMemo } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { lowStock, useIngredients, useRole } from "@/lib/data"

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/ingredients", label: "Ingredients" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/sales", label: "Sales & Orders" },
  { href: "/purchases", label: "Purchases" },
  { href: "/reports", label: "Reports" },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { ingredients } = useIngredients()
  const low = lowStock(ingredients)
  const { role, setRole } = useRole()
  const navItems = useMemo(
    () =>
      nav.map((n) => ({
        ...n,
        active: pathname === n.href,
      })),
    [pathname],
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex">
        <aside className="hidden md:flex w-64 flex-col border-r bg-(--color-sidebar) text-(--color-sidebar-foreground)">
          <div className="px-4 py-6">
            <div className="text-xl font-semibold text-balance">Bakery Inventory</div>
            <div className="mt-1 text-sm text-muted-foreground">Operational Dashboard</div>
          </div>
          <nav className="flex-1 px-2 py-2">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-(--color-sidebar-accent)",
                      item.active && "bg-(--color-sidebar-accent)",
                    )}
                  >
                    <span>{item.label}</span>
                    {item.href === "/" && low.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {low.length}
                      </Badge>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="px-4 py-4 border-t">
            <div className="flex items-center justify-between">
              <span className="text-sm">Role</span>
              <div className="flex gap-2">
                <Button size="sm" variant={role === "Admin" ? "default" : "secondary"} onClick={() => setRole("Admin")}>
                  Admin
                </Button>
                <Button size="sm" variant={role === "Staff" ? "default" : "secondary"} onClick={() => setRole("Staff")}>
                  Staff
                </Button>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <header className="sticky top-0 z-10 bg-card/80 backdrop-blur border-b">
            <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
              <div className="md:hidden">
                <div className="text-lg font-semibold">Bakery Inventory</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-muted-foreground hidden md:block">
                  Signed in as <span className="font-medium">{role}</span>
                </div>
                {low.length > 0 && (
                  <Badge variant="destructive" className="rounded-full">
                    Low stock: {low.length}
                  </Badge>
                )}
              </div>
            </div>
          </header>
          <div className="mx-auto max-w-7xl px-4 py-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
