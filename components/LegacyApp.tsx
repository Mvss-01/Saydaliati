"use client";

// Monte un écran « classique » (app patient ou espace pharmacien) :
// 1) affiche sa structure HTML, 2) expose la couche de données (lib/db.js) sur window,
// 3) charge les scripts dans l'ordre (bibliothèques CDN puis public/legacy/*.js).
import { useEffect } from "react";
import { DB } from "@/lib/db";
import { SEED_MOT_DE_PASSE, seeded } from "@/lib/seed";

const LIBS: Record<string, string[]> = {
  app: [
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
    "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js",
    "/legacy/commun.js",
    "/legacy/agent.js",
    "/legacy/app.js",
  ],
  pharmacien: [
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
    "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js",
    "/legacy/commun.js",
    "/legacy/pharmacien.js",
  ],
};

function charger(src: string) {
  return new Promise<void>((ok, ko) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => ok();
    s.onerror = () => ko(new Error("Script introuvable : " + src));
    document.body.appendChild(s);
  });
}

export default function LegacyApp({ html, ecran, bodyClass }: { html: string; ecran: "app" | "pharmacien"; bodyClass?: string }) {
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    // Les scripts classiques déclarent des constantes globales : ne les charger qu'une fois par page
    if (w.__saydalitiEcran) return;
    w.__saydalitiEcran = ecran;
    Object.assign(w, { DB, SEED_MOT_DE_PASSE, seeded });
    if (bodyClass) document.body.classList.add(bodyClass);
    (async () => {
      for (const src of LIBS[ecran]) await charger(src);
    })().catch((e) => console.error(e));
  }, [ecran, bodyClass]);

  return <div className="contents" dangerouslySetInnerHTML={{ __html: html }} />;
}
