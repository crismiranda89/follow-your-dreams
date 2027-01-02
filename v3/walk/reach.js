// Where a person can get on foot: from the places of the map over the floor of the walk, with all doors open and without the furniture that can be moved. The inside of a wardrobe and of a thick wall is floor too in the grid of the bake, and dark: nobody gets there.
// Used by top.js for "Walk here". Done once, a little at a time: make(ms) gives true when it is ready.
export function makeReach(walk, places) {
  const { x0, z0, s, nx, nz } = walk.J, on = new Uint8Array(nx * nz), L = [], X = i => x0 + (i + .5) * s, Z = j => z0 + (j + .5) * s, cell = (x, z) => { const i = Math.floor((x - x0) / s), j = Math.floor((z - z0) / s); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  // the floor of a cell a person fits on, or null. y: where he comes from. WIDE: with a little to spare, a gap of 4 cm (into the shower) is no way anybody finds back
  const WIDE = [[0, 0], [-.04, 0], [.04, 0], [0, -.04], [0, .04]];
  const fit = (i, j, y) => { const f = walk.floor(X(i), Z(j)); return f === null || y !== null && Math.abs(f - y) > .42 || WIDE.some(([a, b]) => walk.hits(X(i) + a, Z(j) + b)) ? null : f; }, R = { done: false, at: (x, z) => { const k = cell(x, z); return k >= 0 && on[k] === 1; } };
  const put = (i, j, y) => { const k = j * nx + i; if (i < 0 || j < 0 || i >= nx || j >= nz || on[k]) return; const f = fit(i, j, y); if (f === null) return; on[k] = 1; L.push(i, j, f); };
  let begun = false; R.make = (ms = 1e9) => { if (R.done) return true; const doors = walk.tests, t = performance.now(); walk.tests = []; if (!begun) { begun = true; for (const p of places) { const k = cell(p.x, p.z); if (k >= 0) put(k % nx, (k - k % nx) / nx, null); } }
    for (let n = 1; L.length; n++) { const y = L.pop(), j = L.pop(), i = L.pop(); put(i + 1, j, y); put(i - 1, j, y); put(i, j + 1, y); put(i, j - 1, y); if (!(n & 255) && performance.now() - t > ms) break; } walk.tests = doors; return R.done = !L.length; };
  // which way to look at x, z: where it is open, as near as it can be to the way he looked (yaw), so nobody lands with his face at a wall
  R.view = (x, z, yaw) => { let b = yaw, m = -1e9; for (let i = -8; i < 8; i++) { const a = yaw + i * Math.PI / 8; let d = .3; for (const e of [-.3, 0, .3]) { let q = .3; while (q < 4 && !walk.solid(x - Math.sin(a + e) * q, z - Math.cos(a + e) * q)) q += .1; d += q / 3; } const v = Math.min(d, 3.4) - Math.abs(i) * .14; if (v > m) { m = v; b = a; } } return Math.atan2(Math.sin(b), Math.cos(b)); };
  return R;
}
