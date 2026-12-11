// velvet-live: "Listening now" for Radio Velvet (app and Radio page), on Cloudflare's free plan.
// Each listener's phone/browser says which station it is playing (an anonymous id + station, nothing else)
// at most every 8 minutes; the counts are one small answer for everyone, cached for a minute, so the cost
// doesn't grow with the square of listeners the way the Firestore query did (11 Dec 2026).
//
// Needs one D1 database bound as DB (setup in worker/README.md). The table is created on first use.
//   POST /beat {id, key}   this listener is playing <collection:station> now
//   POST /stop {id}        this listener stopped
//   GET  /counts           {"counts": {"malayalam:kj-yesudas-hits": 3, ...}, "at": <ms>} for the last 10 minutes

const WINDOW_MS = 10 * 60 * 1000;
const ID = /^[A-Za-z0-9_-]{6,64}$/;
const KEY = /^[a-z0-9-]+:[^/~\s]{1,200}$/;
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type",
};
let ready = false;

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...CORS, ...extra } });

async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS live (id TEXT PRIMARY KEY, k TEXT NOT NULL, ts INTEGER NOT NULL)"),
    db.prepare("CREATE INDEX IF NOT EXISTS live_ts ON live (ts)"),
  ]);
  ready = true;
}

async function body(req) {
  if (+(req.headers.get("content-length") || 0) > 1000) return null;
  try { return await req.json(); } catch { return null; }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (!env.DB) return json({ error: "no database bound as DB" }, 500);
    await setup(env.DB);
    const now = Date.now();

    if (url.pathname === "/beat" && req.method === "POST") {
      const b = await body(req);
      if (!b || !ID.test(b.id || "") || !KEY.test(b.key || "")) return json({ error: "bad request" }, 400);
      await env.DB.prepare("INSERT INTO live (id, k, ts) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET k = ?2, ts = ?3")
        .bind(b.id, b.key, now).run();
      if (Math.random() < 0.02) ctx.waitUntil(env.DB.prepare("DELETE FROM live WHERE ts < ?1").bind(now - WINDOW_MS).run());
      return json({ ok: true });
    }

    if (url.pathname === "/stop" && req.method === "POST") {
      const b = await body(req);
      if (!b || !ID.test(b.id || "")) return json({ error: "bad request" }, 400);
      await env.DB.prepare("DELETE FROM live WHERE id = ?1").bind(b.id).run();
      return json({ ok: true });
    }

    if (url.pathname === "/counts" && req.method === "GET") {
      const cache = caches.default, ck = new Request("https://velvet-live/counts");
      const hit = await cache.match(ck);
      if (hit) return new Response(hit.body, hit);
      const { results } = await env.DB.prepare("SELECT k, COUNT(*) AS n FROM live WHERE ts > ?1 GROUP BY k")
        .bind(now - WINDOW_MS).all();
      const counts = {};
      for (const r of results || []) counts[r.k] = r.n;
      const res = json({ counts, at: now }, 200, { "cache-control": "public, max-age=60" });
      ctx.waitUntil(cache.put(ck, res.clone()));
      return res;
    }

    return json({ error: "not found" }, 404);
  },
};
