"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { DB } from "@/lib/db";

type Stats = { pharmacies: number; medicaments: number; villes: number };

export default function DatabaseStats() {
  const t = useTranslations("landing.stats");
  const [stats, setStats] = useState<Stats | null>(null);
  const [erreur, setErreur] = useState(false);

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
        console.error("Unable to load landing statistics.", cause);
        if (active) setErreur(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const chiffres = [
    [stats?.pharmacies ?? "—", t("pharmacies")],
    [stats?.medicaments ?? "—", t("medicines")],
    [stats?.villes ?? "—", t("cities")],
    [t("alwaysOpenValue"), t("alwaysOpen")],
  ];

  return (
    <>
      {erreur && <p role="alert" className="mb-3 text-center text-sm text-red-700">{t("error")}</p>}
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
