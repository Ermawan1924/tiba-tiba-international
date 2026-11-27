const U = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const T = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const K = "tti-v2-draft";
const mem = (globalThis.__tti ||= {});
export const dynamic = "force-dynamic";

async function load() {
  if (!U) return mem.s ?? null;
  const r = await fetch(U, { method: "POST", headers: { Authorization: `Bearer ${T}` }, body: JSON.stringify(["GET", K]), cache: "no-store" });
  const { result } = await r.json();
  return result ? JSON.parse(result) : null;
}
async function save(s) {
  if (!U) { mem.s = s; return; }
  await fetch(U, { method: "POST", headers: { Authorization: `Bearer ${T}` }, body: JSON.stringify(["SET", K, JSON.stringify(s)]) });
}
export async function GET() {
  return Response.json({ state: await load() });
}
export async function POST(req) {
  if (!process.env.ADMIN_KEY || req.headers.get("x-admin-key") !== process.env.ADMIN_KEY)
    return new Response("Unauthorized", { status: 401 });
  const { state } = await req.json();
  await save(state);
  return Response.json({ ok: true });
}
