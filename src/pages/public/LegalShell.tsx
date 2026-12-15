import type { ReactNode } from 'react'

export const LEGAL_UPDATED = '15 Desember 2026'

export function LegalShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      {/* Header band */}
      <div className="border-b border-app-border bg-app-card">
        <div className="mx-auto w-full max-w-content px-5 py-12 md:px-8 md:py-16">
          <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
            Legal · Catering Berkah 1121
          </div>
          <h1 className="mt-3 text-[32px] font-extrabold tracking-tight text-ink md:text-[40px]">{title}</h1>
          <div className="mt-5 inline-flex items-center gap-2 rounded-pill border border-app-border bg-app-panel px-3.5 py-1.5 text-[12.5px] font-semibold text-ink-body">
            Terakhir diperbarui — {LEGAL_UPDATED}
          </div>
        </div>
      </div>
      {/* Body */}
      <div className="mx-auto w-full max-w-[760px] px-5 py-10 md:px-8">{children}</div>
    </div>
  )
}

export function H({ children }: { children: ReactNode }) {
  return <h2 className="mt-8 text-[17px] font-extrabold tracking-tight text-ink">{children}</h2>
}
export function P({ children }: { children: ReactNode }) {
  return <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-body">{children}</p>
}
export function Ul({ children }: { children: ReactNode }) {
  return <ul className="mt-2.5 list-disc space-y-1.5 pl-5">{children}</ul>
}
export function Li({ children }: { children: ReactNode }) {
  return <li className="text-[13.5px] leading-relaxed text-ink-body">{children}</li>
}
