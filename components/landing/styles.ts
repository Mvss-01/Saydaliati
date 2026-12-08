// Styles des boutons (classes Tailwind) partagés par la landing et la page compte
const btn =
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold text-[14.5px] transition hover:-translate-y-px whitespace-nowrap";
export const BTN = {
  primary: `${btn} bg-brand text-white px-5 py-3 hover:bg-brand-dark hover:shadow-[0_10px_22px_-12px_rgba(11,122,98,.8)]`,
  light: `${btn} bg-white text-ink border border-line px-5 py-3 hover:border-brand`,
  outline: `${btn} border-[1.5px] border-brand text-brand px-5 py-3 hover:bg-brand-soft`,
  navy: `${btn} bg-navy text-white px-5 py-3`,
  big: "px-6! py-[15px]! text-[15.5px]! rounded-2xl!",
};

