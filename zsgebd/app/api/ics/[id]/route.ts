import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: s } = await supabase().from("schedule").select("*").eq("id", id).maybeSingle();
  if (!s?.starts_at) return new Response("Not found", { status: 404 });
  const start = new Date(s.starts_at);
  const end = s.ends_at ? new Date(s.ends_at) : new Date(start.getTime() + 3600000);
  const title = String(s.title_en).replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, " ");
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ZSGEBD//EN", "BEGIN:VEVENT",
    `UID:${s.id}@zsgebd`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`, `SUMMARY:${title}`, "URL:https://zsgebd.vercel.app/en/schedule",
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return new Response(body, { headers: {
    "Content-Type": "text/calendar; charset=utf-8",
    "Content-Disposition": 'attachment; filename="zsgebd.ics"' } });
}
