// Loads map shapes (world countries or US states) the first time they're needed.
// Uses free public map data from the jsDelivr CDN, so it needs internet the first time.
const cache = {};

export async function loadMap(kind) {
  if (cache[kind]) return cache[kind];
  const [d3, topo] = await Promise.all([
    import('https://cdn.jsdelivr.net/npm/d3-geo@3/+esm'),
    import('https://cdn.jsdelivr.net/npm/topojson-client@3/+esm'),
  ]);

  if (kind === 'world') {
    const data = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then((r) => r.json());
    const fc = topo.feature(data, data.objects.countries);
    fc.features = fc.features.filter((f) => f.properties.name !== 'Antarctica');
    const W = 960, H = 480;
    const path = d3.geoPath(d3.geoNaturalEarth1().fitSize([W, H], fc));
    cache[kind] = { w: W, h: H, shapes: fc.features.map((f) => ({ name: f.properties.name, d: path(f) })).filter((s) => s.d) };
  } else {
    // Already projected to a 975×610 canvas (Alaska & Hawaii moved below)
    const data = await fetch('https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json').then((r) => r.json());
    const fc = topo.feature(data, data.objects.states);
    const path = d3.geoPath();
    cache[kind] = { w: 975, h: 610, shapes: fc.features.map((f) => ({ name: f.properties.name, d: path(f) })).filter((s) => s.d) };
  }
  cache[kind].shapes.sort((a, b) => a.name.localeCompare(b.name));
  return cache[kind];
}
