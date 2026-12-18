import {put} from "@vercel/blob";

// Saves a proposal signature to the site's own storage FIRST, so a signature
// is never lost because an email failed. Email is a best-effort extra after.
const TO = process.env.CONTACT_TO ?? "marcoscuellar@elipangroup.com";
const FROM = process.env.CONTACT_FROM ?? "CUEPA <onboarding@resend.dev>";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function POST(req: Request) {
  let b: {name?: string; email?: string; subject?: string; note?: string};
  try { b = await req.json(); } catch { return Response.json({error: "Malformed request."}, {status: 400}); }
  const name = (b.name ?? "").trim().slice(0, 200);
  const email = (b.email ?? "").trim().slice(0, 320);
  const subject = (b.subject ?? "Signed proposal").trim().slice(0, 200);
  const note = (b.note ?? "").trim().slice(0, 10000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !note) return Response.json({error: "Please fill in every field."}, {status: 400});

  const at = new Date().toISOString();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "signer";
  const text = `${subject}\n\n${note}\n\nSubmitted from: ${req.headers.get("x-forwarded-for") ?? "unknown"}\nReceived (UTC): ${at}\n`;
  try {
    await put(`cirques-signatures/${at.slice(0, 19).replace(/:/g, "-")}_${slug}.txt`, text, {
      access: "public", addRandomSuffix: true, contentType: "text/plain; charset=utf-8",
    });
  } catch (e) {
    console.error("Cirques sign: could not save signature", e);
    return Response.json({error: "We couldn't save your signature just now."}, {status: 502});
  }

  // Best effort: never fails the signature.
  let emailed = false;
  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      const html = `<pre style="font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap">${esc(text)}</pre>`;
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {Authorization: `Bearer ${key}`, "Content-Type": "application/json"},
        body: JSON.stringify({from: FROM, to: [TO], reply_to: email, subject, html}),
      });
      emailed = r.ok;
      if (!r.ok) console.error("Cirques sign: saved, email not sent", r.status);
    } catch { /* saved already */ }
  }
  return Response.json({ok: true, saved: true, emailed});
}
