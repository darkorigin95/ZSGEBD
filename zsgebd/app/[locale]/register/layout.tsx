import Link from "next/link";

export default async function RegisterLayout({ children, params }:
  { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  return (
    <>
      {children}
      <section className="mt-8 max-w-sm space-y-2 rounded border p-4 text-sm">
        <h2 className="font-bold text-brand">{am ? "ግላዊነት" : "Privacy"}</h2>
        <p>{am
          ? "ስምዎን፣ ኢሜይልዎን እና የተመዘገቡበትን ቀን እንመዘግባለን።"
          : "We save your name, email and registration date."}</p>
        <p>{am
          ? "መረጃው ለዚህ ጉባኤ ብቻ ይውላል። አንሸጠውም። በSupabase የመረጃ ቋት ውስጥ ይቀመጣል።"
          : "We use it only for this conference and do not sell it. It is stored in a Supabase database."}</p>
        <p>
          {am ? "መረጃዎ እንዲሰረዝ ከፈለጉ " : "To have your details deleted, "}
          <Link href={`/${am ? "am" : "en"}/contact`} className="underline">
            {am ? "ያግኙን።" : "contact us."}
          </Link>
        </p>
      </section>
    </>
  );
}
