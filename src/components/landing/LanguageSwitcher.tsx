"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import type { Locale } from "@/i18n/request";

const LANGUAGES: { locale: Locale; label: string }[] = [
  { locale: "fr", label: "Français" },
  { locale: "en", label: "English" },
  { locale: "ar", label: "العربية" },
];

export default function LanguageSwitcher({ footer = false }: { footer?: boolean }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("landing");

  async function selectLanguage(nextLocale: Locale) {
    setError(false);
    try {
      const response = await fetch("/api/locale", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      if (!response.ok) throw new Error(`Language endpoint returned ${response.status}.`);
      setOpen(false);
      router.refresh();
    } catch (cause) {
      console.error("Unable to save the selected language.", cause);
      setError(true);
      setOpen(true);
    }
  }

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={t("languageLabel")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition ${
          footer
            ? "border-white/25 text-white hover:bg-white/10"
            : "border-line bg-white text-ink hover:border-brand"
        }`}
      >
        <Globe size={16} aria-hidden="true" />
        <span className="hidden sm:inline">{LANGUAGES.find((item) => item.locale === locale)?.label}</span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label={t("languageLabel")}
          className="absolute end-0 top-full z-[70] mt-2 min-w-36 overflow-hidden rounded-xl border border-line bg-white p-1.5 text-ink shadow-xl"
        >
          {LANGUAGES.map((language) => (
            <button
              key={language.locale}
              type="button"
              role="menuitemradio"
              aria-checked={locale === language.locale}
              onClick={() => selectLanguage(language.locale)}
              className="block w-full rounded-lg px-3 py-2 text-start text-sm hover:bg-brand-soft focus:bg-brand-soft focus:outline-none"
            >
              {language.label}
            </button>
          ))}
          {error && <p role="alert" className="px-3 py-2 text-xs text-red-700">{t("languageError")}</p>}
        </div>
      )}
    </div>
  );
}
