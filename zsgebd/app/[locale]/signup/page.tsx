"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Signup() {
  const lang = useParams<{ locale: string }>().locale === "am" ? "am" : "en";
  const am = lang === "am";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function signUp() {
    if (password.length < 8) return setMessage(am ? "የይለፍ ቃል ቢያንስ 8 ፊደላት ይሁን።" : "Use at least 8 characters.");
    const { error } = await supabase().auth.signUp({ email: email.trim(), password,
      options: { emailRedirectTo: `${location.origin}/${lang}/login` } });
    setMessage(error ? error.message : am
      ? "ማረጋገጫ ለማግኘት ኢሜይልዎን ይመልከቱ። ካላገኙት የSpam ማህደርን ይመልከቱ።"
      : "Check your email to confirm your account. If you don't see it, check your Spam folder.");
  }
  const input = "mt-1 w-full rounded border p-2";
  return (
    <div className="max-w-sm space-y-3">
      <h1 className="text-3xl font-bold text-brand">{am ? "መለያ ይፍጠሩ" : "Create account"}</h1>
      <label className="block">{am ? "ኢሜይል" : "Email"}
        <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block">{am ? "የይለፍ ቃል" : "Password"}
        <input type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button onClick={signUp} className="rounded bg-brand px-4 py-2 font-semibold text-white">
        {am ? "ይመዝገቡ" : "Sign up"}</button>
      <p role="status">{message}</p>
    </div>
  );
}
