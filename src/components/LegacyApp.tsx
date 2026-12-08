"use client";

// Monte un écran « classique » (app patient ou espace pharmacien) :
// 1) affiche sa structure HTML, 2) expose la couche de données (lib/db.js) sur window,
// 3) charge les scripts dans l'ordre (bibliothèques CDN puis public/legacy/*.js).
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Activity,
  AlertTriangle,
  Apple,
  Baby,
  Bike,
  Building2,
  Camera,
  Check,
  Clock,
  Crosshair,
  Droplet,
  FlaskConical,
  Footprints,
  LogOut,
  Map,
  MapPin,
  Megaphone,
  MessageCircle,
  Moon,
  Navigation,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  SprayCan,
  Star,
  Sun,
  Syringe,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { DB } from "@/lib/db";
import { seeded } from "@/lib/seed";

const PharmacyLocationMap = dynamic(() => import("./PharmacyLocationMap"), { ssr: false });

const LUCIDE_ICONS = {
  Activity,
  AlertTriangle,
  Apple,
  Baby,
  Bike,
  Building2,
  Camera,
  Check,
  Clock,
  Crosshair,
  Droplet,
  FlaskConical,
  Footprints,
  LogOut,
  Map,
  MapPin,
  Megaphone,
  MessageCircle,
  Moon,
  Navigation,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  SprayCan,
  Star,
  Sun,
  Syringe,
  UserRound,
  X,
} satisfies Record<string, LucideIcon>;

type IconName = keyof typeof LUCIDE_ICONS;

function iconHtml(name: IconName, size = 16, filled = false, className?: string) {
  const Icon = LUCIDE_ICONS[name];
  return renderToStaticMarkup(
    <Icon
      size={size}
      fill={filled ? "currentColor" : "none"}
      className={className}
      aria-hidden="true"
      focusable="false"
    />
  );
}

const LIBS: Record<string, string[]> = {
  app: [
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
    "/legacy/commun.js",
    "/legacy/agent.js",
    "/legacy/app.js",
  ],
  pharmacien: [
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
    Object.assign(w, { DB, seeded });
    w.saydalitiIcon = iconHtml;
    if (bodyClass) document.body.classList.add(bodyClass);

    if (ecran === "app") {
      const replaceIcon = (selector: string, name: IconName, size: number, className?: string) => {
        const element = document.querySelector(selector);
        if (element) element.outerHTML = iconHtml(name, size, false, className);
      };
      replaceIcon(".logo svg", "Plus", 22);
      replaceIcon("#my-resa svg", "Package", 15);
      replaceIcon(".search-ico", "Search", 20, "search-ico");
      replaceIcon("#photo-btn svg", "Camera", 20);
      replaceIcon("#locate svg", "Crosshair", 20);
      const clearButton = document.querySelector("#clear");
      if (clearButton) clearButton.innerHTML = iconHtml("X", 14);
      const sparkle = document.querySelector(".ai-spark");
      if (sparkle) sparkle.innerHTML = iconHtml("Sparkles", 20);
      const userPill = document.querySelector(".user-pill");
      if (userPill) {
        userPill.firstChild?.remove();
        userPill.insertAdjacentHTML("afterbegin", iconHtml("UserRound", 14));
      }
      const logoutButton = document.querySelector("#logout");
      if (logoutButton) logoutButton.innerHTML = iconHtml("LogOut", 18);
    }

    (async () => {
      for (const src of LIBS[ecran]) await charger(src);
    })().catch((e) => console.error(e));
  }, [ecran, bodyClass]);

  const pageHtml =
    ecran === "app"
      ? html
          .replace(/<div class="segmented" role="tablist">[\s\S]*?<\/div>\s*(?=<span id="results-count")/, "")
          .replace("title=\"Mes réservations et QR codes\"", "title=\"Mes réservations\"")
      : html
          .replace(/<button class="btn" id="scan-btn">[\s\S]*?<\/button>/, "")
          .replace(/<input id="qr-photo-input"[^>]*\/>/, "")
          .replace("Code (SAY-…), nom ou téléphone", "Référence ou médicament")
          .replace(
            "Version de test : les données sont gardées dans ce navigateur (db.js) et apparaissent tout de suite dans l'app client.",
            "Le stock et les réservations sont synchronisés avec Supabase."
          );

  return (
    <>
      <div
        className={`contents${ecran === "app" ? " patient-app" : ""}`}
        dangerouslySetInnerHTML={{ __html: pageHtml }}
      />
      {ecran === "pharmacien" && <PharmacyLocationMap />}
    </>
  );
}
