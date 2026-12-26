"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

type Session = { id: string; title_en: string; stream_url: string | null;
  stream_status: string; recording_url: string | null };

export default function Live() {
  const [owner, setOwner] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Session[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const { data: ok } = await db().rpc("is_owner");
      setOwner(ok === true);
      if (ok !== true) return;
      const { data, error } = await db().from("schedule").select("*").order("starts_at");
      if (error) setMessage(error.message);
      setRows(data ?? []);
    }
    load();
  }, []);

  const change = (id: string, patch: Partial<Session>) =>
    setRows((r) => r.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  async function save(s: Session) {
    const stream = s.stream_url?.trim() || null;
    const recording = s.recording_url?.trim() || null;
    if ([stream, recording].some((u) => u && !u.startsWith("https://")))
      return setMessage("Links must start with https://");
    const { error } = await db().from("schedule")
      .update({ stream_url: stream, recording_url: recording, stream_status: s.stream_status })
      .eq("id", s.id);
    setMessage(error ? error.message : `Saved: ${s.title_en}`);
  }

  if (owner === null) return <p>Loading...</p>;
  if (!owner) return <p>Owner only.</p>;
  const input = "w-full rounded border p-2";

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-brand">Go Live</h1>
      <p role="status" className="font-semibold">{message}</p>
      {rows.length === 0 && <p>Add a session first.</p>}
      {rows.map((s) => (
        <div key={s.id} className="space-y-2 rounded border p-3">
          <h2 className="font-semibold">{s.title_en}</h2>
          <input className={input} aria-label="Stream link" placeholder="Stream link"
            value={s.stream_url ?? ""} onChange={(e) => change(s.id, { stream_url: e.target.value })} />
          <select className={input} aria-label="Status" value={s.stream_status}
            onChange={(e) => change(s.id, { stream_status: e.target.value })}>
            <option value="scheduled">Scheduled</option>
            <option value="live">Live</option>
            <option value="ended">Ended</option>
          </select>
          <input className={input} aria-label="Recording link" placeholder="Recording link"
            value={s.recording_url ?? ""}
            onChange={(e) => change(s.id, { recording_url: e.target.value })} />
          <button className="rounded bg-brand px-4 py-2 font-semibold text-white"
            onClick={() => save(s)}>Save</button>
        </div>
      ))}
    </div>
  );
}
