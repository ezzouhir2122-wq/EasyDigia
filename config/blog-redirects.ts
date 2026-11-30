// Duplicate blog articles removed on 2026-11-30 (same topic re-generated every 2 weeks).
// Each old slug 301-redirects to the article kept for that topic, in every locale.
// Rows are backed up in Supabase table `blog_articles_backup_20261130`.
const KEPT_TO_REMOVED: Record<string, string[]> = {
  "transformation-digitale-pme-maroc-2026": [
    "transformation-digitale-pme-maroc-2026-v2",
    "transformation-digitale-pme-maroc-2026-etat-des-lieux",
    "digitalisation-pme-maroc-maturite-2026",
    "digitalisation-pme-maroc-etat-lieux-2026",
    "transformation-digitale-pme-maroc-2026-guide",
    "transformation-digitale-pme-maroc-2026-bilan",
    "etat-lieux-transformation-digitale-pme-maroc-2026",
  ],
  "ecommerce-maroc-tendances-2026": [
    "ecommerce-maroc-chiffres-cles-2026",
    "ecommerce-maroc-tendances-chiffres-cles-2026",
    "ecommerce-maroc-2026",
    "ecommerce-maroc-2026-v2",
    "ecommerce-maroc-bilan-2026",
  ],
  "cybersecurite-protection-donnees-pme-2026": [
    "cybersecurite-pme-guide-2026",
    "cybersecurite-pme-maroc-2026",
    "cybersecurite-donnees-pme-guide-pratique-2026",
    "cybersecurite-conformite-donnees-pme-maroc-2026",
  ],
  "automatisation-ia-pme-cas-usage-2026": [
    "automatisation-ia-pme-cas-usage-2026-v2",
    "automatisation-ia-pme-cas-usage-2026-v3",
    "automatisation-ia-pme-2026",
    "automatisation-ia-pme-cas-concrets-2026",
    "automatisation-ia-pme-cas-usage-2026-v4",
  ],
  "seo-vs-aeo-recherche-ia-2026": [
    "seo-vs-avo-recherche-ia-2026",
    "seo-vs-avo-recherche-ia-2026-guide",
    "seo-vs-avo-recherche-ia-2026-v2",
    "seo-vs-avo-recherche-ia-2026-pratique",
  ],
  "marketing-digital-pme-canaux-rentables-2026": [
    "marketing-digital-pme-canaux-rentables-2026-v2",
    "marketing-digital-pme-canaux-rentables-2026-guide",
    "marketing-digital-pme-canaux-rentables-2026-pratique",
    "marketing-digital-pme-canaux-rentables-2026-v3",
  ],
};

export const REMOVED_BLOG_SLUGS = Object.values(KEPT_TO_REMOVED).flat();

export const BLOG_DUPLICATE_REDIRECTS = Object.entries(KEPT_TO_REMOVED).flatMap(([kept, removed]) =>
  removed.map((slug) => ({
    source: `/:locale(fr|en|ar)/blog/${slug}`,
    destination: `/:locale/blog/${kept}`,
    permanent: true,
  }))
);
