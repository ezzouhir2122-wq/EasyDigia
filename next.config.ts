import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { BLOG_DUPLICATE_REDIRECTS } from "./config/blog-redirects";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const LOCALE_FREE_ROUTES = [
  "services",
  "realisations",
  "about",
  "tarifs",
  "blog",
  "faq",
  "contact",
  "temoignages",
  "guide-ia",
];

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "cdn.pixabay.com" },
      { protocol: "https", hostname: "rqijaagnyqjcbelaygzi.supabase.co" },
      // blog covers in public/images/blog (public/blog is shadowed by the /blog redirect); absolute URLs for OG/schema
      { protocol: "https", hostname: "www.easydigia.com", pathname: "/images/blog/**" },
    ],
  },
  async redirects() {
    return [
      ...BLOG_DUPLICATE_REDIRECTS,
      // /solutions/:slug → /fr/solutions/:slug
      {
        source: "/solutions/:slug*",
        destination: "/fr/solutions/:slug*",
        permanent: true,
      },
      // /blog/:slug → /fr/blog/:slug
      {
        source: "/blog/:slug*",
        destination: "/fr/blog/:slug*",
        permanent: true,
      },
      // /admin → /fr/admin/leads (page directe)
      {
        source: "/admin",
        destination: "/fr/admin/leads",
        permanent: false,
      },
      // /admin-login → /fr/admin/login
      {
        source: "/admin-login",
        destination: "/fr/admin/login",
        permanent: false,
      },
      // Top-level pages without locale
      ...LOCALE_FREE_ROUTES.map((route) => ({
        source: `/${route}`,
        destination: `/fr/${route}`,
        permanent: true,
      })),
    ];
  },
};

export default withNextIntl(nextConfig);
