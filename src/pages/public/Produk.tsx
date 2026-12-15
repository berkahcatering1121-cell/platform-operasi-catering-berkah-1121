import { Link } from 'react-router-dom'
import { formatRupiah } from '@/lib/format'
import { usePublicCatalog, type PublicMenuItem } from '@/features/storefront/api'
import { useCart } from '@/features/storefront/CartContext'
import Marquee from './Marquee'

function MenuImage({ item }: { item: PublicMenuItem }) {
  if (item.image_url) {
    return (
      <img
        src={item.image_url}
        alt={item.name}
        loading="lazy"
        className="h-44 w-full object-cover"
      />
    )
  }
  // Placeholder (foto menyusul) — bowl mark on a warm panel.
  return (
    <div className="flex h-44 w-full items-center justify-center bg-app-panel">
      <img src="/assets/app-icon.png" alt="" width={56} height={56} className="opacity-25" />
    </div>
  )
}

function Card({ item }: { item: PublicMenuItem }) {
  const { add, lines } = useCart()
  const inCart = lines.find((l) => l.id === item.id)
  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-app-border bg-app-card shadow-card">
      <MenuImage item={item} />
      <div className="flex flex-1 flex-col p-4">
        <div className="text-[14px] font-extrabold leading-snug text-ink">{item.name}</div>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-ink-muted">{item.description}</p>
        )}
        <div className="mt-3 flex items-end justify-between gap-2 pt-1">
          <div className="text-[15px] font-extrabold text-brand">{formatRupiah(item.sell_price)}</div>
          <button
            onClick={() => add({ id: item.id, name: item.name, price: item.sell_price })}
            className="flex h-9 items-center gap-1.5 rounded-pill bg-brand px-3.5 text-[12.5px] font-extrabold text-white transition hover:bg-brand-dark"
          >
            {inCart ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5" /></svg>
                {inCart.qty}
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                Tambah
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Produk() {
  const { data: categories, isLoading, isError } = usePublicCatalog()
  const { count } = useCart()

  return (
    <div className="pb-28">
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'radial-gradient(130% 120% at 20% 10%, #4A3120 0%, #2E1D10 55%, #241509 100%)' }}
      >
        <img src="/assets/app-icon-white.png" alt="" className="pointer-events-none absolute -bottom-16 -right-10 w-72 opacity-[0.06]" />
        <div className="mx-auto w-full max-w-content px-5 py-16 md:px-8 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-block rounded-pill border border-gold/30 bg-gold/10 px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.18em] text-gold-pale">
              Katering & Nasi Kotak
            </span>
            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.1] tracking-tight text-white md:text-[46px]">
              Masakan penuh berkah, <br className="hidden sm:block" />
              <span className="text-gold">untuk setiap momen.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-white/70">
              Pesan menu katering Catering Berkah 1121 langsung dari aplikasi. Pilih menu, tentukan jumlah, lalu
              selesaikan pesanan Anda dalam hitungan menit.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#menu" className="flex h-11 items-center rounded-pill bg-gold px-6 text-[14px] font-extrabold text-brand-deep transition hover:bg-gold-hover">
                Lihat Menu
              </a>
              <Link to="/toko/pesan" className="flex h-11 items-center rounded-pill border border-white/20 bg-white/5 px-6 text-[14px] font-bold text-white transition hover:bg-white/10">
                Pesan Sekarang
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pita tulisan berjalan */}
      <Marquee />

      {/* Menu */}
      <section id="menu" className="mx-auto w-full max-w-content px-5 py-12 md:px-8">
        {isLoading && <div className="py-20 text-center text-[13px] text-ink-muted">Memuat menu…</div>}
        {isError && (
          <div className="rounded-card border border-danger-border bg-danger-bg px-4 py-6 text-center text-[13px] text-danger">
            Gagal memuat menu. Coba muat ulang halaman.
          </div>
        )}
        {categories && categories.length === 0 && (
          <div className="py-20 text-center text-[13px] text-ink-muted">Menu belum tersedia.</div>
        )}
        {categories?.map((cat) => (
          <div key={cat.id} className="mb-12">
            <div className="mb-5 flex items-center gap-3">
              <h2 className="text-[20px] font-extrabold tracking-tight text-ink">{cat.name}</h2>
              <div className="h-px flex-1 bg-app-border" />
              <span className="text-[12px] font-semibold text-ink-faint">{cat.items.length} menu</span>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cat.items.map((it) => (
                <Card key={it.id} item={it} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Sticky cart bar */}
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-app-border bg-app-card/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-content items-center justify-between gap-3 px-5 py-3 md:px-8">
            <div className="text-[13px] font-semibold text-ink-body">
              {count} item di keranjang
            </div>
            <Link
              to="/toko/pesan"
              className="flex h-11 items-center gap-2 rounded-pill bg-brand px-6 text-[14px] font-extrabold text-white transition hover:bg-brand-dark"
            >
              Lanjut ke Pesanan
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
