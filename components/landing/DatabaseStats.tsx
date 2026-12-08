"use client";

import { useEffect, useState } from "react";
import { DB } from "@/lib/db";

type Stats = { pharmacies: number; medicaments: number; villes: number };

export default function DatabaseStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([DB.pharmacies(), DB.medicaments()])
      .then(([pharmacies, medicaments]) => {
        if (!active) return;
        setStats({
          pharmacies: pharmacies.length,
          medicaments: medicaments.length,
          villes: new Set(pharmacies.map((pharmacie: { ville?: string }) => pharmacie.ville).filter(Boolean)).size,
        });
      })
      .catch((cause: unknown) => {
        console.error("Chargement des statistiques Supabase impossible.", cause);
        if (active) setErreur(cause instanceof Error ? cause.message : "Erreur inconnue");
      });
    return () => {
      active = false;
    };
  }, []);

  const chiffres = [
    [stats?.pharmacies ?? "—", "pharmacies actives"],
    [stats?.medicaments ?? "—", "médicaments au catalogue"],
    [stats?.villes ?? "—", "communes couvertes"],
    ["24h/24", "recherche des pharmacies de garde"],
  ];

  return (
    <>
      {erreur && <p role="alert" className="mb-3 text-center text-sm text-red-700">Statistiques indisponibles : {erreur}</p>}
      <div className="reveal mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {chiffres.map(([n, t]) => (
          <div key={String(t)} className="rounded-[18px] border border-line bg-white p-5 text-center">
            <b className="block text-[32px] tracking-[-0.03em] text-brand">{n}</b>
            <span className="text-sm text-muted">{t}</span>
          </div>
        ))}
      </div>
    </>
  );
}
