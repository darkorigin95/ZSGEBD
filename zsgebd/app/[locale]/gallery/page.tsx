import Link from "next/link";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function Gallery({ params }: { params: Promise<{ locale: string }> }) {
  const lang = (await params).locale === "am" ? "am" : "en";
  const db = supabase();
  const { data } = await db.from("uploads").select("*").eq("status", "approved")
    .order("created_at", { ascending: false });
  const files = await Promise.all((data ?? []).map(async (f) => ({ ...f,
    url: (await db.storage.from("media").createSignedUrl(f.file_key, 3600)).data?.signedUrl })));
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-bold text-brand">{lang === "am" ? "ማዕከለ ፋይሎች" : "Gallery"}</h1>
      <Link className="underline" href={`/${lang}/upload`}>{lang === "am" ? "ፋይል ይላኩ" : "Upload a file"}</Link>
      {!files.length && <p>{lang === "am" ? "እስካሁን ምንም የለም።" : "Nothing yet."}</p>}
      {files.map((f) => (
        <a key={f.id} href={f.url} className="block rounded border p-3 underline">{f.title}</a>
      ))}
    </div>
  );
}
