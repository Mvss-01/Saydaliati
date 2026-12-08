import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bell, PackageSearch, QrCode, Star, type LucideIcon } from "lucide-react";
import CompteForm from "@/components/CompteForm";
import { Logo } from "@/components/landing/Visuels";

export const metadata: Metadata = { title: "Saydaliti — Mon compte patient" };

const AVANTAGES: [LucideIcon, string][] = [
  [PackageSearch, "Le stock des pharmacies autour de vous, en temps réel"],
  [QrCode, "Vos réservations et QR codes sur tous vos appareils"],
  [Bell, "Prévenu dès que votre médicament est prêt"],
  [Star, "Notez les pharmacies après le retrait"],
];

export default function Compte() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="flex flex-col justify-between gap-8 bg-gradient-to-br from-brand via-[#0b4f42] to-navy p-7 text-white lg:px-12 lg:py-10">
        <Link href="/" className="flex items-center gap-2.5 text-[21px] font-extrabold">
          <Logo inverse />
          Saydaliti <span className="text-lg text-emerald-200">صيدليتي</span>
        </Link>
        <div>
          <h2 className="mb-4 text-[34px] font-extrabold leading-[1.15] tracking-[-0.03em]">Votre espace patient</h2>
          <ul className="grid gap-3">
            {AVANTAGES.map(([Icon, t]) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/10 px-3.5 py-3 font-semibold">
                <span className="grid size-8 flex-none place-items-center rounded-lg bg-white/10"><Icon size={18} aria-hidden="true" /></span> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <Link href="/" className="inline-flex items-center gap-1.5 font-semibold opacity-85"><ArrowLeft size={16} aria-hidden="true" /> Retour à l&apos;accueil</Link>
          <p className="mt-1 opacity-75">
            Vous êtes pharmacien ? <a href="/pharmacien?mode=inscription" className="font-bold text-emerald-200">Inscrire ma pharmacie</a>
          </p>
        </div>
      </aside>
      <main className="grid place-items-center px-6 py-10">
        <CompteForm />
      </main>
    </div>
  );
}
