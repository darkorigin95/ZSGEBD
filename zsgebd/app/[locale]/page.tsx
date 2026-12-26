import Link from "next/link";
import { isLocale, t } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : "en";
  const d = t[lang];
  return (
    <section className="py-16 text-center">
      <h1 className="text-5xl font-bold text-brand">ZSGEBD</h1>
      <p className="mt-4 text-xl">{d.tagline}</p>
      <p className="mt-2">{d.date}</p>
      <Link href={`/${lang}/register`}
        className="mt-6 inline-block rounded bg-brand px-6 py-3 font-semibold text-white">
        {lang === "am" ? "ይመዝገቡ" : "Register"}
      </Link>
    </section>
  );
}
