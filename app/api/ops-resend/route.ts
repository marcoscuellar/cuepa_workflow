// TEMPORARY setup route (preview branch only, never merged): lets the site's own
// RESEND_API_KEY add + verify makingcuepa.com in Resend. Guarded by OPS_SETUP_TOKEN.
const DOMAIN = "makingcuepa.com";
const api = (path: string, init: RequestInit = {}) =>
  fetch(`https://api.resend.com${path}`, {
    ...init,
    headers: {Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json"},
  }).then(async r => ({status: r.status, body: await r.json().catch(() => null)}));

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = process.env.OPS_SETUP_TOKEN;
  if (!token || url.searchParams.get("t") !== token) return new Response("Not found", {status: 404});
  const action = url.searchParams.get("a") ?? "status";

  const list = await api("/domains");
  const found = Array.isArray(list.body?.data) ? list.body.data.find((d: {name: string}) => d.name === DOMAIN) : null;

  if (action === "create" && !found) {
    const created = await api("/domains", {method: "POST", body: JSON.stringify({name: DOMAIN})});
    return Response.json({action, created});
  }
  if (!found) return Response.json({action, list});
  if (action === "verify") {
    const v = await api(`/domains/${found.id}/verify`, {method: "POST"});
    const d = await api(`/domains/${found.id}`);
    return Response.json({action, verify: v, domain: d});
  }
  const d = await api(`/domains/${found.id}`);
  return Response.json({action, domain: d});
}
