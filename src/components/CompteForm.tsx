"use client";

// Compte patient : connexion ou inscription (obligatoire pour utiliser /app)
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, FlaskConical, Mail, X } from "lucide-react";
import { DB } from "@/lib/db";
import { SEED_MOT_DE_PASSE } from "@/lib/seed";
import { BTN } from "@/components/landing/styles";

const TEL_DZ = /^(?:\+213|00213|0)(?:[567]\d{8}|[2-4]\d{7})$/;
const WILAYAS = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira",
  "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda",
  "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla",
  "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela",
  "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar",
  "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa",
];

// Page de retour après connexion : seulement une page interne de l'app
function pageSuivante() {
  const s = new URLSearchParams(window.location.search).get("suite") || "";
  return /^\/[a-z]+$/.test(s) ? s : "/app";
}

const CHAMP = "w-full rounded-xl border-[1.5px] bg-page px-3.5 py-3 outline-none transition focus:border-brand focus:bg-white";
const LABEL = "mb-1.5 block text-[13.5px] font-semibold";
const SUPABASE_CONFIGURE = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_PUBLISHABLE_KEY,
);

function Champ({ id, label, err, invalide, efface, ...p }: { id: string; label: string; err?: string; invalide?: boolean; efface?: () => void } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <input id={id} name={id} onInput={efface} className={`${CHAMP} ${invalide ? "border-red-600" : "border-line"}`} {...p} />
      {invalide && err && <p className="mt-1 text-[12.5px] text-red-600">{err}</p>}
    </div>
  );
}

export default function CompteForm() {
  const [vue, setVue] = useState<"login" | "signup">("login");
  const [msg, setMsg] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [err, setErr] = useState<Record<string, boolean>>({});
  const [demo, setDemo] = useState({ email: "", mdp: "" });
  const [emailConfirmation, setEmailConfirmation] = useState<{ email: string; required: boolean } | null>(null);

  useEffect(() => {
    if (!emailConfirmation) return;
    const fermerAvecEchap = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (emailConfirmation.required) setEmailConfirmation(null);
        else window.location.replace(pageSuivante());
      }
    };
    window.addEventListener("keydown", fermerAvecEchap);
    return () => window.removeEventListener("keydown", fermerAvecEchap);
  }, [emailConfirmation]);

  useEffect(() => {
    // Déjà connecté : directement dans l'app
    DB.patientConnecte().then((p: unknown) => {
      if (p) window.location.replace(pageSuivante());
      else if (new URLSearchParams(window.location.search).get("mode") === "inscription") setVue("signup");
    });
  }, []);

  const changerVue = (v: "login" | "signup") => {
    setVue(v);
    setMsg("");
    setErr({});
    history.replaceState(null, "", v === "signup" ? "?mode=inscription" : window.location.pathname);
  };
  const efface = (k: string) => () => err[k] && setErr({ ...err, [k]: false });

  async function connexion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("l-email") || ""), mdp = String(f.get("l-mdp") || "");
    setMsg("");
    if (!email.trim() || !mdp) return setMsg("Entrez votre e-mail et votre mot de passe.");
    setEnvoi(true);
    try {
      await DB.connexionPatient(email, mdp);
      window.location.replace(pageSuivante());
    } catch (x) {
      setMsg((x as Error).message);
      setEnvoi(false);
    }
  }

  async function inscription(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || "");
    const tel = v("s-tel").replace(/[\s.\-()]/g, "");
    const ok = {
      nom: v("s-nom").replace(/[^a-zA-ZÀ-ÿ؀-ۿ]/g, "").length >= 3,
      tel: TEL_DZ.test(tel),
      wilaya: !!v("s-wilaya"),
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("s-email").trim()),
      mdp: v("s-mdp").length >= 8,
      mdp2: !!v("s-mdp2") && v("s-mdp2") === v("s-mdp"),
      cgu: f.get("cgu") === "on",
    };
    setErr(Object.fromEntries(Object.entries(ok).map(([k, b]) => [k, !b])));
    setMsg("");
    if (!Object.values(ok).every(Boolean)) return;
    setEnvoi(true);
    try {
      const resultat = await DB.inscriptionPatient({ email: v("s-email"), motDePasse: v("s-mdp"), nom: v("s-nom"), tel, wilaya: v("s-wilaya") });
      const email = v("s-email").trim();
      form.reset();
      setEmailConfirmation({ email, required: resultat.confirmationRequired });
      setEnvoi(false);
    } catch (x) {
      setMsg((x as Error).message);
      setEnvoi(false);
    }
  }

  const alerte = msg && <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">{msg}</div>;
  const lien = "cursor-pointer font-bold text-brand";

  return (
    <div className="w-full max-w-[460px]">
      {vue === "login" ? (
        <section key="login">
          <h1 className="mb-1.5 text-[28px] font-extrabold tracking-[-0.03em]">Connexion</h1>
          <p className="mb-5 text-muted">Content de vous revoir.</p>
          <form onSubmit={connexion} noValidate className="grid gap-3.5">
            {alerte}
            <Champ id="l-email" label="E-mail" type="email" autoComplete="email" value={demo.email} onChange={(e) => setDemo({ ...demo, email: e.target.value })} />
            <Champ id="l-mdp" label="Mot de passe" type="password" autoComplete="current-password" value={demo.mdp} onChange={(e) => setDemo({ ...demo, mdp: e.target.value })} />
            <button type="submit" disabled={envoi} className={`${BTN.primary} ${BTN.big} w-full disabled:opacity-60`}>
              {envoi ? "Connexion…" : "Se connecter"}
            </button>
          </form>
          {SUPABASE_CONFIGURE ? (
            <p className="mt-3.5 rounded-xl bg-brand-soft px-3.5 py-3 text-[13.5px] text-muted">
              Les réservations nécessitent un compte patient Supabase. Le compte de démo local ne peut pas créer de réservations.
            </p>
          ) : (
            <div className="mt-3.5 flex items-center justify-between gap-2.5 rounded-xl bg-brand-soft px-3.5 py-3 text-[13.5px]">
              <span className="inline-flex items-center gap-1.5"><FlaskConical size={15} aria-hidden="true" /> Compte de démo : <strong>patient@saydaliti.test</strong></span>
              <button type="button" className={`${BTN.light} px-3! py-2!`} onClick={() => setDemo({ email: "patient@saydaliti.test", mdp: SEED_MOT_DE_PASSE })}>
                Remplir
              </button>
            </div>
          )}
          <p className="mt-[18px] text-center text-[14.5px] text-muted">
            Pas encore de compte ? <button type="button" className={lien} onClick={() => changerVue("signup")}>Créer un compte</button>
          </p>
        </section>
      ) : (
        <section key="signup">
          <h1 className="mb-1.5 text-[28px] font-extrabold tracking-[-0.03em]">Créer mon compte</h1>
          <p className="mb-5 text-muted">Gratuit, en 30 secondes.</p>
          <form onSubmit={inscription} noValidate className="grid gap-3.5">
            {alerte}
            <Champ id="s-nom" label="Nom complet" autoComplete="name" placeholder="Ex : Lina Benali" invalide={err.nom} efface={efface("nom")} err="Entrez votre nom (au moins 3 lettres)." />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Champ id="s-tel" label="Téléphone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0550 12 34 56" invalide={err.tel} efface={efface("tel")} err="Numéro algérien invalide." />
              <div>
                <label htmlFor="s-wilaya" className={LABEL}>Wilaya</label>
                <select id="s-wilaya" name="s-wilaya" defaultValue="" onChange={efface("wilaya")} className={`${CHAMP} ${err.wilaya ? "border-red-600" : "border-line"}`}>
                  <option value="">Choisir…</option>
                  {WILAYAS.map((w, i) => (
                    <option key={w} value={w}>{String(i + 1).padStart(2, "0")} · {w}</option>
                  ))}
                </select>
                {err.wilaya && <p className="mt-1 text-[12.5px] text-red-600">Choisissez votre wilaya.</p>}
              </div>
            </div>
            <Champ id="s-email" label="E-mail" type="email" autoComplete="email" invalide={err.email} efface={efface("email")} err="E-mail invalide." />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Champ id="s-mdp" label="Mot de passe" type="password" autoComplete="new-password" invalide={err.mdp} efface={efface("mdp")} err="8 caractères minimum." />
              <Champ id="s-mdp2" label="Confirmer" type="password" autoComplete="new-password" invalide={err.mdp2} efface={efface("mdp2")} err="Les mots de passe diffèrent." />
            </div>
            <label className={`flex items-start gap-2.5 text-sm ${err.cgu ? "text-red-600" : "text-muted"}`}>
              <input type="checkbox" name="cgu" onChange={efface("cgu")} className="mt-1 accent-brand" />
              <span>J&apos;accepte les conditions d&apos;utilisation. Je comprends que Saydaliti ne remplace pas l&apos;avis d&apos;un médecin ou d&apos;un pharmacien.</span>
            </label>
            <button type="submit" disabled={envoi} className={`${BTN.primary} ${BTN.big} w-full disabled:opacity-60`}>
              {envoi ? "Création…" : "Créer mon compte"}
            </button>
          </form>
          <p className="mt-[18px] text-center text-[14.5px] text-muted">
            Déjà un compte ? <button type="button" className={lien} onClick={() => changerVue("login")}>Se connecter</button>
          </p>
        </section>
      )}
      {emailConfirmation && (
        <div onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            if (emailConfirmation.required) setEmailConfirmation(null);
            else window.location.replace(pageSuivante());
          }
        }} className="fixed inset-0 z-[100] grid place-items-center bg-navy/55 px-4 py-6 backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="confirmation-title" aria-describedby="confirmation-description" className="relative w-full max-w-[440px] rounded-[26px] border border-line bg-white p-7 text-center shadow-2xl sm:p-8">
            <button type="button" aria-label="Fermer" onClick={() => {
              if (emailConfirmation.required) setEmailConfirmation(null);
              else window.location.replace(pageSuivante());
            }} className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-muted transition hover:bg-page hover:text-ink">
              <X size={19} aria-hidden="true" />
            </button>
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-[20px] bg-brand-soft text-brand">
              <Mail size={29} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
              <CheckCircle2 size={14} aria-hidden="true" /> Inscription réussie
            </div>
            <h2 id="confirmation-title" className="mb-2 text-[24px] font-extrabold tracking-[-0.03em]">
              {emailConfirmation.required ? "Confirmez votre adresse e-mail" : "Votre compte est prêt"}
            </h2>
            <p id="confirmation-description" className={`text-[14.5px] leading-relaxed text-muted ${emailConfirmation.required ? "mb-2" : "mb-6"}`}>
              {emailConfirmation.required
                ? <>Nous avons envoyé un lien de confirmation à <strong className="break-all text-ink">{emailConfirmation.email}</strong>.</>
                : "Votre inscription est réussie. Vous pouvez maintenant accéder à votre espace patient."}
            </p>
            {emailConfirmation.required && (
              <p className="mb-6 text-[14.5px] leading-relaxed text-muted">
                Cliquez sur ce lien pour confirmer votre adresse, puis revenez vous connecter à votre compte. Pensez à vérifier vos courriers indésirables.
              </p>
            )}
            <button
              type="button"
              className={`${BTN.primary} ${BTN.big} w-full`}
              onClick={() => {
                if (!emailConfirmation.required) {
                  window.location.replace(pageSuivante());
                  return;
                }
                setDemo({ email: emailConfirmation.email, mdp: "" });
                setEmailConfirmation(null);
                changerVue("login");
              }}
            >
              {emailConfirmation.required ? "J'ai compris, aller à la connexion" : "Accéder à mon compte"}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
