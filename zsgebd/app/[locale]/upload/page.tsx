"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

export default function Upload() {
  const lang = useParams<{ locale: string }>().locale === "am" ? "am" : "en";
  const am = lang === "am";
  const [uid, setUid] = useState<string | null>();
  const [status, setStatus] = useState("");
  const [mine, setMine] = useState<{ id: string; title: string; status: string; reason: string | null }[]>([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const { data } = await db().auth.getUser();
    const id = data.user?.id ?? null;
    setUid(id);
    if (!id) return;
    const r = await db().from("upload_requests").select("status").eq("user_id", id).maybeSingle();
    setStatus(r.data?.status ?? "");
    const u = await db().from("uploads").select("id,title,status,reason").eq("user_id", id);
    setMine(u.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function ask() {
    const { error } = await db().from("upload_requests").insert({ user_id: uid });
    setMessage(error ? error.message : "");
    load();
  }
  async function send() {
    if (!title.trim() || !file) return setMessage(am ? "ርዕስ እና ፋይል ይምረጡ።" : "Add a title and a file.");
    if (file.size > 10485760) return setMessage(am ? "ፋይሉ ከ10MB በላይ ነው።" : "The file is over 10 MB.");
    setMessage("...");
    const path = `${uid}/${Date.now()}.${file.name.split(".").pop()?.toLowerCase()}`;
    const up = await db().storage.from("media").upload(path, file);
    if (up.error) return setMessage(up.error.message);
    const { error } = await db().from("uploads").insert({ user_id: uid, title: title.trim(), file_key: path });
    setMessage(error ? error.message : am ? "ተልኳል። ማረጋገጫ ይጠብቁ።" : "Sent. Waiting for approval.");
    setTitle(""); load();
  }

  const button = "rounded bg-brand px-4 py-2 font-semibold text-white";
  if (uid === undefined) return <p>...</p>;
  if (!uid) return <Link className="underline" href={`/${lang}/login`}>{am ? "መጀመሪያ ይግቡ" : "Log in first"}</Link>;
  return (
    <div className="max-w-md space-y-3">
      <h1 className="text-3xl font-bold text-brand">{am ? "ፋይል ይላኩ" : "Upload"}</h1>
      {!status && <button className={button} onClick={ask}>{am ? "ፈቃድ ይጠይቁ" : "Ask for permission"}</button>}
      {status === "pending" && <p>{am ? "ፈቃድ እየተጠባበቀ ነው።" : "Waiting for permission."}</p>}
      {status === "revoked" && <p>{am ? "ፈቃድ የለዎትም።" : "You don't have permission."}</p>}
      {status === "granted" && <>
        <input className="w-full rounded border p-2" placeholder={am ? "ርዕስ" : "Title"} maxLength={100}
          value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.ppt,.pptx,.mp3,.m4a"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <p className="text-sm">{am ? "እስከ 10MB። የጸደቁ ፋይሎች ለሁሉም ይታያሉ።" : "Up to 10 MB. Approved files are public."}</p>
        <button className={button} onClick={send}>{am ? "ላክ" : "Send"}</button>
      </>}
      <p role="status">{message}</p>
      {mine.map((m) => <p key={m.id} className="rounded border p-3">{m.title}: {m.status} {m.reason}</p>)}
    </div>
  );
}
