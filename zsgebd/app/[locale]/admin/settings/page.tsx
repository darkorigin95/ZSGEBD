"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());
const toLocal = (v?: string | null) =>
  v ? new Date(Date.parse(v) + 3 * 3600000).toISOString().slice(0, 16) : "";
const toZone = (v: string) => (v ? `${v}:00+03:00` : null);

export default function Settings() {
  const [form, setForm] = useState({ start: "", end: "", until: "" });
  const [message, setMessage] = useState("");
  useEffect(() => {
    db().from("settings").select("*").eq("id", 1).maybeSingle().then(({ data }) =>
      setForm({ start: toLocal(data?.starts_at), end: toLocal(data?.ends_at),
        until: toLocal(data?.register_until) }));
  }, []);
  async function save() {
    const { start, end, until } = form;
    if ((start || end) && !(start && end && end > start))
      return setMessage("The end must be after the start.");
    const { error } = await db().from("settings").upsert(
      { id: 1, starts_at: toZone(start), ends_at: toZone(end), register_until: toZone(until) });
    setMessage(error ? "Not saved. Log in as Owner." : "Saved.");
  }
  const field = (key: keyof typeof form, label: string) => (
    <label className="block">{label}
      <input type="datetime-local" className="mt-1 w-full rounded border p-2" value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );
  return (
    <div className="max-w-sm space-y-3">
      {field("start", "Conference start (Addis Ababa)")}
      {field("end", "Conference end (Addis Ababa)")}
      {field("until", "Registration closes (optional)")}
      <button onClick={save} className="rounded bg-brand px-4 py-2 font-semibold text-white">Save</button>
      <p role="status">{message}</p>
    </div>
  );
}
