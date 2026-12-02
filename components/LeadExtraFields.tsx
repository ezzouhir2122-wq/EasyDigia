"use client";
import { useLocale } from "next-intl";
import { SECTORS } from "@/lib/leadSchema";

const L = {
  fr: { city: "Ville", sector: "Activité", pick: "Choisir votre activité", cityPh: "Casablanca, Rabat…" },
  en: { city: "City", sector: "Business type", pick: "Choose your business type", cityPh: "Casablanca, Rabat…" },
  ar: { city: "المدينة", sector: "النشاط", pick: "اختر نشاطك", cityPh: "الدار البيضاء، الرباط…" },
};

// Champs Ville + Activité (obligatoires) partagés par tous les formulaires ; lus via FormData (name="city" / name="sector")
export function LeadExtraFields({ field, label }: { field: string; label: string }) {
  const locale = useLocale();
  const t = L[locale as keyof typeof L] ?? L.fr;
  return (
    <>
      <label className={label}>
        <span>{t.city} <span className="text-[#8FD400]">*</span></span>
        <input name="city" required maxLength={80} autoComplete="address-level2" placeholder={t.cityPh} className={field} />
      </label>
      <label className={label}>
        <span>{t.sector} <span className="text-[#8FD400]">*</span></span>
        <select name="sector" required defaultValue="" className={`${field} bg-[#12141C] [color-scheme:dark]`}>
          <option value="" disabled>{t.pick}</option>
          {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
    </>
  );
}
