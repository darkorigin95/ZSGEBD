import Link from "next/link";

const text = {
  en: { title: "How to Join", steps: ["Register free on this website.",
      "Check the Schedule page for dates and times.",
      "At the session time, open the social media link on the Schedule page."],
    qa: [["Is it free?", "Yes, registration is free."],
      ["Which languages?", "Amharic and English."],
      ["When is it?", "The date will be announced."],
      ["Will I get an email?", "Not yet. Please check this website for news."],
      ["I have another question.", "Write to us from the Contact page."]] },
  am: { title: "እንዴት እንደሚሳተፉ", steps: ["በዚህ ድረ-ገጽ ላይ በነፃ ይመዝገቡ።",
      "ቀንና ሰዓቱን በመርሐ ግብር ገጽ ላይ ይመልከቱ።",
      "በሰዓቱ በመርሐ ግብር ገጽ ላይ ያለውን የማህበራዊ ሚዲያ ሊንክ ይክፈቱ።"],
    qa: [["ክፍያ አለው?", "የለውም፣ ምዝገባ ነፃ ነው።"],
      ["በየትኛው ቋንቋ ነው?", "በአማርኛ እና በእንግሊዝኛ።"],
      ["መቼ ነው?", "ቀኑ በቅርቡ ይገለጻል።"],
      ["ኢሜይል ይደርሰኛል?", "እስካሁን አይደርስም። ዜና ለማግኘት ይህን ድረ-ገጽ ይመልከቱ።"],
      ["ሌላ ጥያቄ አለኝ።", "በ«አግኙን» ገጽ በኩል ይጻፉልን።"]] },
};

export default async function Faq({ params }: { params: Promise<{ locale: string }> }) {
  const lang = (await params).locale === "am" ? "am" : "en";
  const d = text[lang];
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-brand">{d.title}</h1>
      <ol className="list-decimal space-y-2 pl-6">{d.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <h2 className="text-2xl font-bold text-brand">FAQ</h2>
      {d.qa.map(([q, a]) => (
        <details key={q} className="rounded border p-3">
          <summary className="cursor-pointer font-semibold">{q}</summary>
          <p className="mt-2">{a}</p>
        </details>
      ))}
      <Link href={`/${lang}/register`} className="inline-block underline">
        {lang === "am" ? "ይመዝገቡ" : "Register"}
      </Link>
    </div>
  );
}
