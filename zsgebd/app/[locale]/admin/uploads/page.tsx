"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());
type Req = { id: string; user_id: string; status: string; name: string };
type Up = { id: string; title: string; status: string; file_key: string; url?: string };

export default function AdminUploads() {
  const [requests, setRequests] = useState<Req[]>([]);
  const [files, setFiles] = useState<Up[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const r = await db().from("upload_requests").select("*");
    const p = await db().from("profiles").select("id,name");
    setRequests((r.data ?? []).map((x) => ({ ...x,
      name: p.data?.find((y) => y.id === x.user_id)?.name || x.user_id.slice(0, 8) })));
    const u = await db().from("uploads").select("*").order("created_at", { ascending: false });
    setFiles(await Promise.all((u.data ?? []).map(async (f) => ({ ...f,
      url: (await db().storage.from("media").createSignedUrl(f.file_key, 3600)).data?.signedUrl }))));
  }
  useEffect(() => { load(); }, []);

  async function set(table: "uploads" | "upload_requests", id: string, patch: object) {
    const { error } = await db().from(table).update(patch).eq("id", id);
    setMessage(error ? error.message : "Saved.");
    load();
  }
  async function remove(f: Up) {
    if (!window.confirm("Delete this file?")) return;
    const s = await db().storage.from("media").remove([f.file_key]);
    if (s.error) return setMessage(s.error.message);
    await db().from("uploads").delete().eq("id", f.id);
    load();
  }

  return (
    <div className="space-y-3">
      <p role="status" className="font-semibold">{message}</p>
      <h2 className="text-xl font-bold text-brand">Permission</h2>
      {requests.map((r) => (
        <div key={r.id} className="flex flex-wrap gap-3 rounded border p-3">
          <span>{r.name}: {r.status}</span>
          <button className="underline" onClick={() => set("upload_requests", r.id, { status: "granted" })}>Grant</button>
          <button className="underline" onClick={() => set("upload_requests", r.id, { status: "revoked" })}>Revoke</button>
        </div>
      ))}
      <h2 className="text-xl font-bold text-brand">Files</h2>
      {files.map((f) => (
        <div key={f.id} className="flex flex-wrap gap-3 rounded border p-3">
          <span>{f.title}: {f.status}</span>
          {f.url && <a className="underline" href={f.url} target="_blank" rel="noopener noreferrer">View</a>}
          <button className="underline" onClick={() => set("uploads", f.id, { status: "approved", reason: null })}>Approve</button>
          <button className="underline" onClick={() => set("uploads", f.id,
            { status: "rejected", reason: window.prompt("Reason?") ?? "" })}>Reject</button>
          <button className="text-red-700" onClick={() => remove(f)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
