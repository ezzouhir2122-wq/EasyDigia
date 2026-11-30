import { Icon } from "@/components/Icon";
import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Orbs } from "@/components/Orbs";
import { getSupabaseAdmin } from "@/lib/supabase";
import { LeadMagnetModal } from "@/components/LeadMagnetModal";
import Image from "next/image";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.easydigia.com";
const LOCALES = ["fr", "en", "ar"];
const META: Record<string, { title: string; description: string }> = {
  fr: {
    title: "Blog — IA, Automatisation & Productivité | EasyDigia",
    description:
      "Guides, cas d'usage et conseils pratiques sur l'IA, les agents IA et l'automatisation pour les PME au Maroc. Apprenez à gagner du temps et à développer votre activité.",
  },
  en: {
    title: "Blog — AI, Automation & Productivity | EasyDigia",
    description:
      "Guides, use cases and practical tips on AI, AI agents and automation for SMEs in Morocco. Learn how to save time and grow your business.",
  },
  ar: {
    title: "المدونة — الذكاء الاصطناعي والأتمتة والإنتاجية | EasyDigia",
    description:
      "أدلة ودراسات حالة ونصائح عملية حول الذكاء الاصطناعي ووكلائه والأتمتة للشركات الصغيرة والمتوسطة في المغرب. تعلّم كيف توفّر الوقت وتنمّي نشاطك.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = META[locale] ?? META.fr;
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `${BASE_URL}/${locale}/blog`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `${BASE_URL}/${l}/blog`])),
    },
    openGraph: { title: meta.title, description: meta.description, url: `${BASE_URL}/${locale}/blog` },
  };
}

const CATEGORY_ICONS: Record<string, string> = {
  ai: "🤖",
  automation: "⚙️",
  strategy: "📊",
  tutorial: "🎓",
};

type ArticleRow = {
  id: string;
  slug: string;
  category: string;
  read_min: number;
  published_at: string;
  image_url?: string;
  content: Record<string, { title: string; excerpt: string; tag: string; body: string }>;
};

function formatDate(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-FR",
    { day: "numeric", month: "short", year: "numeric" }
  );
}

export default async function Blog() {
  const [t, locale] = await Promise.all([
    getTranslations("blog"),
    getLocale(),
  ]);

  let rows: ArticleRow[] = [];
  try {
    const supabase = getSupabaseAdmin();
    const { data: articles } = await supabase
      .from("blog_articles")
      .select("id, slug, category, read_min, published_at, image_url, content")
      .eq("published", true)
      .order("published_at", { ascending: false });
    rows = (articles ?? []) as ArticleRow[];
  } catch {
    // Supabase env vars missing or connection failed — show empty state
  }

  return (
    <div className="relative overflow-hidden">
      <LeadMagnetModal />
      <Orbs />

      {/* Page header */}
      <section className="relative z-[5] mx-auto max-w-[900px] px-[6vw] pb-16 pt-[70px] text-center">
        <div className="mb-4 font-mono text-[12.5px] uppercase tracking-[0.08em] text-brand-bright">
          {t("kicker")}
        </div>
        <h1 className="font-heading text-[clamp(32px,5vw,50px)] font-bold leading-[1.1] tracking-[-0.02em]">
          {t("title")}
        </h1>
        <p className="mx-auto mt-5 max-w-[600px] text-[17px] leading-[1.6] text-muted">
          {t("sub")}
        </p>
      </section>

      {/* Articles grid */}
      <section className="relative z-[5] mx-auto grid max-w-[1100px] grid-cols-1 gap-6 px-[6vw] pb-[100px] pt-4 md:grid-cols-2">
        {rows.length === 0 && (
          <p className="col-span-2 py-20 text-center text-muted">
            Aucun article publié pour le moment.
          </p>
        )}
        {rows.map((article, i) => {
          const loc = article.content[locale] ?? article.content["fr"];
          if (!loc) return null;
          return (
            <article
              key={article.id}
              className={`group flex flex-col overflow-hidden rounded-[18px] border border-white/10 bg-surface transition hover:border-brand/30${i === 0 ? " md:col-span-2" : ""}`}
            >
              {/* Cover image */}
              {article.image_url ? (
                <div className={`relative w-full overflow-hidden${i === 0 ? " h-[260px] md:h-[340px]" : " h-[180px]"}`}>
                  <Image
                    src={article.image_url}
                    alt={loc.title}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    sizes={i === 0 ? "(max-width: 768px) 100vw, 1100px" : "(max-width: 768px) 100vw, 550px"}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B10]/70 to-transparent" />
                </div>
              ) : (
                <div className="h-[3px] w-full bg-gradient-to-r from-brand to-brand-bright opacity-60" />
              )}
              <div className={`flex flex-1 flex-col p-8${i === 0 ? " md:p-10" : ""}`}>
                {/* Meta */}
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1.5 rounded-[20px] border border-brand/20 bg-brand/[0.08] px-3 py-[4px] text-[12px] font-medium text-brand-bright">
                    <span><Icon name={CATEGORY_ICONS[article.category] ?? "✏️"} /></span>
                    {loc.tag}
                  </span>
                  <span className="text-[13px] text-muted/60">
                    {formatDate(article.published_at, locale)}
                  </span>
                  <span className="text-[13px] text-muted/60">·</span>
                  <span className="text-[13px] text-muted/60">
                    {article.read_min} {t("minRead")}
                  </span>
                </div>

                <h2
                  className={`font-heading font-semibold leading-[1.25] tracking-[-0.01em] text-ink transition group-hover:text-brand-bright${i === 0 ? " text-[clamp(22px,3vw,30px)]" : " text-[20px]"}`}
                >
                  {loc.title}
                </h2>
                <p className="mt-3 flex-1 text-[15px] leading-[1.7] text-muted">{loc.excerpt}</p>

                <div className="mt-6">
                  <Link
                    href={`/blog/${article.slug}`}
                    className="inline-flex items-center gap-2 text-[14px] font-semibold text-brand-bright transition hover:gap-3"
                  >
                    {t("readMore")}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* CTA */}
      <section className="relative z-[5] mx-auto max-w-[1100px] px-[6vw] pb-[120px] pt-5 text-center">
        <div className="rounded-[24px] border border-brand/20 bg-surface p-12">
          <h2 className="mb-5 font-heading text-[clamp(22px,3.5vw,34px)] font-bold tracking-[-0.01em]">
            {t("ctaTitle")}
          </h2>
          <Link
            href="/contact"
            className="inline-block rounded-[10px] bg-gradient-to-br from-brand to-brand-bright px-[34px] py-4 text-[16px] font-bold text-base shadow-[0_8px_34px_rgba(143,212,0,0.4)] transition hover:opacity-90"
          >
            {t("ctaButton")}
          </Link>
        </div>
      </section>
    </div>
  );
}
