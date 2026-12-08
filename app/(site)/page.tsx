import {
  ArrowRight,
  Camera,
  ChartNoAxesColumn,
  ChevronDown,
  Clock3,
  FileUp,
  Hospital,
  Mail,
  MapPin,
  Moon,
  Package,
  Pill,
  Play,
  QrCode,
  Repeat2,
  Search,
  Smartphone,
  Star,
  TicketCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { ContactForm, JoinCard, NavActions, NavOmbre, Reveal } from "@/components/landing/Interactif";
import { BTN } from "@/components/landing/styles";
import { Logo, Phones } from "@/components/landing/Visuels";
import { SEED_MEDICAMENTS, SEED_PHARMACIES } from "@/lib/seed";

const WRAP = "mx-auto w-[min(1160px,92vw)]";
const TAG = "mb-3.5 inline-block rounded-full bg-brand-soft px-3.5 py-1.5 text-[13px] font-bold text-brand";
const TITLE = "mb-3 text-[clamp(28px,3.6vw,40px)] font-extrabold leading-[1.15] tracking-[-0.03em]";
const SUB = "mx-auto max-w-[640px] text-[16.5px] text-muted";
const CARD = "rounded-[22px] border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(13,34,51,.28)]";
const ICON = "mb-3.5 grid size-[46px] place-items-center rounded-[14px] bg-brand-soft text-[21px]";

const CHIPS: [LucideIcon, string][] = [
  [Search, "Recherche"],
  [Moon, "Pharmacies de garde"],
  [Camera, "Photo de la boîte"],
  [Repeat2, "Équivalents"],
  [QrCode, "Réservation QR"],
  [Star, "Avis patients"],
];
const SERVICES: [LucideIcon, string, string][] = [
  [Moon, "Pharmacies de garde", "Les pharmacies ouvertes cette nuit, avec horaires à jour et distance réelle."],
  [Package, "Stock en temps réel", "Disponible, stock limité ou rupture : mis à jour par la pharmacie elle-même."],
  [Repeat2, "Équivalents", "En rupture ? Saydaliti propose les médicaments avec la même molécule, disponibles près de vous."],
  [Camera, "Photo de la boîte", "Prenez la boîte ou l'ordonnance en photo : l'agent IA retrouve le médicament."],
];
const ETAPES = [
  ["Créez votre compte", "Nom, téléphone, wilaya. Vos réservations vous suivent sur tous vos appareils."],
  ["Cherchez le médicament", "Par son nom, sa molécule ou une photo. Activez votre position (rayon 1 à 50 km)."],
  ["Réservez", "Choisissez la pharmacie la plus proche qui l'a en stock. Elle prépare votre commande."],
  ["Retirez avec le QR", "Vous êtes prévenu quand c'est prêt. Montrez le QR code au comptoir, puis notez la pharmacie."],
];
const AVANTAGES: [LucideIcon, string, string][] = [
  [FileUp, "Stock en 1 clic", "Importez le fichier CSV de votre logiciel de gestion, sans tout ressaisir."],
  [Smartphone, "Réservations + scan QR", "Préparez, scannez au comptoir, terminé. Plus de commandes perdues au téléphone."],
  [ChartNoAxesColumn, "Demandes manquées", "Voyez ce que cherchent les patients près de vous et que vous n'avez pas encore."],
  [Star, "Profil et avis", "Horaires, services, WhatsApp, annonce du jour et avis vérifiés de vos patients."],
];
const FAQ = [
  ["Pourquoi dois-je créer un compte ?", "Pour retrouver vos réservations et vos QR codes sur tous vos appareils, être prévenu quand votre commande est prête, et permettre à la pharmacie de vous joindre. Le compte est gratuit."],
  ["Saydaliti est-il gratuit pour les patients ?", "Oui. La recherche, la réservation et le QR code sont gratuits. Vous payez le médicament directement à la pharmacie, au prix habituel."],
  ["Le stock affiché est-il fiable ?", "Il est mis à jour par la pharmacie elle-même (à la main ou par import CSV), et l'heure de la dernière mise à jour est affichée. En cas de doute, appelez la pharmacie depuis sa fiche."],
  ["Et si mon médicament est en rupture partout ?", "Saydaliti propose les équivalents avec la même molécule disponibles près de vous. Demandez toujours l'avis du pharmacien ou du médecin avant de changer de médicament."],
  ["Ma position est-elle enregistrée ?", "Non. Elle sert à calculer les distances sur votre appareil. Pour les statistiques des pharmacies, seule une position arrondie (environ 1 km) et anonyme est gardée avec le nom du médicament cherché."],
  ["Comment inscrire ma pharmacie ?", "Cliquez sur « Inscrire ma pharmacie », remplissez votre n° d'agrément, votre adresse et placez la pharmacie sur la carte. Vous pouvez ensuite importer votre stock en CSV."],
];

export default function Landing() {
  const villes = new Set(SEED_PHARMACIES.map((p) => p.ville)).size;
  const chiffres = [
    [SEED_PHARMACIES.length, "pharmacies partenaires (test)"],
    [SEED_MEDICAMENTS.length, "médicaments au catalogue"],
    [villes, "villes couvertes"],
    ["24h/24", "recherche des gardes"],
  ];

  return (
    <>
      <Reveal />
      {/* Bandeau */}
      <div className="bg-brand text-[13px] font-semibold text-white">
        <div className={`${WRAP} flex items-center justify-between gap-2.5 py-2`}>
          <span className="max-sm:hidden inline-flex items-center gap-1.5"><Pill size={16} aria-hidden="true" /> Version de test : pharmacies et stocks fictifs, {villes} villes couvertes</span>
          <a href="#pharmaciens" className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">Vous êtes pharmacien ? <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
      </div>

      <NavOmbre>
        <div className={`${WRAP} flex items-center justify-between gap-4 py-3.5`}>
          <a href="#top" className="flex items-center gap-2.5 text-[21px] font-extrabold tracking-[-0.02em] max-sm:text-lg">
            <Logo />
            Saydaliti <span className="text-lg font-bold text-brand max-sm:hidden">صيدليتي</span>
          </a>
          <div className="flex gap-6 text-[14.5px] font-semibold text-muted max-lg:hidden">
            {[["#services", "Services"], ["#comment", "Comment ça marche"], ["#pharmaciens", "Pharmaciens"], ["#faq", "FAQ"], ["#contact", "Contact"]].map(([h, t]) => (
              <a key={h} href={h} className="hover:text-brand">{t}</a>
            ))}
          </div>
          <div className="flex items-center gap-2.5"><NavActions /></div>
        </div>
      </NavOmbre>

      {/* Hero */}
      <header id="top" className="pb-[70px] pt-[54px]">
        <div className={WRAP}>
          <h1 className="mb-[18px] text-center text-[clamp(34px,5vw,56px)] font-extrabold leading-[1.08] tracking-[-0.035em]">
            Votre médicament,
            <br />
            <span className="text-brand">dans la pharmacie la plus proche</span>
          </h1>
          <p className="mx-auto mb-6 max-w-[680px] text-center text-lg text-muted">
            Saydaliti vous montre en temps réel quelles pharmacies de garde l&apos;ont en stock, et le met de côté pour vous avec un QR code.
          </p>
          <div className="mb-11 flex flex-wrap justify-center gap-2.5">
            {CHIPS.map(([Icon, t], i) => (
              <span
                key={t}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                  i === 0 ? "border-brand bg-brand text-white" : "border-line bg-white"
                }`}
              >
                <span className={`grid size-[26px] place-items-center rounded-lg ${i === 0 ? "bg-white/20" : "bg-brand-soft"}`}><Icon size={16} aria-hidden="true" /></span>
                {t}
              </span>
            ))}
          </div>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <JoinCard />
              <a
                href="#comment"
                className="mx-auto mt-[18px] flex max-w-[470px] items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-brand to-[#0d5f4e] px-[18px] py-3.5 text-sm font-semibold text-white"
              >
                <span className="inline-flex items-center gap-2"><Play size={16} aria-hidden="true" /> Découvrez en 4 étapes comment ça marche</span>
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
            <Phones />
          </div>
        </div>
      </header>

      {/* Services */}
      <section id="services" className="py-20">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center">
            <span className={TAG}>Nos services</span>
            <h2 className={TITLE}>
              Une plateforme pour les patients
              <br />
              et pour les pharmacies
            </h2>
            <p className={SUB}>Fini le tour des pharmacies la nuit : vous savez avant de sortir où se trouve votre médicament.</p>
          </div>
          <div className="reveal mb-5 grid gap-5 md:grid-cols-2">
            {([
              ["/compte?mode=inscription", "from-brand to-[#0d5f4e]", UserRound, "Pour les patients", "Cherchez, comparez la distance, réservez et retirez avec un QR code. Gratuit."],
              ["/pharmacien?mode=inscription", "from-navy to-navy-2", Hospital, "Pour les pharmaciens", "Publiez votre stock, recevez des réservations et voyez la demande de votre quartier."],
            ] as [string, string, LucideIcon, string, string][]).map(([href, grad, Icon, t, d]) => (
              <a key={href} href={href} className={`flex items-start gap-[18px] rounded-[22px] bg-gradient-to-br ${grad} p-7 text-white transition hover:-translate-y-0.5`}>
                <span className="grid size-[54px] flex-none place-items-center rounded-2xl bg-white/15"><Icon size={25} aria-hidden="true" /></span>
                <span>
                  <span className="mb-1.5 block text-[21px] font-bold">{t}</span>
                  <span className="block text-[14.5px] opacity-85">{d}</span>
                </span>
              </a>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr]">
            <div className="reveal flex flex-col justify-between rounded-[22px] border border-line bg-white p-7 sm:col-span-2 lg:col-span-1 lg:row-span-2">
              <div>
                <span className={TAG}>Réservation</span>
                <h3 className="mb-2 mt-2.5 text-[26px] font-extrabold tracking-[-0.02em]">Réservez, puis montrez votre QR code</h3>
                <p className="mb-[18px] text-muted">
                  La pharmacie met votre boîte de côté pendant 2 h. Au comptoir, le pharmacien scanne le code : c&apos;est remis, sans attente.
                </p>
              </div>
              <div className="grid place-items-center text-brand drop-shadow-[0_18px_20px_rgba(11,122,98,.25)]"><TicketCheck size={112} strokeWidth={1.5} aria-hidden="true" /></div>
            </div>
            {SERVICES.map(([Icon, t, d]) => (
              <div key={t} className={`reveal ${CARD}`}>
                <div className={ICON}><Icon size={21} aria-hidden="true" /></div>
                <h4 className="mb-1.5 text-[17px] font-bold">{t}</h4>
                <p className="text-[14.5px] text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section id="comment" className="pb-20 pt-5">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center">
            <span className={TAG}>Comment ça marche</span>
            <h2 className={TITLE}>4 étapes, moins d&apos;une minute</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ETAPES.map(([t, d], i) => (
              <div key={t} className="reveal rounded-[22px] border border-line bg-white p-6">
                <div className="mb-3.5 grid size-9 place-items-center rounded-xl bg-brand font-extrabold text-white">{i + 1}</div>
                <h4 className="mb-1.5 font-bold">{t}</h4>
                <p className="text-[14.5px] text-muted">{d}</p>
              </div>
            ))}
          </div>
          <div className="reveal mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {chiffres.map(([n, t]) => (
              <div key={String(t)} className="rounded-[18px] border border-line bg-white p-5 text-center">
                <b className="block text-[32px] tracking-[-0.03em] text-brand">{n}</b>
                <span className="text-sm text-muted">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pharmaciens */}
      <section id="pharmaciens" className="relative overflow-hidden bg-navy py-[84px] text-white">
        <div className="pointer-events-none absolute -right-40 -top-52 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,.22),transparent_70%)]" />
        <div className={`${WRAP} relative text-center`}>
          <span className="mb-3.5 inline-block rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-[13px] font-bold text-emerald-300">Espace pharmacien</span>
          <h2 className={TITLE}>Pourquoi inscrire votre pharmacie ?</h2>
          <p className="mx-auto max-w-[640px] text-[16.5px] text-[#a8bccb]">
            Des patients qui arrivent en sachant que vous avez leur médicament, et des outils simples pour gérer votre officine.
          </p>
          <div className="mt-10 grid gap-[18px] text-left sm:grid-cols-2 lg:grid-cols-4">
            {AVANTAGES.map(([Icon, t, d]) => (
              <div key={t} className="reveal rounded-[20px] border border-white/10 bg-white/5 p-[22px]">
                <div className="mb-3.5 grid size-11 place-items-center rounded-[13px] bg-emerald-500/15"><Icon size={20} aria-hidden="true" /></div>
                <h4 className="mb-1.5 text-[16.5px] font-bold">{t}</h4>
                <p className="text-sm text-[#a8bccb]">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-[38px] flex flex-wrap justify-center gap-3">
            <a className={`${BTN.primary} ${BTN.big} inline-flex items-center gap-2`} href="/pharmacien?mode=inscription"><Hospital size={18} aria-hidden="true" /> Inscrire ma pharmacie</a>
            <a className={`${BTN.light} ${BTN.big}`} href="/pharmacien">J&apos;ai déjà un compte</a>
          </div>
        </div>
      </section>

      {/* Avis */}
      <section className="py-20">
        <div className={WRAP}>
          <div className="reveal flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-line bg-white px-7 py-6">
            <div>
              <h3 className="mb-1 text-lg font-bold">Vous avez retiré un médicament avec Saydaliti ?</h3>
              <p className="text-muted">Notez la pharmacie depuis « Mes réservations » : votre avis aide les autres patients.</p>
            </div>
            <a className={`${BTN.primary} inline-flex items-center gap-2`} href="/compte"><Star size={16} aria-hidden="true" /> Donner mon avis</a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="pb-20 pt-2.5">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center">
            <span className={TAG}>Questions fréquentes</span>
            <h2 className={TITLE}>Les réponses aux questions les plus posées</h2>
          </div>
          <div className="mx-auto grid max-w-[820px] gap-3">
            {FAQ.map(([q, r]) => (
              <details key={q} className="reveal group rounded-2xl border border-line bg-white px-[22px]">
                <summary className="flex cursor-pointer list-none justify-between gap-3 py-[18px] font-bold">
                  {q}
                  <ChevronDown size={20} className="shrink-0 text-brand transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mb-[18px] text-muted">{r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="pb-20 pt-2.5">
        <div className={WRAP}>
          <div className="reveal mb-10 text-center">
            <span className={TAG}>Contact</span>
            <h2 className={TITLE}>Une question ? Écrivez-nous</h2>
          </div>
          <div className="grid gap-[22px] lg:grid-cols-[1.3fr_1fr]">
            <ContactForm />
            <div className="reveal grid content-start gap-3.5 rounded-[22px] bg-navy p-7 text-white">
              <h3 className="text-lg font-bold">Saydaliti صيدليتي</h3>
              <p className="text-[#a8bccb]">Projet réalisé pendant un hackathon santé. Coordonnées de démonstration.</p>
              {([
                [Mail, "E-mail", "contact@saydaliti.test"],
                [MapPin, "Zone de test", `Nord de l'Algérie · ${villes} villes`],
                [Clock3, "Pharmacies de garde", "Recherche 24h/24, 7j/7"],
              ] as [LucideIcon, string, string][]).map(([Icon, t, v]) => (
                <div key={t} className="flex items-center gap-3.5 rounded-2xl bg-white/5 p-3.5">
                  <span className="grid size-10 flex-none place-items-center rounded-xl bg-brand-2"><Icon size={18} aria-hidden="true" /></span>
                  <div>
                    <small className="block text-[#a8bccb]">{t}</small>
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pied de page */}
      <footer className="wave relative mt-20 bg-brand text-[#e7f6f1]">
        <div className={`${WRAP} grid gap-8 pb-8 pt-12 md:grid-cols-[1.4fr_1fr_1fr]`}>
          <div>
            <a href="#top" className="flex items-center gap-2.5 text-[21px] font-extrabold text-white">
              <Logo inverse />
              Saydaliti <span className="text-lg text-emerald-200">صيدليتي</span>
            </a>
            <p className="mt-2.5 text-sm opacity-85">Le bon médicament, dans la bonne pharmacie, maintenant.</p>
            <p className="mt-2.5 text-[12.5px] opacity-75">
              Saydaliti ne remplace pas l&apos;avis d&apos;un médecin ou d&apos;un pharmacien. En cas d&apos;urgence, appelez le 14 (SAMU).
            </p>
          </div>
          {[
            ["Liens rapides", [["#services", "Services"], ["#comment", "Comment ça marche"], ["#faq", "FAQ"], ["#contact", "Contact"]]],
            ["Espaces", [["/compte?mode=inscription", "Créer un compte patient"], ["/compte", "Connexion patient"], ["/pharmacien?mode=inscription", "Inscrire ma pharmacie"], ["/pharmacien", "Connexion pharmacien"]]],
          ].map(([titre, liens]) => (
            <div key={titre as string}>
              <h5 className="mb-3.5 font-bold text-white">{titre as string}</h5>
              {(liens as string[][]).map(([h, t]) => (
                <a key={h} href={h} className="mb-2 block text-[14.5px] opacity-85 hover:opacity-100">{t}</a>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-white/20 py-[18px] text-center text-[13px] opacity-85">© 2026 Saydaliti · Version de test, données fictives</div>
      </footer>
    </>
  );
}
