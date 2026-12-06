// Japan & Korea reisapp — gedeelde wensenlijst (Cloudflare Pages Function)
// Benodigd in Cloudflare: KV-binding "WENSEN" en een geheime variabele "WENS_CODE".
const KEY = 'wensen';
const PARTS = ['', 'o', 'm', 'a'];
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

async function load(env) {
  const v = await env.WENSEN.get(KEY);
  try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch { return []; }
}

async function handleGet({ env }) {
  if (!env.WENSEN) return json({ error: 'opslag niet gekoppeld', wensen: [] }, 503);
  return json({ wensen: await load(env) });
}

async function handlePost({ request, env }) {
  if (!env.WENSEN || !env.WENS_CODE) return json({ error: 'opslag niet gekoppeld' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'ongeldig verzoek' }, 400); }
  if (!body || typeof body !== 'object') return json({ error: 'ongeldig verzoek' }, 400);
  if (String(body.code || '') !== String(env.WENS_CODE)) return json({ error: 'code onjuist' }, 401);
  let list = await load(env);
  if (body.action === 'add') {
    const w = body.wens || {};
    const t = clean(w.t, 200);
    const loc = clean(w.loc, 30);
    if (!t || !/^[a-z]+$/.test(loc)) return json({ error: 'wens of stad ontbreekt' }, 400);
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(w.day || '')) ? String(w.day) : '';
    const part = PARTS.includes(w.part) ? w.part : '';
    if (list.length >= 300) return json({ error: 'maximaal 300 wensen' }, 400);
    list.push({ id: crypto.randomUUID(), loc, t, day, part, by: clean(w.by, 30), at: new Date().toISOString() });
  } else if (body.action === 'delete') {
    const id = String(body.id || '');
    list = list.filter(x => x.id !== id);
  } else {
    return json({ error: 'onbekende actie' }, 400);
  }
  await env.WENSEN.put(KEY, JSON.stringify(list));
  return json({ wensen: list });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/wensen') {
      if (request.method === 'GET') return handleGet({ env });
      if (request.method === 'POST') return handlePost({ request, env });
      return json({ error: 'methode niet toegestaan' }, 405);
    }
    return env.ASSETS.fetch(request);
  }
};
