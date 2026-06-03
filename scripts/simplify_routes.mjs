/**
 * Reads real_routes.json and simplifies all polylines using
 * Ramer-Douglas-Peucker, then writes real_routes_simplified.json.
 * Tolerance ~0.0008 deg ≈ 80m — fine for city-scale map visualization.
 */
import { readFileSync, writeFileSync } from 'fs';

function perpendicularDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  if (dx === 0 && dy === 0) {
    return Math.hypot(p[0] - a[0], p[1] - a[1]);
  }
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const tc = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + tc * dx), p[1] - (a[1] + tc * dy));
}

function rdp(points, tol) {
  if (points.length <= 2) return points;
  let maxDist = 0, idx = 0;
  const first = points[0], last = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDist(points[i], first, last);
    if (d > maxDist) { maxDist = d; idx = i; }
  }
  if (maxDist > tol) {
    const l = rdp(points.slice(0, idx + 1), tol);
    const r = rdp(points.slice(idx), tol);
    return [...l.slice(0, -1), ...r];
  }
  return [first, last];
}

const TOL = 0.0006; // ~60 m
const raw = JSON.parse(readFileSync('src/data/real_routes.json', 'utf8'));

let origPts = 0, simplPts = 0;

function simplify(arr) {
  return arr.map(route => {
    origPts += route.path.length;
    const s = rdp(route.path, TOL);
    simplPts += s.length;
    return { ...route, path: s };
  });
}

const out = {
  corridors: simplify(raw.corridors),
  segments:  simplify(raw.segments),
};

writeFileSync('src/data/real_routes.json', JSON.stringify(out));
const size = (JSON.stringify(out).length / 1024).toFixed(1);
console.log(`Points: ${origPts} → ${simplPts} (${(simplPts/origPts*100).toFixed(1)}%)`);
console.log(`Size: ${size} KB`);
console.log('✅  Written src/data/real_routes.json');
