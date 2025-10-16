"use client"

import useSWR, { mutate as globalMutate } from "swr"

export type Role = "Admin" | "Staff"

export type Ingredient = {
  id: string
  name: string
  quantity: number
  unit: "kg" | "liters" | "pcs"
  reorderLevel: number
  supplier: string
}

export type Product = {
  id: string
  name: string
  category: string
  price: number
  stock: number
  imageUrl: string
}

export type OrderItem = { productId: string; quantity: number; price: number }
export type Order = { id: string; date: string; items: OrderItem[]; total: number }

export type Purchase = {
  id: string
  date: string
  ingredientId: string
  quantity: number
  unitCost: number
  vendor: string
  totalCost: number
}

export type IngredientUsage = {
  id: string
  date: string
  ingredientId: string
  quantityUsed: number
}

export type Category = {
  id: string
  name: string
}

/* Product recipes (approximate usage per unit sold) */
const recipes: Record<string, Array<{ ingredientId: string; qty: number }>> = {}

// Storage keys
const K = {
  role: "bakery.role",
  ingredients: "bakery.ingredients",
  products: "bakery.products",
  orders: "bakery.orders",
  purchases: "bakery.purchases",
  usage: "bakery.usage",
  categories: "bakery.categories",
} as const

const fetcher = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const save = (key: string, value: unknown) => {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(value))
  globalMutate(key)
}

const id = () => Math.random().toString(36).slice(2)

const todayISO = () => new Date().toISOString()

/* Seed data */
const seedIngredients: Ingredient[] = [
  { id: "ing-flour", name: "Flour", quantity: 25, unit: "kg", reorderLevel: 10, supplier: "Golden Mills Co." },
  { id: "ing-sugar", name: "Sugar", quantity: 12, unit: "kg", reorderLevel: 8, supplier: "Sweet Source Ltd." },
  { id: "ing-butter", name: "Butter", quantity: 6, unit: "kg", reorderLevel: 5, supplier: "Dairy Fresh" },
  { id: "ing-eggs", name: "Eggs", quantity: 120, unit: "pcs", reorderLevel: 60, supplier: "Happy Farms" },
  { id: "ing-milk", name: "Milk", quantity: 18, unit: "liters", reorderLevel: 8, supplier: "Dairy Fresh" },
]

const seedProducts: Product[] = [
  {
    id: "prd-sourdough",
    name: "Sourdough Bread",
    category: "Breads",
    price: 4.5,
    stock: 24,
    imageUrl: "/sourdough-bread-loaf-on-wooden-board.jpg",
  },
  {
    id: "prd-chocolate-cake",
    name: "Chocolate Cake",
    category: "Cakes",
    price: 18,
    stock: 8,
    imageUrl: "/chocolate-cake-with-frosting.png",
  },
  {
    id: "prd-croissant",
    name: "Butter Croissant",
    category: "Pastries",
    price: 3.2,
    stock: 30,
    imageUrl: "/butter-croissant-on-plate.jpg",
  },
  {
    id: "prd-oatmeal-cookie",
    name: "Oatmeal Cookie",
    category: "Cookies",
    price: 1.5,
    stock: 50,
    imageUrl: "/oatmeal-cookie-closeup.jpg",
  },
]

const seedOrders: Order[] = [
  {
    id: id(),
    date: new Date(Date.now() - 86400000).toISOString(),
    items: [
      { productId: "prd-sourdough", quantity: 6, price: 4.5 },
      { productId: "prd-croissant", quantity: 10, price: 3.2 },
    ],
    total: 6 * 4.5 + 10 * 3.2,
  },
]

const seedPurchases: Purchase[] = [
  {
    id: id(),
    date: new Date(Date.now() - 2 * 86400000).toISOString(),
    ingredientId: "ing-flour",
    quantity: 20,
    unitCost: 1.2,
    vendor: "Golden Mills Co.",
    totalCost: 24,
  },
]

const seedUsage: IngredientUsage[] = []

const seedCategories: Category[] = [
  { id: "cat-cakes", name: "Cakes" },
  { id: "cat-pastries", name: "Pastries" },
  { id: "cat-breads", name: "Breads" },
  { id: "cat-cookies", name: "Cookies" },
]

/* Recipes mapping per seed product */
;(() => {
  // define approximate recipes
  recipes["prd-sourdough"] = [
    { ingredientId: "ing-flour", qty: 0.35 },
    { ingredientId: "ing-water", qty: 0 }, // not tracked
    { ingredientId: "ing-salt", qty: 0 }, // not tracked
  ]
  recipes["prd-chocolate-cake"] = [
    { ingredientId: "ing-flour", qty: 0.5 },
    { ingredientId: "ing-sugar", qty: 0.2 },
    { ingredientId: "ing-butter", qty: 0.15 },
    { ingredientId: "ing-eggs", qty: 4 },
    { ingredientId: "ing-milk", qty: 0.2 },
  ]
  recipes["prd-croissant"] = [
    { ingredientId: "ing-flour", qty: 0.2 },
    { ingredientId: "ing-butter", qty: 0.1 },
  ]
  recipes["prd-oatmeal-cookie"] = [
    { ingredientId: "ing-flour", qty: 0.08 },
    { ingredientId: "ing-sugar", qty: 0.04 },
    { ingredientId: "ing-butter", qty: 0.03 },
  ]
})()

/* Hooks */
export function useRole() {
  const { data } = useSWR<Role>(K.role, (key) => fetcher<Role>(key, "Admin"))
  return {
    role: data ?? "Admin",
    setRole: (r: Role) => save(K.role, r),
  }
}

export function useIngredients() {
  const { data } = useSWR<Ingredient[]>(K.ingredients, (key) => fetcher<Ingredient[]>(key, seedIngredients))
  return {
    ingredients: data ?? [],
    add: (i: Omit<Ingredient, "id">) => {
      const current = fetcher<Ingredient[]>(K.ingredients, seedIngredients)
      const next = [...current, { ...i, id: id() }]
      save(K.ingredients, next)
    },
    update: (ing: Ingredient) => {
      const current = fetcher<Ingredient[]>(K.ingredients, seedIngredients)
      save(
        K.ingredients,
        current.map((i) => (i.id === ing.id ? ing : i)),
      )
    },
  }
}

export function useProducts() {
  const { data } = useSWR<Product[]>(K.products, (key) => fetcher<Product[]>(key, seedProducts))
  return {
    products: data ?? [],
    add: (p: Omit<Product, "id">) => {
      const current = fetcher<Product[]>(K.products, seedProducts)
      save(K.products, [...current, { ...p, id: id() }])
    },
    update: (p: Product) => {
      const current = fetcher<Product[]>(K.products, seedProducts)
      save(
        K.products,
        current.map((x) => (x.id === p.id ? p : x)),
      )
    },
  }
}

export function useOrders() {
  const { data } = useSWR<Order[]>(K.orders, (key) => fetcher<Order[]>(key, seedOrders))
  return {
    orders: data ?? [],
  }
}

export function usePurchases() {
  const { data } = useSWR<Purchase[]>(K.purchases, (key) => fetcher<Purchase[]>(key, seedPurchases))
  return {
    purchases: data ?? [],
    add: (p: Omit<Purchase, "id" | "totalCost" | "date">) => {
      const now = todayISO()
      const totalCost = p.quantity * p.unitCost
      const currentP = fetcher<Purchase[]>(K.purchases, seedPurchases)
      const nextPurchase: Purchase = { ...p, id: id(), totalCost, date: now }
      save(K.purchases, [nextPurchase, ...currentP])

      // Update ingredient quantity
      const ings = fetcher<Ingredient[]>(K.ingredients, seedIngredients)
      save(
        K.ingredients,
        ings.map((i) => (i.id === p.ingredientId ? { ...i, quantity: i.quantity + p.quantity } : i)),
      )
    },
  }
}

function saveUsage(entries: IngredientUsage[]) {
  const current = fetcher<IngredientUsage[]>(K.usage, seedUsage)
  save(K.usage, [...entries, ...current])
}

export function useUsage() {
  const { data } = useSWR<IngredientUsage[]>(K.usage, (key) => fetcher<IngredientUsage[]>(key, seedUsage))
  return { usage: data ?? [] }
}

export function useCategories() {
  const { data } = useSWR<Category[]>(K.categories, (key) => fetcher<Category[]>(key, seedCategories))
  return {
    categories: data ?? [],
    add: (c: Omit<Category, "id">) => {
      const current = fetcher<Category[]>(K.categories, seedCategories)
      // prevent duplicates (case-insensitive)
      if (current.some((x) => x.name.toLowerCase() === c.name.trim().toLowerCase())) return
      const next = [...current, { ...c, id: id() }]
      save(K.categories, next)
    },
    update: (cat: Category) => {
      const current = fetcher<Category[]>(K.categories, seedCategories)
      save(
        K.categories,
        current.map((x) => (x.id === cat.id ? cat : x)),
      )
    },
  }
}

/* Domain helpers */
export function lowStock(ingredients: Ingredient[]) {
  return ingredients.filter((i) => i.quantity <= i.reorderLevel)
}

export function revenueSeries(orders: Order[], days = 7) {
  const map = new Map<string, number>()
  for (let d = days - 1; d >= 0; d--) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - d)
    map.set(date.toISOString(), 0)
  }
  orders.forEach((o) => {
    const day = new Date(o.date)
    day.setHours(0, 0, 0, 0)
    const key = day.toISOString()
    if (map.has(key)) map.set(key, (map.get(key) ?? 0) + o.total)
  })
  return Array.from(map.entries()).map(([date, revenue]) => ({
    date: new Date(date).toLocaleDateString(),
    revenue: Math.round(revenue * 100) / 100,
  }))
}

export function profitSeries(orders: Order[], purchases: Purchase[], days = 7) {
  const rev = revenueSeries(orders, days)
  const mapCost = new Map<string, number>()
  rev.forEach((r) => mapCost.set(r.date, 0))
  purchases.forEach((p) => {
    const d = new Date(p.date)
    d.setHours(0, 0, 0, 0)
    const key = d.toLocaleDateString()
    if (mapCost.has(key)) mapCost.set(key, (mapCost.get(key) ?? 0) + p.totalCost)
  })
  return rev.map((r) => ({
    date: r.date,
    revenue: r.revenue,
    cost: Math.round((mapCost.get(r.date) ?? 0) * 100) / 100,
    profit: Math.round((r.revenue - (mapCost.get(r.date) ?? 0)) * 100) / 100,
  }))
}

export function usageSeriesByIngredient(usage: IngredientUsage[], ingredients: Ingredient[]) {
  const byName = (id: string) => ingredients.find((i) => i.id === id)?.name ?? id
  const map = new Map<string, number>()
  usage.forEach((u) => {
    const key = byName(u.ingredientId)
    map.set(key, (map.get(key) ?? 0) + u.quantityUsed)
  })
  return Array.from(map.entries()).map(([name, qty]) => ({ ingredient: name, qty: Math.round(qty * 100) / 100 }))
}

/* POS: record order, update product stock, deduct ingredients per recipe, track usage */
export function recordOrder(items: Array<{ productId: string; quantity: number }>) {
  const now = todayISO()

  const products = fetcher<Product[]>(K.products, seedProducts)
  const productMap = new Map(products.map((p) => [p.id, p]))

  // compute total and update stocks
  let total = 0
  const nextProducts = products.map((p) => ({ ...p }))
  const usageEntries: IngredientUsage[] = []

  items.forEach(({ productId, quantity }) => {
    const p = productMap.get(productId)
    if (!p) return
    total += p.price * quantity
    const idx = nextProducts.findIndex((x) => x.id === productId)
    if (idx >= 0) nextProducts[idx].stock = Math.max(0, nextProducts[idx].stock - quantity)

    const rec = recipes[productId] ?? []
    rec.forEach((r) => {
      if (!r.qty) return
      const ings = fetcher<Ingredient[]>(K.ingredients, seedIngredients)
      const ing = ings.find((i) => i.id === r.ingredientId)
      if (!ing) return
      const usedQty = r.qty * quantity
      // update ingredient quantity
      const updated = ings.map((i) => (i.id === ing.id ? { ...i, quantity: Math.max(0, i.quantity - usedQty) } : i))
      save(K.ingredients, updated)
      usageEntries.push({ id: id(), date: now, ingredientId: ing.id, quantityUsed: usedQty })
    })
  })

  const order: Order = {
    id: id(),
    date: now,
    items: items.map(({ productId, quantity }) => ({
      productId,
      quantity,
      price: productMap.get(productId)?.price ?? 0,
    })),
    total: Math.round(total * 100) / 100,
  }

  const currentOrders = fetcher<Order[]>(K.orders, seedOrders)
  save(K.orders, [order, ...currentOrders])
  save(K.products, nextProducts)
  if (usageEntries.length) saveUsage(usageEntries)

  return order
}
