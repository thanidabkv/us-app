// Date gacha: neighbourhoods, travel times and the picker. No map service: straight-line distance x 1.4.
// Idea from "Date Gacha" by vivian (playwithvivian.com).

export const CITIES = {
  syr: { name: 'Syracuse', lat: 43.0481, lng: -76.1474 },
  nyc: { name: 'New York', lat: 40.7549, lng: -73.984 },
};

export const AREAS = [
  ['University Hill', 'syr', 43.0377, -76.1336], ['Downtown Syracuse', 'syr', 43.0481, -76.1474], ['Armory Square', 'syr', 43.0476, -76.1536],
  ['Westcott', 'syr', 43.0405, -76.1175], ['Eastwood', 'syr', 43.0628, -76.105], ['Little Italy', 'syr', 43.059, -76.15],
  ['Tipperary Hill', 'syr', 43.049, -76.181], ['Destiny USA', 'syr', 43.0683, -76.1716], ['Strathmore', 'syr', 43.021, -76.159],
  ['DeWitt', 'syr', 43.0434, -76.07], ['Liverpool', 'syr', 43.1062, -76.2177], ['Green Lakes', 'syr', 43.0567, -75.9677],
  ['Skaneateles', 'syr', 42.947, -76.4291], ['Ithaca', 'syr', 42.444, -76.5019],
  ['Midtown', 'nyc', 40.7549, -73.984], ['East Village', 'nyc', 40.7265, -73.9815], ['SoHo', 'nyc', 40.7233, -74.003],
  ['Chinatown', 'nyc', 40.7158, -73.997], ['West Village', 'nyc', 40.7358, -74.0036], ['Lower East Side', 'nyc', 40.715, -73.9843],
  ['Chelsea', 'nyc', 40.7465, -74.0014], ['Financial District', 'nyc', 40.7075, -74.0113], ['Upper West Side', 'nyc', 40.787, -73.9754],
  ['Upper East Side', 'nyc', 40.7736, -73.9566], ['Central Park', 'nyc', 40.7829, -73.9654], ['Harlem', 'nyc', 40.8116, -73.9465],
  ['Williamsburg', 'nyc', 40.7081, -73.9571], ['DUMBO', 'nyc', 40.7033, -73.9881], ['Long Island City', 'nyc', 40.7447, -73.9485],
  ['Flushing', 'nyc', 40.7675, -73.8331],
].map(([name, city, lat, lng]) => ({ name, city, lat, lng }));
export const areaOf = (name) => AREAS.find((a) => a.name === name);

const km = (a, b) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

// minutes from one area to another; car or transit (walk if it's close and there's no car)
export function travel(from, to, car, walkOnly = false) {
  if (!from || !to) return { min: 0, mode: '' };
  const d = km(from, to) * 1.4;
  if (d < 0.3) return { min: 3, mode: 'walk' };
  if (walkOnly) return { min: Math.round((d / 4.5) * 60), mode: 'walk' };
  if (car) return { min: Math.round((d / (d > 40 ? 90 : 35)) * 60) + 3, mode: 'car' };
  const walk = Math.round((d / 4.5) * 60);
  if (walk <= 25) return { min: walk, mode: 'walk' };
  if (from.city !== to.city) return { min: Math.round((d / 80) * 60) + 30, mode: 'bus' };
  return { min: Math.round((d / 20) * 60) + 10, mode: from.city === 'nyc' ? 'subway' : 'bus' };
}

export const FAR = {
  car: [['15', 'Under 15 min'], ['30', 'Under 30 min'], ['60', 'Under an hour'], ['999', 'Road trip']],
  foot: [['20', 'Walking'], ['25', 'Under 20 min by train or bus'], ['45', 'Under 40 min by train or bus']],
};
const COST_RANK = { free: 0, $: 1, $$: 2, $$$: 3 };

// q = { area, vibe, cost, far, car, recent: [ids], rainy }
export function pickIdea(items, q, now = Date.now()) {
  const from = areaOf(q.area);
  const base = items.filter((x) => !x.done && !(x.hiddenUntil > now));
  const fits = (x, far, cost, vibe) => {
    if (vibe && vibe !== 'any' && x.type && x.type !== vibe) return false;
    if (cost && cost !== 'any' && (x.cost || 'free') !== cost) return false;
    if (cost === 'any' && x.cost === '$$$' && Math.random() < 0.7) return false;
    const a = areaOf(x.area);
    if (a && from && travel(from, a, q.car, !q.car && far === '20').min > +far) return false;
    return true;
  };
  const tries = [
    [q.far, q.cost, q.vibe, ''],
    [String(+q.far * 2), q.cost, q.vibe, 'A bit further than you said'],
    [String(+q.far * 2), bump(q.cost), q.vibe, 'A bit further, and a little more money'],
    ['999', 'any', q.vibe, 'Any distance or price'],
    ['999', 'any', 'any', 'Nothing matched, so here’s anything'],
  ];
  for (const [far, cost, vibe, loosened] of tries) {
    let pool = base.filter((x) => fits(x, far, cost, vibe));
    if (!pool.length) continue;
    const fresh = pool.filter((x) => !q.recent.includes(x.id));
    if (fresh.length) pool = fresh;
    const weighted = pool.flatMap((x) => {
      let w = 2;
      if (q.rainy && x.type === 'outdoor') w = 1;
      if (x.by) w += 1; // ones we added ourselves come up a bit more
      return Array(w).fill(x);
    });
    return { item: weighted[Math.floor(Math.random() * weighted.length)], loosened };
  }
  return { item: null, loosened: '' };
}
const bump = (c) => (c === 'any' || !c ? 'any' : Object.keys(COST_RANK)[Math.min(3, COST_RANK[c] + 1)]);

export const mapsLink = (x) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([x.text, x.area, CITIES[areaOf(x.area)?.city]?.name].filter(Boolean).join(', '))}`;

// free forecast for right now (Open-Meteo, no key); cached for an hour
const wx = {};
export async function weather(city) {
  const c = CITIES[city];
  if (!c) return null;
  if (wx[city] && Date.now() - wx[city].at < 3600e3) return wx[city].v;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lng}&current=temperature_2m&hourly=precipitation_probability&forecast_hours=4&temperature_unit=fahrenheit`);
    const j = await r.json();
    const v = { temp: Math.round(j.current.temperature_2m), rainy: Math.max(...(j.hourly?.precipitation_probability || [0])) >= 50 };
    wx[city] = { at: Date.now(), v };
    return v;
  } catch { return null; }
}
