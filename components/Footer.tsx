import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";

export function Footer() {
  const nav = useTranslations("nav");
  const t = useTranslations("footer");
  return (
    <footer className="relative z-[5] border-t border-white/[0.07] px-[6vw] pb-[34px] pt-14">
      <div className="mx-auto mb-10 flex max-w-[1200px] flex-wrap justify-between gap-10">
        <div className="max-w-[280px]">
          <div className="mb-3.5">
            <Logo className="h-16" />
          </div>
          <p className="text-[13.5px] leading-[1.6] text-muted">{t("tagline")}</p>
        </div>
        <div className="flex w-full flex-wrap gap-x-[60px] gap-y-8 md:w-auto">
          <div>
            <div className="mb-4 font-mono text-[11.5px] uppercase tracking-[0.06em] text-muted/70">
              {t("navLabel")}
            </div>
            <div className="grid grid-cols-2 gap-x-10 gap-y-2.5">
              <Link href="/" className="text-[14px] text-muted hover:text-ink">
                {nav("home")}
              </Link>
              <Link href="/services" className="text-[14px] text-muted hover:text-ink">
                {nav("services")}
              </Link>
              <Link href="/about" className="text-[14px] text-muted hover:text-ink">
                {nav("about")}
              </Link>
              <Link href="/tarifs" className="text-[14px] text-muted hover:text-ink">
                {nav("tarifs")}
              </Link>
              <Link href="/realisations" className="text-[14px] text-muted hover:text-ink">
                {nav("realisations")}
              </Link>
              <Link href="/blog" className="text-[14px] text-muted hover:text-ink">
                {nav("blog")}
              </Link>
              <Link href="/faq" className="text-[14px] text-muted hover:text-ink">
                {nav("faq")}
              </Link>
              <Link href="/contact" className="text-[14px] text-muted hover:text-ink">
                {nav("contact")}
              </Link>
            </div>
          </div>
          <div>
            <div className="mb-4 font-mono text-[11.5px] uppercase tracking-[0.06em] text-muted/70">
              {t("contactLabel")}
            </div>
            <div className="flex flex-col gap-2.5">
              <a
                href="mailto:contact@easydigia.com"
                className="text-[14px] text-muted hover:text-ink"
              >
                contact@easydigia.com
              </a>
              <span className="text-[14px] text-muted">+212 781 995 665</span>
              <span className="text-[14px] text-muted">{t("city")}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 border-t border-white/[0.06] pt-[26px]">
        <span className="text-[12.5px] text-muted/70">{t("copy")}</span>
        <span className="text-[12.5px] text-muted/70">{t("made")}</span>
      </div>
    </footer>
  );
}
