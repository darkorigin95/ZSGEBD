import nodemailer from "nodemailer";
import { supabase } from "@/lib/supabase";

const user = "darkorigini6@gmail.com"; // must own the app password

export async function POST(req: Request) {
  const { email, lang } = await req.json().catch(() => ({}));
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!pass || typeof email !== "string") return new Response(null, { status: 400 });
  const { data, error } = await supabase().rpc("claim_confirmation", { p_email: email });
  if (error) { console.error("Database:", error.message); return new Response(null, { status: 500 }); }
  if (data !== true) { console.error("Nothing to confirm"); return new Response(null, { status: 204 }); }
  const am = lang === "am";
  await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({
    from: `ZSGEBD <${user}>`, to: email,
    subject: am ? "ምዝገባዎ ተረጋግጧል" : "Your ZSGEBD registration",
    text: am ? "ለZSGEBD ተመዝግበዋል። መርሐ ግብሩ፦ https://zsgebd.vercel.app/am/schedule"
      : "You are registered for ZSGEBD. Schedule: https://zsgebd.vercel.app/en/schedule",
  });
  return new Response(null, { status: 204 });
}
