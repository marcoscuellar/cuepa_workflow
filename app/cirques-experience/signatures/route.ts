import {list} from "@vercel/blob";

// Open (no password) per Marcos, Dec 18 2026. noindex. Lists every saved signature.
export const dynamic = "force-dynamic";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET() {
  const {blobs} = await list({prefix: "cirques-signatures/", limit: 1000});
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
  const rows = blobs.map(x => {
    const n = x.pathname.replace("cirques-signatures/", "");
    const when = new Date(x.uploadedAt).toLocaleString("en-US", {dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago"});
    return `<li><b>${esc(when)}</b> · ${esc(n)} · <a href="/cirques-experience/signatures/file?p=${encodeURIComponent(x.pathname)}">View</a> · <a href="/cirques-experience/signatures/file?p=${encodeURIComponent(x.pathname)}&dl=1">Download</a></li>`;
  }).join("");
  const html = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Cirques · Signed proposals</title>
<body style="font:16px/1.5 Inter,system-ui,sans-serif;max-width:760px;margin:48px auto;padding:0 20px;color:#080B0F">
<h1 style="font-size:40px;letter-spacing:-.04em;margin:0 0 8px">Signed proposals.</h1>
<p style="color:#5E6670;margin:0 0 24px">Every signature from the Cirques Experience proposal page, newest first.</p>
${blobs.length ? `<ul style="padding-left:18px;display:grid;gap:10px">${rows}</ul>` : `<p>No signatures yet.</p>`}</body>`;
  return new Response(html, {headers: {"Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store"}});
}
