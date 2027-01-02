import "../globals.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Noto_Sans_Ethiopic } from "next/font/google";
import LangSwitch from "@/components/LangSwitch";
import Countdown from "@/components/Countdown";
import { isLocale, pages, t } from "@/lib/i18n";

const font = Noto_Sans_Ethiopic({ subsets: ["ethiopic", "latin"], variable: "--font-ethiopic" });
export const metadata = {
  title: "ZSGEBD | Online conference",
  description: "ZSGEBD is an online conference for sharing ideas, in Amharic and English.",
  verification: { google: "yj4Ca-b0UA63VkejERYNmfWApTSIv0aCad3ZIm9aMUs" },
};

export default async function Layout({ children, params }:
  { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = t[locale];
  const am = locale === "am";
  return (
    <html lang={locale} className={font.variable}>
      <body className="flex min-h-screen flex-col bg-paper font-sans text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:p-3">{d.skip}</a>
        <Countdown am={am} />
        <header className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <Link href={`/${locale}`} className="text-xl font-bold text-brand">ZSGEBD</Link>
          <nav className="order-last flex w-full flex-wrap justify-between gap-3 sm:order-none sm:w-auto sm:gap-4">
            {pages.map((p) => <Link key={p} href={`/${locale}/${p}`}>{d[p]}</Link>)}
            <Link href={`/${locale}/news`}>{am ? "ዜና" : "News"}</Link>
          </nav>
          <div className="flex gap-4">
            <Link href={`/${locale}/login`}>{am ? "ግባ" : "Log in"}</Link>
            <LangSwitch to={am ? "en" : "am"} label={d.other} />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-4xl flex-1 p-6">{children}</main>
        <footer className="flex flex-wrap gap-4 border-t p-4 text-sm">
          <span>© ZSGEBD</span>
          <Link href={`/${locale}/gallery`} className="underline">{am ? "ማዕከለ ፋይሎች" : "Gallery"}</Link>
          <Link href={`/${locale}/faq`} className="underline">{am ? "እንዴት እንደሚሳተፉ" : "How to Join & FAQ"}</Link>
          <a href="https://www.tiktok.com/@zsgebd2007_18et" target="_blank"
            rel="noopener noreferrer" className="underline">TikTok</a>
        </footer>
      </body>
    </html>
  );
}
