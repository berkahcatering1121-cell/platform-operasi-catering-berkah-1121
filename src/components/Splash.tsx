interface SplashProps {
  leaving: boolean
}

/**
 * Minimal boot splash: just the brand logo on a clean cream backdrop with a
 * slim progress line. Deliberately understated (no heavy effects).
 */
export default function Splash({ leaving }: SplashProps) {
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-app-bg ${
        leaving ? 'animate-cbFadeOut' : ''
      }`}
    >
      <img
        src="/assets/logo-full.png"
        alt="Catering Berkah 1121"
        className="w-[210px] max-w-[64vw] animate-cbFadeUp select-none"
        draggable={false}
      />
      <div
        className="mt-9 h-[3px] w-[132px] overflow-hidden rounded-pill"
        style={{ background: 'rgba(58,36,22,0.10)' }}
      >
        <div className="h-full animate-cbBarFill rounded-pill" style={{ background: 'rgba(111,74,42,0.65)' }} />
      </div>
    </div>
  )
}
