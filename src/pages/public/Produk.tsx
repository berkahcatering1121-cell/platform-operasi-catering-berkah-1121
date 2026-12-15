import { Link } from 'react-router-dom'
import { formatRupiah } from '@/lib/format'
import { usePublicCatalog, type PublicMenuItem } from '@/features/storefront/api'
import { useCart } from '@/features/storefront/CartContext'
import Marquee from './Marquee'

function FeatureImage({ item, accent }: { item: PublicMenuItem; accent: boolean }) {
  if (item.image_url) {
    return (
      <img
        src={item.image_url}
        alt={item.name}
        loading="lazy"
        className="h-full min-h-[230px] w-full object-cover md:min-h-[330px]"
      />
    )
  }
  // Placeholder (foto menyusul) — bowl mark on a warm/espresso panel.
  return (
    <div
      className={`flex h-full min-h-[230px] w-full items-center justify-center md:min-h-[330px] ${accent ? '' : 'bg-app-panel'}`}
      style={accent ? { background: 'linear-gradient(135deg,#3A2614,#241509)' } : undefined}
    >
      <img
        src={accent ? '/assets/app-icon-white.png' : '/assets/app-icon.png'}
        alt=""
        width={76}
        height={76}
        className="opacity-25"
      />
    </div>
  )
}

/** Editorial feature card: alternating image/text, some panels brand-colored. */
function FeatureCard({ item, index, category }: { item: PublicMenuItem; index: number; category: string }) {
  const { add, lines } = useCart()
  const inCart = lines.find((l) => l.id === item.id)
  const flip = index % 2 === 1 // alternate image side on desktop
  const accent = index % 3 === 2 // every 3rd card gets a brand-colored text panel

  return (
    <div className="grid overflow-hidden rounded-card border border-app-border shadow-card md:grid-cols-2">
      <div className={flip ? 'md:order-2' : ''}>
        <FeatureImage item={item} accent={accent} />
      </div>
      <div
        className={`flex flex-col justify-center p-6 md:p-10 ${accent ? 'bg-brand text-white' : 'bg-app-card'} ${
          flip ? 'md:order-1' : ''
        }`}
      >
        <div className={`text-[11px] font-bold uppercase tracking-[0.2em] ${accent ? 'text-gold-pale' : 'text-gold-text'}`}>
          {category}
        </div>
        <h3
          className={`mt-2.5 font-brand text-[25px] font-semibold leading-[1.1] tracking-[-0.01em] md:text-[32px] ${
            accent ? 'text-white' : 'text-ink'
          }`}
        >
          {item.name}
        </h3>
        {item.description && (
          <p className={`mt-3 text-[13.5px] leading-relaxed ${accent ? 'text-white/80' : 'text-ink-muted'}`}>
            {item.description}
          </p>
        )}
        <div className={`mt-5 text-[23px] font-extrabold ${accent ? 'text-white' : 'text-brand'}`}>
          {formatRupiah(item.sell_price)}
        </div>
        <div className="mt-5">
          <button
            onClick={() => add({ id: item.id, name: item.name, price: item.sell_price })}
            className={`flex h-11 items-center gap-2 rounded-pill px-5 text-[14px] font-extrabold transition ${
              accent ? 'bg-white text-brand hover:bg-gold-pale' : 'bg-brand text-white hover:bg-brand-dark'
            }`}
          >
            {inCart ? (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5" /></svg>
                Di keranjang · {inCart.qty}
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                Tambah ke Keranjang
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
        <div className="mx-auto grid w-full max-w-content items-center gap-10 px-5 py-16 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:px-8 md:py-20">
          {/* Kiri: narasi */}
          <div>
            <span className="inline-block rounded-pill border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.2em] text-gold-pale">
              Katering · Nasi Kotak · Prasmanan
            </span>
            <h1 className="mt-5 font-brand text-[36px] font-semibold leading-[1.05] tracking-[-0.015em] text-white sm:text-[44px] md:text-[54px]">
              Masakan penuh berkah,{' '}
              <span className="text-gold">untuk setiap momen berharga.</span>
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-white/75 md:text-[16px]">
              Dari nasi kotak harian hingga prasmanan acara besar, semua dimasak segar, halal, dan higienis oleh
              dapur kami sendiri. Pesan langsung dari aplikasi, kami antar tepat waktu ke acara Anda.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#menu" className="flex h-12 items-center rounded-pill bg-gold px-7 text-[15px] font-extrabold text-brand-deep transition hover:bg-gold-hover">
                Lihat Menu
              </a>
              <Link to="/toko/pesan" className="flex h-12 items-center rounded-pill border border-white/20 bg-white/5 px-7 text-[15px] font-bold text-white transition hover:bg-white/10">
                Pesan Sekarang
              </Link>
            </div>
          </div>

          {/* Kanan: kartu keunggulan (mengisi sisi kanan) */}
          <div className="rounded-card border border-white/10 bg-white/[0.04] p-6 md:p-8">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-pale">
              Kenapa Catering Berkah 1121?
            </div>
            <div className="mt-5 space-y-4">
              {[
                ['100% Halal & Higienis', 'Dimasak di dapur kami sendiri.'],
                ['Harga Transparan', 'Tertera jelas, tanpa biaya tersembunyi.'],
                ['Antar Tepat Waktu', 'Siap tepat saat acara Anda mulai.'],
                ['Nasi Kotak & Prasmanan', 'Dari kebutuhan harian hingga acara besar.'],
              ].map(([title, desc]) => (
                <div key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold/15">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E2C77E" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5" /></svg>
                  </span>
                  <div>
                    <div className="text-[14px] font-bold text-white">{title}</div>
                    <div className="text-[12.5px] leading-snug text-white/60">{desc}</div>
                  </div>
                </div>
              ))}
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
          <div key={cat.id} className="mb-14">
            <div className="mb-6 flex items-center gap-4">
              <span className="h-px w-8 bg-gold-text/50" />
              <h2 className="font-brand text-[22px] font-semibold tracking-[-0.01em] text-ink md:text-[26px]">{cat.name}</h2>
              <div className="h-px flex-1 bg-app-border" />
              <span className="text-[12px] font-semibold text-ink-faint">{cat.items.length} menu</span>
            </div>
            <div className="space-y-6 md:space-y-7">
              {cat.items.map((it, i) => (
                <FeatureCard key={it.id} item={it} index={i} category={cat.name} />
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
