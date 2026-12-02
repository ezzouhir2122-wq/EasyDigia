"use client";
import { Icon } from "@/components/Icon";
import { useState } from "react";
import { LeadExtraFields } from "@/components/LeadExtraFields";
import { useLocale, useTranslations } from "next-intl";

export function ContactForm() {
  const t = useTranslations("contact");
  const locale = useLocale();
  const services = useTranslations("services").raw("items") as { title: string }[];
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      company: String(form.get("company") || ""),
      city: String(form.get("city") || ""),
      sector: String(form.get("sector") || ""),
      service: String(form.get("service") || ""),
      message: String(form.get("message") || ""),
      quoteRequested: form.get("quoteRequested") === "on",
      locale,
    };
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setStatus(res.ok ? "ok" : "error");
    } catch {
      setStatus("error");
    }
  }

  const field = "w-full rounded-lg border border-ink/20 bg-transparent px-4 py-3 text-ink";

  if (status === "ok") {
    return (
      <div className="mt-8 flex max-w-xl flex-col items-center gap-4 rounded-[16px] border border-[#8FD400]/20 bg-[#8FD400]/5 px-8 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#8FD400]/15 text-3xl">
          <Icon name="✅" />
        </div>
        <h2 className="text-xl font-semibold text-ink">{t("success")}</h2>
        <p className="text-sm text-muted">Nous vous répondons sous 24h.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[14px] text-muted">
          <span>{t("name")} <span className="text-brand">*</span></span>
          <input name="name" required className={field} />
        </label>
        <label className="grid gap-1.5 text-[14px] text-muted">
          <span>{t("email")} <span className="text-brand">*</span></span>
          <input name="email" type="email" required className={field} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[14px] text-muted">
          <span>{t("phone")} <span className="text-brand">*</span></span>
          <input name="phone" type="tel" required minLength={6} autoComplete="tel" inputMode="tel" maxLength={30} pattern="[0-9+\(\)\s\-]*" placeholder="+212 6XX XXX XXX" className={field} />
        </label>
        <label className="grid gap-1.5 text-[14px] text-muted">
          <span>{t("company")} <span className="text-brand">*</span></span>
          <input name="company" required maxLength={120} className={field} />
        </label>
        <LeadExtraFields field={field} label="grid gap-1.5 text-[14px] text-muted" />
      </div>
      <label className="grid gap-1.5 text-[14px] text-muted">
        <span>{t("service")} <span className="text-brand">*</span></span>
        <select name="service" required defaultValue="" className={`${field} bg-base [color-scheme:dark] [&>option]:bg-base [&>option]:text-ink`}>
          <option value="" disabled>{t("servicePlaceholder")}</option>
          {services.map((s) => (
            <option key={s.title} value={s.title}>{s.title}</option>
          ))}
          <option value={t("serviceOther")}>{t("serviceOther")}</option>
        </select>
      </label>
      <label className="grid gap-1.5 text-[14px] text-muted">
        <span>{t("message")} <span className="text-brand">*</span></span>
        <textarea name="message" required rows={4} className={field} />
      </label>
      <label className="flex items-start gap-3 rounded-[10px] border border-brand/20 bg-brand/[0.05] p-3 text-[13px] text-muted">
        <input name="quoteRequested" type="checkbox" className="mt-0.5 h-4 w-4 accent-[#8FD400]" />
        <span>{t("quoteRequest")}</span>
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-lg bg-gradient-to-br from-brand to-brand-deep px-6 py-3.5 font-semibold text-white shadow-[0_4px_20px_rgba(143,212,0,0.35)] transition hover:opacity-90 disabled:opacity-60"
      >
        {status === "sending" ? "Envoi en cours…" : t("submit")}
      </button>
      <p className="text-center text-[13px] text-muted">{t("reassurance")}</p>
      {status === "error" && <p className="text-red-400">{t("error")}</p>}
    </form>
  );
}
