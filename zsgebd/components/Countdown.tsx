"use client";
import { useEffect, useState } from "react";

// Set the date later, e.g. "2027-02-15T14:00:00+03:00" (Addis Ababa time)
const date: string = "";

export default function Countdown({ am }: { am: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!date || now === null) return null;
  const s = Math.floor((new Date(date).getTime() - now) / 1000);
  if (!(s > 0)) return null;
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24,
    m = Math.floor(s / 60) % 60, sec = s % 60;
  return (
    <p className="bg-ink p-2 text-center text-sm font-semibold text-accent">
      {am ? `ጉባኤው ሊጀምር ${d} ቀን ${h} ሰዓት ${m} ደቂቃ ${sec} ሰከንድ ቀርቷል`
        : `Conference starts in ${d}d ${h}h ${m}m ${sec}s`}
    </p>
  );
}
