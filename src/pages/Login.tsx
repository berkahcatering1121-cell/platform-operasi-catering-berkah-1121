import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { useT } from '@/lib/i18n'
import LanguageToggle from '@/components/LanguageToggle'
import LegalModal, { type LegalDoc } from '@/components/LegalModal'

/**
 * Login screen - elegant split layout:
 *  - Left  : cream form panel (brand mark, heading, ID + password, Masuk).
 *  - Right : deep-brown brand panel with a quote + wordmark (desktop only).
 * On mobile only the cream form panel shows.
 */
export default function Login() {
  const { signIn, signInWithGoogle } = useAuth()
  const { t } = useT()
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [hint, setHint] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [legal, setLegal] = useState<LegalDoc | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    const { error } = await signIn(id, pw)
    if (error) {
      setError(error)
      setPw('')
    }
    setBusy(false)
  }

  const google = async () => {
    if (googleBusy) return
    setGoogleBusy(true)
    setError(null)
    const { error } = await signInWithGoogle()
    // On success the browser redirects to Google, so we only land here on error.
    if (error) {
      setError(
        /provider is not enabled|not enabled/i.test(error)
          ? 'Login Google belum diaktifkan. Hubungi admin.'
          : error,
      )
      setGoogleBusy(false)
    }
  }

  const inputCls =
    'h-12 w-full rounded-field border border-app-border bg-app-card px-3.5 text-[15px] text-ink outline-none transition placeholder:text-ink-faint focus:border-brand focus:ring-2 focus:ring-brand/20'

  return (
    <div className="fixed inset-0 flex animate-fadeIn bg-app-bg">
      {/* ---------- Left: form panel ---------- */}
      <div className="relative flex w-full flex-col justify-center overflow-y-auto px-6 py-16 sm:px-10 md:w-[46%] md:px-14 lg:px-20">
        {/* Brand, top-left - clickable, back to the storefront home */}
        <Link
          to="/toko"
          aria-label="Kembali ke halaman utama"
          className="absolute left-6 top-6 flex items-center gap-3 rounded-field transition hover:opacity-80 sm:left-10 md:left-14 lg:left-20"
        >
          <img src="/assets/app-icon.png" alt="" width={48} height={48} className="flex-none md:h-[54px] md:w-[54px]" />
          <div className="font-brand text-[21px] font-semibold tracking-[-0.01em] text-ink md:text-[25px]">
            Catering Berkah <span className="text-gold-text">1121</span>
          </div>
        </Link>
        {/* Language toggle (mobile/tablet; desktop shows it on the right panel) */}
        <div className="absolute right-5 top-6 w-[104px] md:hidden">
          <LanguageToggle />
        </div>

        <div className="mx-auto w-full max-w-[380px]">
          <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-ink sm:text-[34px]">
            {t('Selamat datang')}
          </h1>
          <p className="mt-1.5 text-[13.5px] text-ink-muted">{t('Masuk ke akun Anda')}</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-ink-body">{t('ID Pengguna')}</label>
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                autoComplete="username"
                placeholder={t('Masukkan ID Pengguna')}
                className={inputCls}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-[13px] font-semibold text-ink-body">{t('Password')}</label>
                <button
                  type="button"
                  onClick={() => setHint((h) => !h)}
                  className="text-[12px] font-semibold text-gold-text transition hover:text-gold-hover"
                >
                  {t('Lupa password?')}
                </button>
              </div>
              <div className="relative">
                <input
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={inputCls + ' pr-11'}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? t('Sembunyikan password') : t('Tampilkan password')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-muted hover:text-brand"
                >
                  {show ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" />
                      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                    </svg>
                  )}
                </button>
              </div>
              {hint && (
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
                  {t('Minta Super Admin mereset lewat Manajemen Pengguna.')}
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-field border border-danger-border bg-danger-bg px-3 py-2 text-[12.5px] font-medium text-danger">
                {t(error)}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="h-12 w-full rounded-field bg-brand text-[15px] font-extrabold text-white shadow-card transition-colors hover:bg-brand-dark disabled:opacity-70"
            >
              {busy ? t('Memproses…') : t('Masuk')}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-app-border" />
            <span className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint">{t('atau')}</span>
            <div className="h-px flex-1 bg-app-border" />
          </div>

          {/* Customer sign-up / sign-in with Google */}
          <button
            type="button"
            onClick={google}
            disabled={googleBusy}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-field border border-app-border bg-app-card text-[14.5px] font-bold text-ink-body shadow-card transition hover:bg-app-panel disabled:opacity-70"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
            </svg>
            {googleBusy ? t('Mengalihkan…') : t('Lanjutkan dengan Google')}
          </button>
          <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-ink-muted">
            {t('Pelanggan baru? Daftar cukup dengan akun Google Anda.')}
          </p>

          <div className="mt-9">
            <p className="text-[11.5px] leading-relaxed text-ink-faint">
              {t('Dengan masuk, Anda menyetujui')}{' '}
              <button
                type="button"
                onClick={() => setLegal('terms')}
                className="font-semibold text-ink-muted underline underline-offset-2 transition hover:text-brand"
              >
                {t('Ketentuan Layanan')}
              </button>{' '}
              {t('dan')}{' '}
              <button
                type="button"
                onClick={() => setLegal('privacy')}
                className="font-semibold text-ink-muted underline underline-offset-2 transition hover:text-brand"
              >
                {t('Kebijakan Privasi')}
              </button>{' '}
              Catering Berkah 1121.
            </p>
          </div>
        </div>
      </div>

      {/* ---------- Right: brand quote panel (desktop) ---------- */}
      <div
        className="relative hidden flex-1 overflow-hidden md:flex"
        style={{ background: 'radial-gradient(135% 120% at 28% 18%, #4A3120 0%, #2E1D10 55%, #241509 100%)' }}
      >
        {/* Language toggle */}
        <div className="absolute right-6 top-6 z-10 w-[104px]">
          <LanguageToggle />
        </div>

        <div className="relative m-auto max-w-[480px] px-12">
          <div className="text-[96px] font-extrabold leading-[0.5] text-gold/70">“</div>
          <p className="mt-3 text-[26px] font-extrabold leading-snug tracking-tight text-white md:text-[29px]">
            {t('Makanannya enak dan higienis, penyajiannya rapi, dan selalu tepat waktu. Acara keluarga kami jadi lebih berkesan.')}
          </p>
          <div className="mt-8 flex items-center gap-3">
            <span
              className="flex h-12 w-12 flex-none items-center justify-center rounded-full text-[15px] font-extrabold text-[#2e1d10]"
              style={{ background: 'linear-gradient(135deg,#E2C77E,#C9A93B)' }}
            >
              FJ
            </span>
            <div>
              <div className="text-[16px] font-bold text-white">Fahmi Jufry</div>
              <div className="mt-[2px] text-[12px] font-medium text-gold/70">
                {t('Manager Area J&T Express Indonesia')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <LegalModal doc={legal} onClose={() => setLegal(null)} />
    </div>
  )
}
