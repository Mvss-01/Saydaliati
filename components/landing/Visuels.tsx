import type { ReactNode } from "react";

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <span
      className={`grid size-[42px] place-items-center rounded-[13px] ${
        inverse ? "bg-white text-brand" : "bg-gradient-to-br from-[#10b981] to-[#0b6b56] text-white shadow-[0_8px_18px_-8px_rgba(11,122,98,.7)]"
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </span>
  );
}

export function PhoneMockup({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`phone-frame h-[458px] w-[226px] rounded-[42px] p-[7px] ${className}`}>
      <div className="phone-screen relative size-full overflow-hidden rounded-[36px] bg-page text-[10px]">
        <div className="phone-status absolute inset-x-0 top-0 z-20 flex h-8 items-center justify-between px-5 pt-1 text-[9px] font-bold text-[#101b18]" aria-hidden="true">
          <span>9:41</span>
          <div className="flex items-center gap-1" aria-hidden="true">
            <svg viewBox="0 0 18 12" className="h-3 w-[17px]" fill="currentColor"><path d="M1 11h2V8H1zm4 0h2V6H5zm4 0h2V4H9zm4 0h2V1h-2z" /></svg>
            <svg viewBox="0 0 16 12" className="h-3 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 4.5a10 10 0 0 1 14 0M3.5 7a6.5 6.5 0 0 1 9 0M6 9.5a3 3 0 0 1 4 0" /><circle cx="8" cy="11" r=".7" fill="currentColor" /></svg>
            <svg viewBox="0 0 18 12" className="h-3 w-[18px]" fill="none" stroke="currentColor" strokeWidth="1"><rect x=".5" y="1" width="15" height="10" rx="2" /><path d="M17 4v4" /><rect x="2" y="2.5" width="10.5" height="7" rx="1" fill="currentColor" stroke="none" /></svg>
          </div>
        </div>
        <div className="phone-island absolute left-1/2 top-[7px] z-30 h-[22px] w-[76px] -translate-x-1/2 rounded-full bg-[#101614]" aria-hidden="true" />
        <div className="h-full overflow-hidden pt-8">{children}</div>
        <div className="pointer-events-none absolute inset-0 z-10 rounded-[36px] bg-gradient-to-br from-white/25 via-transparent to-transparent" aria-hidden="true" />
        <div className="absolute bottom-[7px] left-1/2 z-30 h-[4px] w-[78px] -translate-x-1/2 rounded-full bg-[#101614]" aria-hidden="true" />
      </div>
    </div>
  );
}
