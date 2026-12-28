"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

async function upload(file: File) {
  const { data } = await db().auth.getUser();
  if (!data.user) throw new Error("Log in first.");
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((ok, no) =>
    canvas.toBlob((b) => (b ? ok(b) : no(new Error("Bad photo"))), "image/jpeg", 0.8));
  const path = `${data.user.id}/speaker-${Date.now()}.jpg`;
  const { error } = await db().storage.from("avatars").upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw error;
  return db().storage.from("avatars").getPublicUrl(path).data.publicUrl;
}

export default function Content() {
  const [speakers, setSpeakers] = useState<{ id: string; name: string }[]>([]);
  const [sessions, setSessions] = useState<{ id: string; title_en: string }[]>([]);
  const [f, setF] = useState({ name: "", bio: "", en: "", am: "", start: "" });
  const [photo, setPhoto] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const a = await db().from("speakers").select("id,name").order("name");
    const b = await db().from("schedule").select("id,title_en").order("starts_at");
    setSpeakers(a.data ?? []);
    setSessions(b.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function addSpeaker() {
    if (!f.name.trim()) return setMessage("Enter a name.");
    setBusy(true); setMessage("Saving...");
    try {
      const photo_url = photo ? await upload(photo) : null;
      const { error } = await db().from("speakers").insert({ name: f.name.trim(), bio: f.bio.trim(), photo_url });
      if (error) throw error;
      setF({ ...f, name: "", bio: "" }); setPhoto(null); setMessage("Speaker added."); load();
    } catch (e) {
      setMessage("Not saved: " + (e as Error).message);
    }
    setBusy(false);
  }
  async function addSession() {
    if (!f.en.trim() || !f.start) return setMessage("Enter the English title and start time.");
    const { error } = await db().from("schedule").insert({
      title_en: f.en.trim(), title_am: f.am.trim() || null, starts_at: `${f.start}:00+03:00` });
    if (error) return setMessage(error.message);
    setF({ ...f, en: "", am: "", start: "" }); setMessage("Session added."); load();
  }
  async function remove(table: "speakers" | "schedule", id: string) {
    if (!window.confirm("Delete this item?")) return;
    const { error } = await db().from(table).delete().eq("id", id);
    setMessage(error ? error.message : "Deleted.");
    load();
  }

  const input = "mt-1 w-full rounded border p-2";
  const button = "rounded bg-brand px-4 py-2 font-semibold text-white disabled:opacity-50";
  const field = (key: keyof typeof f, label: string, type = "text") => (
    <label className="block">{label}
      <input type={type} className={input} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
    </label>
  );
  const row = (table: "speakers" | "schedule", id: string, text: string) => (
    <div key={id} className="flex justify-between gap-3 rounded border p-3">
      <span>{text}</span>
      <button className="text-red-700" onClick={() => remove(table, id)}>Delete</button>
    </div>
  );

  return (
    <div className="space-y-3">
      <p role="status" className="font-semibold">{message}</p>
      <h1 className="text-2xl font-bold text-brand">Speakers</h1>
      {field("name", "Name")}
      {field("bio", "Bio")}
      <label className="block">Photo
        <input key={speakers.length} type="file" accept="image/*" className={input}
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
      </label>
      <button className={button} disabled={busy} onClick={addSpeaker}>Add speaker</button>
      {speakers.map((s) => row("speakers", s.id, s.name))}
      <h2 className="text-2xl font-bold text-brand">Schedule</h2>
      {field("en", "Title (English)")}
      {field("am", "Title (አማርኛ)")}
      {field("start", "Start (Addis Ababa time)", "datetime-local")}
      <button className={button} onClick={addSession}>Add session</button>
      {sessions.map((s) => row("schedule", s.id, s.title_en))}
    </div>
  );
}
