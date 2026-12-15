import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CartLine } from './api'

interface CartCtx {
  lines: CartLine[]
  count: number
  total: number
  add: (item: { id: string; name: string; price: number }, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
}

const Ctx = createContext<CartCtx | null>(null)
const KEY = 'cb:cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? (JSON.parse(raw) as CartLine[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      /* ignore */
    }
  }, [lines])

  const add: CartCtx['add'] = (item, qty = 1) =>
    setLines((ls) => {
      const found = ls.find((l) => l.id === item.id)
      if (found) return ls.map((l) => (l.id === item.id ? { ...l, qty: l.qty + qty } : l))
      return [...ls, { id: item.id, name: item.name, price: item.price, qty }]
    })

  const setQty: CartCtx['setQty'] = (id, qty) =>
    setLines((ls) =>
      qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l)),
    )

  const remove: CartCtx['remove'] = (id) => setLines((ls) => ls.filter((l) => l.id !== id))
  const clear = () => setLines([])

  const value = useMemo<CartCtx>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0)
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
    return { lines, count, total, add, setQty, remove, clear }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart(): CartCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used within CartProvider')
  return c
}
