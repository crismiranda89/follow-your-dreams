// A tap on a thing gives it its next colour: the cupboards of the kitchen and the stone around the pool. (Furniture does the same in grab.js.) Used by grab.js as one of its extra things: look() says whether a ray meets one.
import * as THREE from '../lib/three.module.min.js';
const ray = new THREE.Raycaster(), DO = { in_lacquer: 'kitchen', wall_ystone: 'stone' };
export function makeColours({ home, tap }) {
  const see = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }, real = o => o.isMesh && o.userData.src !== undefined && o.userData.kind !== 'glass' && o.userData.kind !== 'water' && !o.userData.ink; let held = null;
  const first = (L, o, d, far) => { ray.set(o, d); ray.near = 0; ray.far = far; let t = far; for (const m of L) { const h = []; m.raycast(ray, h); for (const q of h) if (q.distance < t) t = q.distance; } return t; };
  return { near: null, look(o, d) {
    const key = [o.x, o.y, o.z, d.x, d.y, d.z].map(v => v.toFixed(3)).join(); if (held?.key === key) return held.q; held = { key, q: null }; let best = null; const all = []; home.traverse(m => { if (real(m) && see(m)) all.push(m); });
    for (const [src, name] of Object.entries(DO)) { const mine = all.filter(m => m.userData.src === src); if (!mine.length) continue; const far = name === 'stone' ? 45 : 12, t = first(mine, o, d, far); if (t < far && (!best || t < best.t)) best = { t, name }; }
    if (best && first(all.filter(m => !DO[m.userData.src]), o, d, best.t - .03) < best.t - .03) best = null; return held.q = best; }, click(q) { held = null; tap(q.name); } };
}
