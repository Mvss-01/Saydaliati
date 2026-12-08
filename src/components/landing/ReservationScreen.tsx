"use client";

import { useTranslations } from "next-intl";
import { PackageCheck } from "lucide-react";

export default function ReservationScreen() {
  const t = useTranslations("landing");

  return (
    <div className="px-2.5 pb-5">
      <div className="flex items-center gap-2 px-2 pb-2 pt-1 text-[11px] font-extrabold">
        <span className="grid size-5 place-items-center rounded-md bg-brand text-white"><PackageCheck size={13} aria-hidden="true" /></span>
        {t("reservation.title")}
      </div>
      <div className="mx-2 my-2 rounded-[10px] bg-brand-soft px-2 py-1.5 text-center text-[9px] font-bold text-brand">
        <span aria-hidden="true">✓ </span>{t("reservation.ready")}
      </div>
      <div className="mx-2 flex items-center justify-between gap-1 rounded-[10px] border border-line bg-white px-2 py-2">
        <b className="text-[9px]">{t("reservation.pharmacy")}</b>
        <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[8px] font-bold text-brand">{t("reservation.distance")}</span>
      </div>
      <div className="mx-2 mt-2 rounded-[10px] bg-white px-2 py-2 text-[8.5px] leading-relaxed">
        <div className="font-bold">{t("reservation.medicine")}</div>
        <div className="text-muted">{t("reservation.pickup")}</div>
        <div className="mt-1 border-t border-line pt-1 font-bold">{t("reservation.total")}</div>
      </div>
    </div>
  );
}
