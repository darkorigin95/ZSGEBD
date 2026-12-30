import Link from "next/link";
import { isLocale } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

const tiktok: string = ""; // put your TikTok profile link between the quotes later
const text = {
  en: { title: "Share your ideas. Learn from each other.",
    intro: "ZSGEBD is a conference on social media where people come together to share ideas.",
    date: "Date to be announced", button: "Register free", join: "Join us on TikTok",
    cards: [["Share", "Bring your idea and tell others about it."],
      ["Learn", "Hear how other people think."],
      ["Join from anywhere", "On social media, in Amharic and English."]] },
  am: { title: "ሃሳብዎን ያካፍሉ። እርስ በእርስ ይማማሩ።",
    intro: "ZSGEBD ሰዎች ሃሳብ ለመለዋወጥ የሚገናኙበት በማህበራዊ ሚዲያ የሚካሄድ ጉባኤ ነው።",
    date: "ቀኑ በቅርቡ ይገለጻል", button: "በነፃ ይመዝገቡ", join: "በቲክቶክ ይቀላቀሉን",
    cards: [["ያካፍሉ", "ሃሳብዎን ይዘው ይምጡና ለሌሎች ያካፍሉ።"],
      ["ይማሩ", "ሌሎች እንዴት እንደሚያስቡ ይስሙ።"],
      ["ከየትም ይሳተፉ", "በማህበራዊ ሚዲያ፣ በአማርኛ እና በእንግሊዝኛ።"]] },
};

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : "en";
  const d = text[lang];
  const { data } = await supabase().from("settings").select("starts_at").eq("id", 1).maybeSingle();
  const date = data?.starts_at
    ? new Date(data.starts_at).toLocaleString(lang === "am" ? "am-ET-u-ca-gregory" : "en-GB",
        { timeZone: "Africa/Addis_Ababa", dateStyle: "long", timeStyle: "short" }) + " (EAT)"
    : d.date;
  return (
    <>
      <section className="rounded-3xl px-6 py-20 text-center text-white shadow-lg"
        style={{ background:
          "radial-gradient(circle at 15% 15%, rgba(242,183,5,0.45), transparent 40%)," +
          "linear-gradient(135deg, #0b6e4f, #14213d)" }}>
        <p className="font-semibold text-accent">ZSGEBD</p>
        <h1 className="mt-3 text-4xl font-bold">{d.title}</h1>
        <p className="mt-4 text-lg">{d.intro}</p>
        <p className="mt-2 font-semibold">{date}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <Link href={`/${lang}/register`}
            className="rounded-full bg-accent px-8 py-3 font-semibold text-ink">{d.button}</Link>
          {tiktok && <a href={tiktok} target="_blank" rel="noopener noreferrer"
            className="rounded-full border border-white px-8 py-3 font-semibold">{d.join}</a>}
        </div>
      </section>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {d.cards.map(([head, body]) => (
          <div key={head} className="rounded-2xl border p-5">
            <h2 className="text-xl font-bold text-brand">{head}</h2>
            <p className="mt-2">{body}</p>
          </div>
        ))}
      </div>
    </>
  );
}
