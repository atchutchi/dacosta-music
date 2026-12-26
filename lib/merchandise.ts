import type { Product } from "./database.types"
import { availableStock } from "./product-selection.ts"

// The photography and the silhouettes in merch.module.css belong to these editions.
export const editions = [
  {
    slug: "akhet-ade-2026-limited-edition-oversized-t-shirt",
    artist: "AKHET",
    show: "ADE 2026",
    front: "/images/merch/akhet-ade-2026-front.webp",
    back: "/images/merch/akhet-ade-2026-back.webp",
  },
  {
    slug: "caiiro-london-2025-limited-edition-oversized-t-shirt",
    artist: "Caiiro",
    show: "London 2025",
    front: "/images/Mock-Up-Front-HQ.webp",
    back: "/images/Mock-Up-Back-HQ.webp",
  },
] as const

type MerchRow = Pick<Product, "slug" | "price" | "stock_quantity" | "sizes" | "stock_by_size">

export function availableEditions(products: MerchRow[]) {
  return editions.flatMap(edition => {
    const product = products.find(p => p.slug === edition.slug)
    if (!product || !Number.isFinite(product.price) || product.price <= 0) return []
    const inStock = product.sizes?.length
      ? product.sizes.some(size => availableStock(product, size) > 0)
      : availableStock(product) > 0
    return inStock ? [{ ...edition, price: product.price }] : []
  })
}

export type Edition = ReturnType<typeof availableEditions>[number]
