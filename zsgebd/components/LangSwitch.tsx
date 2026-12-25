"use client";
import { usePathname } from "next/navigation";
export default function LangSwitch({ to, label }: { to: string; label: string }) {
  const rest = usePathname().split("/").slice(2).join("/");
  return <a href={`/${to}${rest ? "/" + rest : ""}`} lang={to} className="font-semibold underline">{label}</a>;
}
