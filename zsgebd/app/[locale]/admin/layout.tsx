import Link from "next/link";

export default async function AdminLayout({ children, params }:
  { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  const base = `/${am ? "am" : "en"}/admin`;
  const links = [
    [`${base}/settings`, am ? "ቀን" : "Date"],
    [base, am ? "ምዝገባዎች" : "Registrations"],
    [`${base}/content`, am ? "ይዘት" : "Content"],
    [`${base}/news`, am ? "ዜና" : "News"],
    [`${base}/messages`, am ? "መልዕክቶች" : "Messages"],
    [`${base}/uploads`, am ? "ፋይሎች" : "Uploads"],
    [`${base}/live`, am ? "ቀጥታ ስርጭት" : "Go Live"],
  ];
  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap gap-2">
        {links.map(([href, label]) => (
          <Link key={href} href={href}
            className="rounded-full border border-brand px-4 py-2 font-semibold text-brand">{label}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
