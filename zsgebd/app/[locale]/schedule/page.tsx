import { headers } from "next/headers";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

function embed(link: string, host: string) {
  try {
    const u = new URL(link);
    if (u.protocol !== "https:") return null;
    const h = u.hostname.replace(/^(www|m)\./, "");
    const parts = u.pathname.split("/").filter(Boolean);
    if (h === "youtube.com" || h === "youtu.be") {
      const id = h === "youtu.be" ? parts[0]
        : u.searchParams.get("v") ?? (parts[0] === "live" ? parts[1] : null);
      return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (h === "facebook.com" || h === "fb.watch")
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(link)}`;
    if (h === "twitch.tv" && parts.length === 1)
      return `https://player.twitch.tv/?channel=${encodeURIComponent(parts[0])}&parent=${host}`;
    return null;
  } catch { return null; }
}
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

function ethiopian(d: Date, am: boolean) {
  const parts = new Intl.DateTimeFormat(`${am ? "am-ET" : "en-GB"}-u-ca-ethiopic`, {
    timeZone: "Africa/Addis_Ababa", day: "numeric", month: "long", year: "numeric" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  const local = new Date(d.getTime() + 3 * 3600000);
  const hour = local.getUTCHours();
  const clock = `${(hour + 6) % 12 || 12}:${String(local.getUTCMinutes()).padStart(2, "0")}`;
  const i = hour < 6 ? 0 : hour < 12 ? 1 : hour < 18 ? 2 : 3;
  const period = (am ? ["ሌሊት", "ጠዋት", "ከሰዓት", "ምሽት"] : ["night", "morning", "afternoon", "evening"])[i];
  return `${get("day")} ${get("month")} ${get("year")}, ${clock} ${period}`;
}

export default async function Schedule({ params }: { params: Promise<{ locale: string }> }) {
  const am = (await params).locale === "am";
  const host = ((await headers()).get("host") ?? "").split(":")[0];
  const { data, error } = await supabase().from("schedule").select("*").order("starts_at");

  return (
    <>
      <h1 className="text-3xl font-bold text-brand">{am ? "መርሐ ግብር" : "Schedule"}</h1>
      {(error || !data?.length) && <p className="mt-4">{am ? "በቅርቡ ይገለጻል" : "To be announced"}</p>}
      <ul className="mt-4 space-y-3">
        {(data ?? []).map((s) => {
          const live = s.stream_status === "live";
          const src = live && s.stream_url ? embed(s.stream_url, host) : null;
          const title = (am && s.title_am) || s.title_en;
          const start = s.starts_at ? new Date(s.starts_at) : null;
          const end = start && (s.ends_at ? new Date(s.ends_at) : new Date(start.getTime() + 3600000));
          return (
            <li key={s.id} className="space-y-2 rounded border p-4">
              {live && <span className="rounded bg-red-700 px-2 py-1 text-sm font-bold text-white">
                {am ? "አሁን በቀጥታ" : "LIVE NOW"}</span>}
              <h2 className="font-semibold">{title}</h2>
              {start && <p>{start.toLocaleString(am ? "am-ET-u-ca-gregory" : "en-GB", {
                timeZone: "Africa/Addis_Ababa", dateStyle: "medium", timeStyle: "short" })} (EAT)</p>}
              {start && <p className="text-sm">{am ? "በኢትዮጵያ አቆጣጠር፦ " : "Ethiopian: "}{ethiopian(start, am)}</p>}
              {start && end && <p className="flex flex-wrap gap-4 text-sm underline">
                <a href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${stamp(start)}/${stamp(end)}`}
                  target="_blank" rel="noopener noreferrer">{am ? "ወደ Google Calendar ጨምር" : "Add to Google Calendar"}</a>
                <a href={`/api/ics/${s.id}`}>{am ? "ለሌላ ካላንደር" : "Other calendar (.ics)"}</a>
              </p>}
              {src && <details>
                <summary className="cursor-pointer font-semibold">{am ? "እዚህ ይመልከቱ" : "Watch here"}</summary>
                <iframe src={src} title={title} loading="lazy" allowFullScreen className="mt-2 aspect-video w-full" />
              </details>}
              {live && s.stream_url?.startsWith("https://") && <a className="block underline"
                href={s.stream_url}>{am ? "በመድረኩ ይመልከቱ" : "Watch on the platform"}</a>}
              {s.recording_url?.startsWith("https://") && <a className="block underline"
                href={s.recording_url}>{am ? "ቅጂውን ይመልከቱ" : "Watch the recording"}</a>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
