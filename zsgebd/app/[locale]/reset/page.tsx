"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

export default function Reset() {
  const lang = useParams<{ locale: string }>().locale === "am" ? "am" : "en";
  const am = lang === "am";
  const [signedIn, setSignedIn] = useState(false);
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { db().auth.getSession().then(({ data }) => setSignedIn(!!data.session)); }, []);

  async function submit() {
    if (signedIn) {
      if (value.length < 8) return setMessage(am ? "ቢያንስ 8 ፊደላት ይሁን።" : "Use at least 8 characters.");
      const { error } = await db().auth.updateUser({ password: value });
      return setMessage(error ? error.message : am ? "የይለፍ ቃል ተቀይሯል።" : "Password changed.");
    }
    const { error } = await db().auth.resetPasswordForEmail(value.trim(),
      { redirectTo: `${location.origin}/${lang}/reset` });
    setMessage(error ? error.message : am ? "ኢሜይልዎን (Spam ጭምር) ይመልከቱ።" : "Check your email, including Spam.");
  }
  return (
    <div className="max-w-sm space-y-3">
      <h1 className="text-3xl font-bold text-brand">{am ? "የይለፍ ቃል ቀይር" : "Reset password"}</h1>
      <label className="block">{signedIn ? (am ? "አዲስ የይለፍ ቃል" : "New password") : (am ? "ኢሜይል" : "Email")}
        <input type={signedIn ? "password" : "email"} className="mt-1 w-full rounded border p-2"
          value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <button onClick={submit} className="rounded bg-brand px-4 py-2 font-semibold text-white">
        {signedIn ? (am ? "አስቀምጥ" : "Save") : (am ? "ላክ" : "Send link")}</button>
      <p role="status">{message}</p>
    </div>
  );
}
