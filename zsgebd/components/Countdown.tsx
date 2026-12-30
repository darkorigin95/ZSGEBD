"use client";
import { useEffect, useState } from "react";

// Addis Ababa time, e.g. "2027-02-15T14:00:00+03:00"
const start: string = "";
const end: string = "";

export default function Countdown({ am }: { am: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!start || !end || now === null) return null;
  const from = new Date(start).getTime();
  const to = new Date(end).getTime();
  if (!(now < to)) return null;
  const running = now >= from;
  const s = Math.floor(((running ? to : from) - now) / 1000);
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24,
    m = Math.floor(s / 60) % 60, sec = s % 60;
  const time = am ? `${d} ቀን ${h} ሰዓት ${m} ደቂቃ ${sec} ሰከንድ` : `${d}d ${h}h ${m}m ${sec}s`;
  const text = running
    ? (am ? `ጉባኤው እየተካሄደ ነው፤ ${time} ቀርቷል` : `Conference in progress: ${time} left`)
    : (am ? `ጉባኤው ሊጀምር ${time} ቀርቷል` : `Conference starts in ${time}`);
  return <p className="bg-ink p-2 text-center text-sm font-semibold text-accent">{text}</p>;
}
