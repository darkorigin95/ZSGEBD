import Link from "next/link";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function RegisterLayout({ children, params }:
  { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  const { data } = await supabase().from("settings").select("register_until").eq("id", 1).maybeSingle();
  const until = data?.register_until ? new Date(data.register_until) : null;
  const closed = !!until && until.getTime() < Date.now();
  const date = until?.toLocaleString(am ? "am-ET-u-ca-gregory" : "en-GB",
    { timeZone: "Africa/Addis_Ababa", dateStyle: "long", timeStyle: "short" });
  return (
    <>
      {closed ? <p className="text-xl font-semibold">{am ? "ምዝገባ ተዘግቷል።" : "Registration is closed."}</p> : children}
      {until && !closed && <p className="mt-4 font-semibold">
        {am ? "ምዝገባ የሚዘጋው፦ " : "Registration closes: "}{date} (EAT)</p>}
      <section className="mt-8 max-w-sm space-y-2 rounded border p-4 text-sm">
        <h2 className="font-bold text-brand">{am ? "ግላዊነት" : "Privacy"}</h2>
        <p>{am ? "ስምዎን፣ ኢሜይልዎን እና የተመዘገቡበትን ቀን እንመዘግባለን። ለዚህ ጉባኤ ብቻ እንጠቀማለን፤ አንሸጠውም። በSupabase የመረጃ ቋት ይቀመጣል።"
          : "We save your name, email and registration date, only for this conference. We do not sell it. It is stored in a Supabase database."}</p>
        <Link href={`/${am ? "am" : "en"}/contact`} className="underline">
          {am ? "መረጃዎ እንዲሰረዝ ያግኙን።" : "Contact us to delete your details."}</Link>
      </section>
    </>
  );
}
