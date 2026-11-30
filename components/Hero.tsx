import { useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import availability from "@/config/availability";

export function Hero() {
  const t = useTranslations("home");
  // "Automatisez. Accélérez. Grandissez." → one line per sentence, last one in lime
  const lines = t("title").split(/(?<=\.)\s+/);

  return (
    <section className="relative overflow-hidden bg-base">
      {/* Photo: full-bleed on the right (desktop), on top (mobile) */}
      {/* Edges faded with a mask (not an overlay) so no seam shows against the page */}
      <div className="relative h-[280px] [mask-image:linear-gradient(to_top,transparent,#000_30%)] sm:h-[360px] lg:absolute lg:inset-y-0 lg:end-0 lg:h-auto lg:w-[58%] lg:[mask-composite:intersect] lg:[mask-image:linear-gradient(to_right,transparent,#000_14%),linear-gradient(to_top,transparent,#000_22%)] rtl:lg:[mask-image:linear-gradient(to_left,transparent,#000_14%),linear-gradient(to_top,transparent,#000_22%)]">
        <Image
          src="/home/hero-photo.jpg"
          alt="Entrepreneur marocain pilotant un workflow d'automatisation EasyDigia"
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover object-[70%_center] lg:object-[30%_center]"
        />
      </div>

      {/* Lime glow wave */}
      <svg
        aria-hidden
        className="pointer-events-none absolute bottom-0 start-0 hidden h-[140px] w-[60%] lg:block rtl:-scale-x-100"
        viewBox="0 0 800 140"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M0 20 C 200 120, 420 130, 800 95" stroke="#C6FF00" strokeWidth="3" style={{ filter: "drop-shadow(0 0 10px #8FD400)" }} />
      </svg>

      <div className="relative z-[5] mx-auto max-w-[1200px] px-[6vw] pb-16 pt-4 lg:py-16">
        <div className="max-w-[520px]">
          {availability.slots > 0 && (
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/[0.07] px-3.5 py-1.5 font-mono text-[11.5px] text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {availability.slots} {availability.label}
            </div>
          )}
          <h1 className="font-heading text-[clamp(40px,6vw,68px)] font-bold leading-[1.02] tracking-[-0.02em] text-ink">
            {lines.map((line, i) => (
              <span key={i} className={`block ${i === lines.length - 1 ? "text-brand-bright" : ""}`}>
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-6 text-[clamp(17px,1.6vw,21px)] leading-[1.45] text-ink/90">{t("subtitle")}</p>
          <Link
            href="/contact"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-brand-bright px-7 py-3.5 text-[17px] font-bold text-base shadow-[0_0_30px_rgba(198,255,0,0.35)] transition hover:bg-brand"
          >
            {t("cta")}
            <ArrowUpRight aria-hidden className="h-5 w-5 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
