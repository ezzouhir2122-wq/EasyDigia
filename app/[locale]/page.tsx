import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Hero } from "@/components/Hero";
import Image from "next/image";
import { ArrowUpRight, Bot, CalendarDays, FileText, Layers, Mail, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { GuideCTA } from "@/components/GuideCTA";

const BASE_URL = "https://www.easydigia.com";
const LOCALES = ["fr", "en", "ar"];

const HOME_META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Agence IA & Automatisation au Maroc | EasyDigia",
    description:
      "EasyDigia conçoit des agents IA, chatbots et automatisations sur mesure pour les PME au Maroc. +50 projets livrés. Gagnez du temps et plus de clients — devis en 24h.",
  },
  en: {
    title: "AI Agency & Business Automation in Morocco | EasyDigia",
    description:
      "EasyDigia builds custom AI agents, chatbots and automations for SMEs in Morocco. 50+ projects delivered. Save time and win more clients — quote in 24h.",
  },
  ar: {
    title: "وكالة ذكاء اصطناعي وأتمتة في المغرب | EasyDigia",
    description:
      "EasyDigia تصمم وكلاء ذكاء اصطناعي وروبوتات محادثة وأتمتة مخصصة للشركات الصغيرة والمتوسطة في المغرب. أكثر من 50 مشروعًا. عرض سعر خلال 24 ساعة.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = HOME_META[locale] ?? HOME_META.fr;
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `${BASE_URL}/${locale}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `${BASE_URL}/${l}`])),
    },
    openGraph: { title: meta.title, description: meta.description, url: `${BASE_URL}/${locale}` },
  };
}

export default function Home() {
  const t = useTranslations("home");
  const sectors = t.raw("clientsSectors") as string[];
  const testimonials = t.raw("testimonials") as Array<{
    quote: string; name: string; role: string; company: string; stat: string;
  }>;
  const processSteps = t.raw("processSteps") as Array<{
    num: string; icon: string; title: string; desc: string;
  }>;

  return (
    <>
      <Hero />

      {/* Services */}
      <section className="mx-auto max-w-[1300px] px-[5vw] pb-16 pt-6">
        <h2 className="mb-9 text-center font-heading text-[clamp(28px,3.2vw,38px)] font-bold text-ink">
          {t("servicesTitle")}
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { Ico: Zap, img: "/home/icon-gears.png", title: t("s1Title"), desc: t("s1Desc") },
            { Ico: Bot, img: "/home/icon-robot.png", title: t("s2Title"), desc: t("s2Desc") },
            { Ico: Layers, img: "/home/icon-puzzle.png", title: t("s3Title"), desc: t("s3Desc") },
          ].map(({ Ico, img, title, desc }) => (
            <Link
              key={title}
              href="/services"
              className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-br from-white/[0.04] to-transparent p-6 transition hover:border-brand/40"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-4 flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand-bright">
                    <Ico aria-hidden className="h-6 w-6" />
                  </span>
                  <h3 className="font-heading text-[22px] font-bold text-ink">{title}</h3>
                </div>
                <p className="text-[14.5px] leading-[1.55] text-ink/80">{desc}</p>
              </div>
              <Image src={img} alt="" width={110} height={110} className="hidden shrink-0 mix-blend-lighten transition [mask-image:radial-gradient(circle,#000_55%,transparent_72%)] group-hover:scale-105 sm:block" />
            </Link>
          ))}
        </div>
      </section>

      {/* Case study */}
      <section className="relative mx-auto grid max-w-[1300px] items-center gap-10 px-[5vw] pb-24 pt-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <span className="inline-block rounded-full border border-brand/50 px-3.5 py-1 text-[13.5px] font-semibold text-brand-bright">
            {t("caseKicker")}
          </span>
          <h2 className="mt-3 font-heading text-[clamp(26px,2.8vw,34px)] font-bold leading-[1.15] text-ink">
            {t("caseTitle")}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.6] text-ink/85">{t("caseDesc")}</p>
          <Link
            href="/realisations"
            className="mt-7 inline-flex items-center gap-3 rounded-xl border border-brand/70 px-7 py-3 font-semibold text-ink transition hover:bg-brand/10"
          >
            {t("caseCta")}
            <ArrowUpRight aria-hidden className="h-4 w-4 text-brand-bright rtl:-scale-x-100" />
          </Link>
        </div>

        {/* Workflow diagram: trigger → AI agent → (task | email) */}
        <div className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-gradient-to-br from-white/[0.04] to-transparent p-5 sm:p-6">
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -end-24 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
          <div className="relative flex flex-col items-stretch gap-3 xl:flex-row xl:items-center">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 xl:flex-1">
              <CalendarDays aria-hidden className="h-7 w-7 shrink-0 text-ink/80" />
              <div>
                <p className="font-semibold text-ink">{t("flowTrigger")}</p>
                <p className="text-[12.5px] text-ink/70">{t("flowTriggerSub")}</p>
              </div>
            </div>
            <span aria-hidden className="self-center text-ink/60 max-xl:rotate-90 rtl:xl:-scale-x-100">→</span>
            <div className="flex items-center gap-3 whitespace-nowrap rounded-xl border-2 border-brand-bright/80 bg-brand/[0.06] px-4 py-3 shadow-[0_0_24px_rgba(198,255,0,0.25)]">
              <Bot aria-hidden className="h-7 w-7 shrink-0 text-brand-bright" />
              <div>
                <p className="font-semibold text-ink">{t("flowAgent")}</p>
                <p className="text-[12.5px] text-ink/70">{t("flowAgentSub")}</p>
              </div>
            </div>
            <span aria-hidden className="self-center text-ink/60 max-xl:rotate-90 rtl:xl:-scale-x-100">→</span>
            <div className="flex flex-col gap-3 xl:shrink-0">
              {[
                { Ico: FileText, label: t("flowTask") },
                { Ico: Mail, label: t("flowEmail") },
              ].map(({ Ico, label }) => (
                <div key={label} className="flex items-center gap-3 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5">
                  <Ico aria-hidden className="h-6 w-6 shrink-0 text-ink/80" />
                  <p className="text-[14.5px] font-semibold text-ink">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clients strip */}
      <section className="border-y border-white/[0.05] bg-[#0D0F17]/60 py-6">
        <div className="mx-auto max-w-[1200px] px-[6vw]">
          <p className="mb-5 text-center font-mono text-[11px] uppercase tracking-[0.1em] text-[#AEB4C2]/60">
            {t("clientsKicker")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {sectors.map((sector) => (
              <span
                key={sector}
                className="rounded-[8px] border border-white/[0.07] bg-white/[0.03] px-4 py-2 text-[13px] font-medium text-[#AEB4C2]"
              >
                {sector}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats animées */}
      <section className="border-b border-white/[0.05] bg-[#0D0F17]/80">
        <div className="mx-auto grid max-w-[1100px] grid-cols-2 gap-px px-[6vw] md:grid-cols-4">
          {[
            { to: 50, suffix: "+", label: "Projets livrés" },
            { to: 3, suffix: "h", label: "Économisées / semaine" },
            { to: 100, suffix: "%", label: "Clients satisfaits" },
            { to: 24, suffix: "h", label: "Délai de réponse" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center gap-1 py-10 text-center"
            >
              <span className="font-heading text-[clamp(36px,5vw,52px)] font-bold leading-none text-[#C6FF00]">
                <AnimatedCounter to={stat.to} suffix={stat.suffix} />
              </span>
              <span className="text-[12px] uppercase tracking-[0.08em] text-[#AEB4C2]/70">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Process steps */}
      <section className="mx-auto max-w-[1100px] px-[6vw] py-20">
        <div className="mb-2 font-mono text-[12px] uppercase tracking-[0.1em] text-[#8FD400]">
          {t("processKicker")}
        </div>
        <h2 className="mb-12 font-heading text-[28px] font-bold text-[#F5F6FA]">
          {t("processTitle")}
        </h2>
        <div className="relative grid gap-6 md:grid-cols-4">
          {/* Connector line */}
          <div className="absolute left-0 right-0 top-[28px] hidden h-px bg-gradient-to-r from-transparent via-[#8FD400]/20 to-transparent md:block" />
          {processSteps.map((step, i) => (
            <div key={step.num} className="relative flex flex-col gap-4 rounded-2xl border border-white/[0.09] bg-gradient-to-br from-white/[0.04] to-transparent p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8FD400]/10 text-xl">
                  <Icon name={step.icon} />
                </span>
                <span className="font-mono text-[11px] font-bold text-[#8FD400]/50">{step.num}</span>
              </div>
              <h3 className="font-heading text-[16px] font-bold text-[#F5F6FA]">{step.title}</h3>
              <p className="text-[13px] leading-[1.7] text-[#AEB4C2]">{step.desc}</p>
              {i < processSteps.length - 1 && (
                <span className="absolute -right-3 top-7 hidden text-[#8FD400]/30 md:block">→</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-white/[0.06] bg-[#0D0F17]">
        <div className="mx-auto max-w-[1200px] px-[6vw] py-20">
          <div className="mb-2 font-mono text-[12px] uppercase tracking-[0.1em] text-[#8FD400]">
            {t("testimonialsKicker")}
          </div>
          <h2 className="mb-12 font-heading text-[28px] font-bold text-[#F5F6FA]">
            {t("testimonialsTitle")}
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((item, i) => {
              const AVATAR_COLORS = [
                "from-[#8FD400]/40 to-[#8FD400]/10 text-[#8FD400]",
                "from-[#00C2FF]/40 to-[#00C2FF]/10 text-[#00C2FF]",
                "from-[#A855F7]/40 to-[#A855F7]/10 text-[#A855F7]",
              ];
              const initials = item.name
                .split(" ")
                .map((w: string) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const colorClass = AVATAR_COLORS[i % AVATAR_COLORS.length];

              return (
                <div
                  key={i}
                  className="flex flex-col rounded-2xl border border-white/[0.09] bg-gradient-to-br from-white/[0.04] to-transparent p-7"
                >
                  {/* Stars */}
                  <div className="mb-3 flex gap-0.5 text-[#F5A623]">
                    {"★★★★★".split("").map((s, j) => <span key={j}>{s}</span>)}
                  </div>

                  {/* Stat badge */}
                  <div className="mb-5 self-start rounded-full border border-[#8FD400]/30 bg-[#8FD400]/[0.08] px-3.5 py-1.5 font-mono text-[12px] font-semibold text-[#C6FF00]">
                    {item.stat}
                  </div>

                  {/* Quote */}
                  <p className="mb-6 flex-1 text-[15px] leading-[1.7] text-[#F5F6FA]/90">
                    &ldquo;{item.quote}&rdquo;
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 border-t border-white/[0.06] pt-5">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[13px] font-bold ${colorClass}`}>
                      {initials}
                    </div>
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#F5F6FA]">{item.name}</p>
                      <p className="text-[12px] text-[#AEB4C2]">{item.role} · {item.company}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Links */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/realisations"
              className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-br from-[#8FD400] to-[#C6FF00] px-6 py-3 text-[14px] font-bold text-[#0A0B10] shadow-[0_4px_20px_rgba(143,212,0,0.3)] transition hover:opacity-90"
            >
              Voir nos réalisations →
            </Link>
            <Link
              href="/tarifs"
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#8FD400]/30 px-6 py-3 text-[14px] font-semibold text-[#8FD400] transition hover:bg-[#8FD400]/10"
            >
              Voir nos tarifs →
            </Link>
          </div>
        </div>
      </section>

      <GuideCTA />
    </>
  );
}
