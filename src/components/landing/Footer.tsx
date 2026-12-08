import { Camera, Mail, ShieldAlert, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import CurrentYear from "./CurrentYear";
import LanguageSwitcher from "./LanguageSwitcher";
import { Logo } from "./Visuels";

const WRAP = "mx-auto w-[min(1160px,92vw)]";

export default function Footer() {
  const t = useTranslations("landing");
  const quickLinks = [
    ["#services", t("navigation.services")],
    ["#comment", t("navigation.how")],
    ["#faq", t("navigation.faq")],
    ["#contact", t("navigation.contact")],
  ];
  const spaces = [
    ["/compte?mode=inscription", t("footer.patientSignup")],
    ["/compte", t("footer.patientLogin")],
    ["/pharmacien?mode=inscription", t("footer.pharmacySignup")],
    ["/pharmacien", t("footer.pharmacistLogin")],
  ];

  return (
    <footer className="relative mt-20 overflow-hidden bg-gradient-to-br from-[#075d4c] via-[#0b7a62] to-[#075747] text-[#e7f6f1]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.035]" aria-hidden="true">
        <div className="absolute end-[10%] top-12 text-[280px] font-light leading-none">+</div>
        <div className="absolute start-[43%] bottom-0 text-[220px] font-light leading-none">+</div>
      </div>
      <div className={`${WRAP} relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_0.9fr]`}>
        <div>
          <a href="#top" className="flex items-center gap-2.5 text-[21px] font-extrabold text-white">
            <Logo inverse />
            Saydaliti <span className="text-lg text-emerald-200">صيدليتي</span>
          </a>
          <p className="mt-3 text-sm text-white/85">{t("footer.tagline")}</p>
          <div className="mt-5 flex gap-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4 text-[13px] leading-relaxed text-white/85">
            <ShieldAlert className="mt-0.5 size-5 flex-none text-emerald-200" aria-hidden="true" />
            <p>{t("footer.warning")}</p>
          </div>
        </div>
        <div>
          <h2 className="mb-4 font-bold text-white">{t("footer.quickLinks")}</h2>
          {quickLinks.map(([href, label]) => (
            <a key={href} href={href} className="footer-link mb-2.5 block w-fit text-sm text-white/85">{label}</a>
          ))}
        </div>
        <div>
          <h2 className="mb-4 font-bold text-white">{t("footer.spaces")}</h2>
          {spaces.map(([href, label]) => (
            <a key={href} href={href} className="footer-link mb-2.5 block w-fit text-sm text-white/85">{label}</a>
          ))}
        </div>
        <div>
          <h2 className="mb-4 font-bold text-white">{t("footer.social")}</h2>
          <div className="mb-4 flex gap-2.5">
            <a href="https://www.facebook.com/" aria-label="Facebook" className="grid size-10 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/15"><UsersRound size={18} aria-hidden="true" /></a>
            <a href="https://www.instagram.com/" aria-label="Instagram" className="grid size-10 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/15"><Camera size={18} aria-hidden="true" /></a>
            <a href={`mailto:${t("footer.email")}`} aria-label={t("footer.email")} className="grid size-10 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/15"><Mail size={18} aria-hidden="true" /></a>
          </div>
          <a href={`mailto:${t("footer.email")}`} className="footer-link mb-4 block w-fit text-sm text-white/85">{t("footer.email")}</a>
          <LanguageSwitcher footer />
        </div>
      </div>
      <div className="relative border-t border-white/20">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5 text-xs text-white/80`}>
          <span>© <CurrentYear /> Saydaliti. {t("footer.copyright")}</span>
          <div className="flex flex-wrap gap-4">
            <a href="/mentions-legales" className="footer-link">{t("footer.legal")}</a>
            <a href="/confidentialite" className="footer-link">{t("footer.privacy")}</a>
            <a href="/cgu" className="footer-link">{t("footer.terms")}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
