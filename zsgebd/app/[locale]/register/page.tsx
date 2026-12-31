"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

export default function Register() {
  const am = useParams<{ locale: string }>().locale === "am";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    const n = name.trim();
    const e = email.trim().toLowerCase();
    if (!n || !/^\S+@\S+\.\S+$/.test(e)) {
      setError(am ? "ስምዎን እና ትክክለኛ ኢሜይል ያስገቡ።" : "Enter your name and a valid email.");
      return;
    }
    setBusy(true);
    setError("");
    const { error } = await db().from("registrations").insert({ name: n, email: e });
    setBusy(false);
        if (!error) {
      setDone(true);
      fetch("/api/confirm", { method: "POST", body: JSON.stringify({ email: e, lang: am ? "am" : "en" }) });
    }
    else if (error.code === "23505")
      setError(am ? "ይህ ኢሜይል አስቀድሞ ተመዝግቧል።" : "This email is already registered.");
    else setError(am ? "ምዝገባው አልተሳካም። እንደገና ይሞክሩ።" : "Registration failed. Please try again.");
  }

  if (done)
    return <p role="status" className="text-xl font-semibold text-brand">
      {am ? "ተመዝግበዋል። እናመሰግናለን!" : "You are registered. Thank you!"}</p>;

  return (
    <div className="max-w-sm space-y-4">
      <h1 className="text-3xl font-bold text-brand">{am ? "ይመዝገቡ" : "Register"}</h1>
      <label className="block">{am ? "ሙሉ ስም" : "Full name"}
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100}
          className="mt-1 w-full rounded border p-2" />
      </label>
      <label className="block">{am ? "ኢሜይል" : "Email"}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded border p-2" />
      </label>
      <button onClick={submit} disabled={busy}
        className="rounded bg-brand px-4 py-2 font-semibold text-white disabled:opacity-50">
        {am ? "ይመዝገቡ" : "Register"}
      </button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
  );
}
