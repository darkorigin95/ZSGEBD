"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

type Speaker = { id: string; name: string };
type Session = { id: string; title_en: string; starts_at: string | null };

export default function Content() {
  const am = useParams<{ locale: string }>().locale === "am";
  const [owner, setOwner] = useState<boolean | null>(null);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleAm, setTitleAm] = useState("");
  const [start, setStart] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const a = await db().from("speakers").select("id,name").order("name");
    const b = await db().from("schedule").select("id,title_en,starts_at").order("starts_at");
    setSpeakers(a.data ?? []);
    setSessions(b.data ?? []);
  }
  useEffect(() => {
    db().rpc("is_owner").then(({ data }) => {
      setOwner(data === true);
      if (data === true) load();
    });
  }, []);

  async function addSpeaker() {
    if (!name.trim()) return setMessage("Enter the speaker's name.");
    const { error } = await db().from("speakers").insert({ name: name.trim(), bio: bio.trim() });
    if (error) return setMessage(error.message);
    setName(""); setBio(""); setMessage("Speaker added.");
    load();
  }

  async function addSession() {
    if (!titleEn.trim() || !start) return setMessage("Enter the English title and start time.");
    const { error } = await db().from("schedule").insert({
      title_en: titleEn.trim(),
      title_am: titleAm.trim() || null,
      starts_at: `${start}:00+03:00`,
    });
    if (error) return setMessage(error.message);
    setTitleEn(""); setTitleAm(""); setStart(""); setMessage("Session added.");
    load();
  }

  async function remove(table: "speakers" | "schedule", id: string) {
    if (!window.confirm("Delete this item?")) return;
    const { error } = await db().from(table).delete().eq("id", id);
    setMessage(error ? error.message : "Deleted.");
    load();
  }

  if (owner === null) return <p>Loading...</p>;
  if (!owner) return <p>{am ? "ለባለቤቱ ብቻ።" : "Owner only."}</p>;

  const input = "mt-1 w-full rounded border p-2";
  const button = "rounded bg-brand px-4 py-2 font-semibold text-white";

  return (
    <div className="space-y-8">
      <p role="status" className="font-semibold">{message}</p>

      <section className="space-y-3">
        <h1 className="text-2xl font-bold text-brand">Speakers</h1>
        <label className="block">Name
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">Bio
          <textarea className={input} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <button className={button} onClick={addSpeaker}>Add speaker</button>
        {speakers.map((s) => (
          <div key={s.id} className="flex justify-between gap-3 rounded border p-3">
            <span>{s.name}</span>
            <button className="text-red-700" onClick={() => remove("speakers", s.id)}>Delete</button>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-brand">Schedule</h2>
        <label className="block">Title (English)
          <input className={input} value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
        </label>
        <label className="block">Title (አማርኛ)
          <input className={input} value={titleAm} onChange={(e) => setTitleAm(e.target.value)} />
        </label>
        <label className="block">Start (Addis Ababa time)
          <input type="datetime-local" className={input} value={start}
            onChange={(e) => setStart(e.target.value)} />
        </label>
        <button className={button} onClick={addSession}>Add session</button>
        {sessions.map((s) => (
          <div key={s.id} className="flex justify-between gap-3 rounded border p-3">
            <span>{s.title_en}</span>
            <button className="text-red-700" onClick={() => remove("schedule", s.id)}>Delete</button>
          </div>
        ))}
      </section>
    </div>
  );
}
