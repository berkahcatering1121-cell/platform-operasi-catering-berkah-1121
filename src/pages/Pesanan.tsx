import { useMemo, useState } from 'react'
import PageHeader from '@/components/PageHeader'
import { Card, EmptyState, ErrorState, LoadingRows } from '@/components/ui/Card'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { formatDate, formatRupiah } from '@/lib/format'
import { BUSINESS } from '@/lib/business'
import {
  ORDER_STATUSES,
  orderProofUrl,
  useDeleteOrder,
  useOrders,
  useUpdateOrderStatus,
  type Order,
  type OrderStatus,
} from '@/features/orders/api'

const STATUS_STYLE: Record<OrderStatus, string> = {
  Baru: 'bg-warn-bg text-warn-text border-warn-border',
  Dikonfirmasi: 'bg-master-bg text-master-text border-master-border',
  Diproses: 'bg-gold-tint text-gold-text border-gold-border',
  Selesai: 'bg-ok-bg text-ok-text border-ok-border',
  Batal: 'bg-danger-bg text-danger border-danger-border',
}

function waHref(phone: string, code: string) {
  // Normalise local 08… to 628… for wa.me.
  let p = phone.replace(/[^0-9]/g, '')
  if (p.startsWith('0')) p = '62' + p.slice(1)
  const msg = `Halo, terima kasih sudah memesan di ${BUSINESS.name}. Pesanan ${code}…`
  return `https://wa.me/${p}?text=${encodeURIComponent(msg)}`
}

function OrderCard({ order }: { order: Order }) {
  const update = useUpdateOrderStatus()
  const del = useDeleteOrder()
  const [confirmDel, setConfirmDel] = useState(false)
  const [proofBusy, setProofBusy] = useState(false)

  const openProof = async () => {
    if (!order.payment_proof) return
    setProofBusy(true)
    try {
      const url = await orderProofUrl(order.payment_proof)
      if (url) window.open(url, '_blank', 'noopener')
    } finally {
      setProofBusy(false)
    }
  }

  return (
    <div className="rounded-card border border-app-border bg-app-card p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[14.5px] font-extrabold text-ink">{order.code}</span>
            <span className={`rounded-pill border px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[order.status]}`}>
              {order.status}
            </span>
          </div>
          <div className="mt-0.5 text-[12px] text-ink-muted">{formatDate(order.created_at)}</div>
        </div>
        <div className="text-right">
          <div className="text-[17px] font-extrabold text-brand">{formatRupiah(order.subtotal)}</div>
          <div className="text-[11.5px] font-semibold text-ink-muted">
            {order.payment_method === 'transfer' ? 'Bayar Online' : 'Konfirmasi WA'}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
        <div className="text-[12.5px] text-ink-body">
          <span className="text-ink-faint">Pemesan:</span> <b className="text-ink">{order.customer_name}</b>
        </div>
        <div className="text-[12.5px] text-ink-body">
          <span className="text-ink-faint">HP:</span>{' '}
          <a href={waHref(order.customer_phone, order.code)} target="_blank" rel="noreferrer" className="font-semibold text-brand underline">
            {order.customer_phone}
          </a>
        </div>
        {order.customer_address && (
          <div className="text-[12.5px] text-ink-body sm:col-span-2">
            <span className="text-ink-faint">Alamat:</span> {order.customer_address}
          </div>
        )}
        {(order.event_date || order.delivery_time) && (
          <div className="text-[12.5px] text-ink-body">
            <span className="text-ink-faint">Acara:</span> {order.event_date ? formatDate(order.event_date) : '-'}
            {order.delivery_time ? ` · ${order.delivery_time}` : ''}
          </div>
        )}
        {order.note && (
          <div className="text-[12.5px] text-ink-body sm:col-span-2">
            <span className="text-ink-faint">Catatan:</span> {order.note}
          </div>
        )}
      </div>

      {/* Items */}
      <div className="mt-3 rounded-field border border-app-border bg-app-panel p-3">
        {order.items.map((it, i) => (
          <div key={i} className="flex items-center justify-between py-0.5 text-[12.5px] text-ink-body">
            <span className="truncate">{it.name} <span className="text-ink-faint">×{it.qty}</span></span>
            <span className="font-semibold text-ink">{formatRupiah(it.subtotal)}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="text-[12px] font-semibold text-ink-muted">Status:</label>
        <select
          value={order.status}
          onChange={(e) => update.mutate({ id: order.id, status: e.target.value as OrderStatus })}
          disabled={update.isPending}
          className="h-9 rounded-field border border-app-border bg-app-card px-2.5 text-[12.5px] font-semibold text-ink outline-none focus:border-brand"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {order.payment_proof && (
          <button
            onClick={openProof}
            disabled={proofBusy}
            className="flex h-9 items-center gap-1.5 rounded-field border border-app-border bg-app-card px-3 text-[12.5px] font-semibold text-ink-body hover:bg-app-panel disabled:opacity-60"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx="12" cy="12" r="3" /></svg>
            {proofBusy ? 'Membuka…' : 'Bukti transfer'}
          </button>
        )}

        <div className="flex-1" />
        <button
          onClick={() => setConfirmDel(true)}
          className="flex h-9 items-center rounded-field px-3 text-[12.5px] font-semibold text-danger hover:bg-danger-bg"
        >
          Hapus
        </button>
      </div>

      <ConfirmDialog
        open={confirmDel}
        onClose={() => setConfirmDel(false)}
        onConfirm={() => {
          del.mutate(order.id)
          setConfirmDel(false)
        }}
        title="Hapus pesanan?"
        message={`Pesanan ${order.code} akan dihapus permanen.`}
        confirmLabel="Hapus"
      />
    </div>
  )
}

export default function Pesanan() {
  const { data, isLoading, isError, error } = useOrders()
  const [filter, setFilter] = useState<OrderStatus | 'Semua'>('Semua')

  const counts = useMemo(() => {
    const c: Record<string, number> = { Semua: data?.length ?? 0 }
    for (const s of ORDER_STATUSES) c[s] = (data ?? []).filter((o) => o.status === s).length
    return c
  }, [data])

  const filtered = useMemo(
    () => (filter === 'Semua' ? (data ?? []) : (data ?? []).filter((o) => o.status === filter)),
    [data, filter],
  )

  return (
    <div>
      <PageHeader title="Pesanan Masuk" />

      <Card>
        {/* Filter chips */}
        <div className="mb-4 flex flex-wrap gap-2">
          {(['Semua', ...ORDER_STATUSES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-[12.5px] font-semibold transition ${
                filter === s ? 'border-brand bg-master-bg text-master-text' : 'border-app-border bg-app-card text-ink-muted hover:bg-app-panel'
              }`}
            >
              {s}
              <span className={`rounded-full px-1.5 text-[10.5px] font-bold ${filter === s ? 'bg-brand text-white' : 'bg-app-panel text-ink-faint'}`}>
                {counts[s] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {isLoading && <LoadingRows />}
        {isError && <ErrorState message={error instanceof Error ? error.message : 'Gagal memuat pesanan.'} />}
        {data && filtered.length === 0 && (
          <EmptyState message={filter === 'Semua' ? 'Belum ada pesanan masuk.' : `Tidak ada pesanan berstatus ${filter}.`} />
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      </Card>
    </div>
  )
}
