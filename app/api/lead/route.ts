import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/leadSchema";
import { getSupabaseAdmin } from "@/lib/supabase";
import { saveLeadToAirtable } from "@/lib/airtable";
import { Resend } from "resend";

// User input goes into the notification email HTML: escape it.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Acknowledgement sent to the visitor, in their language.
// Fixed text only: never echo submitted fields, or the form becomes a relay for spam/phishing to any address.
const ACK = {
  fr: {
    subject: "Nous avons bien reçu votre demande",
    hello: "Bonjour,",
    body: "Merci pour votre message. Notre équipe l'étudie et revient vers vous sous 24 h ouvrées.",
    reply: "Vous pouvez répondre directement à cet email, ou nous écrire sur WhatsApp :",
    sign: "L'équipe EasyDigIA",
  },
  en: {
    subject: "We received your request",
    hello: "Hello,",
    body: "Thank you for your message. Our team is reviewing it and will get back to you within 24 business hours.",
    reply: "You can reply directly to this email, or message us on WhatsApp:",
    sign: "The EasyDigIA team",
  },
  ar: {
    subject: "توصلنا بطلبك",
    hello: "مرحبًا،",
    body: "شكرًا على رسالتك. فريقنا يدرسها وسنعود إليك خلال 24 ساعة عمل.",
    reply: "يمكنك الرد مباشرة على هذا البريد، أو مراسلتنا عبر واتساب:",
    sign: "فريق EasyDigIA",
  },
};

// At most one acknowledgement per address per 24 h (the lead just inserted counts as 1). Fails closed.
async function ackAllowed(email: string) {
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count, error } = await getSupabaseAdmin()
    .from("leads").select("id", { count: "exact", head: true })
    .ilike("email", email).gte("created_at", since);
  return !error && (count ?? 0) <= 1;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
  }

  const { name, email, phone, company, city, sector, service, message, quoteRequested } = parsed.data;

  // Save to Supabase (non-blocking — email always goes out even if DB fails)
  try {
    const supabase = getSupabaseAdmin();
    const { error: dbError } = await supabase.from("leads").insert({
      name, email, phone, company, city, sector, service, message, locale: parsed.data.locale,
      quote_requested: quoteRequested,
    });
    if (dbError) console.error("lead insert failed", dbError);
  } catch (e) {
    console.error("supabase error", e);
  }

  // Save to Airtable (non-blocking)
  try {
    await saveLeadToAirtable(parsed.data);
  } catch (e) {
    console.error("airtable error", e);
  }

  // Send email via Resend
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const result = await resend.emails.send({
        from: "EasyDigia <contact@easydigia.com>",
        to: process.env.RESEND_TO_EMAIL ?? "ezzouhir2122@gmail.com",
        subject: `Nouveau contact — ${name}${company ? ` (${company})` : ""}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0A0B10;color:#F5F6FA;padding:32px;border-radius:12px">
            <h2 style="color:#8FD400;margin:0 0 24px">Nouveau message EasyDigia</h2>
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;color:#9BA1B0;width:120px">Nom</td><td style="padding:8px 0;font-weight:600">${esc(name)}</td></tr>
              <tr><td style="padding:8px 0;color:#9BA1B0">Email</td><td style="padding:8px 0"><a href="mailto:${esc(email)}" style="color:#8FD400">${esc(email)}</a></td></tr>
              ${phone ? `<tr><td style="padding:8px 0;color:#9BA1B0">Téléphone</td><td style="padding:8px 0"><a href="tel:${esc(phone)}" style="color:#8FD400">${esc(phone)}</a></td></tr>` : ""}
              ${company ? `<tr><td style="padding:8px 0;color:#9BA1B0">Entreprise</td><td style="padding:8px 0">${esc(company)}</td></tr>` : ""}
              ${service ? `<tr><td style="padding:8px 0;color:#9BA1B0">Service</td><td style="padding:8px 0">${esc(service)}</td></tr>` : ""}
            </table>
            <div style="margin-top:24px;padding:16px;background:#12141C;border-radius:8px;border-left:3px solid #8FD400">
              <p style="margin:0;color:#9BA1B0;font-size:12px;text-transform:uppercase;letter-spacing:0.08em">Message</p>
              <p style="margin:8px 0 0;line-height:1.7">${esc(message).replace(/\n/g, "<br>")}</p>
            </div>
          </div>
        `,
      });
      console.log("resend result", JSON.stringify(result));
    } catch (e) {
      console.error("email send failed", e);
    }

    try {
      if (!(await ackAllowed(email))) throw new Error("ack skipped: already sent to this address in the last 24 h");
      const t = ACK[parsed.data.locale];
      const dir = parsed.data.locale === "ar" ? "rtl" : "ltr";
      const { error: ackError } = await new Resend(resendKey).emails.send({
        from: "EasyDigia <contact@easydigia.com>",
        to: email,
        replyTo: "contact@easydigia.com",
        subject: t.subject,
        html: `
          <div dir="${dir}" style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0A0B10;color:#F5F6FA;padding:32px;border-radius:12px">
            <p style="color:#8FD400;font-size:12px;font-weight:700;letter-spacing:1px;margin:0 0 16px;text-transform:uppercase">EasyDigIA</p>
            <h1 style="font-size:22px;font-weight:800;margin:0 0 12px;line-height:1.3">${t.hello}</h1>
            <p style="color:#9BA1B0;font-size:15px;line-height:1.7;margin:0 0 20px">${t.body}</p>
            <p style="color:#9BA1B0;font-size:14px;line-height:1.7;margin:0 0 16px">${t.reply}</p>
            <a href="https://wa.me/212781995665" style="display:inline-block;background:#8FD400;color:#0A0B10;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none">WhatsApp →</a>
            <p style="color:#9BA1B0;font-size:12px;margin:24px 0 0">${t.sign}<br/>contact@easydigia.com · +212 781 995 665</p>
          </div>`,
      });
      if (ackError) console.error("ack email failed", ackError);
    } catch (e) {
      console.error("ack email failed", e);
    }
  } else {
    console.warn("RESEND_API_KEY manquant");
  }

  return NextResponse.json({ ok: true });
}
