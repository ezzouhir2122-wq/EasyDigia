import { z } from "zod";

// Valeurs stockées en français (filtres admin), quelle que soit la langue du visiteur
export const SECTORS = [
  "E-commerce", "Hôtel", "Immobilier", "Opticien", "Parapharmacie", "Restaurant",
  "Santé / Clinique", "Éducation / Formation", "Services B2B", "Industrie", "Autre",
] as const;

// Champs obligatoires communs à tous les formulaires du site
export const city = z.string().trim().min(1).max(80);
export const sector = z.enum(SECTORS);

export const leadSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().email(),
  company: z.string().trim().min(1).max(120),
  // dialing chars only: phone is interpolated raw into the notification email HTML and the admin CSV export
  phone: z.string().trim().min(6).max(30).regex(/^[0-9+()\s-]*$/),
  city,
  sector,
  service: z.string().trim().min(1),
  message: z.string().min(1),
  quoteRequested: z.boolean().default(false),
  locale: z.enum(["fr", "en", "ar"]),
});

export type LeadInput = z.infer<typeof leadSchema>;

// Formation leads: tagged "Formation …" by /api/formation, or a contact form where the visitor typed "formation" as service
export const isFormationLead = (service?: string | null) => /formation/i.test(service ?? "");

// "skills" = guide « Mes skills Claude Code » requested from /formations#skills
export const leadCategory = (service?: string | null): "services" | "formation" | "skills" =>
  /skills claude code/i.test(service ?? "") ? "skills" : isFormationLead(service) ? "formation" : "services";
