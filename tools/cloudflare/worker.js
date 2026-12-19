/* © 2026 Stoffknacker. Cloudflare Worker for stoffknacker.com.
   /sk-sicherung/ : "Jahres-Sicherung" of the learning status. The browser sends a compressed snapshot; the Worker
   returns it straight back as first-party HttpOnly cookies (Path=/sk-sicherung/, 365 days). Cookies set in an HTTP
   response are not subject to Safari's 7-day limit for script-written storage. Nothing is stored or logged on the server.
   Every other request is served from the static site (ASSETS binding). */
const PATH = "/sk-sicherung/", N = 8, CHUNK = 3800, MAX = N * CHUNK, AGE = 31536000;
const OK = /^[A-Za-z0-9_-]*$/;
/* pages removed for good (r266): 410 tells search engines to drop them */
const GONE = /^\/(sprachen\/pruefungen\/toefl-ibt|lernqualitaet\/audit\/sprachen-pruefungen-toefl-ibt)(\/|$)/;
function gone() { return new Response('<!doctype html><html lang="de"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Seite entfernt | Stoffknacker</title><p>Diese Seite gibt es nicht mehr. <a href="/sprachen/pruefungen/">Zu den Sprachzertifikaten</a></p></html>', { status: 410, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=86400" } }); }
function parts(cookie) {
  const m = {}; (cookie || "").split(/;\s*/).forEach(p => { const i = p.indexOf("="); if (i > 0) m[p.slice(0, i)] = p.slice(i + 1); });
  let s = ""; for (let i = 0; i < N; i++) { const v = m["skb" + i]; if (v == null) break; s += v; } return s;
}
function set(h, i, v, age) { h.append("Set-Cookie", "skb" + i + "=" + v + "; Path=" + PATH + "; Max-Age=" + age + "; HttpOnly; Secure; SameSite=Strict"); }
function reply(body, status, extra) {
  const h = new Headers({ "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" });
  if (extra) extra(h); return new Response(status === 204 ? null : body, { status, headers: h });
}
export async function sicherung(request) {
  const u = new URL(request.url);
  if (u.pathname !== PATH) return reply("", 404);
  const origin = request.headers.get("Origin");
  if (request.method !== "GET" && request.method !== "HEAD" && origin && origin !== u.origin) return reply("", 403);
  if (request.method === "GET" || request.method === "HEAD") { const s = parts(request.headers.get("Cookie")); return reply(request.method === "HEAD" ? null : s, s ? 200 : 204); }
  if (request.method === "DELETE") return reply("", 204, h => { for (let i = 0; i < N; i++) set(h, i, "", 0); });
  if (request.method === "POST") {
    const len = +(request.headers.get("Content-Length") || 0); if (len > MAX + 64) return reply("too large", 413);
    const s = (await request.text()).trim();
    if (!s || s.length > MAX || !OK.test(s)) return reply("invalid", 400);
    const k = Math.ceil(s.length / CHUNK);
    return reply("ok", 200, h => { for (let i = 0; i < N; i++) { if (i < k) set(h, i, s.slice(i * CHUNK, (i + 1) * CHUNK), AGE); else set(h, i, "", 0); } });
  }
  return reply("", 405, h => h.set("Allow", "GET, HEAD, POST, DELETE"));
}
export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (GONE.test(u.pathname)) return gone();
    if (u.pathname === PATH || u.pathname === PATH.slice(0, -1)) return sicherung(request);
    return env.ASSETS.fetch(request);
  }
};
