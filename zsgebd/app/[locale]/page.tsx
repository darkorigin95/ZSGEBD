import Link from "next/link";
import { isLocale } from "@/lib/i18n";

const text = {
  en: { title: "Share your ideas. Learn from each other.",
    intro: "ZSGEBD is an online conference where people come together to share ideas.",
    date: "Date to be announced", button: "Register free",
    cards: [["Share", "Bring your idea and tell others about it."],
      ["Learn", "Hear how other people think."],
      ["Join from anywhere", "Online, in Amharic and English."]] },
  am: { title: "ሃሳብዎን ያካፍሉ። እርስ በእርስ ይማማሩ።",
    intro: "ZSGEBD ሰዎች ሃሳብ ለመለዋወጥ የሚገናኙበት የበይነመረብ ጉባኤ ነው።",
    date: "ቀኑ በቅርቡ ይገለጻል", button: "በነፃ ይመዝገቡ",
    cards: [["ያካፍሉ", "ሃሳብዎን ይዘው ይምጡና ለሌሎች ያካፍሉ።"],
      ["ይማሩ", "ሌሎች እንዴት እንደሚያስቡ ይስሙ።"],
      ["ከየትም ይሳተፉ", "በበይነመረብ፣ በአማርኛ እና በእንግሊዝኛ።"]] },
};

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : "en";
  const d = text[lang];
  return (
    <>
      <section className="rounded-3xl px-6 py-20 text-center text-white shadow-lg"
        style={{ background:
          "radial-gradient(circle at 15% 15%, rgba(242,183,5,0.45), transparent 40%)," +
          "linear-gradient(135deg, #0b6e4f, #14213d)" }}>
        <p className="font-semibold text-accent">ZSGEBD</p>
        <h1 className="mt-3 text-4xl font-bold">{d.title}</h1>
        <p className="mt-4 text-lg">{d.intro}</p>
        <p className="mt-2">{d.date}</p>
        <Link href={`/${lang}/register`}
          className="mt-8 inline-block rounded-full bg-accent px-8 py-3 font-semibold text-ink">
          {d.button}
        </Link>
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
