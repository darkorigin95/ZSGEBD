"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Contact() {
  const am = useParams<{ locale: string }>().locale === "am";
  const [form, setForm] = useState({ name: "", email: "", body: "" });
  const [status, setStatus] = useState("");

  async function send() {
    const data = { name: form.name.trim(), email: form.email.trim(), body: form.body.trim() };
    if (!data.name || !data.body || !/^\S+@\S+\.\S+$/.test(data.email))
      return setStatus(am ? "ሁሉንም በትክክል ይሙሉ።" : "Please fill in everything correctly.");
    const { error } = await supabase().from("messages").insert(data);
    if (error) return setStatus(am ? "አልተላከም። ቆይተው ይሞክሩ።" : "Not sent. Try again later.");
    setForm({ name: "", email: "", body: "" });
    setStatus(am ? "መልዕክትዎ ተልኳል።" : "Message sent.");
  }
  const input = "mt-1 w-full rounded border p-2";
  return (
    <div className="max-w-md space-y-3">
      <h1 className="text-3xl font-bold text-brand">{am ? "አግኙን" : "Contact"}</h1>
      <label className="block">{am ? "ስም" : "Name"}
        <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>
      <label className="block">{am ? "ኢሜይል" : "Email"}
        <input type="email" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </label>
      <label className="block">{am ? "መልዕክት" : "Message"}
        <textarea rows={5} maxLength={2000} className={input} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      </label>
      <button onClick={send} className="rounded bg-brand px-4 py-2 font-semibold text-white">{am ? "ላክ" : "Send"}</button>
      <p role="status">{status}</p>
      <p className="text-sm">{am ? "የላኩትን መረጃ መልስ ለመስጠት ብቻ እንጠቀማለን።" : "We use your details only to reply to you."}</p>
      <a className="underline" href="mailto:darkorigin95@gmail.com">darkorigin95@gmail.com</a>
    </div>
  );
}
