import { Search } from "lucide-react";

// Logo et maquettes de téléphones (100 % CSS, aucune image)

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <span
      className={`grid size-[42px] place-items-center rounded-[13px] ${
        inverse ? "bg-white text-brand" : "bg-gradient-to-br from-[#10b981] to-[#0b6b56] text-white shadow-[0_8px_18px_-8px_rgba(11,122,98,.7)]"
      }`}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </span>
  );
}

const PHONE = "absolute h-[460px] w-[230px] rounded-[36px] bg-[#0b1a17] p-2.5 shadow-[0_30px_60px_-25px_rgba(13,34,51,.55)] max-sm:h-[390px] max-sm:w-[190px]";
const SCREEN = "relative size-full overflow-hidden rounded-[28px] bg-page text-[10px]";
const CARD = "mx-3 mt-2 flex items-center justify-between rounded-[10px] border border-line bg-white px-2.5 py-2";
const BADGE = "rounded-full px-[7px] py-0.5 text-[9px] font-bold";

function Pin({ x, y, c }: { x: string; y: string; c: string }) {
  return <span className={`absolute z-10 size-4 -rotate-45 rounded-[50%_50%_50%_0] border-2 border-white ${c}`} style={{ left: x, top: y }} />;
}

export function Phones() {
  return (
    <div className="relative h-[470px] max-sm:h-[400px]" aria-hidden>
      <div className={`${PHONE} left-[8%] top-6 -rotate-[7deg] opacity-95`}>
        <div className={SCREEN}>
          <div className="mx-auto h-4 w-[70px] rounded-b-xl bg-[#0b1a17]" />
          <div className="flex items-center gap-1.5 px-3.5 pb-2 pt-2.5 text-xs font-extrabold">
            <span className="size-[18px] rounded-md bg-gradient-to-br from-[#10b981] to-[#0b6b56]" /> Ma réservation
          </div>
          <div className="mini-qr mx-auto mb-2 mt-[18px] size-[120px] rounded-[10px] border-8 border-white shadow-[0_0_0_1px_var(--color-line)]" />
          <div className="text-center text-xs font-extrabold tracking-[.08em]">SAY-7KD2QM</div>
          <div className="mx-4 my-2.5 rounded-[10px] bg-brand-soft p-[7px] text-center font-bold text-brand">✓ Prête à retirer</div>
          <div className={CARD}>
            <b className="text-[10.5px]">Pharmacie Ibn Sina</b>
            <span className={`${BADGE} bg-brand-soft text-brand`}>380 m</span>
          </div>
        </div>
      </div>
      <div className={`${PHONE} right-[8%] top-0 rotate-[4deg]`}>
        <div className={SCREEN}>
          <div className="mx-auto h-4 w-[70px] rounded-b-xl bg-[#0b1a17]" />
          <div className="flex items-center gap-1.5 px-3.5 pb-2 pt-2.5 text-xs font-extrabold">
            <span className="size-[18px] rounded-md bg-gradient-to-br from-[#10b981] to-[#0b6b56]" /> Saydaliti
          </div>
          <div className="mx-3 mb-2.5 mt-1 flex items-center gap-1 rounded-[10px] border border-line bg-white px-2.5 py-2 text-muted"><Search size={12} aria-hidden="true" /> Augmentin 1 g…</div>
          <div className="mini-map relative mx-3 h-[120px] overflow-hidden rounded-[14px]">
            <Pin x="28%" y="30%" c="bg-brand-2" />
            <Pin x="62%" y="22%" c="bg-indigo-600" />
            <Pin x="72%" y="62%" c="bg-red-600" />
            <Pin x="40%" y="66%" c="bg-brand-2" />
          </div>
          {[
            ["Pharmacie El Amal", "Disponible", "bg-brand-soft text-brand"],
            ["Pharmacie de garde Centre", "Stock limité", "bg-amber-50 text-amber-700"],
            ["Pharmacie Errahma", "Disponible", "bg-brand-soft text-brand"],
          ].map(([n, s, c]) => (
            <div key={n} className={CARD}>
              <b className="text-[10.5px]">{n}</b>
              <span className={`${BADGE} ${c}`}>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
