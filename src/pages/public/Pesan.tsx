import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatRupiah } from '@/lib/format'
import { BUSINESS, waLink } from '@/lib/business'
import { useAuth } from '@/auth/AuthProvider'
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
  const { session, signInWithGoogle } = useAuth()
  const submit = useSubmitOrder()

  const user = session?.user
  const accountName =
    (user?.user_metadata?.full_name as string) || (user?.user_metadata?.name as string) || ''
  const accountEmail = user?.email ?? ''

  const [googleBusy, setGoogleBusy] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('wa')
  const [done, setDone] = useState<{ code: string } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  // Prefill the name from the signed-in account (once, if still empty).
  useEffect(() => {
    if (accountName) setName((n) => n || accountName)
  }, [accountName])

  const google = async () => {
    if (googleBusy) return
    setGoogleBusy(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setErr(/not enabled/i.test(error) ? 'Login Google belum diaktifkan. Hubungi admin.' : error)
      setGoogleBusy(false)
    }
  }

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
        customer_id: user?.id ?? null,
        customer_email: accountEmail || null,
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
        `Pembayaran: ${method === 'transfer' ? 'Bayar Online (link Xendit)' : 'Konfirmasi via WhatsApp'}`
      clear()
      setDone({ code: res.code })
      // Open WhatsApp in a new tab as the natural next step.
      window.open(waLink(msg), '_blank', 'noopener')
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Gagal mengirim pesanan.')
    }
  }

  // ---------- must be logged in to order ----------
  if (BUSINESS.requireLoginToOrder && !session && !done) {
    return (
      <div className="mx-auto w-full max-w-content px-5 py-16 md:px-8">
        <div className="mx-auto max-w-md rounded-card border border-app-border bg-app-card p-8 text-center shadow-card">
          <img src="/assets/app-icon.png" alt="" width={52} height={52} className="mx-auto" />
          <h1 className="mt-4 text-[20px] font-extrabold text-ink">Masuk untuk memesan</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
            Daftar atau masuk cukup dengan akun Google Anda. Setelah masuk, Anda bisa menyelesaikan pesanan.
          </p>
          {err && <div className="mt-4 rounded-field border border-danger-border bg-danger-bg px-3 py-2 text-[12px] font-medium text-danger">{err}</div>}
          <button
            onClick={google}
            disabled={googleBusy}
            className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-field border border-app-border bg-app-card text-[14.5px] font-bold text-ink-body shadow-card transition hover:bg-app-panel disabled:opacity-70"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
            </svg>
            {googleBusy ? 'Mengalihkan…' : 'Lanjutkan dengan Google'}
          </button>
          <Link to="/toko" className="mt-3 inline-block text-[12.5px] font-semibold text-ink-muted underline hover:text-brand">
            Kembali ke menu
          </Link>
          <p className="mt-4 text-[11px] text-ink-faint">Staf? Gunakan menu Login di atas (ID &amp; password).</p>
        </div>
      </div>
    )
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
                { v: 'transfer', t: 'Bayar Online', d: 'Admin mengirim link pembayaran (Xendit) via WhatsApp setelah pesanan dikonfirmasi.' },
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
                <div className="flex items-start gap-2.5">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9A7018" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none">
                    <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
                  </svg>
                  <div>
                    <div className="text-[12.5px] font-bold text-ink">Pembayaran online (Xendit)</div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink-body">
                      Kirim pesanan dulu. Admin akan mengirim <b>link pembayaran</b> ke WhatsApp Anda untuk membayar
                      dengan aman (transfer bank, e-wallet, QRIS, dll).
                    </p>
                  </div>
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
