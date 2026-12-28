import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function News({ params }: { params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  const { data } = await supabase().from("news").select("*").order("created_at", { ascending: false });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-brand">{am ? "ዜና" : "News"}</h1>
      {!data?.length && <p>{am ? "እስካሁን ዜና የለም።" : "No news yet."}</p>}
      {data?.map((n) => (
        <article key={n.id} className="rounded border p-4">
          <h2 className="text-xl font-semibold">{(am && n.title_am) || n.title_en}</h2>
          <p className="text-sm">{new Date(n.created_at).toLocaleDateString("en-GB")}</p>
          <p className="mt-2 whitespace-pre-wrap">{(am && n.body_am) || n.body_en}</p>
        </article>
      ))}
    </div>
  );
}
