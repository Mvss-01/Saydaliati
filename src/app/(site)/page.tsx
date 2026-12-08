import {
  ArrowRight, Camera, ChartNoAxesColumn, ChevronDown, Clock3, FileUp, Hospital, Mail,
  MapPin, Moon, Package, PackageCheck, Pill, Play, Repeat2, Search, Smartphone, Star,
  TicketCheck, UserRound, type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { ContactForm, JoinCard, NavActions, NavOmbre, Reveal } from "@/components/landing/Interactif";
import DatabaseStats from "@/components/landing/DatabaseStats";
import Footer from "@/components/landing/Footer";
import LanguageSwitcher from "@/components/landing/LanguageSwitcher";
import PhoneMockups from "@/components/landing/PhoneMockups";
import { BTN } from "@/components/landing/styles";
import { Logo } from "@/components/landing/Visuels";

type Copy = { title: string; description: string };
const WRAP = "mx-auto w-[min(1160px,92vw)]";
const TAG = "mb-3.5 inline-block rounded-full bg-brand-soft px-3.5 py-1.5 text-[13px] font-bold text-brand";
const TITLE = "mb-3 text-[clamp(28px,3.6vw,40px)] font-extrabold leading-[1.15] tracking-[-0.03em]";
const SUB = "mx-auto max-w-[640px] text-[16.5px] text-muted";
const CARD = "rounded-[22px] border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(13,34,51,.28)]";
const ICON = "mb-3.5 grid size-[46px] place-items-center rounded-[14px] bg-brand-soft text-[21px]";

const CHIP_ICONS: LucideIcon[] = [Search, Moon, Camera, Repeat2, PackageCheck, Star];
const SERVICE_ICONS: LucideIcon[] = [Moon, Package, Repeat2, Camera];
const ADVANTAGE_ICONS: LucideIcon[] = [FileUp, Smartphone, ChartNoAxesColumn, Star];

export default function Landing() {
  const t = useTranslations("landing");
  const chips = t.raw("hero.chips") as string[];
  const roles = t.raw("sections.roles") as Copy[];
  const services = t.raw("sections.services") as Copy[];
  const steps = t.raw("sections.steps") as Copy[];
  const advantages = t.raw("sections.advantages") as Copy[];
  const faq = t.raw("sections.faq") as { question: string; answer: string }[];

  return (
    <>
      <Reveal />
      <div className="bg-brand text-[13px] font-semibold text-white">
        <div className={`${WRAP} flex items-center justify-between gap-2.5 py-2`}>
          <span className="inline-flex items-center gap-1.5"><Pill size={16} aria-hidden="true" /> {t("slogan")}</span>
          <a href="#pharmaciens" className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">{t("topPharmacist")} <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </div>

      <NavOmbre>
        <div className={`${WRAP} flex items-center justify-between gap-4 py-3.5`}>
          <a href="#top" className="flex items-center gap-2.5 text-[21px] font-extrabold tracking-[-0.02em] max-sm:text-lg" aria-label="Saydaliti">
            <Logo />
            Saydaliti <span className="text-lg font-bold text-brand max-sm:hidden">صيدليتي</span>
          </a>
          <div className="hidden gap-6 text-[14.5px] font-semibold text-muted lg:flex">
            {[
              ["#services", t("navigation.services")],
              ["#comment", t("navigation.how")],
              ["#pharmaciens", t("navigation.pharmacists")],
              ["#faq", t("navigation.faq")],
              ["#contact", t("navigation.contact")],
            ].map(([href, label]) => <a key={href} href={href} className="hover:text-brand">{label}</a>)}
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <NavActions />
          </div>
        </div>
      </NavOmbre>

      <header id="top" className="scroll-mt-24 pb-[70px] pt-[54px]">
        <div className={WRAP}>
          <h1 className="mb-[18px] text-center text-[clamp(34px,5vw,56px)] font-extrabold leading-[1.08] tracking-[-0.035em]">
            {t("hero.titleStart")}<br />
            <span className="text-brand">{t("hero.titleEnd")}</span>
          </h1>
          <p className="mx-auto mb-6 max-w-[680px] text-center text-lg text-muted">{t("hero.subtitle")}</p>
          <div className="mb-11 flex flex-wrap justify-center gap-2.5">
            {chips.map((label, index) => {
              const Icon = CHIP_ICONS[index];
              return (
                <span key={label} className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold ${index === 0 ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
                  <span className={`grid size-[26px] place-items-center rounded-lg ${index === 0 ? "bg-white/20" : "bg-brand-soft"}`}><Icon size={16} aria-hidden="true" /></span>
                  {label}
                </span>
              );
            })}
          </div>
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative z-30">
              <JoinCard />
              <a href="#comment" className="mx-auto mt-[18px] flex max-w-[470px] items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-brand to-[#0d5f4e] px-[18px] py-3.5 text-sm font-semibold text-white">
                <span className="inline-flex items-center gap-2"><Play size={16} aria-hidden="true" /> {t("hero.videoLink")}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
            <PhoneMockups />
          </div>
        </div>
      </header>

      <section id="services" className="py-20">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center">
            <span className={TAG}>{t("sections.servicesTag")}</span>
            <h2 className={TITLE}>{t("sections.servicesTitle")}</h2>
            <p className={SUB}>{t("sections.servicesSubtitle")}</p>
          </div>
          <div className="reveal mb-5 grid gap-5 md:grid-cols-2">
            {roles.map((role, index) => {
              const Icon = index === 0 ? UserRound : Hospital;
              const href = index === 0 ? "/compte?mode=inscription" : "/pharmacien?mode=inscription";
              const gradient = index === 0 ? "from-brand to-[#0d5f4e]" : "from-navy to-navy-2";
              return (
                <a key={role.title} href={href} className={`flex items-start gap-[18px] rounded-[22px] bg-gradient-to-br ${gradient} p-7 text-white transition hover:-translate-y-0.5`}>
                  <span className="grid size-[54px] flex-none place-items-center rounded-2xl bg-white/15"><Icon size={25} aria-hidden="true" /></span>
                  <span><span className="mb-1.5 block text-[21px] font-bold">{role.title}</span><span className="block text-[14.5px] opacity-85">{role.description}</span></span>
                </a>
              );
            })}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr]">
            <div className="reveal flex flex-col justify-between rounded-[22px] border border-line bg-white p-7 sm:col-span-2 lg:col-span-1 lg:row-span-2">
              <div>
                <span className={TAG}>{t("sections.reservationTag")}</span>
                <h3 className="mb-2 mt-2.5 text-[26px] font-extrabold tracking-[-0.02em]">{t("sections.reservationTitle")}</h3>
                <p className="mb-[18px] text-muted">{t("sections.reservationDescription")}</p>
              </div>
              <div className="grid place-items-center text-brand drop-shadow-[0_18px_20px_rgba(11,122,98,.25)]"><TicketCheck size={112} strokeWidth={1.5} aria-hidden="true" /></div>
            </div>
            {services.map((service, index) => {
              const Icon = SERVICE_ICONS[index];
              return <div key={service.title} className={`reveal ${CARD}`}><div className={ICON}><Icon size={21} aria-hidden="true" /></div><h3 className="mb-1.5 text-[17px] font-bold">{service.title}</h3><p className="text-[14.5px] text-muted">{service.description}</p></div>;
            })}
          </div>
        </div>
      </section>

      <section id="comment" className="pb-20 pt-5">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center"><span className={TAG}>{t("sections.howTag")}</span><h2 className={TITLE}>{t("sections.howTitle")}</h2></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => <div key={step.title} className="reveal rounded-[22px] border border-line bg-white p-6"><div className="mb-3.5 grid size-9 place-items-center rounded-xl bg-brand font-extrabold text-white">{index + 1}</div><h3 className="mb-1.5 font-bold">{step.title}</h3><p className="text-[14.5px] text-muted">{step.description}</p></div>)}
          </div>
          <DatabaseStats />
        </div>
      </section>

      <section id="pharmaciens" className="relative overflow-hidden bg-navy py-[84px] text-white">
        <div className="pointer-events-none absolute -end-40 -top-52 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,.22),transparent_70%)]" />
        <div className={`${WRAP} relative text-center`}>
          <span className="mb-3.5 inline-block rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-[13px] font-bold text-emerald-300">{t("sections.pharmacistTag")}</span>
          <h2 className={TITLE}>{t("sections.pharmacistTitle")}</h2>
          <p className="mx-auto max-w-[640px] text-[16.5px] text-[#a8bccb]">{t("sections.pharmacistDescription")}</p>
          <div className="mt-10 grid gap-[18px] text-start sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((advantage, index) => {
              const Icon = ADVANTAGE_ICONS[index];
              return <div key={advantage.title} className="reveal rounded-[20px] border border-white/10 bg-white/5 p-[22px]"><div className="mb-3.5 grid size-11 place-items-center rounded-[13px] bg-emerald-500/15"><Icon size={20} aria-hidden="true" /></div><h3 className="mb-1.5 text-[16.5px] font-bold">{advantage.title}</h3><p className="text-sm text-[#a8bccb]">{advantage.description}</p></div>;
            })}
          </div>
          <div className="mt-[38px] flex flex-wrap justify-center gap-3">
            <a className={`${BTN.primary} ${BTN.big} inline-flex items-center gap-2`} href="/pharmacien?mode=inscription"><Hospital size={18} aria-hidden="true" /> {t("sections.pharmacySignup")}</a>
            <a className={`${BTN.light} ${BTN.big}`} href="/pharmacien">{t("sections.haveAccount")}</a>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className={WRAP}>
          <div className="reveal flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-line bg-white px-7 py-6">
            <div><h2 className="mb-1 text-lg font-bold">{t("sections.reviewTitle")}</h2><p className="text-muted">{t("sections.reviewDescription")}</p></div>
            <a className={`${BTN.primary} inline-flex items-center gap-2`} href="/compte"><Star size={16} aria-hidden="true" /> {t("sections.giveReview")}</a>
          </div>
        </div>
      </section>

      <section id="faq" className="pb-20 pt-2.5">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center"><span className={TAG}>{t("sections.faqTag")}</span><h2 className={TITLE}>{t("sections.faqTitle")}</h2></div>
          <div className="mx-auto grid max-w-[820px] gap-3">
            {faq.map(({ question, answer }) => <details key={question} className="reveal group rounded-2xl border border-line bg-white px-[22px]"><summary className="flex cursor-pointer list-none justify-between gap-3 py-[18px] text-start font-bold">{question}<ChevronDown size={20} className="shrink-0 text-brand transition group-open:rotate-180" aria-hidden="true" /></summary><p className="mb-[18px] text-muted">{answer}</p></details>)}
          </div>
        </div>
      </section>

      <section id="contact" className="pb-20 pt-2.5">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center"><span className={TAG}>{t("sections.contactTag")}</span><h2 className={TITLE}>{t("sections.contactTitle")}</h2></div>
          <div className="grid gap-[22px] lg:grid-cols-[1.3fr_1fr]">
            <ContactForm />
            <div className="reveal grid content-start gap-3.5 rounded-[22px] bg-navy p-7 text-white">
              <h3 className="text-lg font-bold">{t("sections.contactProject")}</h3>
              <p className="text-[#a8bccb]">{t("sections.contactDescription")}</p>
              {[
                [Mail, t("sections.email"), t("footer.email")],
                [MapPin, t("sections.area"), t("sections.country")],
                [Clock3, t("sections.hours"), t("sections.hoursValue")],
              ].map(([Icon, label, value]) => {
                const ContactIcon = Icon as LucideIcon;
                return <div key={label as string} className="flex items-center gap-3.5 rounded-2xl bg-white/5 p-3.5"><span className="grid size-10 flex-none place-items-center rounded-xl bg-brand-2"><ContactIcon size={18} aria-hidden="true" /></span><div><small className="block text-[#a8bccb]">{label as string}</small>{value as string}</div></div>;
              })}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
