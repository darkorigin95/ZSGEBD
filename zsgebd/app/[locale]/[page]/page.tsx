import { notFound } from "next/navigation";
import { isLocale, pages, t } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ locale: string; page: string }> }) {
  const { locale, page } = await params;
  const key = pages.find((p) => p === page);
  if (!key || !isLocale(locale)) notFound();
  const am = locale === "am";
  const soon = am ? "በቅርቡ ይገለጻል" : "To be announced";
  const db = process.env.NEXT_PUBLIC_SUPABASE_URL ? supabase() : null;
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  let items: { id: string; title: string; text: string }[] = [];

  if (db && key === "schedule") {
    const { data } = await db.from("schedule").select("*").order("starts_at");
    items = (data ?? []).map((s) => ({
      id: s.id,
      title: (am && s.title_am) || s.title_en,
      text: s.starts_at
        ? new Date(s.starts_at).toLocaleString(am ? "am-ET-u-ca-gregory" : "en-GB", {
            timeZone: "Africa/Addis_Ababa",
            dateStyle: "medium",
            timeStyle: "short",
          }) + " (EAT)"
        : soon,
    }));
  }

  if (db && key === "speakers") {
    const { data } = await db.from("speakers").select("*").order("name");
    items = (data ?? []).map((s) => ({ id: s.id, title: s.name, text: s.bio ?? "" }));
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-brand">{t[locale][key]}</h1>
      {key === "about" && (
        <p className="mt-4">
          {am
            ? "ZSGEBD በአማርኛ እና በእንግሊዝኛ የሚቀርብ የበይነመረብ ጉባኤ ነው። ምዝገባ ነፃ ነው።"
            : "ZSGEBD is an online conference in Amharic and English. Registration is free."}
        </p>
      )}
      {key === "contact" && (
        <p className="mt-4">
          {email ? <a className="underline" href={`mailto:${email}`}>{email}</a> : soon}
        </p>
      )}
      {(key === "schedule" || key === "speakers") &&
        (items.length === 0 ? (
          <p className="mt-4">{soon}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i.id} className="rounded border p-4">
                <h2 className="font-semibold">{i.title}</h2>
                <p>{i.text}</p>
              </li>
            ))}
          </ul>
        ))}
    </>
  );
}
