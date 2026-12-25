import "../globals.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Noto_Sans_Ethiopic } from "next/font/google";
import LangSwitch from "@/components/LangSwitch";
import { isLocale, pages, t } from "@/lib/i18n";

const font = Noto_Sans_Ethiopic({ subsets: ["ethiopic", "latin"], variable: "--font-ethiopic" });
export const metadata = { title: "ZSGEBD", description: "Online conference" };
const socials: { name: string; url: string }[] = []; // add conference links here

export default async function Layout({ children, params }:
  { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = t[locale];
  return (
    <html lang={locale} className={font.variable}>
      <body className="flex min-h-screen flex-col bg-paper font-sans text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:p-3">{d.skip}</a>
        <header className="flex flex-wrap items-center gap-4 border-b p-4">
          <Link href={`/${locale}`} className="text-xl font-bold text-brand">ZSGEBD</Link>
          <nav className="flex flex-1 flex-wrap gap-4">
            {pages.map((p) => <Link key={p} href={`/${locale}/${p}`}>{d[p]}</Link>)}
          </nav>
          <LangSwitch to={locale === "en" ? "am" : "en"} label={d.other} />
        </header>
        <main id="main" className="mx-auto w-full max-w-4xl flex-1 p-6">{children}</main>
        <footer className="flex gap-4 border-t p-4 text-sm">
          <span>© ZSGEBD</span>
          {socials.map((s) => <a key={s.url} href={s.url}>{s.name}</a>)}
        </footer>
      </body>
    </html>
  );
}
