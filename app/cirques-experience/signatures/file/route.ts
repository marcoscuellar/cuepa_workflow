import {list} from "@vercel/blob";

// Password-protected by proxy.ts. Streams one saved signature (view or download).
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const p = u.searchParams.get("p") ?? "";
  if (!p.startsWith("cirques-signatures/")) return new Response("Not found", {status: 404});
  const {blobs} = await list({prefix: p, limit: 1});
  const hit = blobs.find(b => b.pathname === p);
  if (!hit) return new Response("Not found", {status: 404});
  const text = await fetch(hit.url, {cache: "no-store"}).then(r => r.text());
  const name = p.split("/").pop() ?? "signature.txt";
  return new Response(text, {headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "private, no-store",
    ...(u.searchParams.get("dl") ? {"Content-Disposition": `attachment; filename="${name}"`} : {}),
  }});
}
