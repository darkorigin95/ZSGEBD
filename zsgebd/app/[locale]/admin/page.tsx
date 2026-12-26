"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Row = { id: string; name: string; email: string; status: string; created_at: string };

export default function Admin() {
  const { locale } = useParams<{ locale: string }>();
  const am = locale === "am";
  const [state, setState] = useState<"loading" | "denied" | "ready" | "error">("loading");
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function load() {
      const db = supabase();
      const { data: owner } = await db.rpc("is_owner");
      if (owner !== true) return setState("denied");
      const all: Row[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db.from("registrations").select("*")
          .order("created_at", { ascending: false }).order("id").range(from, from + 999);
        if (error) return setState("error");
        all.push(...(data as Row[]));
        if (data.length < 1000) break;
      }
      setRows(all);
      setState("ready");
    }
    load();
  }, []);

  function download() {
    const cell = (v: string) => {
      const safe = /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const lines = [["Name", "Email", "Status", "Registered"],
      ...rows.map((r) => [r.name, r.email, r.status, r.created_at])];
    const csv = "\uFEFF" + lines.map((l) => l.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "registrations.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (state === "loading") return <p>{am ? "በመጫን ላይ..." : "Loading..."}</p>;
  if (state === "error") return <p role="alert">{am ? "መጫን አልተቻለም።" : "Could not load."}</p>;
  if (state === "denied")
    return <p>{am ? "ለባለቤቱ ብቻ።" : "Owner only."}{" "}
      <Link className="underline" href={`/${locale}/login`}>{am ? "ግባ" : "Log in"}</Link></p>;

  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => (r.name + " " + r.email).toLowerCase().includes(q));

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-brand">
        {am ? "ምዝገባዎች" : "Registrations"} ({rows.length})
      </h1>
      <input value={query} onChange={(e) => setQuery(e.target.value)}
        aria-label={am ? "ፈልግ" : "Search"} placeholder={am ? "ፈልግ" : "Search"}
        className="w-full rounded border p-2" />
      <button onClick={download} className="rounded bg-brand px-4 py-2 font-semibold text-white">
        {am ? "CSV አውርድ" : "Download CSV"}
      </button>
      <ul className="space-y-2">
        {shown.map((r) => (
          <li key={r.id} className="break-words rounded border p-3">
            <p className="font-semibold">{r.name}</p>
            <p>{r.email}</p>
            <p className="text-sm">{new Date(r.created_at).toLocaleDateString("en-GB")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
