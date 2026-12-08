"use client";

// Parties interactives de la landing page (côté navigateur)
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Hospital, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { DB } from "@/lib/db";
import { BTN } from "./styles";

type Patient = { nom: string } | null;

function usePatient() {
  const [patient, setPatient] = useState<Patient>(null);
  useEffect(() => {
    DB.patientConnecte().then(setPatient);
  }, []);
  return patient;
}

// ---- Barre de navigation (ombre au défilement + bouton « Mon espace »)
export function NavActions() {
  const patient = usePatient();
  const t = useTranslations("landing");
  if (patient)
    return (
      <a className={BTN.primary} href="/app">
        <span className="inline-flex items-center gap-1.5"><UserRound size={16} aria-hidden="true" /> {t("mySpace")} ({patient.nom.split(" ")[0]})</span>
      </a>
    );
  return (
    <>
      <a className={`${BTN.light} max-sm:hidden`} href="/compte">
        {t("login")}
      </a>
      <a className={`${BTN.primary} max-sm:px-3.5 max-sm:py-2.5`} href="/compte?mode=inscription">
        {t("signup")}
      </a>
    </>
  );
}

export function NavOmbre({ children }: { children: React.ReactNode }) {
  const [ombre, setOmbre] = useState(false);
  useEffect(() => {
    const f = () => setOmbre(window.scrollY > 10);
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <nav
      className={`sticky top-0 z-50 border-b bg-page/90 backdrop-blur-md transition-colors ${
        ombre ? "border-line" : "border-transparent"
      }`}
    >
      {children}
    </nav>
  );
}

// ---- Carte « Rejoindre Saydaliti » : patient / pharmacien
export function JoinCard() {
  const t = useTranslations("landing.join");
  const [publicCible, setPublic] = useState<"patient" | "pharmacien">("patient");
  const patient = usePatient();
  const onglet = (k: "patient" | "pharmacien", label: React.ReactNode) => (
    <button
      role="tab"
      aria-selected={publicCible === k}
      onClick={() => setPublic(k)}
      className={`rounded-[10px] p-2.5 font-bold transition ${
        publicCible === k ? "bg-brand text-white shadow-[0_6px_14px_-8px_rgba(11,122,98,.8)]" : "text-muted"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="mx-auto w-full max-w-[470px] rounded-[22px] border border-line bg-white p-6 shadow-[0_18px_40px_-22px_rgba(13,34,51,.28)]">
      <h3 className="mb-3.5 text-center text-[17px] font-bold">{t("title")}</h3>
      <div role="tablist" className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-page p-1.5">
        {onglet("patient", <span className="inline-flex items-center gap-1.5"><UserRound size={16} aria-hidden="true" /> {t("patient")}</span>)}
        {onglet("pharmacien", <span className="inline-flex items-center gap-1.5"><Hospital size={16} aria-hidden="true" /> {t("pharmacist")}</span>)}
      </div>
      {publicCible === "patient" ? (
        patient ? (
          <>
            <p className="mb-4 text-center text-[14.5px] text-muted">{t("welcome")}</p>
            <a className={`${BTN.primary} ${BTN.big} w-full`} href="/app">
              <span className="inline-flex items-center gap-1.5">{t("openPatient")} <ArrowRight size={16} aria-hidden="true" /></span>
            </a>
          </>
        ) : (
          <>
            <p className="mb-4 text-center text-[14.5px] text-muted">
              {t("patientDescription")}
            </p>
            <div className="grid gap-2.5">
              <a className={`${BTN.primary} ${BTN.big}`} href="/compte?mode=inscription">
                {t("createPatient")}
              </a>
              <a className={`${BTN.outline} ${BTN.big}`} href="/compte">
                {t("alreadyAccount")}
              </a>
            </div>
          </>
        )
      ) : (
        <>
          <p className="mb-4 text-center text-[14.5px] text-muted">
            {t("pharmacistDescription")}
          </p>
          <div className="grid gap-2.5">
            <a className={`${BTN.navy} ${BTN.big}`} href="/pharmacien?mode=inscription">
              {t("joinPharmacy")}
            </a>
            <a className={`${BTN.outline} ${BTN.big}`} href="/pharmacien">
              {t("pharmacistLogin")}
            </a>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Apparition des blocs .reveal au défilement
export function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

// ---- Formulaire de contact (version de test : rien n'est envoyé)
export function ContactForm() {
  const t = useTranslations("landing.contactForm");
  const [erreurs, setErreurs] = useState<Record<string, boolean>>({});
  const [merci, setMerci] = useState(false);
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || "").trim();
    const err = {
      nom: v("nom").length < 2,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email")),
      msg: v("msg").length < 10,
    };
    setErreurs(err);
    if (Object.values(err).some(Boolean)) return;
    e.currentTarget.reset();
    setMerci(true);
    setTimeout(() => setMerci(false), 4000);
  };
  const champ =
    "w-full rounded-xl border-[1.5px] bg-page px-3.5 py-3 outline-none transition focus:border-brand focus:bg-white";
  const bord = (k: string) => (erreurs[k] ? "border-red-600" : "border-line");
  const efface = (k: string) => () => erreurs[k] && setErreurs({ ...erreurs, [k]: false });
  return (
    <form onSubmit={envoyer} noValidate className="reveal grid gap-3.5 rounded-[22px] border border-line bg-white p-7">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-nom" className="mb-1.5 block text-[13.5px] font-semibold">{t("name")}</label>
          <input id="c-nom" name="nom" autoComplete="name" onInput={efface("nom")} className={`${champ} ${bord("nom")}`} />
          {erreurs.nom && <p className="mt-1 text-[12.5px] text-red-600">{t("nameError")}</p>}
        </div>
        <div>
          <label htmlFor="c-email" className="mb-1.5 block text-[13.5px] font-semibold">{t("email")}</label>
          <input id="c-email" name="email" type="email" autoComplete="email" onInput={efface("email")} className={`${champ} ${bord("email")}`} />
          {erreurs.email && <p className="mt-1 text-[12.5px] text-red-600">{t("emailError")}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="c-objet" className="mb-1.5 block text-[13.5px] font-semibold">{t("role")}</label>
        <select id="c-objet" name="objet" className={`${champ} border-line`}>
          <option>{t("patient")}</option>
          <option>{t("pharmacist")}</option>
          <option>{t("other")}</option>
        </select>
      </div>
      <div>
        <label htmlFor="c-msg" className="mb-1.5 block text-[13.5px] font-semibold">{t("message")}</label>
        <textarea id="c-msg" name="msg" rows={4} onInput={efface("msg")} className={`${champ} ${bord("msg")}`} />
        {erreurs.msg && <p className="mt-1 text-[12.5px] text-red-600">{t("messageError")}</p>}
      </div>
      <button type="submit" className={`${BTN.primary} w-full`}>{t("send")}</button>
      {merci && (
        <div className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-lg">
          {t("thanks")}
        </div>
      )}
    </form>
  );
}
