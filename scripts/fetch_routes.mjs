/**
 * Fetches real road geometries from the public OSRM API (OpenStreetMap routing)
 * and writes them to src/data/real_routes.json
 *
 * Usage: node scripts/fetch_routes.mjs
 */

import { writeFileSync } from 'fs';

const OSRM = 'https://router.project-osrm.org/route/v1/driving';

// 1.5 s between requests to be polite to the free public server
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchRoute(id, label, from, to) {
  const url = `${OSRM}/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.[0]) throw new Error(`OSRM code=${data.code}`);
    const coords = data.routes[0].geometry.coordinates; // [[lng,lat], ...]
    console.log(`  ✓ ${id} ${label}  ${coords.length} pts`);
    return { id, label, from, to, path: coords };
  } catch (e) {
    console.warn(`  ✗ ${id} ${label}  ${e.message} — keeping straight line`);
    return { id, label, from, to, path: [from, to] };
  }
}

// ── TOP CORRIDORS (currently ArcLayer — need real road paths) ────────────────
const CORRIDORS = [
  { id: 'c1', label: 'SJO → Arenal',      from: [-84.21,9.99],  to: [-84.70,10.46], delay: 1.2, passengers: 840 },
  { id: 'c2', label: 'SJO → M.Antonio',   from: [-84.21,9.99],  to: [-84.14,9.39],  delay: 1.5, passengers: 620 },
  { id: 'c3', label: 'LIR → Tamarindo',   from: [-85.54,10.59], to: [-85.84,10.30], delay: 1.7, passengers: 480 },
  { id: 'c4', label: 'SJO → Jacó',        from: [-84.21,9.99],  to: [-84.63,9.62],  delay: 2.8, passengers: 520 },
  { id: 'c5', label: 'SJO → Monteverde',  from: [-84.21,9.99],  to: [-84.82,10.30], delay: 1.1, passengers: 490 },
  { id: 'c6', label: 'LIR → Arenal',      from: [-85.54,10.59], to: [-84.70,10.46], delay: 1.2, passengers: 360 },
  { id: 'c7', label: 'SJO → Limón',       from: [-84.21,9.99],  to: [-83.03,9.99],  delay: 1.4, passengers: 290 },
  { id: 'c8', label: 'SJO → Puntarenas',  from: [-84.21,9.99],  to: [-84.83,9.97],  delay: 1.1, passengers: 380 },
];

// ── ROAD SEGMENTS (from sharedData — fetch full road path between endpoints) ─
const SEGMENTS = [
  { id: 'r1',  name: 'Route 27 (SJO – Jacó)',              from: [-84.08,9.93],  to: [-84.63,9.62],  congestion: 0.72 },
  { id: 'r2',  name: 'Route 1 Pan-Am North',               from: [-84.08,9.93],  to: [-85.43,10.00], congestion: 0.45 },
  { id: 'r3',  name: 'Route 32 (SJO – Limón)',             from: [-84.08,9.93],  to: [-83.03,9.99],  congestion: 0.88 },
  { id: 'r4',  name: 'Route 34 (Pacific Coast S)',         from: [-84.63,9.62],  to: [-83.80,8.80],  congestion: 0.30 },
  { id: 'r5',  name: 'Route 1 Pan-Am South',               from: [-84.08,9.93],  to: [-83.18,8.63],  congestion: 0.38 },
  { id: 'r6',  name: 'Route 2 Cerro de la Muerte',        from: [-83.92,9.86],  to: [-83.50,9.10],  congestion: 0.25 },
  { id: 'r7',  name: 'Route 21 Liberia – Nicoya',         from: [-85.43,10.00], to: [-85.30,9.85],  congestion: 0.35 },
  { id: 'r8',  name: 'Route 18 (SJO – Arenal)',           from: [-84.08,9.93],  to: [-84.70,10.46], congestion: 0.55 },
  { id: 'r9',  name: 'Route 1N Liberia – Nicaragua',      from: [-85.43,10.00], to: [-85.73,11.00], congestion: 0.20 },
  { id: 'r10', name: 'Route SJO – Ciu. Quesada',          from: [-84.08,9.93],  to: [-84.43,10.33], congestion: 0.48 },
  { id: 'r11', name: 'Route 4 Quesada – Sarapiquí',       from: [-84.43,10.33], to: [-83.97,10.45], congestion: 0.32 },
  { id: 'r12', name: 'Sarapiquí – Tortuguero',            from: [-83.97,10.45], to: [-83.51,10.54], congestion: 0.22 },
  { id: 'r13', name: 'Route 16 Quesada – Upala',          from: [-84.43,10.33], to: [-85.02,10.89], congestion: 0.18 },
  { id: 'r15', name: 'Route 36 Limón – Caribbean',        from: [-83.03,9.99],  to: [-82.83,9.73],  congestion: 0.30 },
  { id: 'r16', name: 'Route 160 Caribbean South',         from: [-83.03,9.99],  to: [-82.76,9.66],  congestion: 0.35 },
  { id: 'r17', name: 'Route 10 Cartago – Turrialba',      from: [-83.92,9.86],  to: [-83.47,9.90],  congestion: 0.42 },
  { id: 'r18', name: 'Liberia – Tamarindo',               from: [-85.43,10.00], to: [-85.84,10.30], congestion: 0.40 },
  { id: 'r19', name: 'Liberia – Playa Flamingo',          from: [-85.43,10.00], to: [-85.78,10.44], congestion: 0.32 },
  { id: 'r20', name: 'Santa Cruz – Sámara/Nosara',        from: [-85.58,10.27], to: [-85.65,9.98],  congestion: 0.28 },
  { id: 'r21', name: 'Liberia – Santa Cruz',              from: [-85.43,10.00], to: [-85.58,10.27], congestion: 0.30 },
  { id: 'r22', name: 'Cañas – Arenal',                    from: [-85.07,10.40], to: [-84.70,10.46], congestion: 0.30 },
  { id: 'r23', name: 'Route 243 Puntarenas – Monteverde', from: [-84.83,9.97],  to: [-84.82,10.30], congestion: 0.55 },
  { id: 'r24', name: 'Jacó – Puntarenas',                 from: [-84.63,9.62],  to: [-84.83,9.97],  congestion: 0.45 },
  { id: 'r25', name: 'Puntarenas – Nicoya road',          from: [-84.83,9.97],  to: [-85.45,10.15], congestion: 0.35 },
  { id: 'r26', name: 'Quepos – Dominical – Uvita',        from: [-84.14,9.39],  to: [-83.73,9.13],  congestion: 0.28 },
  { id: 'r27', name: 'Route 8 SJO – Palmar Sur',         from: [-84.08,9.93],  to: [-83.47,8.95],  congestion: 0.22 },
  { id: 'r28', name: 'Palmar Sur – Golfito',              from: [-83.47,8.95],  to: [-83.18,8.63],  congestion: 0.15 },
  { id: 'r29', name: 'Route 237 to San Vito',             from: [-83.47,8.95],  to: [-82.98,8.82],  congestion: 0.18 },
  { id: 'r30', name: 'Cartago – SJO ring',                from: [-83.92,9.86],  to: [-84.08,9.93],  congestion: 0.80 },
];

async function main() {
  console.log('Fetching corridor routes from OSRM...');
  const corridors = [];
  for (const c of CORRIDORS) {
    const result = await fetchRoute(c.id, c.label, c.from, c.to);
    corridors.push({ ...c, path: result.path });
    await sleep(1200);
  }

  console.log('\nFetching road segment routes from OSRM...');
  const segments = [];
  for (const s of SEGMENTS) {
    const result = await fetchRoute(s.id, s.name, s.from, s.to);
    segments.push({ ...s, path: result.path });
    await sleep(1200);
  }

  const output = { corridors, segments };
  writeFileSync('src/data/real_routes.json', JSON.stringify(output, null, 2));
  console.log('\n✅  Written to src/data/real_routes.json');
}

main().catch(e => { console.error(e); process.exit(1); });
