"use client";

import { useTranslations } from "next-intl";
import { QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const RESERVATION_CODE = "SAY-7KD2QM";
const RESERVATION_BASE_URL =
  process.env.NEXT_PUBLIC_RESERVATION_BASE_URL ?? "https://saydaliti.app/r";

const logo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="white"/><path d="M16 7v18M7 16h18" stroke="#0B7A62" stroke-width="4" stroke-linecap="round"/></svg>',
)}`;

export default function ReservationScreen() {
  const t = useTranslations("landing");

  return (
    <div className="px-2.5 pb-5">
      <div className="flex items-center gap-2 px-2 pb-2 pt-1 text-[11px] font-extrabold">
        <span className="grid size-5 place-items-center rounded-md bg-brand text-white"><QrCode size={13} aria-hidden="true" /></span>
        {t("reservation.title")}
      </div>
      <div className="mx-auto mb-2 w-fit rounded-[17px] border border-line bg-white p-2.5 shadow-sm" role="img" aria-label={t("reservation.qrLabel")}>
        <QRCodeSVG
          value={`${RESERVATION_BASE_URL.replace(/\/$/, "")}/${RESERVATION_CODE}`}
          size={133}
          level="H"
          fgColor="#0F2A24"
          bgColor="#FFFFFF"
          imageSettings={{ src: logo, height: 25, width: 25, excavate: true, opacity: 1 }}
          title={t("reservation.qrLabel")}
        />
      </div>
      <div className="text-center text-[10px] font-extrabold tracking-[.08em]">{RESERVATION_CODE}</div>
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
      </div>
    </div>
  );
}
