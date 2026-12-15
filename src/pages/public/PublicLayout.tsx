import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BUSINESS } from '@/lib/business'
import { useCart } from '@/features/storefront/CartContext'
import { useAuth } from '@/auth/AuthProvider'

/** Friendly display name for a signed-in user (Google metadata or email). */
function displayName(user: { email?: string; user_metadata?: Record<string, unknown> } | undefined): string {
  if (!user) return ''
  const m = user.user_metadata ?? {}
  return (
    (m.full_name as string) ||
    (m.name as string) ||
    (user.email ? user.email.split('@')[0] : '') ||
    'Akun'
  )
}

const NAV = [
  { to: '/toko', label: 'Produk', end: true },
  { to: '/toko/pesan', label: 'Pesan' },
  { to: '/toko/ketentuan', label: 'Ketentuan' },
  { to: '/toko/privasi', label: 'Privasi' },
]

function CartButton({ onClick }: { onClick?: () => void }) {
  const { count } = useCart()
  return (
    <Link
      to="/toko/pesan"
      onClick={onClick}
      className="relative flex h-11 items-center gap-2 rounded-pill border border-white/15 bg-white/5 px-4 text-[14px] font-bold text-white transition hover:bg-white/10"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.4 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L23 6H6" />
      </svg>
      <span className="hidden sm:inline">Keranjang</span>
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[10.5px] font-extrabold text-brand-deep">
          {count}
        </span>
      )}
    </Link>
  )
}

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { session, profile, isCustomer, signOut } = useAuth()
  const name = displayName(session?.user)

  return (
    <div className="flex min-h-screen flex-col bg-app-bg font-sans">
      {/* ---------- Top nav (espresso) ---------- */}
      <header
        className="sticky top-0 z-40 border-b border-white/10"
        style={{ background: 'linear-gradient(180deg,#2E1D10,#241509)' }}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-content items-center justify-between px-5 md:h-[104px] md:px-8">
          <Link to="/toko" className="flex items-center gap-3">
            <img src="/assets/app-icon-white.png" alt="" width={48} height={48} className="flex-none md:h-[54px] md:w-[54px]" />
            <span className="whitespace-nowrap font-brand text-[21px] font-semibold leading-none tracking-[-0.01em] text-white md:text-[25px]">
              Catering Berkah <span className="text-gold">1121</span>
            </span>
          </Link>

          {/* desktop links */}
          <nav className="hidden items-center gap-1.5 md:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-pill px-4 py-2 text-[15px] font-semibold transition ${
                    isActive ? 'text-gold-pale' : 'text-white/70 hover:text-white'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <CartButton />
            {session ? (
              <div className="hidden items-center gap-2 sm:flex">
                {profile && (
                  <Link
                    to="/"
                    className="flex h-11 items-center rounded-pill border border-white/15 bg-white/5 px-4 text-[14px] font-bold text-white transition hover:bg-white/10"
                  >
                    Dashboard
                  </Link>
                )}
                {isCustomer && (
                  <span className="max-w-[140px] truncate text-[14px] font-semibold text-white/80">Hai, {name}</span>
                )}
                <button
                  onClick={() => void signOut()}
                  className="flex h-11 items-center rounded-pill bg-gold px-5 text-[14px] font-extrabold text-brand-deep transition hover:bg-gold-hover"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                to="/masuk"
                className="hidden h-11 items-center rounded-pill bg-gold px-6 text-[14px] font-extrabold text-brand-deep transition hover:bg-gold-hover sm:flex"
              >
                Login
              </Link>
            )}
            {/* mobile hamburger */}
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              className="flex h-11 w-11 items-center justify-center rounded-pill border border-white/15 bg-white/5 text-white md:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
              </svg>
            </button>
          </div>
        </div>

        {/* mobile dropdown */}
        {open && (
          <div className="border-t border-white/10 px-5 py-2 md:hidden" style={{ background: '#241509' }}>
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-field px-3 py-2.5 text-[14px] font-semibold ${
                    isActive ? 'text-gold-pale' : 'text-white/80'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
            {session ? (
              <>
                {profile && (
                  <button
                    onClick={() => {
                      setOpen(false)
                      navigate('/')
                    }}
                    className="block w-full rounded-field px-3 py-2.5 text-left text-[14px] font-semibold text-white/80"
                  >
                    Dashboard
                  </button>
                )}
                <button
                  onClick={() => {
                    setOpen(false)
                    void signOut()
                  }}
                  className="mt-1 block w-full rounded-field bg-gold px-3 py-2.5 text-left text-[14px] font-extrabold text-brand-deep"
                >
                  Keluar{isCustomer && name ? ` (${name})` : ''}
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setOpen(false)
                  navigate('/masuk')
                }}
                className="mt-1 block w-full rounded-field bg-gold px-3 py-2.5 text-left text-[14px] font-extrabold text-brand-deep"
              >
                Login
              </button>
            )}
          </div>
        )}
      </header>

      {/* ---------- Page ---------- */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-app-border bg-app-card">
        <div className="mx-auto w-full max-w-content px-5 py-10 md:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <img src="/assets/app-icon.png" alt="" width={38} height={38} />
                <span className="font-brand text-[19px] font-semibold tracking-[-0.01em] text-ink">
                  Catering Berkah <span className="text-gold-text">1121</span>
                </span>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">{BUSINESS.tagline}</p>
            </div>
            <div className="flex gap-12">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-faint">Menu</div>
                <div className="mt-2.5 flex flex-col gap-2">
                  {NAV.map((n) => (
                    <Link key={n.to} to={n.to} className="text-[13px] font-medium text-ink-body hover:text-brand">
                      {n.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-faint">Kontak</div>
                <div className="mt-2.5 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/${BUSINESS.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[13px] font-medium text-ink-body hover:text-brand"
                  >
                    WhatsApp
                  </a>
                  <Link to="/masuk" className="text-[13px] font-medium text-ink-body hover:text-brand">
                    Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-app-border pt-5 text-[11.5px] text-ink-faint">
            © {new Date().getFullYear()} Catering Berkah 1121. Seluruh hak cipta dilindungi.
          </div>
        </div>
      </footer>
    </div>
  )
}
