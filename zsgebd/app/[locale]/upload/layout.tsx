import Link from "next/link";

export default async function UploadLayout({ children, params }:
  { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  const rules = am
    ? ["የራስዎን ወይም ለማጋራት ፈቃድ ያለዎትን ፋይል ብቻ ይላኩ።",
       "የሌሎችን የግል መረጃ ያለ ፈቃዳቸው አያጋሩ።",
       "ጥላቻ፣ ዛቻ፣ የወሲብ ወይም ሕገ-ወጥ ይዘት አይፈቀድም።",
       "የጸደቁ ፋይሎች ለሁሉም ይታያሉ። አዘጋጁ ማንኛውንም ፋይል ውድቅ ሊያደርግ ወይም ሊያስወግድ ይችላል።"]
    : ["Upload only files you made or have permission to share.",
       "Do not share other people's private information without permission.",
       "No hate, threats, sexual or illegal content.",
       "Approved files are public. The organizer may reject or remove any file."];
  return (
    <>
      {children}
      <section className="mt-8 max-w-md rounded border p-4 text-sm">
        <h2 className="font-bold text-brand">{am ? "የፋይል መላኪያ ደንቦች" : "Upload rules"}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {rules.map((r) => <li key={r}>{r}</li>)}
        </ul>
        <p className="mt-3">
          {am ? "ፋይል እንዲወገድ ለመጠየቅ የፋይሉን ርዕስ ጠቅሰው " : "To ask for a file to be removed, send its title to us: "}
          <Link href={`/${am ? "am" : "en"}/contact`} className="underline">
            {am ? "ይጻፉልን።" : "contact us."}
          </Link>
        </p>
      </section>
    </>
  );
}
