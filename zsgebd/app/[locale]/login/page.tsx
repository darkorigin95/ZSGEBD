"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

export default function Login() {
  const am = useParams<{ locale: string }>().locale === "am";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState("");
  const [owner, setOwner] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const { data } = await db().auth.getUser();
    setUser(data.user?.email ?? "");
    if (data.user) {
      const { data: isOwner } = await db().rpc("is_owner");
      setOwner(isOwner === true);
    }
  }
  useEffect(() => { load(); }, []);

  async function signIn() {
    setError("");
    const { error } = await db().auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    else await load();
  }
  async function signOut() {
    await db().auth.signOut();
    setUser("");
    setOwner(false);
  }

  const button = "rounded bg-brand px-4 py-2 font-semibold text-white";
  if (user)
    return (
      <div className="space-y-4">
        <p>{user}</p>
        {owner && <p className="font-semibold text-brand">{am ? "ባለቤት" : "Owner"}</p>}
        {owner && <Link href={`/${am ? "am" : "en"}/admin/content`} className={`inline-block ${button}`}>
          {am ? "የአስተዳደር ገጽ" : "Admin panel"}</Link>}
        <div><button onClick={signOut} className={button}>{am ? "ውጣ" : "Sign out"}</button></div>
      </div>
    );

  return (
    <div className="max-w-sm space-y-4">
      <h1 className="text-3xl font-bold text-brand">{am ? "ግባ" : "Log in"}</h1>
      <label className="block">{am ? "ኢሜይል" : "Email"}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded border p-2" />
      </label>
      <label className="block">{am ? "የይለፍ ቃል" : "Password"}
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded border p-2" />
      </label>
      <button onClick={signIn} className={button}>{am ? "ግባ" : "Log in"}</button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
  );
}
