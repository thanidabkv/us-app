// Calendar relay for the Us app (Cloudflare Worker).
// Browsers can't read an iCloud calendar link directly, so this Worker fetches it and passes it on.
// Secrets (set in Cloudflare, never in this repo):
//   ICS_URL  the iPhone "Public Calendar" share link (webcal://... is fine)
//   US_KEY   a password; the app sends it in the X-Us-Key header (saved in the app's Settings)
const SITES = ['https://thanidabkv.github.io'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const ok = SITES.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : SITES[0],
      'Access-Control-Allow-Headers': 'X-Us-Key',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      Vary: 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });
    if (!env.US_KEY || req.headers.get('X-Us-Key') !== env.US_KEY) return new Response('Wrong password', { status: 403, headers: cors });
    const url = String(env.ICS_URL || '').trim().replace(/^webcal:/i, 'https:');
    if (!/^https:\/\/[a-z0-9-]+\.icloud\.com\//i.test(url)) return new Response('Calendar link is not set', { status: 500, headers: cors });
    const r = await fetch(url, { cf: { cacheTtl: 300 } });
    if (!r.ok) return new Response(`iCloud answered ${r.status}`, { status: 502, headers: cors });
    return new Response(await r.text(), { headers: { ...cors, 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
  },
};
