import { useMutation, useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { uploadOrderProof } from '@/lib/storage'

// ---------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------
export interface PublicMenuItem {
  id: string
  category_id: string
  name: string
  description: string | null
  sell_price: number
  image_url: string | null
  sort: number
}
export interface PublicCategory {
  id: string
  name: string
  sort: number
  items: PublicMenuItem[]
}

export interface CartLine {
  id: string
  name: string
  price: number
  qty: number
}

export type PaymentMethod = 'wa' | 'transfer'

export interface NewOrder {
  customer_name: string
  customer_phone: string
  customer_address?: string
  event_date?: string
  delivery_time?: string
  note?: string
  payment_method: PaymentMethod
  lines: CartLine[]
  proofFile?: File | null
  /** Set when a logged-in customer places the order (links it to their account). */
  customer_id?: string | null
  customer_email?: string | null
}

function unwrap<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message)
  return data as T
}

// ---------------------------------------------------------------------
// Public catalog (anon read of menu_categories + menu_items)
// ---------------------------------------------------------------------
export function usePublicCatalog() {
  return useQuery({
    queryKey: ['storefront', 'catalog'],
    staleTime: 60_000,
    queryFn: async (): Promise<PublicCategory[]> => {
      const cats = await supabase.from('menu_categories').select('id, name, sort').order('sort')
      const categories = unwrap(cats) as { id: string; name: string; sort: number }[]

      // Try with image_url; if the column doesn't exist yet (migration 0011 belum
      // dijalankan), fall back so the menu still loads (foto tampil setelah migrasi).
      let rawRows: Record<string, unknown>[]
      const withImg = await supabase
        .from('menu_items')
        .select('id, category_id, name, description, sell_price, image_url, sort')
        .order('sort')
      if (withImg.error) {
        rawRows = unwrap(
          await supabase
            .from('menu_items')
            .select('id, category_id, name, description, sell_price, sort')
            .order('sort'),
        ) as Record<string, unknown>[]
      } else {
        rawRows = (withImg.data ?? []) as Record<string, unknown>[]
      }
      const rows = rawRows.map((r) => ({ ...(r as unknown as PublicMenuItem), image_url: (r.image_url as string | null) ?? null }))
      // Only show sellable items (harga jual > 0).
      const sellable = rows.filter((r) => Number(r.sell_price) > 0)
      return categories
        .map((c) => ({
          ...c,
          items: sellable
            .filter((r) => r.category_id === c.id)
            .sort((a, b) => a.sort - b.sort),
        }))
        .filter((c) => c.items.length > 0)
    },
  })
}

// ---------------------------------------------------------------------
// Submit an order (anon insert). Returns the created order code.
// ---------------------------------------------------------------------
export function useSubmitOrder() {
  return useMutation({
    mutationFn: async (input: NewOrder): Promise<{ id: string; code: string }> => {
      let payment_proof: string | null = null
      if (input.payment_method === 'transfer' && input.proofFile) {
        payment_proof = await uploadOrderProof(input.proofFile)
      }
      const subtotal = input.lines.reduce((s, l) => s + l.price * l.qty, 0)
      const items = input.lines.map((l) => ({
        menu_item_id: l.id,
        name: l.name,
        price: l.price,
        qty: l.qty,
        subtotal: l.price * l.qty,
      }))
      const base = {
        customer_name: input.customer_name.trim(),
        customer_phone: input.customer_phone.trim(),
        customer_address: input.customer_address?.trim() || null,
        event_date: input.event_date || null,
        delivery_time: input.delivery_time?.trim() || null,
        items,
        subtotal,
        note: input.note?.trim() || null,
        payment_method: input.payment_method,
        payment_proof,
      }
      const withAccount = {
        ...base,
        customer_id: input.customer_id ?? null,
        customer_email: input.customer_email ?? null,
      }
      // Try with account fields; if those columns don't exist yet (migration
      // 0012 belum dijalankan), fall back to the base payload.
      let res = await supabase.from('orders').insert(withAccount).select('id, code').single()
      if (res.error) {
        res = await supabase.from('orders').insert(base).select('id, code').single()
      }
      return unwrap(res) as { id: string; code: string }
    },
  })
}
