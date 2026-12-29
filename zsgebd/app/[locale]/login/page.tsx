"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

export default function Login() {
  const lang = useParams<{ locale: string }>().locale === "am" ? "am" : "en";
  const am = lang === "am";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [owner, setOwner] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const { data } = await db().auth.getUser();
    setUser(data.user);
    if (!data.user) return;
    const { data: isOwner } = await db().rpc("is_owner");
    setOwner(isOwner === true);
    const { data: p } = await db().from("profiles").select("name,bio").eq("id", data.user.id).maybeSingle();
    setName(p?.name ?? "");
    setBio(p?.bio ?? "");
  }
  useEffect(() => { load(); }, []);

  async function signIn() {
    setMessage("");
    const { error } = await db().auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else await load();
  }
  async function save() {
    const { error } = await db().from("profiles").update({ name, bio }).eq("id", user!.id);
    setMessage(error ? error.message : am ? "ተቀምጧል።" : "Saved.");
  }
  async function signOut() {
    await db().auth.signOut();
    setUser(null); setOwner(false); setPassword(""); setMessage("");
  }

  const button = "inline-block rounded bg-brand px-4 py-2 font-semibold text-white";
  const input = "mt-1 w-full rounded border p-2";
  if (user)
    return (
      <div className="max-w-sm space-y-3">
        <p>{user.email}</p>
        {owner && <p className="font-semibold text-brand">{am ? "ባለቤት" : "Owner"}</p>}
        {owner && <Link href={`/${lang}/admin/content`} className={button}>{am ? "የአስተዳደር ገጽ" : "Admin panel"}</Link>}
        <label className="block">{am ? "ስም" : "Name"}
          <input className={input} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">{am ? "ስለ እርስዎ" : "Bio"}
          <textarea className={input} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <div className="flex gap-3">
          <button onClick={save} className={button}>{am ? "አስቀምጥ" : "Save"}</button>
          <button onClick={signOut} className={button}>{am ? "ውጣ" : "Sign out"}</button>
        </div>
        <p role="status">{message}</p>
      </div>
    );

  return (
    <div className="max-w-sm space-y-3">
      <h1 className="text-3xl font-bold text-brand">{am ? "ግባ" : "Log in"}</h1>
      <label className="block">{am ? "ኢሜይል" : "Email"}
        <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block">{am ? "የይለፍ ቃል" : "Password"}
        <input type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button onClick={signIn} className={button}>{am ? "ግባ" : "Log in"}</button>
      <p role="alert" className="text-red-700">{message}</p>
      <p className="flex gap-4 underline">
        <Link href={`/${lang}/signup`}>{am ? "መለያ ይፍጠሩ" : "Create account"}</Link>
        <Link href={`/${lang}/reset`}>{am ? "የይለፍ ቃል ረሱ?" : "Forgot password?"}</Link>
      </p>
    </div>
  );
}
