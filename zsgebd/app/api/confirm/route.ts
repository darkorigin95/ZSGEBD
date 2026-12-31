import nodemailer from "nodemailer";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

// Shows only true/false, never the values
export async function GET() {
  return Response.json({
    GMAIL_USER: !!process.env.GMAIL_USER,
    GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
  });
}

export async function POST(req: Request) {
  const body = await req.text();
  let email: unknown, lang: unknown;
  try { ({ email, lang } = JSON.parse(body)); } catch {}
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) { console.error("Gmail variables missing"); return new Response(null, { status: 400 }); }
  if (typeof email !== "string") { console.error("No email received"); return new Response(null, { status: 400 }); }
  const { data, error } = await supabase().rpc("claim_confirmation", { p_email: email });
  if (error) { console.error("Database:", error.message); return new Response(null, { status: 500 }); }
  if (data !== true) { console.error("Nothing to confirm for this email"); return new Response(null, { status: 204 }); }
  const am = lang === "am";
  await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({
    from: `ZSGEBD <${user}>`, to: email,
    subject: am ? "ምዝገባዎ ተረጋግጧል" : "Your ZSGEBD registration",
    text: am ? "ለZSGEBD ተመዝግበዋል። መርሐ ግብሩ፦ https://zsgebd.vercel.app/am/schedule"
      : "You are registered for ZSGEBD. Schedule: https://zsgebd.vercel.app/en/schedule",
  });
  return new Response(null, { status: 204 });
}
