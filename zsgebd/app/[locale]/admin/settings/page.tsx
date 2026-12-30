"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());
const toLocal = (v?: string | null) =>
  v ? new Date(Date.parse(v) + 3 * 3600000).toISOString().slice(0, 16) : "";

export default function Settings() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    db().from("settings").select("*").eq("id", 1).maybeSingle().then(({ data }) => {
      setStart(toLocal(data?.starts_at));
      setEnd(toLocal(data?.ends_at));
    });
  }, []);
  async function save() {
    if (!start || !end || end <= start) return setMessage("The end must be after the start.");
    const { error } = await db().from("settings").upsert(
      { id: 1, starts_at: `${start}:00+03:00`, ends_at: `${end}:00+03:00` });
    setMessage(error ? "Not saved. Log in as Owner." : "Saved.");
  }
  const input = "mt-1 w-full rounded border p-2";
  return (
    <div className="max-w-sm space-y-3">
      <label className="block">Start (Addis Ababa)
        <input type="datetime-local" className={input} value={start} onChange={(e) => setStart(e.target.value)} />
      </label>
      <label className="block">End (Addis Ababa)
        <input type="datetime-local" className={input} value={end} onChange={(e) => setEnd(e.target.value)} />
      </label>
      <button onClick={save} className="rounded bg-brand px-4 py-2 font-semibold text-white">Save</button>
      <p role="status">{message}</p>
    </div>
  );
}
