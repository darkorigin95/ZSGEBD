import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/schedule", "/speakers", "/contact", "/register"];
  return ["en", "am"].flatMap((lang) =>
    pages.map((p) => ({ url: `https://zsgebd.vercel.app/${lang}${p}` })));
}
