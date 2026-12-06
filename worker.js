// Japan & Korea reisapp — gedeelde wensenlijst en gewicht per idee (Cloudflare Worker)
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

// Gewicht per idee: { ideeId: { naam: 1|2|3 } }
const SKEY = 'stemmen';
async function loadS(env) {
  const v = await env.WENSEN.get(SKEY);
  try { const o = JSON.parse(v || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; }
}
async function stemGet({ env }) {
  if (!env.WENSEN) return json({ error: 'opslag niet gekoppeld', stemmen: {} }, 503);
  return json({ stemmen: await loadS(env) });
}
async function stemPost({ request, env }) {
  if (!env.WENSEN || !env.WENS_CODE) return json({ error: 'opslag niet gekoppeld' }, 503);
  let b; try { b = await request.json(); } catch { return json({ error: 'ongeldig verzoek' }, 400); }
  if (!b || typeof b !== 'object') return json({ error: 'ongeldig verzoek' }, 400);
  if (String(b.code || '') !== String(env.WENS_CODE)) return json({ error: 'code onjuist' }, 401);
  const id = String(b.id || ''), naam = clean(b.naam, 30), v = Number(b.v);
  if (!/^[a-z0-9-]{1,100}$/.test(id) || !naam || ![0, 1, 2, 3].includes(v)) return json({ error: 'ongeldige stem' }, 400);
  const all = await loadS(env);
  const cur = all[id] && typeof all[id] === 'object' ? all[id] : {};
  if (v === 0) delete cur[naam]; else cur[naam] = v;
  if (Object.keys(cur).length) all[id] = cur; else delete all[id];
  if (Object.keys(all).length > 3000) return json({ error: 'te veel stemmen' }, 400);
  await env.WENSEN.put(SKEY, JSON.stringify(all));
  return json({ stemmen: all });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/wensen') {
      if (request.method === 'GET') return handleGet({ env });
      if (request.method === 'POST') return handlePost({ request, env });
      return json({ error: 'methode niet toegestaan' }, 405);
    }
    if (url.pathname === '/api/stemmen') {
      if (request.method === 'GET') return stemGet({ env });
      if (request.method === 'POST') return stemPost({ request, env });
      return json({ error: 'methode niet toegestaan' }, 405);
    }
    return env.ASSETS.fetch(request);
  }
};
