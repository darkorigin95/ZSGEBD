import { isLocale, t } from "@/lib/i18n";
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const d = t[isLocale(locale) ? locale : "en"];
  return (
    <section className="py-16 text-center">
      <h1 className="text-5xl font-bold text-brand">ZSGEBD</h1>
      <p className="mt-4 text-xl">{d.tagline}</p>
      <p className="mt-2">{d.date}</p>
    </section>
  );
}
