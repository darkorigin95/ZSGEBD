"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

let client: ReturnType<typeof supabase> | undefined;
const db = () => (client ??= supabase());

export default function Countdown({ am }: { am: boolean }) {
  const [range, setRange] = useState<[number, number] | null>(null);
  const [live, setLive] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    db().from("settings").select("*").eq("id", 1).maybeSingle().then(({ data }) => {
      if (data?.starts_at && data?.ends_at)
        setRange([Date.parse(data.starts_at), Date.parse(data.ends_at)]);
    });
    async function check() {
      const { data, error } = await db().from("schedule").select("id")
        .eq("stream_status", "live").limit(1);
      if (!error) setLive(!!data?.length);
    }
    check();
    setNow(Date.now());
    const clock = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(check, 60000);
    return () => { clearInterval(clock); clearInterval(poll); };
  }, []);

  let countdown = null;
  if (range && now && now < range[1]) {
    const running = now >= range[0];
    const s = Math.floor(((running ? range[1] : range[0]) - now) / 1000);
    const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    const time = am ? `${d} ቀን ${h} ሰዓት ${m} ደቂቃ ${s % 60} ሰከንድ` : `${d}d ${h}h ${m}m ${s % 60}s`;
    countdown = (
      <p className="bg-ink p-2 text-center text-sm font-semibold text-accent">
        {running ? (am ? `ጉባኤው እየተካሄደ ነው፤ ${time} ቀርቷል` : `Conference in progress: ${time} left`)
          : (am ? `ጉባኤው ሊጀምር ${time} ቀርቷል` : `Conference starts in ${time}`)}
      </p>
    );
  }

  return (
    <>
      {live && (
        <Link href={`/${am ? "am" : "en"}/schedule`}
          className="block bg-red-700 p-2 text-center font-bold text-white">
          {am ? "● አሁን በቀጥታ — ይመልከቱ" : "● LIVE NOW — Watch"}
        </Link>
      )}
      {countdown}
    </>
  );
}
