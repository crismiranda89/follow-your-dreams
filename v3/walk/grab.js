// Furniture you can change. Point the laser at a piece and pull the trigger: a menu opens above it (move, rotate, colour, swap, put back, remove). Squeezing the side button still picks a piece up, both hands turn it.
import * as THREE from '../lib/three.module.min.js';
import { Menu } from './menu.js';
import { foot, plain } from './floor.js';
import { sizesOf, sizeOf, resize } from './sizes.js';
import { dots, dress, dye } from './dye.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), FAR = 7, clamp = THREE.MathUtils.clamp;
export const LOOKS = [{ n: 'As it is', c: [1, 1, 1], dab: '#b98d5a' }, { n: 'Dark wood', c: [.36, .24, .17], dab: '#5a3a26' }, { n: 'Black', c: [.09, .09, .10], dab: '#1c1c1f' }, { n: 'Green', c: [.30, .58, .36], dab: '#4f7f4d' }, { n: 'White', c: [2.1, 2.3, 2.6], dab: '#f0eeea' }];
const CLOTH = [LOOKS[0], { n: 'Sand', c: [1.08, .92, .70], dab: '#c8ab7c' }, { n: 'Dark grey', c: [.30, .31, .33], dab: '#4a4c50' }, { n: 'Green', c: [.46, .66, .46], dab: '#5f7f5c' }, { n: 'Blue', c: [.40, .56, .80], dab: '#4d6b94' }], WOOD = LOOKS.slice(0, 3);
// what can stand in a spot: id = its file (site/data_father/swap_<id>) or 'own'
const CHAIRS = [{ id: 'own', n: 'Leather armchair', i: 'chair' }, { id: 'green', n: 'Green chair', i: 'chair' }, { id: 'lounge', n: 'Lounge chair', i: 'sofa' }, { id: 'arm', n: 'Armchair', i: 'sofa' }], PLANTS = [{ id: 'fern', n: 'Fern', i: 'plant' }, { id: 'table', n: 'Side table', i: 'table' }, { id: 'vase', n: 'Vase', i: 'vase' }];
const of = (i, ...L) => L.map(([id, n]) => ({ id, n, i })), STOOLS = of('stool', ['own', 'Oak stool'], ['stool_a', 'Leather stool'], ['stool_b', 'Walnut stool'], ['stool_c', 'Green stool']), SEATS = of('chair', ['own', 'Dining chair'], ['chair_l', 'Linen chair'], ['green', 'Green chair']), SEAT = .17;      // SEAT: what is left of a chair or stool for a person who squeezes past it (floor.js)
// what stands in the room with them and cannot be changed: the plant, the basket with wood, the pot by the wall. Round, x, z, size
const FIXED = { plant: [.56, -.88, .18], basket: [2.13, -.73, .2], pot: [4.17, -4.47, .12] };
// live: a piece of the living room's own set (Real style, while you stand in that room). looks: its colours. face: how the pieces from a file are turned. still: with a mouse only the menu moves it. low: lies on the floor. hang: from the ceiling. item: its own piece comes with the house (the armchair). box: how large its own piece is, until it is here.
const live = (id, add, kinds, x, z, more) => ({ id, keep: 'casa-3d-live-' + id, live: true, first: 'own', kinds, x, z, add, colours: !!more?.looks, ...more });
export const SPOTS = [{ id: 'chair', keep: 'casa-3d-chair', kinds: CHAIRS, first: 'none', item: true, colours: true, looks: LOOKS, face: Math.PI, add: 'Add a chair' }, { id: 'sofa', keep: 'casa-3d-spot-sofa', kinds: PLANTS, first: 'none', x: 3.5, z: -4.25 }, ...[1, 2].map(i => ({ id: 'sofa' + i, keep: 'casa-3d-spot-sofa' + i, kinds: PLANTS, first: 'none', x: 3.5, z: -4.25, more: true })),      // more: only the view from above puts something there, an empty one is no place to point at
  ...[-1.8, -2.5, -3.2].map((z, i) => live('stool' + i, 'Add a stool', STOOLS, 6.08, z, { looks: CLOTH, box: [.49, .48], core: SEAT })),
  live('couch', 'Add a sofa', of('sofa', ['own', 'Sand sofa'], ['sofa_s', 'Green sofa'], ['sofa_a', 'Velvet sofa']), 1.86, -2.03, { own: 'sofa', box: [2.35, 1.05], looks: CLOTH, still: true, face: -Math.PI / 2 }), live('coffee', 'Add a table', of('table', ['own', 'Low table'], ['coffee_a', 'Marble table'], ['coffee_b', 'Stone and oak']), 1.42, -3.24, { box: [1, .72], looks: WOOD, still: true, face: -Math.PI / 2 }),
  live('rug', 'Add a rug', of('rug', ['own', 'Woven rug'], ['rug_b', 'Berber rug'], ['rug_j', 'Round jute rug']), 1.9, -2.72, { looks: CLOTH, still: true, low: true }), live('dining', 'Add a table', of('table', ['own', 'Long table'], ['table_o', 'Oval walnut'], ['table_b', 'Round table']), 4.66, -2.5, { box: [.92, 2.41], looks: WOOD, still: true }),
  ...[4.05, 5.28].flatMap((x, i) => [-1.68, -2.48, -3.28].map((z, j) => live('dchair' + (i * 3 + j), 'Add a chair', SEATS, x, z, { looks: CLOTH, box: [.6, .58], core: SEAT, face: i * Math.PI }))),
  live('lamp', 'Add a lamp', of('lamp', ['own', 'Floor lamp'], ['lamp_t', 'Tripod lamp'], ['lamp_g', 'Three globes']), .6, -4.3, { box: [.38, .38] }), live('tvunit', 'Add a unit', of('unit', ['own', 'Oak cabinet'], ['unit_s', 'Slatted walnut'], ['unit_o', 'Open oak shelf']), 1.82, -4.46, { box: [1.9, .4], looks: WOOD, still: true, face: -Math.PI / 2 }),
  live('dlight', 'Add a lamp', of('pendant', ['own', 'Long lamp'], ['hang_d', 'Two shades'], ['hang_r', 'Four globes']), 4.66, -2.5, { still: true, hang: 2.46 }), live('klight', 'Add a lamp', of('pendant', ['own', 'Brass domes'], ['hang_c', 'Black cones'], ['hang_o', 'Glass globes']), 6.76, -2.5, { still: true, hang: 2.46 })];
// the mark on the floor of an empty spot, seen only while a laser is on it
function mark() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 256; g.strokeStyle = '#ffb840'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(128, 88); g.lineTo(128, 168); g.moveTo(88, 128); g.lineTo(168, 128); g.stroke();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; return m;
}
class Spot {
  constructor(def, home, walk) {
    Object.assign(this, def); this.house = home; this.walk = walk; this.made = {}; this.size = V(.6, .03, .6); this.shown = 'none'; this.group = new THREE.Group(); this.mark = mark(); this.group.add(this.mark); this.job = 0;
    this.awake = !this.live; this.lift = this.rise = 0; if (this.item) { const b = new THREE.Box3(); for (const m of home.item.children) if (m.userData.state === 'item' && !m.userData.ink) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); } const c = b.getCenter(V()); home.item.matrixAutoUpdate = false; this.made.own = { g: home.item, size: b.getSize(V()), c: V(c.x, b.min.y, c.z), u: home.itemU }; this.home = { x: c.x, y: b.min.y, z: c.z }; }
    else this.home = { x: this.x, y: walk.floor(this.x, this.z) ?? 0, z: this.z }; Object.assign(this.home, { yaw: 0, look: 0, kind: this.first }); this.p = { ...this.home };
    // v: saved since the armchair is no longer there from the start. Before that one tap on it was enough to save it, in another colour: one that only stands at its old place goes, whatever its colour. Moved or swapped it stays
    try { const k = JSON.parse(localStorage.getItem(this.keep)); if (k && [k.x, k.z, k.yaw].every(Number.isFinite) && walk.floor(k.x, k.z) !== null && !(this.item && !k.v && k.kind === 'own' && Math.abs(k.x - this.home.x) + Math.abs(k.z - this.home.z) + Math.abs(k.yaw) < .03)) this.p = { ...this.home, x: k.x, z: k.z, yaw: k.yaw, y: walk.floor(k.x, k.z), look: Math.abs(k.look | 0) % (this.looks?.length || 1), size: +k.size || undefined, kind: k.kind === 'none' || this.kinds.some(q => q.id === k.kind) ? k.kind : this.first }; } catch { }
  }
  // is it another one than the house has there, or somewhere else, or in another colour?
  get mine() { const p = this.p, h = this.home; return p.kind !== h.kind || p.look !== h.look || !!p.size && this.cm !== sizeOf(this.id, h.kind) || Math.abs(p.x - h.x) + Math.abs(p.z - h.z) + Math.abs(p.yaw) > .03; }
  get kind() { return this.kinds.find(k => k.id === this.p.kind); } get name() { return this.kind?.n || this.add || 'Add something here'; } get empty() { return this.shown === 'none'; } get glow() { return this.made[this.shown]?.u.uGlow; }
  // how long it may be (sizes.js), and how long it is; p.size: what was chosen
  get sizes() { return sizesOf(this.id, this.p.kind); } get cm() { return sizeOf(this.id, this.p.kind, this.p.size); }
  // the colours this kind can have (dye.js), and the one it has
  get dots() { return dots(this.id, this.p.kind, this.looks); } get look() { return this.dots.some(d => d.i === this.p.look) ? this.p.look : 0; }
  // a piece of the living room's set: it is there only together with that set. The first time, its own piece comes from the set.
  wake(on) {
    this.awake = on; this.group.visible = on; if (on && !this.begun) {
      this.begun = true; const m = this.house.living.items[this.own || this.id]; if (m) {
        const at = this.p.x === this.home.x && this.p.z === this.home.z; this.made.own = m; this.home.x = m.c.x; this.home.z = m.c.z; if (at) { this.p.x = m.c.x; this.p.z = m.c.z; } this.lift = this.hang ? 0 : m.c.y - this.home.y; if (this.lift < .05) this.lift = 0;
        if (this.p.kind !== 'own') m.g.visible = false; }
      this.fill();
    } else this.put();
  }
  // bring the chosen piece in; the old one stays until the new one is here
  async fill() {
    const id = this.p.kind, job = ++this.job; if (!this.awake) return; if (id === 'own' && !this.made.own) { this.p.kind = 'none'; return this.fill(); } if (id !== 'none' && !this.made[id]) { this.busy = true; try { const m = await this.house.swap(id); this.made[id] ||= m; if (this.made[id] === m) this.group.add(m.g); } catch (e) { console.warn('the piece did not arrive', e.message); if (job === this.job) { this.p.kind = this.shown; this.busy = false; this.failed = true; } return; } }
    if (job !== this.job) return; this.busy = this.failed = false; this.shown = id; for (const [k, m] of Object.entries(this.made)) { m.g.visible = k === id; m.u.uGlow.value = 0; } if (id !== 'none') { dress(this.made[id], this.id, id); resize(this.made[id], this.id, id, this.p.size); } this.size = id === 'none' ? V(.6, .03, .6) : this.made[id].size; this.put();
  }
  get up() { return (this.shown === 'own' ? this.lift : 0) + this.rise; } get turned() { return this.p.yaw + (this.shown === 'own' ? 0 : this.face || 0); }      // turned: how its own shape (size) lies in the room. rise: a piece that is held from above is lifted a little (furnish.js)
  put() { const p = this.p, m = this.made[this.shown]; if (this.hang) p.y = this.hang - this.size.y; const M = new THREE.Matrix4().makeRotationY(this.turned).setPosition(p.x, p.y + this.up, p.z); this.mark.position.set(p.x, p.y + (this.live || this.item ? .028 : .015), p.z); if (m) { m.g.matrix.copy(M).multiply(new THREE.Matrix4().makeTranslation(-m.c.x, -m.c.y, -m.c.z)); m.g.matrixWorldNeedsUpdate = true; if (!dye(m, this.id, this.shown, p.look, this.looks)) m.u.uTint.value.setRGB(...(this.looks || LOOKS)[this.looks ? p.look : 0].c); } this.block(); }
  // the floor a piece takes from somebody who walks: exactly what one sees of it from above, where it is now. Until the room set is here the house shows its own pieces at their first places, so those stop you
  block(off = false) {
    const W = this.walk, m = this.made[this.shown], first = this.live && !this.begun, p = first ? this.home : this.p; W.moved = true; W.tried = null; W.pieces.delete(this.id); if (off || this.low || this.hang || !first && this.empty) return;
    if (first) { if (this.box) W.pieces.set(this.id, { x: p.x, z: p.z, far: Math.hypot(...this.box) / 2, f: plain(...this.box), i: [1, 0, -p.x, 0, 1, -p.z], core: this.core }); return; } if (!m) return; m.foot ??= foot(m.g, m.c.y);
    const e = m.g.matrix.clone().invert().elements, s = this.size; if (m.foot) W.pieces.set(this.id, { x: p.x, z: p.z, far: Math.hypot(s.x, s.z) / 2 / Math.min(Math.hypot(e[0], e[8]), Math.hypot(e[2], e[10])) + .05, f: m.foot, i: [e[0], e[8], e[12], e[2], e[10], e[14]], core: this.core });
  }
  // what a piece at x, z would stand in: how many of its points in a wall, and which other pieces
  bumps(x, z) { const W = this.walk, s = this.size, c = Math.cos(this.turned), k = Math.sin(this.turned), n = Math.max(2, Math.ceil(s.x / .12)), m = Math.max(2, Math.ceil(s.z / .12)), on = new Set(); let b = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = (i / n - .5) * (s.x - .06), v = (j / m - .5) * (s.z - .06), X = x + u * c + v * k, Z = z - u * k + v * c; if (W.solid(X, Z)) b++; for (const e of W.pieces.values()) if (!on.has(e) && W.near(e, X, Z, 0)) on.add(e); } return { b, on }; }
  save() { const { x, z, yaw, look, kind, size } = this.p; try { localStorage.setItem(this.keep, JSON.stringify({ x, z, yaw, look, kind, size, v: 2 })); } catch { } }
  back() { this.p = { ...this.home }; this.fill(); this.put(); localStorage.removeItem(this.keep); }
  // distance along the ray to the piece, or -1
  hit(o, d) { if (!this.awake || this.more && this.empty) return -1; const s = this.size, b = new THREE.Box3(V(-s.x / 2, this.up, -s.z / 2), V(s.x / 2, this.up + s.y, s.z / 2)).expandByScalar(this.empty || this.low ? .005 : .04), q = new THREE.Matrix4().makeRotationY(-this.turned), a = V(o.x - this.p.x, o.y - this.p.y, o.z - this.p.z).applyMatrix4(q), h = b.containsPoint(a) ? a : new THREE.Ray(a, d.clone().applyMatrix4(q)).intersectBox(b, V()); return h ? h.distanceTo(a) : -1; }
  // the same walls and furniture that stop a person stop the piece; it slides along them. What it stands in already (chairs under a table, a stool at the island) lets it go
  move(x, z) { const p = this.p, W = this.walk; if (this.live) {
      const L = this.house.living, s = this.size, c = Math.abs(Math.cos(this.turned)), k = Math.abs(Math.sin(this.turned)), w = Math.min((s.x * c + s.z * k) / 2, 1), d = Math.min((s.x * k + s.z * c) / 2, 1); x = clamp(x, L.lo[0] + w, L.hi[0] - w); z = clamp(z, L.lo[2] + d, L.hi[2] - d); if (this.low || this.hang) { p.x = x; p.z = z; return this.put(); } }
    this.block(true); const n = clamp(Math.ceil(Math.hypot(x - p.x, z - p.z) / .06), 1, 20), a = (x - p.x) / n, b = (z - p.z) / n; let had = this.bumps(p.x, p.z); const go = (u, v) => { const y = W.floor(u, v); if (y === null || Math.abs(y - p.y) > .42) return false; const h = this.bumps(u, v); if (h.b > had.b) return false; for (const e of h.on) if (!had.on.has(e)) return false; had = h; p.x = u; p.z = v; p.y = y; return true; };
    for (let i = 0; i < n; i++) if (!go(p.x + a, p.z + b) && !go(p.x + a, p.z) && !go(p.x, p.z + b)) break; this.put(); }
}
export class Grab {
  constructor(home, walk) { this.walk = walk; for (const [n, [x, z, far]] of Object.entries(FIXED)) walk.pieces.set(n, { x, z, far }); this.spots = SPOTS.map(s => new Spot(s, home, walk)); this.cur = this.spots[0]; this.menu = new Menu(); this.group = new THREE.Group(); this.group.add(this.menu.mesh, ...this.spots.map(s => s.group)); this.mode = ''; this.page = ''; this.hold = null; this.aim = -1; this.near = null; this.flat = false; this.mute = new Set(); this.eye = V(); this.house = home; this.extra = []; this.seen = null; for (const s of this.spots) if (s.live) s.group.visible = false; this.ready = Promise.all(this.spots.map(s => { if (s.live) return s.block(); s.put(); return s.fill(); })); }
  get p() { return this.cur.p; } get home() { return this.cur.home; } get on() { return !!this.mode; } get size() { return this.cur.size; } get glow() { return this.cur.glow; } put() { this.cur.put(); } back() { this.cur.back(); }
  // the large pieces as they stand now, for the map: an outline in metres of the house
  plan() { let d = ''; for (const s of this.spots) { const m = s.made[s.shown], early = s.live && !s.begun; if (s.low || s.hang || s.core || !early && !m) continue; const [w, l] = early ? s.box || [0, 0] : [s.size.x, s.size.z], p = early ? s.home : s.p, a = early ? 0 : s.turned, c = Math.cos(a) / 2, k = Math.sin(a) / 2, f = m?.foot, at = (u, v) => `${(p.x + u * w * c + v * l * k).toFixed(2)} ${(p.z - u * w * k + v * l * c).toFixed(2)}`; if (Math.max(w, l) < .7) continue;
    if (f && Math.abs(w - l) < .06 && f.m.reduce((n, q) => n + q, 0) < .83 * f.m.length) { const r = (w / 2).toFixed(2); d += `M${(p.x - w / 2).toFixed(2)} ${p.z.toFixed(2)}a${r} ${r} 0 1 0 ${w.toFixed(2)} 0a${r} ${r} 0 1 0 ${(-w).toFixed(2)} 0Z`; } else d += `M${at(-1, -1)}L${at(1, -1)}L${at(1, 1)}L${at(-1, 1)}Z`; } return d; }
  next() { const s = this.cur, L = s.dots; if (L.length < 2 || s.empty) return ''; s.p.look = L[(L.findIndex(d => d.i === s.look) + 1) % L.length].i; s.put(); s.save(); if (this.mode === 'menu') this.list(this.page); return s.looks[s.p.look].n; }
  // ---------- the menu
  pick(s) { if (this.hold) this.drop(); this.cur = s; this.mode = 'menu'; this.list(s.empty && !s.busy ? 'swap' : 'main'); this.menu.place(this.eye, s.p, s.p.y + s.size.y); this.menu.mesh.visible = true; }
  close() { if (this.mode === 'move') this.cur.save(); if (this.mode === 'rotate') this.cur.save(); this.mode = ''; this.page = ''; this.go = null; this.menu.hide(); }
  list(page) {
    const s = this.cur, p = s.p; this.page = page; const end = s.empty && !s.busy ? { n: 'Close', i: 'close', f: () => this.close() } : { n: 'Back', i: 'back', f: () => this.list('main') };
    if (page === 'main') this.menu.show(s.failed ? 'It did not load. Try again.' : s.name, [{ n: 'Move', i: 'move', f: h => this.enter('move', h) }, ...(this.above && s.live ? [{ n: 'From above', i: 'plan', f: () => { this.close(); this.above(s); } }] : []), { n: 'Rotate', i: 'rotate', f: h => this.enter('rotate', h) }, ...(s.dots.length > 1 ? [{ n: 'Colour', i: 'colour', f: () => this.list('colour') }] : []), ...(s.sizes && !s.empty ? [{ n: 'Size', i: 'size', f: () => this.list('size') }] : []), { n: 'Swap', i: 'swap', f: () => this.list('swap') }, { n: 'Put back', i: 'home', f: () => { s.back(); this.close(); } }, { n: 'Remove', i: 'remove', f: () => { p.kind = 'none'; s.fill(); s.save(); this.close(); } }, { n: 'Close', i: 'close', f: () => this.close() }]);
    if (page === 'colour') this.menu.show('Colour', [...s.dots.map(({ n, dab, i }) => ({ n, dab, on: s.look === i, f: () => { p.look = i; s.put(); s.save(); this.list('colour'); } })), end]);
    if (page === 'size' && s.sizes) this.menu.show('Size', [...s.sizes.map(z => ({ n: z.n + ' cm', i: 'size', on: s.cm === z.cm, f: () => { p.size = z.cm; s.fill(); s.move(p.x, p.z); s.save(); this.list('size'); this.menu.place(this.eye, s.p, s.p.y + s.size.y); } })), end]);      // move: what grew into a wall comes out of it
    if (page === 'swap') this.menu.show(s.busy ? 'Loading' : s.empty ? s.name : 'Swap it for', [...s.kinds.map(k => ({ n: k.n, i: k.i, on: p.kind === k.id, f: async () => { if (p.kind === k.id && !s.failed) return; p.kind = k.id; const j = s.fill(); this.list('swap'); await j; if (!s.failed) s.save(); if (this.cur === s && this.mode === 'menu') { this.list(s.failed ? 'main' : 'swap'); this.menu.place(this.eye, s.p, s.p.y + s.size.y); } } })), end]);
    if (page === 'move') this.menu.show(this.flat ? 'Drag it to where you want it' : 'Point at the floor. Trigger: put it down', [{ n: 'Done', i: 'done', f: () => this.close() }]);
    if (page === 'rotate') this.menu.show(this.flat ? 'Drag left or right to turn it' : 'Turn both hands. Trigger: done', [{ n: 'Done', i: 'done', f: () => this.close() }]);
  }
  enter(mode, h) { this.mode = mode; this.go = { side: h?.side, t: 0, off: null, yaw: this.p.yaw, a: null }; this.list(mode); this.menu.place(this.eye, this.p, this.p.y + this.size.y); }
  // the nearest thing a ray meets: a button, a piece or an empty spot, or something from extra: things of other files, like doors, { look(o, d) -> null or { t, name }, click(q), near }
  look(o, d, inside = true) { const m = this.menu.hit(o, d); if (m) return { t: m.t, i: m.i, menu: true }; let r = null; if (inside) for (const s of this.spots) { let t = s.hit(o, d); if (t > .1 && s.empty) t -= .1; if (t >= 0 && t < FAR && (!r || t < r.t)) r = { t, s }; }   // an empty place on the rug wins from the rug
    for (const x of this.extra) { const q = x.look(o, d); if (q && (!r || q.t < r.t)) r = { ...q, x, s: undefined }; } return r; }
  // the thing from extra that a laser, mouse or finger is on
  hover(L) { this.seen = L.find(q => q?.x) || null; for (const x of this.extra) x.near = L.find(q => q?.x === x) || null; }
  // a click along that ray. true: it was for the furniture
  click(q, h) {
    if (q?.menu) { if (q.i >= 0) this.menu.items[q.i].f(h); return true; }
    if (this.mode === 'move' || this.mode === 'rotate') { this.close(); return true; }
    const was = this.mode ? this.cur : null; if (was && q?.s === was && was.looks && !was.empty) { this.next(); return true; } if (was) this.close(); if (q?.x) { q.x.click(q); return true; } if (q?.s && q.s !== was && !(was && q.s.low)) { this.pick(q.s); if (q.s.looks && !q.s.empty && !q.s.busy) this.next(); } return !!(was || q?.s);
  }
  // every frame, before the picture. eye: where the person looks from, in the house
  show(eye, fade = 1) { this.eye.copy(eye); const L = this.house.living, now = !!L.now; L.mine = this.spots.some(s => s.live && s.mine); if (now !== !!this.lived) { this.lived = now; for (const s of this.spots) if (s.live) s.wake(now); if (!now && this.cur.live) { this.hold = null; this.close(); this.cur = this.spots[0]; } } const m = this.menu, s = this.cur; m.mesh.visible = m.open && !this.hold && fade > .02; m.mat.opacity = fade; if (m.open && (this.mode !== 'menu' || m.at.distanceTo(eye) > .35)) m.place(eye, s.p, s.p.y + s.size.y); for (const q of this.spots) q.mark.visible = q.empty && fade > .5 && (this.near === q || this.mode === 'menu' && s === q); }
  shine(dt) { for (const s of this.spots) if (s.glow) { const c = s === this.cur, w = c && this.hold ? .45 : c && this.mode ? (this.page === 'colour' || this.page === 'swap' ? .05 : .4) : this.near === s ? .35 : 0; s.glow.value += (w - s.glow.value) * Math.min(1, dt * 12); } }
  // ---------- mouse or finger
  flatAt(o, d, y) { const t = (y - o.y) / d.y; return t > 0 && t < 9 ? V(o.x + d.x * t, 0, o.z + d.z * t) : null; }
  take(s, o, d) { this.cur = s; const f = this.flatAt(o, d, s.p.y + s.size.y * .4); this.hold = { key: 'screen', dx: f ? s.p.x - f.x : 0, dz: f ? s.p.z - f.z : 0 }; }
  drag(o, d) { const H = this.hold, s = this.cur, f = H && this.flatAt(o, d, s.p.y + s.size.y * .4); if (f) s.move(f.x + H.dx, f.z + H.dz); }
  drop() { if (this.hold) { this.hold = null; this.cur.save(); } }
  turn(a) { this.p.yaw = wrap(this.p.yaw + a); this.put(); }
  // where a laser meets the floor: distance, or -1
  land(o, d, max = FAR) { for (let t = .1; t < max; t += .06) { const y = this.walk.floor(o.x + d.x * t, o.z + d.z * t); if (y === null) return -1; if (o.y + d.y * t <= y) return t; } return -1; }
  // hands: [{ side, bare, o (where the ray starts), d (its direction), g (the hand itself), pull (trigger just now), squeeze, fresh }], all in the house. turn, push: right stick.
  // it adds to each hand: len (how far its laser goes), hot (on something you can use), used (this pull was for the furniture)
  step(hands, dt, turn = 0, push = 0) {
    const ev = []; this.aim = -1; this.near = null; const was = this.mode;
    for (const h of hands) {
      if (!h.squeeze) this.mute.delete(h.side); h.q = this.look(h.o, h.d); if (!h.q) { let near = .5; for (const s of this.spots) if (s.awake && !s.empty && !s.low && !s.hang) { const e = h.g.distanceTo(V(s.p.x, s.p.y + s.size.y * .55, s.p.z)); if (e < near) { near = e; h.q = { t: .01, s }; } } }
      if (h.pull || h.bare && h.fresh && (h.q?.menu || this.mode === 'move' || this.mode === 'rotate')) { h.used = this.click(h.q, h); if (h.bare) this.mute.add(h.side); if (h.used) { ev.push(this.mode ? 'chosen' : 'left'); h.q = this.look(h.o, h.d); } }
      if (h.q?.s) this.near ||= h.q.s; if (h.q?.s || h.q?.x) { this.aim = this.aim < 0 ? h.q.t : Math.min(this.aim, h.q.t); }
    }
    this.hover(hands.map(h => h.q));
    // squeezing: one hand carries, two hands carry and turn
    const q = hands.filter(h => h.squeeze && !this.mute.has(h.side)); if (!this.hold && q.length) { const h = q.find(h => h.fresh && h.q?.s && !h.q.s.empty && !h.q.s.low); if (h) this.cur = h.q.s; else if (!this.mode || this.cur.empty || !q.some(h => h.fresh)) q.length = 0; }
    const s = this.cur, p = s.p, key = q.length ? q.map(h => h.side).join() : '';
    if (key !== (this.hold?.key || '')) {
      const old = this.hold; if (old && !key) { s.save(); ev.push('dropped'); this.hold = null; if (old.bare && old.t < .35 && Math.hypot(p.x - old.x0, p.z - old.z0) < .06) this.pick(s); } else this.hold = null;
      if (key) { ev.push('held'); if (this.mode) this.close(); const keep = { key, t: old?.t || 0, x0: p.x, z0: p.z, bare: q[0].bare };
        if (q.length > 1) { const [a, b] = q; this.hold = { ...keep, a: Math.atan2(b.g.x - a.g.x, b.g.z - a.g.z), m: a.g.clone().add(b.g).multiplyScalar(.5), yaw: p.yaw, x: p.x, z: p.z, k: clamp(Math.hypot(p.x - (a.g.x + b.g.x) / 2, p.z - (a.g.z + b.g.z) / 2) / .55, 1, 4) }; }
        else { const h = q[0], f = Math.hypot(h.d.x, h.d.z), r = Math.hypot(p.x - h.g.x, p.z - h.g.z) / Math.max(f, .35); this.hold = { ...keep, r, dx: p.x - h.g.x - h.d.x * r, dz: p.z - h.g.z - h.d.z * r }; } }
    }
    const H = this.hold, G = this.go; if (H) {
      H.t += dt; if (q.length > 1) { const [a, b] = q, m = a.g.clone().add(b.g).multiplyScalar(.5), len = Math.hypot(b.g.x - a.g.x, b.g.z - a.g.z); if (len > .06) p.yaw = wrap(H.yaw + wrap(Math.atan2(b.g.x - a.g.x, b.g.z - a.g.z) - H.a)); s.move(H.x + (m.x - H.m.x) * H.k, H.z + (m.z - H.m.z) * H.k); }
      else { const h = q[0]; H.r = clamp(H.r - push * dt * 1.5, .2, 8); p.yaw = wrap(p.yaw - turn * dt * 2); s.move(h.g.x + h.d.x * H.r + H.dx, h.g.z + h.d.z * H.r + H.dz); }
    } else if (this.mode === 'move' && was) {   // the piece goes where that laser meets the floor. It waits until the laser has come down from the menu.
      const h = hands.find(h => h.side === G.side) || hands[0]; G.t += dt; p.yaw = wrap(p.yaw - turn * dt * 2); const t = h && !h.q?.menu ? this.land(h.o, h.d) : -1;
      if (t > 0) { const x = h.o.x + h.d.x * t, z = h.o.z + h.d.z * t; if (!G.off && (h.q?.s === s || Math.hypot(x - p.x, z - p.z) < .8 || G.t > 1.5)) G.off = [p.x - x, p.z - z]; if (G.off) { const k = Math.exp(-dt * 3), e = Math.min(1, dt * 12); G.off[0] *= k; G.off[1] *= k; s.move(p.x + (x + G.off[0] - p.x) * e, p.z + (z + G.off[1] - p.z) * e); } } s.put();
    } else if (this.mode === 'rotate' && was) {   // both hands like on a wheel, flat or upright; twice as fast as the hands
      const a = hands.find(h => h.side === 'left'), b = hands.find(h => h.side === 'right'); if (turn) { G.a = null; p.yaw = wrap(p.yaw - turn * dt * 2); }
      if (a && b) { const x = b.g.x - a.g.x, z = b.g.z - a.g.z, l = Math.hypot(x, z), n = [Math.atan2(x, z), Math.atan2(b.g.y - a.g.y, Math.max(l, .08))]; if (l < .06) n[0] = G.a?.[0] ?? n[0]; if (G.a) p.yaw = wrap(p.yaw + 2 * clamp(wrap(n[0] - G.a[0]) + n[1] - G.a[1], -.3, .3)); G.a = n; } else G.a = null; s.put();
    }
    if (this.menu.open) this.menu.heat([...new Set(hands.map(h => h.q?.menu ? h.q.i : -1).filter(i => i >= 0))].sort()); for (const h of hands) { const f = h.q ? -1 : this.land(h.o, h.d); h.hot = !!h.q && !(h.q.menu && h.q.i < 0); h.len = h.q ? h.q.t : f > 0 ? f : 4; h.dot = !!h.q || f > 0; }
    this.shine(dt); return ev;
  }
}
