export const locales = ["en", "am"] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const pages = ["about", "schedule", "speakers", "contact"] as const;
export const t = {
  en: { home: "Home", about: "About", schedule: "Schedule", speakers: "Speakers", contact: "Contact",
    tagline: "Online conference", date: "Date to be announced", skip: "Skip to content", other: "አማርኛ" },
  am: { home: "መነሻ", about: "ስለ እኛ", schedule: "መርሐ ግብር", speakers: "ተናጋሪዎች", contact: "አግኙን",
    tagline: "የበይነመረብ ጉባኤ", date: "ቀኑ በቅርቡ ይገለጻል", skip: "ወደ ይዘቱ ዝለል", other: "English" },
} as const;
