import type { Metadata } from "next";
import LegacyApp from "@/components/LegacyApp";
import { APP_HTML } from "@/lib/markup";

export const metadata: Metadata = { title: "Saydaliti — Mon espace patient" };

export default function AppPatient() {
  return <LegacyApp html={APP_HTML} ecran="app" />;
}
