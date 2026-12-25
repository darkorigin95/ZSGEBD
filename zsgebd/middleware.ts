import { NextRequest, NextResponse } from "next/server";
import { isLocale } from "./lib/i18n";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (isLocale(first)) {
    const res = NextResponse.next();
    res.cookies.set("locale", first, { maxAge: 31536000, path: "/" });
    return res;
  }
  const saved = req.cookies.get("locale")?.value ?? "";
  const url = req.nextUrl.clone();
  url.pathname = `/${isLocale(saved) ? saved : "en"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
