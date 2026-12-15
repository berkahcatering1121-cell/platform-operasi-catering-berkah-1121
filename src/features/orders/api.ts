import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { signedUrlsIn } from '@/lib/storage'

export type OrderStatus = 'Baru' | 'Dikonfirmasi' | 'Diproses' | 'Selesai' | 'Batal'
export const ORDER_STATUSES: OrderStatus[] = ['Baru', 'Dikonfirmasi', 'Diproses', 'Selesai', 'Batal']

export interface OrderItem {
  menu_item_id: string
  name: string
  price: number
  qty: number
  subtotal: number
}
export interface Order {
  id: string
  code: string
  customer_name: string
  customer_phone: string
  customer_address: string | null
  event_date: string | null
  delivery_time: string | null
  items: OrderItem[]
  subtotal: number
  note: string | null
  payment_method: 'wa' | 'transfer'
  payment_proof: string | null
  status: OrderStatus
  created_at: string
}

const ordersKey = ['orders'] as const

function unwrap<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message)
  return data as T
}

export function useOrders() {
  return useQuery({
    queryKey: ordersKey,
    queryFn: async (): Promise<Order[]> =>
      unwrap(await supabase.from('orders').select('*').order('created_at', { ascending: false })) as Order[],
  })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) =>
      unwrap(await supabase.from('orders').update({ status }).eq('id', id).select('id')),
    onSuccess: () => qc.invalidateQueries({ queryKey: ordersKey }),
  })
}

export function useDeleteOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => unwrap(await supabase.from('orders').delete().eq('id', id).select('id')),
    onSuccess: () => qc.invalidateQueries({ queryKey: ordersKey }),
  })
}

/** Signed URL for a transfer-proof path (private bucket). */
export async function orderProofUrl(path: string): Promise<string> {
  const [url] = await signedUrlsIn('order-proofs', [path])
  return url ?? ''
}
