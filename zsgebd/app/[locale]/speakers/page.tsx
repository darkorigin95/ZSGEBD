import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function Speakers({ params }: { params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  const { data } = await supabase().from("speakers").select("*").order("name");
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-brand">{am ? "ተናጋሪዎች" : "Speakers"}</h1>
      {!data?.length && <p>{am ? "በቅርቡ ይገለጻል" : "To be announced"}</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        {data?.map((s) => (
          <div key={s.id} className="rounded-2xl border p-4 text-center">
            {s.photo_url && <img src={s.photo_url} alt={s.name} loading="lazy"
              className="mx-auto h-32 w-32 rounded-full object-cover" />}
            <h2 className="mt-2 text-xl font-bold">{s.name}</h2>
            <p>{s.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
