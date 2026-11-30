"use client";

import { Icon } from "@/components/Icon";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { LangSwitcher } from "./LangSwitcher";
import { Logo } from "./Logo";
import type { User } from "@supabase/supabase-js";
import { ArrowUpRight } from "lucide-react";

// Desktop dropdown items under "Services"
const SERVICES_DROPDOWN = [
  { href: "/services",     icon: "⚙️",  labelKey: "services" },
  { href: "/tarifs",       icon: "💰",  labelKey: "tarifs" },
  { href: "/formations",   icon: "🎓",  labelKey: "formations" },
  { href: "/temoignages",  icon: "💬",  labelKey: "temoignages" },
] as const;

export function Header() {
  const t = useTranslations("nav");
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setMenuOpen(false); setDropdownOpen(false); }, [pathname]);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    import("@/lib/supabase-browser").then(({ createSupabaseBrowser }) => {
      const supabase = createSupabaseBrowser();
      supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        (_, session) => setUser(session?.user ?? null)
      );
      return () => subscription.unsubscribe();
    }).catch(() => {});
  }, []);

  async function handleLogout() {
    const { createSupabaseBrowser } = await import("@/lib/supabase-browser");
    const supabase = createSupabaseBrowser();
    await supabase.auth.signOut();
    setUser(null);
    window.location.href = "/fr/admin/login";
  }

  function openDropdown() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDropdownOpen(true);
  }

  function scheduleClose() {
    closeTimer.current = setTimeout(() => setDropdownOpen(false), 150);
  }

  // Detect if current path is in the services group
  const inServicesGroup = ["/services", "/tarifs", "/formations", "/temoignages"].some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  const isActive = (p: string) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/"));
  // White links; the active one is lime with a lime underline (mockup)
  const navCls = (active: boolean) =>
    `relative py-1.5 text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:rounded-full after:bg-brand-bright after:transition-transform ${
      active ? "text-ink after:scale-x-100" : "text-ink/85 hover:text-ink after:scale-x-0 hover:after:scale-x-100"
    }`;

  // All links for mobile drawer
  // Conversion paths first, secondary content after the separator
  const allMobileLinks = [
    { href: "/services",     label: t("services") },
    { href: "/realisations", label: t("realisations") },
    { href: "/contact",      label: t("cta"), cta: true },
    { href: "/tarifs",       label: t("tarifs") },
    { href: "/formations",   label: t("formations") },
    { href: "/temoignages",  label: t("temoignages") },
    { href: "/about",        label: t("about") },
    { href: "/blog",         label: t("blog") },
    { href: "/faq",          label: t("faq") },
    { href: "/contact",      label: t("contact") },
    { href: "/",             label: t("home") },
  ];
  if (user) allMobileLinks.push({ href: "/admin", label: t("admin") });

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-base/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-[6vw] py-3">

        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center" aria-label="EasyDigia — accueil">
          <Logo className="h-14" />
        </Link>

        {/* Nav desktop — conversion paths first; Blog/FAQ live in the footer */}
        <nav className="mx-auto hidden items-center gap-9 lg:flex">
          <Link href="/" className={navCls(isActive("/"))} aria-current={isActive("/") ? "page" : undefined}>
            {t("home")}
          </Link>

          {/* Services dropdown */}
          <div ref={dropdownRef} className="relative" onMouseEnter={openDropdown} onMouseLeave={scheduleClose}>
            <button
              onClick={() => setDropdownOpen((o) => !o)}
              className={`${navCls(inServicesGroup)} flex items-center gap-1.5`}
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
            >
              {t("services")}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}>
                <polyline points="2,4 6,8 10,4" />
              </svg>
            </button>

            {/* Dropdown panel */}
            {dropdownOpen && (
              <div
                className="absolute left-1/2 top-full mt-3 w-[230px] -translate-x-1/2 overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#12141C] shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
                onMouseEnter={openDropdown}
                onMouseLeave={scheduleClose}
              >
                <div className="h-[2px] w-full bg-gradient-to-r from-[#8FD400] to-[#C6FF00]" />
                <ul className="p-2">
                  {SERVICES_DROPDOWN.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-[13.5px] font-semibold text-[#C8CDD8] transition hover:bg-white/[0.06] hover:text-white">
                        <span className="text-[15px] text-brand"><Icon name={item.icon} /></span>
                        {t(item.labelKey)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Link href="/realisations" className={navCls(isActive("/realisations"))} aria-current={isActive("/realisations") ? "page" : undefined}>
            {t("realisations")}
          </Link>
          <Link href="/about" className={navCls(isActive("/about"))} aria-current={isActive("/about") ? "page" : undefined}>
            {t("about")}
          </Link>
          <Link href="/contact" className={navCls(isActive("/contact"))} aria-current={isActive("/contact") ? "page" : undefined}>
            {t("contact")}
          </Link>
          {user && (
            <Link href="/admin" className={navCls(isActive("/admin"))}>
              {t("admin")}
            </Link>
          )}
        </nav>

        {/* Hamburger — mobile only */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="ms-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-muted transition hover:border-brand/40 hover:text-ink lg:hidden"
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="3" x2="15" y2="15" /><line x1="15" y1="3" x2="3" y2="15" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="2" y1="5" x2="16" y2="5" /><line x1="2" y1="9" x2="16" y2="9" /><line x1="2" y1="13" x2="16" y2="13" />
            </svg>
          )}
        </button>

        {/* Right actions desktop */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex lg:ms-0">
          <LangSwitcher />

          {user && (
            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/10 px-4 py-2.5 text-[13.5px] font-medium text-muted transition hover:border-red-500/40 hover:text-red-400"
            >
              Déconnexion
            </button>
          )}
          <Link
            href="/contact"
            className="inline-flex items-center gap-2.5 rounded-xl bg-brand-bright px-6 py-3 text-[15px] font-bold text-base shadow-[0_0_24px_rgba(198,255,0,0.3)] transition hover:bg-brand"
          >
            {t("cta")}
            <ArrowUpRight aria-hidden className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>

      {/* Mobile drawer — tous les liens */}
      {menuOpen && (
        <nav className="border-t border-white/[0.06] bg-base/95 px-[6vw] pb-6 pt-4 lg:hidden">
          {/* Section principale */}
          <ul className="flex flex-col gap-1">
            {allMobileLinks.map((l, i) => {
              // Separator before Blog
              const showSeparator = i === 7;
              return (
                <li key={l.label}>
                  {showSeparator && (
                    <div className="my-2 h-px bg-white/[0.06]" />
                  )}
                  <Link
                    href={l.href}
                    className={"cta" in l
                      ? "my-1 flex items-center justify-center rounded-xl bg-brand-bright px-3 py-3 text-[15px] font-bold text-base"
                      : "flex items-center rounded-lg px-3 py-3 text-[15px] font-medium text-muted transition hover:bg-white/[0.04] hover:text-ink"}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center gap-3">
            <LangSwitcher />
          </div>
        </nav>
      )}
    </header>
  );
}
