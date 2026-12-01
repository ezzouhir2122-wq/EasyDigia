"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import type { QuoteData } from "@/lib/quote-pdf";
import { waLink } from "@/lib/whatsapp";
import { leadCategory } from "@/lib/leadSchema";

type Lead = {
  id: string;
  name: string;
  email: string | null;
  company?: string;
  service?: string;
  message: string;
  locale: string;
  status?: string;
  created_at: string;
  quote_sent_at?: string | null;
  quote_requested?: boolean;
  city?: string;
  phone?: string;
  sector?: string;
  email_sent_at?: string | null;
  replied?: boolean;
};

const SECTOR_COLORS: { match: string; color: string }[] = [
  { match: "optic",        color: "bg-sky-500/15 text-sky-300" },
  { match: "parapharm",    color: "bg-emerald-500/15 text-emerald-300" },
  { match: "pharm",        color: "bg-emerald-500/15 text-emerald-300" },
  { match: "hôtel",        color: "bg-violet-500/15 text-violet-300" },
  { match: "hotel",        color: "bg-violet-500/15 text-violet-300" },
  { match: "riad",         color: "bg-violet-500/15 text-violet-300" },
  { match: "commerce",     color: "bg-amber-500/15 text-amber-300" },
  { match: "e-commerce",   color: "bg-amber-500/15 text-amber-300" },
  { match: "immobil",      color: "bg-rose-500/15 text-rose-300" },
  { match: "sant",         color: "bg-teal-500/15 text-teal-300" },
  { match: "restau",       color: "bg-orange-500/15 text-orange-300" },
];
function sectorColor(s?: string) {
  if (!s) return "bg-white/5 text-[#AEB4C2]";
  const low = s.toLowerCase();
  return SECTOR_COLORS.find((x) => low.includes(x.match))?.color ?? "bg-white/8 text-[#C6D0E0]";
}

function makeQuote(lead: Lead): QuoteData {
  return {
    number: `DEVIS-${new Date().getFullYear()}-${lead.id.slice(0, 6).toUpperCase()}`,
    date: new Date().toLocaleDateString("fr-FR"),
    validDays: 15,
    clientName: lead.name,
    clientEmail: lead.email ?? "",
    company: lead.company ?? "",
    subject: lead.message,
    items: [
      { title: "Création de contenus publicitaires", description: "Création de contenus adaptés aux produits et aux formats des réseaux sociaux.", amount: 3000 },
      { title: "Mise en place de l'automatisation", description: "Configuration de la programmation et de la publication automatique, avec tests.", amount: 1000 },
      { title: "Suivi et optimisation initiale", description: "Suivi pendant le premier mois et ajustements de base selon les performances.", amount: 500 },
    ],
    paymentTerms: "50 % à la validation du devis et 50 % à la livraison de la première version.",
    notes: "Le client fournit les informations produits, les visuels disponibles et les accès nécessaires. Les dépenses publicitaires et abonnements logiciels ne sont pas inclus.",
  };
}

const STATUSES = [
  { value: "new",       label: "Nouveau",   color: "bg-blue-500/20 text-blue-400" },
  { value: "contacted", label: "Contacté",  color: "bg-amber-500/20 text-amber-400" },
  { value: "converted", label: "Client",    color: "bg-[#8FD400]/20 text-[#C6FF00]" },
  { value: "archived",  label: "Archivé",   color: "bg-white/10 text-[#AEB4C2]" },
];

function statusStyle(s?: string) {
  return STATUSES.find((x) => x.value === s)?.color ?? STATUSES[0].color;
}
function statusLabel(s?: string) {
  return STATUSES.find((x) => x.value === s)?.label ?? "Nouveau";
}

function exportCSV(leads: Lead[]) {
  const cols = ["Date", "Nom", "Email", "Société", "Activité / Niche", "Ville", "Téléphone", "Service", "Statut", "Email envoyé", "Réponse", "Message"];
  const rows = leads.map((l) => [
    new Date(l.created_at).toLocaleDateString("fr-FR"),
    l.name,
    l.email,
    l.company ?? "",
    l.sector ?? "",
    l.city ?? "",
    l.phone ?? "",
    l.service ?? "",
    statusLabel(l.status),
    l.email_sent_at ? new Date(l.email_sent_at).toLocaleDateString("fr-FR") : "",
    l.replied ? "Oui" : "Non",
    `"${(l.message ?? "").replace(/"/g, '""')}"`,
  ]);
  const csv = [cols, ...rows].map((r) => r.join(";")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leads-easydigia-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminLeads() {
  const params = useParams();
  const locale = (params?.locale as string) ?? "fr";
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [filter, setFilter] = useState("all");
  const [sectorFilter, setSectorFilter] = useState("all");
  const [catFilter, setCatFilter] = useState<"all" | "services" | "formation" | "skills">("all");
  const [replyOpen, setReplyOpen] = useState(false);
  const [replySubject, setReplySubject] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [replyStatus, setReplyStatus] = useState<"idle" | "ok" | "error">("idle");
  const [quoteSending, setQuoteSending] = useState(false);
  const [quoteStatus, setQuoteStatus] = useState<"idle" | "ok" | "error">("idle");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteDraft, setQuoteDraft] = useState<QuoteData | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Lead>>({});
  const [editSaving, setEditSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/leads");
    const json = await res.json();
    if (json.ok) setLeads(json.leads ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openReply(lead: Lead) {
    setSelected(lead);
    setReplySubject(`EasyDigia — Suite de votre demande`);
    setReplyMessage(`Bonjour ${lead.name.split(" ")[0]},\n\nMerci pour votre intérêt pour EasyDigia.\n\n`);
    setReplyOpen(true);
    setReplyStatus("idle");
  }

  async function sendReply() {
    if (!selected || !replyMessage.trim()) return;
    setReplySending(true);
    setReplyStatus("idle");
    const res = await fetch("/api/admin/leads/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: selected.email,
        name: selected.name.split(" ")[0],
        subject: replySubject,
        message: replyMessage,
      }),
    });
    const json = await res.json();
    setReplySending(false);
    if (json.ok) {
      setReplyStatus("ok");
      updateStatus(selected.id, "contacted");
      markEmailSent(selected.id);
      setTimeout(() => { setReplyOpen(false); setReplyStatus("idle"); }, 2000);
    } else {
      setReplyStatus("error");
    }
  }

  async function markEmailSent(id: string) {
    const email_sent_at = new Date().toISOString();
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, email_sent_at }),
    });
    setLeads((prev) => prev.map((l) => l.id === id ? { ...l, email_sent_at } : l));
    if (selected?.id === id) setSelected((prev) => prev ? { ...prev, email_sent_at } : null);
  }

  async function toggleReplied() {
    if (!selected) return;
    const replied = !selected.replied;
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, replied }),
    });
    setLeads((prev) => prev.map((l) => l.id === selected.id ? { ...l, replied } : l));
    setSelected((prev) => prev ? { ...prev, replied } : null);
  }

  async function sendQuote() {
    if (!selected || !quoteDraft) return;
    if (!window.confirm(`Envoyer le devis PDF à ${selected.email} ?`)) return;
    setQuoteSending(true);
    setQuoteStatus("idle");
    const res = await fetch("/api/admin/leads/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: selected.email, name: selected.name, company: selected.company, quote: quoteDraft }),
    });
    const json = await res.json();
    setQuoteSending(false);
    if (json.ok) {
      setQuoteStatus("ok");
      updateStatus(selected.id, "contacted");
      const sentAt = new Date().toISOString();
      setLeads((prev) => prev.map((l) => l.id === selected.id ? { ...l, quote_sent_at: sentAt } : l));
      setSelected((prev) => prev ? { ...prev, quote_sent_at: sentAt } : null);
    } else {
      setQuoteStatus("error");
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setLeads((prev) => prev.map((l) => l.id === id ? { ...l, status } : l));
    if (selected?.id === id) setSelected((prev) => prev ? { ...prev, status } : null);
  }

  // Opens WhatsApp with the prefilled message; a "new" lead becomes "contacted".
  function openWhatsApp(lead: Lead, e?: React.MouseEvent) {
    e?.stopPropagation();
    const url = waLink(lead);
    if (!url) return;
    window.open(url, "_blank", "noopener");
    if (!lead.status || lead.status === "new") updateStatus(lead.id, "contacted");
  }

  async function toggleQuoteRequested() {
    if (!selected) return;
    const quote_requested = !selected.quote_requested;
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, quote_requested }),
    });
    setLeads((prev) => prev.map((l) => l.id === selected.id ? { ...l, quote_requested } : l));
    setSelected((prev) => prev ? { ...prev, quote_requested } : null);
  }

  function openEdit(lead: Lead) {
    setEditForm({ name: lead.name, email: lead.email, company: lead.company, sector: lead.sector, city: lead.city, phone: lead.phone, service: lead.service, message: lead.message });
    setEditOpen(true);
    setDeleteConfirm(false);
  }

  async function saveEdit() {
    if (!selected) return;
    setEditSaving(true);
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, ...editForm }),
    });
    const updated = { ...selected, ...editForm } as Lead;
    setLeads((prev) => prev.map((l) => l.id === selected.id ? updated : l));
    setSelected(updated);
    setEditSaving(false);
    setEditOpen(false);
  }

  async function deleteLead() {
    if (!selected) return;
    await fetch("/api/admin/leads", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id }),
    });
    setLeads((prev) => prev.filter((l) => l.id !== selected.id));
    setSelected(null);
    setDeleteConfirm(false);
  }

  const filtered = leads.filter((l) =>
    (filter === "all" || (l.status ?? "new") === filter) &&
    (sectorFilter === "all" || (l.sector ?? "") === sectorFilter) &&
    (catFilter === "all" || leadCategory(l.service) === catFilter)
  );
  const catCount = (c: string) => leads.filter((l) => leadCategory(l.service) === c).length;
  const quoteTotal = quoteDraft?.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) ?? 0;

  const counts: Record<string, number> = { all: leads.length };
  for (const s of STATUSES) counts[s.value] = leads.filter((l) => (l.status ?? "new") === s.value).length;

  const sectorList = Array.from(new Set(leads.map((l) => l.sector).filter(Boolean) as string[])).sort((a, b) => a.localeCompare(b, "fr"));
  const sectorCounts: Record<string, number> = {};
  for (const l of leads) if (l.sector) sectorCounts[l.sector] = (sectorCounts[l.sector] ?? 0) + 1;

  return (
    <div className="min-h-screen bg-[#0A0B10] text-[#F5F6FA]">
      <AdminNav locale={locale} active="leads" />
      <div className="p-6">
      <div className="mx-auto max-w-[1680px]">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8FD400]">
              EasyDigia — Admin
            </div>
            <h1 className="text-[28px] font-bold tracking-tight">Leads & Contacts</h1>
            <p className="mt-1 text-[14px] text-[#AEB4C2]">
              Visiteurs ayant rempli le formulaire d'audit
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => exportCSV(filtered)}
              className="rounded-[9px] border border-white/10 px-4 py-2 text-[13px] text-[#AEB4C2] transition hover:border-[#8FD400]/40 hover:text-[#C6FF00]"
            >
              ↓ Export CSV
            </button>
            <a
              href="/fr/admin/blog"
              className="rounded-[9px] border border-white/10 px-4 py-2 text-[13px] text-[#AEB4C2] transition hover:border-white/20 hover:text-[#F5F6FA]"
            >
              ← Blog
            </a>
          </div>
        </div>

        {/* Filtres */}
        <div className="mb-6 space-y-3 rounded-[18px] border border-white/10 bg-[#12141C] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-[90px] shrink-0 text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Statut</span>
          {[{ value: "all", label: "Tous" }, ...STATUSES].map((s) => (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${
                filter === s.value
                  ? "bg-[#8FD400]/15 text-[#C6FF00] ring-1 ring-[#8FD400]/40"
                  : "border border-white/10 text-[#AEB4C2] hover:border-white/20"
              }`}
            >
              {s.value === "all" ? "Tous" : s.label} ({counts[s.value] ?? 0})
            </button>
          ))}
        </div>

        {/* Catégorie : services vs formation */}
        <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          <span className="w-[90px] shrink-0 text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Catégorie</span>
          {([
            { value: "all", label: "Toutes", n: leads.length },
            { value: "services", label: "Services", n: catCount("services") },
            { value: "formation", label: "Formation", n: catCount("formation") },
            { value: "skills", label: "Skills", n: catCount("skills") },
          ] as const).map((c) => (
            <button
              key={c.value}
              onClick={() => setCatFilter(c.value)}
              aria-pressed={catFilter === c.value}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${
                catFilter === c.value
                  ? "bg-white/10 text-[#F5F6FA] ring-1 ring-white/20"
                  : "border border-white/10 text-[#AEB4C2] hover:border-white/20"
              }`}
            >
              {c.label} ({c.n})
            </button>
          ))}
        </div>

        {/* Filtres par activité / niche */}
        {sectorList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
            <span className="w-[90px] shrink-0 text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Activité</span>
            <button
              onClick={() => setSectorFilter("all")}
              className={`rounded-full px-3 py-1 text-[12px] font-medium transition ${
                sectorFilter === "all"
                  ? "bg-white/10 text-[#F5F6FA] ring-1 ring-white/20"
                  : "border border-white/10 text-[#AEB4C2] hover:border-white/20"
              }`}
            >
              Toutes ({leads.length})
            </button>
            {sectorList.map((sec) => (
              <button
                key={sec}
                onClick={() => setSectorFilter(sec)}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold transition ${
                  sectorFilter === sec ? `${sectorColor(sec)} ring-1 ring-white/20` : "border border-white/10 text-[#AEB4C2] hover:border-white/20"
                }`}
              >
                {sec} ({sectorCounts[sec] ?? 0})
              </button>
            ))}
          </div>
        )}
        </div>

        <div>

          {/* Table */}
          <div className="overflow-hidden rounded-[18px] border border-white/10 bg-[#12141C]">
            {loading ? (
              <div className="p-8 text-center text-[14px] text-[#AEB4C2]">Chargement…</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-[14px] text-[#AEB4C2]">Aucun lead pour ce filtre.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-left text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">
                      <th className="px-4 py-3">Nom / Email</th>
                      <th className="px-3 py-3 max-md:hidden">Société / Ville</th>
                      <th className="px-3 py-3 max-sm:hidden">Activité</th>
                      <th className="px-3 py-3 max-md:hidden">Téléphone</th>
                      <th className="px-3 py-3 max-sm:hidden">Date</th>
                      <th className="px-3 py-3">Statut</th>
                      <th className="px-2 py-3 text-center max-md:hidden" title="Email envoyé">✉</th>
                      <th className="px-2 py-3 text-center" title="Réponse reçue">↩</th>
                      <th className="px-2 py-3 text-center">Devis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => setSelected(lead)}
                        className={`cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.03] ${
                          selected?.id === lead.id ? "bg-[#8FD400]/[0.04]" : ""
                        }`}
                      >
                        <td className="max-w-[260px] px-4 py-2.5">
                          <div className="truncate font-medium text-[#F5F6FA]" title={lead.name}>{lead.name}</div>
                          <div className="truncate text-[12px] text-[#AEB4C2]" title={lead.email ?? ""}>{lead.email || "—"}</div>
                        </td>
                        <td className="max-w-[220px] px-3 py-2.5 max-md:hidden">
                          <div className="truncate text-[#F5F6FA]/90" title={lead.company ?? ""}>{lead.company ?? "—"}</div>
                          <div className="truncate text-[12px] text-[#AEB4C2]">{lead.city ?? "—"}</div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 max-sm:hidden">
                          {lead.sector
                            ? <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${sectorColor(lead.sector)}`}>{lead.sector}</span>
                            : <span className="text-[#AEB4C2]">—</span>}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-[#AEB4C2] max-md:hidden">
                          {lead.phone ? <a href={`tel:${lead.phone}`} onClick={(e) => e.stopPropagation()} className="hover:text-[#C6FF00]">{lead.phone}</a> : "—"}
                          {waLink(lead) && (
                            <button onClick={(e) => openWhatsApp(lead, e)} title="Envoyer le message WhatsApp" aria-label={`WhatsApp ${lead.name}`} className="ml-1.5 rounded-full bg-[#25D366]/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#25D366] hover:bg-[#25D366]/25">
                              WA
                            </button>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-[#AEB4C2]/70 max-sm:hidden">
                          {new Date(lead.created_at).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle(lead.status)}`}>
                            {statusLabel(lead.status)}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-center text-[15px] max-md:hidden" title={lead.email_sent_at ? `Email envoyé le ${new Date(lead.email_sent_at).toLocaleDateString("fr-FR")}` : "Aucun email envoyé"}>
                          {lead.email_sent_at ? "✅" : "—"}
                        </td>
                        <td className="px-2 py-2.5 text-center text-[15px]" title={lead.replied ? "A répondu" : "Pas de réponse"}>
                          {lead.replied ? "💬" : "—"}
                        </td>
                        <td className="px-2 py-2.5 text-center text-[15px]" title={lead.quote_sent_at ? "Devis envoyé" : lead.quote_requested ? "Devis demandé" : "Aucun devis demandé"}>
                          {lead.quote_sent_at ? "✅" : lead.quote_requested ? "📄" : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Détail */}
          {selected && (
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-[400px] overflow-y-auto border-l border-white/10 bg-[#12141C] p-6 shadow-[-12px_0_40px_rgba(0,0,0,0.5)]">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#8FD400]/15 text-[18px] font-bold text-[#8FD400]">
                  {selected.name[0].toUpperCase()}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { openEdit(selected); setReplyOpen(false); }}
                    className="rounded-[7px] border border-white/10 px-2.5 py-1 text-[12px] text-[#AEB4C2] transition hover:border-[#8FD400]/40 hover:text-[#C6FF00]"
                    title="Modifier"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => { setDeleteConfirm(true); setReplyOpen(false); setEditOpen(false); }}
                    className="rounded-[7px] border border-red-500/20 px-2.5 py-1 text-[12px] text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10"
                    title="Supprimer"
                  >
                    🗑
                  </button>
                  <button
                    onClick={() => { setSelected(null); setEditOpen(false); setDeleteConfirm(false); }}
                    className="text-[#AEB4C2] transition hover:text-[#F5F6FA]"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Confirmation suppression */}
              {deleteConfirm && (
                <div className="mb-4 rounded-[10px] border border-red-500/30 bg-red-500/10 p-4">
                  <p className="mb-3 text-[13px] text-red-300">Supprimer ce lead définitivement ?</p>
                  <div className="flex gap-2">
                    <button
                      onClick={deleteLead}
                      className="rounded-[7px] bg-red-500 px-4 py-1.5 text-[12px] font-bold text-white transition hover:bg-red-600"
                    >
                      Supprimer
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(false)}
                      className="rounded-[7px] border border-white/10 px-4 py-1.5 text-[12px] text-[#AEB4C2] transition hover:text-[#F5F6FA]"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {/* Formulaire d'édition */}
              {editOpen && (
                <div className="mb-4 rounded-[12px] border border-[#8FD400]/20 bg-[#0A0B10] p-4 space-y-2">
                  <p className="mb-2 text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Modifier le lead</p>
                  {[
                    { key: "name", label: "Nom" },
                    { key: "email", label: "Email" },
                    { key: "company", label: "Société" },
                    { key: "sector", label: "Activité / Niche" },
                    { key: "city", label: "Ville" },
                    { key: "phone", label: "Téléphone" },
                    { key: "service", label: "Service" },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label className="mb-1 block text-[11px] text-[#AEB4C2]">{label}</label>
                      <input
                        value={(editForm as Record<string, string>)[key] ?? ""}
                        onChange={(e) => setEditForm((f) => ({ ...f, [key]: e.target.value }))}
                        className="w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[13px] text-[#F5F6FA] outline-none focus:border-[#8FD400]/40"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="mb-1 block text-[11px] text-[#AEB4C2]">Message</label>
                    <textarea
                      rows={4}
                      value={editForm.message ?? ""}
                      onChange={(e) => setEditForm((f) => ({ ...f, message: e.target.value }))}
                      className="w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[13px] text-[#F5F6FA] outline-none focus:border-[#8FD400]/40"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={saveEdit}
                      disabled={editSaving}
                      className="flex-1 rounded-[8px] bg-gradient-to-br from-[#8FD400] to-[#C6FF00] py-2 text-[13px] font-bold text-[#0A0B10] transition hover:opacity-90 disabled:opacity-50"
                    >
                      {editSaving ? "Sauvegarde…" : "Enregistrer"}
                    </button>
                    <button
                      onClick={() => setEditOpen(false)}
                      className="rounded-[8px] border border-white/10 px-4 py-2 text-[12px] text-[#AEB4C2] transition hover:text-[#F5F6FA]"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              <h3 className="text-[17px] font-semibold">{selected.name}</h3>
              <a href={`mailto:${selected.email}`} className="mt-0.5 block text-[13px] text-[#8FD400] hover:underline">
                {selected.email}
              </a>

              <dl className="mt-4 space-y-2.5 text-[13px]">
                {selected.company && (
                  <div className="flex justify-between">
                    <dt className="text-[#AEB4C2]">Société</dt>
                    <dd className="font-medium">{selected.company}</dd>
                  </div>
                )}
                {selected.service && (
                  <div className="flex justify-between">
                    <dt className="text-[#AEB4C2]">Service</dt>
                    <dd className="font-medium">{selected.service}</dd>
                  </div>
                )}
                {selected.sector && (
                  <div className="flex items-center justify-between">
                    <dt className="text-[#AEB4C2]">Activité / Niche</dt>
                    <dd><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${sectorColor(selected.sector)}`}>{selected.sector}</span></dd>
                  </div>
                )}
                {selected.city && (
                  <div className="flex justify-between">
                    <dt className="text-[#AEB4C2]">Ville</dt>
                    <dd className="font-medium">{selected.city}</dd>
                  </div>
                )}
                {selected.phone && (
                  <div className="flex justify-between">
                    <dt className="text-[#AEB4C2]">Téléphone</dt>
                    <dd className="font-medium"><a href={`tel:${selected.phone}`} className="text-[#8FD400] hover:underline">{selected.phone}</a></dd>
                  </div>
                )}
                {selected.phone && (
                  <div className="flex items-center justify-between">
                    <dt className="text-[#AEB4C2]">WhatsApp</dt>
                    <dd>
                      {waLink(selected) ? (
                        <button onClick={() => openWhatsApp(selected)} className="rounded-full bg-[#25D366]/15 px-2.5 py-1 text-[11px] font-semibold text-[#25D366] ring-1 ring-[#25D366]/40 hover:bg-[#25D366]/25">
                          Envoyer le message
                        </button>
                      ) : (
                        <span className="text-[12px] text-[#AEB4C2]">Numéro fixe, pas de WhatsApp</span>
                      )}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[#AEB4C2]">Email envoyé</dt>
                  <dd className="font-medium">{selected.email_sent_at ? `✅ ${new Date(selected.email_sent_at).toLocaleDateString("fr-FR")}` : "—"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#AEB4C2]">Réponse reçue</dt>
                  <dd>
                    <button
                      onClick={toggleReplied}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        selected.replied
                          ? "bg-[#8FD400]/20 text-[#C6FF00] ring-1 ring-[#8FD400]/40"
                          : "border border-white/10 text-[#AEB4C2] hover:border-white/20"
                      }`}
                    >
                      {selected.replied ? "💬 Oui" : "Marquer comme répondu"}
                    </button>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#AEB4C2]">Date</dt>
                  <dd>{new Date(selected.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#AEB4C2]">Langue</dt>
                  <dd className="uppercase">{selected.locale}</dd>
                </div>
              </dl>

              <div className="mt-4 rounded-[10px] bg-[#0A0B10] p-3.5 text-[13px] leading-relaxed text-[#AEB4C2]">
                {selected.message}
              </div>

              <div className="mt-5 rounded-[12px] border border-[#8FD400]/20 bg-[#8FD400]/[0.05] p-4">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Devis</p>
                <p className="mt-1 text-[13px] text-[#F5F6FA]">Vérifiez le montant, puis validez l&apos;envoi du PDF au client.</p>
                <button onClick={toggleQuoteRequested} className="mt-2 text-[12px] text-[#8FD400] hover:underline">
                  {selected.quote_requested ? "✓ Devis demandé" : "Marquer comme devis demandé"}
                </button>
                {selected.email?.toLowerCase() !== "aamrani01@gmail.com" && (
                  <p className="mt-2 text-[12px] text-amber-300">Le modèle personnalisé disponible concerne actuellement Electro Bencharki.</p>
                )}
                {quoteStatus === "ok" && <p className="mt-2 text-[12px] text-[#8FD400]">✅ Devis envoyé avec succès.</p>}
                {quoteStatus === "error" && <p className="mt-2 text-[12px] text-red-400">❌ Envoi impossible. Vérifiez la configuration email.</p>}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a
                    href="#quote-editor"
                    onClick={() => { setQuoteDraft(makeQuote(selected)); setQuoteOpen(true); }}
                    className="flex items-center justify-center rounded-[8px] border border-[#8FD400]/40 py-2.5 text-[13px] font-semibold text-[#C6FF00] transition hover:bg-[#8FD400]/10"
                  >
                    👁 Voir / modifier
                  </a>
                  <button
                    onClick={sendQuote}
                    disabled={quoteSending || !quoteDraft}
                    className="rounded-[8px] bg-gradient-to-br from-[#8FD400] to-[#C6FF00] py-2.5 text-[13px] font-bold text-[#0A0B10] transition hover:opacity-90 disabled:opacity-50"
                  >
                    {quoteSending ? "Envoi…" : "📎 Envoyer"}
                  </button>
                </div>
              </div>

              {quoteOpen && quoteDraft && (
                <div id="quote-editor" className="mt-4 rounded-[12px] border border-white/10 bg-[#0A0B10] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Prévisualisation et modification</p>
                    <button onClick={() => setQuoteOpen(false)} className="text-[12px] text-[#AEB4C2] hover:text-white">Fermer</button>
                  </div>
                  <label className="mb-2 block text-[11px] text-[#AEB4C2]">Objet</label>
                  <textarea rows={2} value={quoteDraft.subject} onChange={(e) => setQuoteDraft({ ...quoteDraft, subject: e.target.value })} className="mb-3 w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[13px] text-[#F5F6FA]" />
                  {quoteDraft.items.map((item, index) => (
                    <div key={index} className="mb-3 rounded-[8px] border border-white/10 p-3">
                      <div className="grid grid-cols-[1fr_90px] gap-2">
                        <input value={item.title} onChange={(e) => { const items = [...quoteDraft.items]; items[index] = { ...item, title: e.target.value }; setQuoteDraft({ ...quoteDraft, items }); }} className="rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[12px] text-white" />
                        <input type="number" value={item.amount} onChange={(e) => { const items = [...quoteDraft.items]; items[index] = { ...item, amount: Number(e.target.value) }; setQuoteDraft({ ...quoteDraft, items }); }} className="rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[12px] text-white" />
                      </div>
                      <textarea rows={2} value={item.description} onChange={(e) => { const items = [...quoteDraft.items]; items[index] = { ...item, description: e.target.value }; setQuoteDraft({ ...quoteDraft, items }); }} className="mt-2 w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[12px] text-[#AEB4C2]" />
                    </div>
                  ))}
                  <div className="mb-3 flex items-center justify-between border-t border-white/10 pt-3 text-[13px] font-semibold"><span>Total proposé</span><span className="text-[#C6FF00]">{new Intl.NumberFormat("fr-FR").format(quoteTotal)} MAD</span></div>
                  <label className="mb-2 block text-[11px] text-[#AEB4C2]">Conditions</label>
                  <textarea rows={3} value={`${quoteDraft.paymentTerms}\n${quoteDraft.notes}`} onChange={(e) => { const [paymentTerms, ...notes] = e.target.value.split("\n"); setQuoteDraft({ ...quoteDraft, paymentTerms, notes: notes.join("\n") }); }} className="w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[12px] text-[#AEB4C2]" />
                  <p className="mt-2 text-[11px] text-[#AEB4C2]">Modifiez les champs ci-dessus, puis cliquez sur « Envoyer » pour transmettre le PDF mis à jour.</p>
                </div>
              )}

              {/* Changer le statut */}
              <div className="mt-5">
                <p className="mb-2 text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">Statut</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => updateStatus(selected.id, s.value)}
                      className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${
                        (selected.status ?? "new") === s.value
                          ? s.color + " ring-1 ring-white/20"
                          : "border border-white/10 text-[#AEB4C2] hover:border-white/20"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Formulaire de réponse */}
              {replyOpen && selected ? (
                <div className="mt-5 rounded-[12px] border border-[#8FD400]/20 bg-[#0A0B10] p-4">
                  <p className="mb-3 text-[11px] uppercase tracking-[0.08em] text-[#AEB4C2]">
                    Répondre à {selected.email}
                  </p>
                  <input
                    value={replySubject}
                    onChange={(e) => setReplySubject(e.target.value)}
                    placeholder="Objet"
                    className="mb-2 w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[13px] text-[#F5F6FA] placeholder-[#AEB4C2]/40 outline-none focus:border-[#8FD400]/40"
                  />
                  <textarea
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    rows={6}
                    placeholder="Votre message…"
                    className="w-full rounded-[8px] border border-white/10 bg-[#12141C] px-3 py-2 text-[13px] leading-relaxed text-[#F5F6FA] placeholder-[#AEB4C2]/40 outline-none focus:border-[#8FD400]/40"
                  />
                  {replyStatus === "ok" && (
                    <p className="mt-2 text-[12px] text-[#8FD400]">✅ Email envoyé avec succès !</p>
                  )}
                  {replyStatus === "error" && (
                    <p className="mt-2 text-[12px] text-red-400">❌ Erreur d'envoi. Réessayez.</p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={sendReply}
                      disabled={replySending || !replyMessage.trim()}
                      className="flex-1 rounded-[8px] bg-gradient-to-br from-[#8FD400] to-[#C6FF00] py-2 text-[13px] font-bold text-[#0A0B10] transition hover:opacity-90 disabled:opacity-50"
                    >
                      {replySending ? "Envoi…" : "✉ Envoyer"}
                    </button>
                    <button
                      onClick={() => setReplyOpen(false)}
                      className="rounded-[8px] border border-white/10 px-4 py-2 text-[12px] text-[#AEB4C2] transition hover:text-[#F5F6FA]"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => openReply(selected)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-br from-[#8FD400] to-[#C6FF00] py-2.5 text-[13.5px] font-bold text-[#0A0B10] shadow-[0_4px_16px_rgba(143,212,0,0.3)] transition hover:opacity-90"
                >
                  ✉ Répondre par email
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
