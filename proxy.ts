import {NextResponse, type NextRequest} from "next/server";
import {CX_COOKIE, cxToken} from "./lib/cirquesAccess";

/* Cirques Experience pages are client-only. Anyone without the access cookie
   sees the password page instead. The password lives in the CIRQUES_PASSWORD
   environment variable in Vercel; if it isn't set, the pages stay locked. */

/* The website proposal, the website audit and the old audit-review link are
   open without the password (client asked, Dec 17 2026), so Christian can read
   them from the link alone. They stay noindex. Everything else here stays locked. */
const OPEN_PATHS = [
  "/cirques-experience/proposal",
  "/cirques-experience/website-audit",
  "/cirques-experience/audit-review",
  "/cirques-experience/signatures", // open, no password (Marcos asked, Dec 18 2026)
];
const isOpen = (path: string) =>
  OPEN_PATHS.some(p => path === p || path === p + "/" || path.startsWith(p + "/"));

export async function proxy(req: NextRequest) {
  if (isOpen(req.nextUrl.pathname)) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  const pw = process.env.CIRQUES_PASSWORD;
  const got = req.cookies.get(CX_COOKIE)?.value;
  if (pw && got && got === (await cxToken(pw))) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = "/cirques-access";
  url.searchParams.set("next", req.nextUrl.pathname);
  const res = NextResponse.rewrite(url);
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = {matcher: ["/cirques-experience", "/cirques-experience/:path*"]};
