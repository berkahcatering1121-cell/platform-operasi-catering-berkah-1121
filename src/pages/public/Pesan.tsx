import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatRupiah } from '@/lib/format'
import { BUSINESS, waLink } from '@/lib/business'
import { useCart } from '@/features/storefront/CartContext'
import { useSubmitOrder, type PaymentMethod } from '@/features/storefront/api'

const inputCls =
  'h-11 w-full rounded-field border border-app-border bg-app-card px-3.5 text-[14px] text-ink outline-none transition placeholder:text-ink-faint focus:border-brand focus:ring-2 focus:ring-brand/20'

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-body">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
    </div>
  )
}

export default function Pesan() {
  const { lines, setQty, remove, total, clear } = useCart()
  const submit = useSubmitOrder()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('wa')
  const [proof, setProof] = useState<File | null>(null)
  const [done, setDone] = useState<{ code: string } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const canSubmit = useMemo(
    () => lines.length > 0 && name.trim() && phone.trim() && !submit.isPending,
    [lines.length, name, phone, submit.isPending],
  )

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setErr(null)
    try {
      const res = await submit.mutateAsync({
        customer_name: name,
        customer_phone: phone,
        customer_address: address,
        event_date: date,
        delivery_time: time,
        note,
        payment_method: method,
        lines,
        proofFile: proof,
      })
      // Compose a WhatsApp confirmation the customer can send to the admin.
      const itemLines = lines.map((l) => `• ${l.name} x${l.qty} = ${formatRupiah(l.price * l.qty)}`).join('\n')
      const msg =
        `Halo Catering Berkah 1121, saya mau konfirmasi pesanan:\n\n` +
        `No. Pesanan: ${res.code}\n` +
        `Nama: ${name}\nHP: ${phone}\n` +
        (address ? `Alamat: ${address}\n` : '') +
        (date ? `Tanggal acara: ${date}\n` : '') +
        (time ? `Jam: ${time}\n` : '') +
        `\n${itemLines}\n\nTotal: ${formatRupiah(total)}\n` +
        `Pembayaran: ${method === 'transfer' ? 'Transfer' : 'Konfirmasi via WhatsApp'}`
      clear()
      setDone({ code: res.code })
      // Open WhatsApp in a new tab as the natural next step.
      window.open(waLink(msg), '_blank', 'noopener')
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Gagal mengirim pesanan.')
    }
  }

  // ---------- success ----------
  if (done) {
    return (
      <div className="mx-auto w-full max-w-content px-5 py-16 md:px-8">
        <div className="mx-auto max-w-md rounded-card border border-app-border bg-app-card p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ok-bg">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6F4A2A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5" /></svg>
          </div>
          <h1 className="mt-4 text-[20px] font-extrabold text-ink">Pesanan terkirim!</h1>
          <p className="mt-1.5 text-[13px] text-ink-muted">
            Nomor pesanan Anda <b className="text-ink">{done.code}</b>. Tim kami akan menghubungi Anda untuk konfirmasi.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={waLink(`Halo, saya ingin menanyakan pesanan ${done.code} atas nama ${name || ''}.`)}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center justify-center rounded-pill bg-brand text-[14px] font-extrabold text-white transition hover:bg-brand-dark"
            >
              Hubungi via WhatsApp
            </a>
            <Link to="/toko" className="flex h-11 items-center justify-center rounded-pill border border-app-border bg-app-card text-[14px] font-bold text-ink-body transition hover:bg-app-panel">
              Kembali ke Menu
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ---------- empty cart ----------
  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-content px-5 py-20 md:px-8">
        <div className="mx-auto max-w-md rounded-card border border-app-border bg-app-card p-10 text-center shadow-card">
          <img src="/assets/app-icon.png" alt="" width={52} height={52} className="mx-auto opacity-30" />
          <h1 className="mt-4 text-[18px] font-extrabold text-ink">Keranjang masih kosong</h1>
          <p className="mt-1.5 text-[13px] text-ink-muted">Pilih menu dulu untuk mulai memesan.</p>
          <Link to="/toko" className="mt-6 inline-flex h-11 items-center rounded-pill bg-brand px-6 text-[14px] font-extrabold text-white transition hover:bg-brand-dark">
            Lihat Menu
          </Link>
        </div>
      </div>
    )
  }

  // ---------- checkout ----------
  return (
    <div className="mx-auto w-full max-w-content px-5 py-10 md:px-8">
      <h1 className="text-[26px] font-extrabold tracking-tight text-ink">Pesanan Anda</h1>
      <p className="mt-1 text-[13px] text-ink-muted">Periksa pesanan, isi data, lalu kirim. Pembayaran bisa transfer atau konfirmasi via WhatsApp.</p>

      <form onSubmit={onSubmit} className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left: items + form */}
        <div className="space-y-6">
          {/* Cart */}
          <div className="rounded-card border border-app-border bg-app-card p-4 shadow-card sm:p-5">
            <div className="mb-3 text-[13px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Menu dipesan</div>
            <div className="divide-y divide-app-border">
              {lines.map((l) => (
                <div key={l.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-bold text-ink">{l.name}</div>
                    <div className="text-[12px] text-ink-muted">{formatRupiah(l.price)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setQty(l.id, l.qty - 1)} className="flex h-8 w-8 items-center justify-center rounded-field border border-app-border text-ink-body hover:bg-app-panel">−</button>
                    <span className="w-8 text-center text-[13.5px] font-bold text-ink">{l.qty}</span>
                    <button type="button" onClick={() => setQty(l.id, l.qty + 1)} className="flex h-8 w-8 items-center justify-center rounded-field border border-app-border text-ink-body hover:bg-app-panel">+</button>
                  </div>
                  <div className="w-24 text-right text-[13.5px] font-extrabold text-ink">{formatRupiah(l.price * l.qty)}</div>
                  <button type="button" onClick={() => remove(l.id)} aria-label="Hapus" className="text-ink-faint hover:text-danger">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Customer form */}
          <div className="rounded-card border border-app-border bg-app-card p-4 shadow-card sm:p-5">
            <div className="mb-4 text-[13px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Data pemesan</div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nama" required><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap" /></Field>
              <Field label="No. WhatsApp / HP" required><input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" inputMode="tel" /></Field>
              <div className="sm:col-span-2">
                <Field label="Alamat pengiriman"><textarea className={inputCls + ' h-20 py-2.5'} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Alamat lengkap (opsional)" /></Field>
              </div>
              <Field label="Tanggal acara"><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <Field label="Jam pengiriman"><input type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} /></Field>
              <div className="sm:col-span-2">
                <Field label="Catatan"><textarea className={inputCls + ' h-20 py-2.5'} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan tambahan (opsional)" /></Field>
              </div>
            </div>
          </div>

          {/* Payment method */}
          <div className="rounded-card border border-app-border bg-app-card p-4 shadow-card sm:p-5">
            <div className="mb-4 text-[13px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Metode pembayaran</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {([
                { v: 'wa', t: 'Konfirmasi via WhatsApp', d: 'Pesan dulu, bayar menyusul. Admin menghubungi Anda untuk konfirmasi & total akhir.' },
                { v: 'transfer', t: 'Transfer Bank', d: 'Bayar via transfer ke rekening kami, lalu unggah bukti transfer di bawah.' },
              ] as const).map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setMethod(opt.v)}
                  className={`rounded-field border p-3.5 text-left transition ${
                    method === opt.v ? 'border-brand bg-master-bg ring-2 ring-brand/15' : 'border-app-border bg-app-card hover:bg-app-panel'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${method === opt.v ? 'border-brand' : 'border-app-border'}`}>
                      {method === opt.v && <span className="h-2 w-2 rounded-full bg-brand" />}
                    </span>
                    <span className="text-[13.5px] font-extrabold text-ink">{opt.t}</span>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">{opt.d}</p>
                </button>
              ))}
            </div>

            {method === 'transfer' && (
              <div className="mt-4 rounded-field border border-gold-border bg-gold-tint p-4">
                <div className="text-[12.5px] font-bold text-ink">Transfer ke:</div>
                <div className="mt-1.5 text-[14px] font-extrabold text-ink">
                  {BUSINESS.bank.name} · {BUSINESS.bank.account}
                </div>
                <div className="text-[12.5px] text-ink-body">a.n. {BUSINESS.bank.holder}</div>
                {BUSINESS.qrisImageUrl && (
                  <img src={BUSINESS.qrisImageUrl} alt="QRIS" className="mt-3 h-40 w-40 rounded-field border border-app-border object-contain" />
                )}
                <div className="mt-4">
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-body">Unggah bukti transfer (opsional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProof(e.target.files?.[0] ?? null)}
                    className="block w-full text-[12.5px] text-ink-body file:mr-3 file:rounded-field file:border-0 file:bg-brand file:px-3.5 file:py-2 file:text-[12.5px] file:font-bold file:text-white hover:file:bg-brand-dark"
                  />
                  {proof && <div className="mt-1.5 text-[11.5px] text-ink-muted">{proof.name}</div>}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-app-border bg-app-card p-5 shadow-card">
            <div className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Ringkasan</div>
            <div className="mt-4 flex items-center justify-between text-[13.5px] text-ink-body">
              <span>Subtotal</span>
              <span className="font-bold text-ink">{formatRupiah(total)}</span>
            </div>
            <p className="mt-1 text-[11px] text-ink-faint">Ongkir & biaya lain (bila ada) dikonfirmasi admin.</p>
            <div className="my-4 h-px bg-app-border" />
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-ink">Total</span>
              <span className="text-[19px] font-extrabold text-brand">{formatRupiah(total)}</span>
            </div>

            {err && <div className="mt-4 rounded-field border border-danger-border bg-danger-bg px-3 py-2 text-[12px] font-medium text-danger">{err}</div>}

            <button
              type="submit"
              disabled={!canSubmit}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-pill bg-brand text-[15px] font-extrabold text-white shadow-card transition hover:bg-brand-dark disabled:opacity-60"
            >
              {submit.isPending ? 'Mengirim…' : 'Kirim Pesanan'}
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-faint">
              Dengan mengirim, Anda menyetujui{' '}
              <Link to="/toko/ketentuan" className="underline hover:text-brand">Ketentuan</Link> &{' '}
              <Link to="/toko/privasi" className="underline hover:text-brand">Privasi</Link>.
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}
