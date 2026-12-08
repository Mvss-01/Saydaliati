import type { Metadata } from "next";
import LegacyApp from "@/components/LegacyApp";
import { PHARMACIEN_HTML } from "@/lib/markup";

export const metadata: Metadata = { title: "Saydaliti Pro — Espace pharmacien" };

export default function EspacePharmacien() {
  return <LegacyApp html={PHARMACIEN_HTML} ecran="pharmacien" bodyClass="pro-body" />;
}
