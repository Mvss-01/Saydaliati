"use client";

import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

const MapCanvas = dynamic(() => import("./MapCanvas"), {
  ssr: false,
  loading: () => <div className="mx-2 h-[150px] animate-pulse rounded-[12px] bg-[#e6efec]" aria-hidden="true" />,
});

type Pharmacy = { name: string; status: "available" | "limited" | "out"; distance: string; lat: number; lng: number };

export default function MapScreen() {
  const t = useTranslations("landing.map");
  const pharmacies = t.raw("pharmacies") as Pharmacy[];

  return (
    <div className="pb-2">
      <div className="flex items-center gap-1.5 px-3 pb-2 pt-1 text-[11px] font-extrabold">Saydaliti</div>
      <div className="mx-2 mb-2 flex items-center gap-1.5 rounded-[9px] border border-line bg-white px-2 py-1.5 text-[8px] text-muted">
        <Search size={11} aria-hidden="true" />
        <span className="flex-1">{t("search")}</span>
        <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[6.5px] font-bold text-brand">{t("openNow")}</span>
      </div>
      <MapCanvas />
      <div className="mt-1.5 grid gap-1 px-2">
        {pharmacies.map((pharmacy) => {
          const label = t(pharmacy.status);
          const colors = {
            available: "bg-brand-soft text-brand",
            limited: "bg-amber-50 text-amber-800",
            out: "bg-red-50 text-red-700",
          };
          return (
            <div key={pharmacy.name} className="flex items-center gap-1.5 rounded-[8px] border border-line bg-white px-2 py-1.5">
              <span className={`size-1.5 flex-none rounded-full ${pharmacy.status === "available" ? "bg-brand" : pharmacy.status === "limited" ? "bg-amber-500" : "bg-red-500"}`} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-[7px] font-bold">{pharmacy.name}</span>
              <span className="text-[6.5px] text-muted">{pharmacy.distance}</span>
              <span className={`rounded-full px-1 py-0.5 text-[6px] font-bold ${colors[pharmacy.status]}`}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
