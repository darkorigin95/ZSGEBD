import nodemailer from "nodemailer";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const { email, lang } = await req.json().catch(() => ({}));
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (typeof email !== "string" || !user || !pass) return new Response(null, { status: 400 });
  const { data } = await supabase().rpc("claim_confirmation", { p_email: email });
  if (data === true) {
    const am = lang === "am";
    await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({
      from: `ZSGEBD <${user}>`, to: email,
      subject: am ? "ምዝገባዎ ተረጋግጧል" : "Your ZSGEBD registration",
      text: am ? "ለZSGEBD ተመዝግበዋል። መርሐ ግብሩ፦ https://zsgebd.vercel.app/am/schedule"
        : "You are registered for ZSGEBD. Schedule: https://zsgebd.vercel.app/en/schedule",
    });
  }
  return new Response(null, { status: 204 });
}
