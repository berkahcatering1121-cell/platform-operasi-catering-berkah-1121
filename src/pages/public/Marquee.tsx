// Pita tulisan berjalan (marquee) — ciri khas Catering Berkah 1121.
const WORDS = [
  'SELAMAT MENIKMATI',
  'HALAL & BERKAH',
  'HIGIENIS',
  'SEGAR SETIAP HARI',
  'NIKMAT',
  'AMANAH',
  'TEPAT WAKTU',
  'HOMEMADE',
]

function Row({ ariaHidden }: { ariaHidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {WORDS.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className="px-7 font-brand text-[24px] font-semibold uppercase tracking-[0.015em] text-[#F4ECDD] md:px-11 md:text-[34px]">
            {w}
          </span>
          <span className="text-[26px] leading-none text-gold-light md:text-[37px]">✺</span>
        </span>
      ))}
    </div>
  )
}

export default function Marquee() {
  return (
    <div
      className="relative overflow-hidden border-y border-black/10 py-4 md:py-5"
      style={{ background: '#6F4A2A' }}
      aria-label="Catering Berkah 1121: halal, berkah, higienis, segar"
    >
      {/* Two identical rows; the track translates by -50% for a seamless loop. */}
      <div className="flex w-max animate-marquee whitespace-nowrap will-change-transform motion-reduce:animate-none">
        <Row />
        <Row ariaHidden />
      </div>
    </div>
  )
}
