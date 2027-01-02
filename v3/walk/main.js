// Walk through the house: two thumb circles (left walks, right looks around), or drag to look and keys to walk; tap a piece of furniture or a door to change it. With the pool or with the garden behind the house.
import * as THREE from '../lib/three.module.min.js';
import { loadFather } from './view.js';
import { loadWalk } from './floor.js';
import { Grab } from './grab.js';
import { loadDoors } from './doors.js';
import { makeReal } from './realism.js';
import { t } from './words.js';
import { makeMap, room } from './map.js';
import { makeColours } from './colours.js';
import { makeTop } from './top.js';
import { makeFurnish } from './furnish.js';
import { at, box, page, makeStick, makeBar, makeLens, spread, reach, K, SIDE } from './bar.js';
const $ = id => document.getElementById(id), P = Math.PI, YARD = document.body.dataset.yard, KEEP = 'casa-3d-at', WIDE = 'casa-3d-gopro', EYE = 1.62, WALK = 2.1, RUN = 5, TURN = 130 * P / 180, NOD = 75 * P / 180, track = n => window.TRACK?.('3d-' + n), HAND = matchMedia('(pointer: coarse)').matches, MEM = navigator.deviceMemory || (HAND ? 6 : 8);
// yaw: 0 looks to the back of the house, P/2 to the pool, P to the front, -P/2 to the gate. foot: so far below the eyes (an angle) lies the front foot of the sofa: where the page is low, as on a phone lying down, he looks down just enough to have it in the picture
const PLACES = [{ n: 'Living room', x: 4.15, z: -4.15, yaw: 2.35, pitch: -.17, foot: .667 }, { n: 'Kitchen', x: 5.7, z: -4.2, yaw: -P / 2 - .3 }, { n: 'Suite', x: 17.3, z: -1.3, yaw: P / 2 - .9, pitch: -.1 }, { n: 'Office', x: 17.2, z: -5.5, yaw: .5, pitch: -.1 }, { n: 'Bedroom 1', x: 10.6, z: -1.1, yaw: 0, pitch: -.1 }, { n: 'Bedroom 2', x: 13.7, z: -1.1, yaw: 0, pitch: -.1 }, { n: 'Bathroom', x: 11.72, z: -6.62, yaw: 1.12, pitch: -.14 }, { n: 'Second bathroom', x: 14.72, z: -6.62, yaw: 1.12, pitch: -.14 },
  { n: 'Terrace', x: 7.4, z: 2.2, yaw: P / 2 - .5 }, { n: 'Garden', x: -4.5, z: 3.4, yaw: P / 2 }, ...(YARD === 'pool' ? [{ n: 'Pool', x: -13.7, z: 6.4, yaw: 1.15, pitch: -.08 }, { n: 'Pergola', x: -21.6, z: .7, yaw: -P / 2 - .25 }] : [{ n: 'Oak', x: -15.2, z: 5.2, yaw: 1.2, pitch: .14 }, { n: 'Tree house', x: -18.6, z: 5.3, yaw: .9, pitch: .16 }])];
const area = (x, z, was) => { const m = was === 'in' ? .3 : 0; return x > -m && x < 18.3 + m && z < m && z > -8.2 - m && !(x < 5.2 - m && z < -5 - m) ? 'in' : x < (was === 'pool' ? -7 : -8) ? 'pool' : 'front'; };
const F = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, vy: 0, vp: 0, stick: [0, 0], gaze: [0, 0], f: 500, k: 1, wide: 0, g: 0, ratio: Math.min(devicePixelRatio || 1, HAND ? MEM >= 8 ? 2 : 1.5 : 2), slow: 0, light: 0, ms: 16, place: 0, area: 'in', fade: 0, to: 1, idle: 0 };
const line = v => { $('bar').style.transform = `scaleX(${v})`; }, fail = (s, e) => { console.warn(e); document.body.classList.add('bad'); $('msg').textContent = t(s); };
const map = makeMap({ yard: YARD, places: PLACES, go: i => { track(PLACES[i].n.toLowerCase().replace(' ', '-')); jump(i); } });
let home, walk, grab, doors, top, fur, real, renderer, lens, cam, scene, size = '', last = 0, drawn = 0, walked = false, looked = false, next = null, told = -1e9, bye = 0; const said = {};
const tell = (s, key, ms = 1600) => { if (key) said[key] = 1; told = performance.now(); $('tip').textContent = t(s); $('tip').classList.add('on'); clearTimeout(bye); bye = setTimeout(() => $('tip').classList.remove('on'), ms); };

// ---------- words and buttons
function words() {
  const pt = document.documentElement.lang === 'pt'; document.title = t('Inside the house, 3D'); for (const e of document.querySelectorAll('[data-t]')) { e.dataset.en ||= e.textContent; e.textContent = pt && e.dataset.pt || t(e.dataset.en); } $('yard').setAttribute('aria-label', t('Your backyard')); for (const b of $('yard').children) b.setAttribute('aria-label', t(b.dataset.v === 'pool' ? 'With pool' : 'With the oak')); map.words();
  for (const a of [$('back'), $('home')]) a.href = (pt ? './?lang=pt' : './') + '#close'; bar.words(); top?.words(); here(true);
  if (grab?.on) grab.list(grab.page);
}
function here(force) {      // which place you are at now: the name and the buttons follow your feet
  let best = F.place, d = 1e9; PLACES.forEach((p, i) => { const q = Math.hypot(p.x - F.x, p.z - F.z) + ((a => a === F.area ? 0 : a === 'in' || F.area === 'in' ? 1e3 : 6)(area(p.x, p.z))) - (i === F.place ? 1 : 0); if (q < d) { d = q; best = i; } }); if (best === F.place && !force) return; F.place = best; window.PLACE = '3d-' + PLACES[best].n.toLowerCase().replace(' ', '-');
  map.near = PLACES[best].n; $('tree').hidden = YARD !== 'garden' || !['Garden', 'Oak', 'Tree house'].includes(PLACES[best].n);
}
const stand = (x, z, yaw, pitch = 0) => { first?.stop(); walk.ghost = false; walk.tried = null; F.x = x; F.z = z; F.yaw = yaw; F.pitch = pitch; F.y = walk.floor(x, z) ?? 0; F.vy = F.vp = 0; F.area = area(x, z, ''); };
const put = p => { fit(); stand(p.x, p.z, p.yaw, p.foot ? Math.min(p.pitch, Math.atan((page.h / 2 - 12) / F.f) - p.foot) : p.pitch); };
const jump = i => { if (grab?.on) grab.close(); if (top?.on) return top.jump(i); next = () => { const p = PLACES[i]; F.place = i; put(p); here(true); }; F.to = 0; F.idle = 0; };
// the other backyard: another set of light and ground, so the page opens again where you stand, with the last picture under the loading line
function swap(yard, to) {      // to: a spot of a note, instead of where you stand
  if (yard === YARD) return; track('yard-' + yard); const c = document.createElement('canvas'), k = 360 / renderer.domElement.width; c.width = 360; c.height = Math.round(renderer.domElement.height * k); render(); c.getContext('2d').drawImage(renderer.domElement, 0, 0, c.width, c.height);
  const out = F.area === 'pool'; try { sessionStorage.setItem(KEEP, JSON.stringify({ at: to ? [to.x, to.z, to.yaw, to.pitch] : out ? null : [F.x, F.z, F.yaw, F.pitch], place: out ? PLACES.length - 2 : F.place, up: to ? to.up : top?.keep(), pic: c.toDataURL('image/jpeg', .7), lie: HAND && bar.on, long })); } catch { } const q = new URLSearchParams(location.search); q.set('yard', yard); q.set('lang', document.documentElement.lang); if (window.VISIT) q.set('s', window.VISIT); if (window.FROM) q.set('from', window.FROM); bar.away(() => location.replace(location.pathname + '?' + q));
}

// how to get about, shown with a thumb (first.js): on the first visit, until he has used both circles, and when he asks for it in the menu
let first = null; const guide = async again => { try { if (!again && localStorage.getItem('casa-3d-moves')) return; } catch { } if (again) { clearTimeout(bye); $('tip').classList.remove('on'); told = performance.now(); if (top?.on) { top.go(false); while (top.on) await new Promise(r => setTimeout(r, 60)); } } try { const m = await import('./first.js'), root = document.documentElement.classList, body = document.body.classList; first?.end();
  first = m.makeFirst({ F, free: walk.free, hand: HAND, again, busy: () => top?.on || root.contains('menu') || body.contains('menu') || body.contains('planned') || body.contains('busy') || !F.to || F.fade < 1 || F.g !== F.wide || $('tip').classList.contains('on') || !!document.querySelector('#np') }); } catch (e) { console.warn('no help with walking', e.message); } };

// ---------- picture
// how near things may come before they are cut: as far as the closest wall or table allows, so that far away two surfaces 1 cm apart stay apart
let felt = null; const close = () => { if (felt && Math.hypot(F.x - felt[0], F.z - felt[1]) < .05) return; felt = [F.x, F.z]; const c = 1.2 * Math.hypot(1, cam.corner), n = Math.max(F.g ? .04 : .08, Math.min(F.g ? .25 : .3, (walk.gap(F.x, F.z) - .05) / Math.max(2.1, c))); if (Math.abs(n - cam.near) > .01) { cam.near = n; cam.updateProjectionMatrix(); } };
// The size of things. F.f: how many dots of the page a thing as wide as it is far away takes, in the middle. A phone keeps it when it is turned, so nothing grows or stretches: it is set by the long side held upright (78 degrees from top to bottom).
// A phone that opens the page lying down has not shown its upright height yet: about 87 percent of the long side, the rest goes to the bars of the browser.
// Never more than 92 degrees sideways. Computers: near what a window of 62 degrees shows, at most 85 sideways. With the GoPro lens: 120 degrees along the longer side
let long = 0; const tan = d => Math.tan(d * P / 180), normal = (w, h) => { if (h >= w) { if (HAND && !bar.on) long = h; return h / 2 / tan(39); } return HAND ? Math.max(w / 2 / tan(46), (long || w * .87) / 2 / tan(39)) : Math.max(w / 2 / tan(42.5), h / 2 / tan(31)); };
function zoom(w, h) {
  const e = F.g * F.g * (3 - 2 * F.g), wide = Math.max(w, h) / 2 * K / Math.tan(K * SIDE), R = Math.hypot(w, h) / 2; F.k = 1 - (1 - K) * e; F.f = normal(w, h) ** (1 - e) * wide ** e; if (top?.on) F.f = top.lens(F.f, w, h); cam.corner = Math.tan(spread(R, F.f, F.k)); cam.aspect = w / h; cam.fov = 2 * Math.atan(cam.corner * h / 2 / R) * 180 / P; cam.updateProjectionMatrix(); felt = null;
}
// the drawing surface always has the shape and size of the page, also right after it was turned or when the address bar goes
const fit = () => { bar.lay(); const el = renderer.domElement, w = el.clientWidth, h = el.clientHeight, k = w + 'x' + h + F.ratio, z = '#' + F.g + '#' + (top?.k || 0); if (!w || !h || size === k + z) return; if (!size.startsWith(k + '#')) { renderer.setPixelRatio(F.ratio); renderer.setSize(w, h, false); } size = k + z; zoom(w, h); };
function render() { if (real && !F.light) real.tick(top?.k > .3 ? top.eye : cam.position); const el = renderer.domElement; if (F.g) lens.draw(scene, cam, el.clientWidth, el.clientHeight, F.f, F.k); else { lens.drop(); renderer.render(scene, cam); } }      // without the lens its large picture is given back at once: about 100 MB on a phone
// the GoPro lens on or off: one short movement, kept on this device
const gopro = (o, now) => { F.wide = o ? 1 : 0; if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) F.g = F.wide; F.idle = 0; bar.wide(!!o); try { o ? localStorage.setItem(WIDE, 1) : localStorage.removeItem(WIDE); } catch { } };
// too slow on this phone for a second and a half: a little less sharp first (the wide picture of the GoPro lens before the page itself), then fewer leaves and no mirrors
const lighter = () => { if (F.g && lens.scale > 1) lens.scale = Math.max(1, lens.scale - .25); else if (F.ratio > 1) F.ratio = Math.max(1, F.ratio * .82); else if (F.light < 2) F.light++; };
const keys = new Set();
// dark for a moment, and in the dark next() is done
const dim = dt => { if (F.fade !== F.to) { F.fade = F.to > F.fade ? Math.min(F.to, F.fade + dt / .32) : Math.max(F.to, F.fade - dt / .14); F.idle = 0; if (!F.fade && next) { next(); next = null; F.to = 1; } } };
function step(dt, now) {
  if (top) { if (!top.on) top.idle(); if (top.on) { dim(dt); if (top.tick(dt, now)) return; } }      // seen from above (top.js) the person stands still
  const k = (...c) => c.some(c => keys.has(c)) ? 1 : 0; const a = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + F.stick[0], b = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + F.stick[1], m = Math.hypot(a, b);
  if (m > .05) { const v = (k('ShiftLeft', 'ShiftRight') ? RUN : HAND ? 2.6 : WALK) * Math.min(1, m) / m * dt, c = Math.cos(F.yaw), s = Math.sin(F.yaw); [F.x, F.z] = walk.step(F.x, F.z, (a * c + b * s) * v, (-a * s + b * c) * v); F.idle = 0; if (!walked) { walked = true; track('walk'); } }
  // the right circle: turns faster the further it is pushed, with a little play in the middle
  const [gx, gy] = F.gaze, gm = Math.hypot(gx, gy); if (gm > .12) { const v = ((Math.min(1, gm) - .12) / .88) ** 1.8 / gm * dt; F.yaw -= gx * v * TURN; F.pitch = Math.max(-1.4, Math.min(1.4, F.pitch - gy * v * NOD)); F.vy = F.vp = 0; F.idle = 0; if (!looked) { looked = true; track('look'); } }
  if (first && !first.tick(dt, m > .05, gm > .12, !!look, !!(look || press) || sticks.some(s => s.held))) first = null;      // the same limits that move him: a slow push is walking too
  if (walk.moved) { walk.moved = false; map.set(grab.plan()); }
  if (F.g !== F.wide) { F.g = F.wide > F.g ? Math.min(1, F.g + dt / .5) : Math.max(0, F.g - dt / .5); F.idle = 0; }
  if (!look && Math.abs(F.vy) + Math.abs(F.vp) > 1e-4) { F.yaw += F.vy; F.pitch = Math.max(-1.4, Math.min(1.4, F.pitch + F.vp)); F.vy *= .9; F.vp *= .88; F.idle = 0; }
  const y = walk.floor(F.x, F.z); if (y !== null) F.y += (y - F.y) * Math.min(1, dt * 12); dim(dt);
  fit(); close(); cam.position.set(F.x, F.y + EYE, F.z); cam.rotation.set(F.pitch, F.yaw, 0, 'YXZ'); cam.updateMatrixWorld(); doors?.tick(dt, cam.position); F.area = area(F.x, F.z, F.area); here(); map.at(F.x, F.z, F.yaw, F.area !== 'in');
  home.garden.scale1 = F.light > 1 ? .3 : F.light ? .5 : 1; home.near(F.light > 1 ? null : F.area, F.x, F.z, F.y + EYE); home.fine.on = !F.light; home.tick(dt); home.U.uFade.value = F.fade; home.U.uTime.value = now / 1000 % 1000;
  if (grab) { if (F.area !== 'in' && grab.on) grab.close(); grab.show(cam.position); grab.shine(dt); } const out = F.area !== 'in'; if (out !== document.body.classList.contains('out')) document.body.classList.toggle('out', out);
  // what a tap does, said once for each kind of thing when it is in front of you
  if (looked && now - told > 9000 && !first?.on) { const r = F.area === 'in' ? room(F.x, F.z) : ''; if (!said.kitchen && r === 'Kitchen') tell('Tap the cupboards to change their colour', 'kitchen', 5200); else if (!said.things && r === 'Living room' && home.living.now) tell('Tap the furniture to change its colour', 'things', 5200); else if (!said.above && said.things && r && home.living.now && !grab.on) tell('Tap the plan at the top to furnish from above', 'above', 5200); else if (!said.stone && YARD === 'pool' && F.area !== 'in' && F.x < -3) tell('Tap the stone to change its colour', 'stone', 5200); }
}
// PACE, for stats.js: pictures drawn, in how long, and how many came late (over 50 ms). Only while something really moves: F.idle is 0 after a picture in which something did, or when a finger came since. Once a visit it also says which kind of graphics chip this is, and whether something had to be taken away
const PACE = window.PACE = { n: 0, t: 0, slow: 0 }, told1 = new Set(), once = n => { if (!told1.has(n)) { told1.add(n); track(n); } }, chip = () => { let s = ''; try { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); s = gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER); } catch { } return (/apple|adreno|mali|powervr|intel|nvidia|geforce|amd|radeon/i.exec(s) || ['other'])[0].toLowerCase().replace('geforce', 'nvidia').replace('radeon', 'amd'); };
let moved = false; document.addEventListener('visibilitychange', () => { moved = false; });
function tick(now) {
  if (document.hidden) return; const ms = now - last, go = !F.idle; F.idle += ms; if (F.idle > 2500 && now - drawn < 45) return; const dt = Math.min(.1, Math.max(.001, (now - drawn) / 1000)); last = drawn = now; step(dt, now); renderer.info.reset(); render();
  if (go && moved && ms > 0 && ms < 1000) { PACE.n++; PACE.t += ms; if (ms > 50) PACE.slow++; } moved = go; if (!told1.size) once('runs-live-' + chip());
  if (ms < 250 && F.idle < 2500) { F.ms += (ms - F.ms) * .05; F.slow = F.ms > 25 ? F.slow + dt : 0; if (F.slow > 1.5) { once('runs-lowered'); lighter(); F.slow = 0; F.ms = 16; } }
}

// ---------- fingers, mouse, keys
let look = null, press = null, hovered = 0, sticks = []; const ray = new THREE.Raycaster();
// the line of sight through a dot of the page, as the lens bends it; dot(): the way back, where a point of the house is on the page
const aim = e => { const q = box($('c')), [X, Y] = at(e), x = X - q.left - q.width / 2, y = Y - q.top - q.height / 2, r = Math.hypot(x, y), a = spread(r, F.f, F.k), s = r ? Math.sin(a) / r : 0; ray.near = 0; ray.far = Infinity; ray.ray.origin.setFromMatrixPosition(cam.matrixWorld); ray.ray.direction.set(x * s, -y * s, -Math.cos(a)).transformDirection(cam.matrixWorld); return ray.ray; }, over = e => { if (!grab) return null; const r = aim(e); return grab.look(r.origin, r.direction, F.area === 'in'); };
const dot = (x, y, z) => { const v = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse), l = Math.hypot(v.x, v.y), r = reach(Math.atan2(l, -v.z), F.f, F.k), el = $('c'); return r === null ? null : [el.clientWidth / 2 + (l ? v.x / l * r : 0), el.clientHeight / 2 - (l ? v.y / l * r : 0)]; };
const hover = q => { if (!grab) return; grab.near = q?.s || null; grab.hover([q]); $('c').style.cursor = q ? 'pointer' : ''; }, calm = () => { first?.stop(); keys.clear(); press = look = null; grab?.drop(); for (const s of sticks) s.free(); };
function controls() {
  const c = $('c'); sticks = [makeStick($('pad'), (x, y) => { F.stick = [x, y]; F.idle = 0; }), makeStick($('eye'), (x, y) => { F.gaze = [x, y]; F.idle = 0; })];
  // a tap on a piece opens its menu; pulling it moves it; anything else turns your head
  c.addEventListener('pointerdown', e => { if (look || press) return; F.idle = 0; F.vy = F.vp = 0; const q = over(e), mode = grab?.mode, [x, y] = at(e); c.setPointerCapture(e.pointerId); press = { id: e.pointerId, q, x, y, cx: e.clientX, cy: e.clientY, mode, far: false }; });
  c.addEventListener('pointermove', e => {
    F.idle = 0; const p = press, [x, y] = at(e); if (p?.id === e.pointerId) {
      const dx = x - p.x; if (!p.far && Math.hypot(dx, y - p.y) < 8) return;
      if (!p.far) { p.far = true; p.does = grab?.mode === 'rotate' ? 'turn' : grab?.mode === 'move' ? 'move' : 'look'; if (p.does === 'move') { const r = aim({ clientX: p.cx, clientY: p.cy }); grab.take(grab.cur, r.origin, r.direction); } if (p.does === 'look') { press = null; look = { id: e.pointerId, x, y }; return; } }
      if (p.does === 'turn') { grab.turn(dx * .01); p.x = x; } else { const r = aim(e); grab.drag(r.origin, r.direction); } return;
    }
    if (look?.id !== e.pointerId) { if (!look && e.pointerType === 'mouse' && e.timeStamp - hovered > 60) { hovered = e.timeStamp; hover(over(e)); } return; }
    const s = (HAND ? 1.5 : 1.15) / F.f; F.vy = (x - look.x) * s; F.vp = (y - look.y) * s; F.yaw += F.vy; F.pitch = Math.max(-1.4, Math.min(1.4, F.pitch + F.vp)); look.x = x; look.y = y; look.t = performance.now(); if (!looked) { looked = true; track('look'); }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, e => { if (look?.id === e.pointerId) { if (performance.now() - look.t > 60) F.vy = F.vp = 0; look = null; } if (press?.id === e.pointerId) { const p = press; press = null; if (p.far) { grab.drop(); if (grab.mode === 'move') grab.close(); } else if (n === 'pointerup' && grab) { if (p.q?.s) { track('tap-' + p.q.s.id.replace(/\d+$/, '')); looked = true; said.things = 1; $('tip').classList.remove('on'); } else if (p.q?.x) track(p.q.x === paint ? 'colour-' + p.q.name : 'door'); grab.click(p.q); } } });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Key[WASD]$|Shift)/.test(e.code)) { keys.add(e.code); F.idle = 0; if (e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') e.preventDefault(); } if (e.code === 'Escape' && grab?.on) grab.close(); if (e.code === 'KeyM') $('map').click(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', calm); document.addEventListener('visibilitychange', () => { last = drawn = performance.now(); if (document.hidden) calm(); }); addEventListener('resize', () => { F.idle = 0; });
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
}

// ---------- start
const bar = makeBar({ hand: HAND, track, on: { open: calm, turn: () => { calm(); map.turn(); F.idle = 0; }, words, gopro, how: () => guide(true) } }); $('again').onclick = () => location.reload(); $('shut').onclick = () => grab?.close();
for (const b of $('yard').children) { b.setAttribute('aria-pressed', b.dataset.v === YARD); b.onclick = () => swap(b.dataset.v); }
// the next colour of a thing. What he chose stays when the other yard opens
const KINDS = { kitchen: [['white', 'White cupboards'], ['green', 'Green cupboards'], ['blue', 'Blue cupboards'], ['sand', 'Sand cupboards']], stone: [['1', 'Travertine'], ['2', 'Light stone'], ['3', 'Dark stone']] }, COL = { kitchen: 'white', stone: '1' }; let paint = null;
const colour = (k, v, quiet) => { const q = KINDS[k].find(q => q[0] === v) || KINDS[k][0]; COL[k] = q[0]; k === 'kitchen' ? home.fronts?.(q[0]) : home.stone?.(q[0]); try { sessionStorage.setItem('casa-3d-' + k, q[0]); } catch { } F.idle = 0; if (!quiet) { said[k] = 1; tell(q[1]); } };
const nextColour = k => { const L = KINDS[k]; colour(k, L[(L.findIndex(q => q[0] === COL[k]) + 1) % L.length][0]); };
let kept = null; try { kept = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP); } catch { } if (kept?.pic) { $('load').style.backgroundImage = `url(${kept.pic})`; $('load').classList.add('was'); }
if (kept?.long) long = kept.long; if (kept?.lie) bar.stay(); try { if (localStorage.getItem(WIDE)) gopro(true, true); } catch { }
words(); line(.04);
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: false, powerPreference: 'high-performance' }); lens = makeLens(THREE, renderer);
} catch (e) { fail('This browser cannot show it. Try Chrome or Safari, up to date.', e); throw e; }
try {
  // the loading line: the big files count by how much of them has arrived
  let got = .04; const real0 = window.fetch, more = d => { got = Math.min(.94, got + d); line(got); }; window.fetch = async (...a) => { const r = await real0(...a); more(.018); return r; };
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.info.autoReset = false; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(78, 1, .05, 4000);
  [walk, home] = await Promise.all([loadWalk(), loadFather(() => more(.2))]); window.fetch = real0; scene.add(home); grab = new Grab(home, walk); grab.flat = true; scene.add(grab.group); doors = await loadDoors(home, walk); scene.add(doors.group); paint = makeColours({ home, tap: nextColour }); grab.extra.push(doors, paint); for (const k of Object.keys(KINDS)) try { const v = sessionStorage.getItem('casa-3d-' + k); if (v && v !== KINDS[k][0][0]) colour(k, v, true); } catch { }
  const w = decodeURIComponent(location.hash.slice(1)), i = kept ? kept.place : Math.max(0, PLACES.findIndex(p => p.n.toLowerCase().replace(' ', '-') === w)), p = PLACES[i] || PLACES[0]; F.place = PLACES.indexOf(p); if (kept?.at && walk.floor(kept.at[0], kept.at[1]) !== null) stand(...kept.at); else put(p);
  if (MEM >= 8) real = makeReal({ renderer, home, size: HAND ? 384 : 512 }); top = makeTop({ renderer, scene, home, walk, doors, grab, map, cam, F, places: PLACES, keys, hand: HAND, aim, dot, stand, here, tell, track, fit, render, calm: () => calm(), dim: f => { next = f; F.to = 0; } }); fur = makeFurnish({ top, grab, home, walk, doors, paint, renderer, scene, cam, F, COL, colour, stand, tell, track, hand: HAND }); controls(); here(true); if (kept?.up) { await top.ready(); top.go({ at: kept.up, now: true }); } line(1); drawn = last = performance.now(); step(.001, last); render(); document.body.classList.remove('busy'); $('load').classList.add('gone'); setTimeout(() => { $('load').hidden = true; }, 600); renderer.setAnimationLoop(tick); window.READY = YARD; track('open-' + YARD);
  (async () => { const end = performance.now() + 6000; while (!$('load').hidden || F.area === 'in' && home.living.job && !home.living.now && performance.now() < end) await new Promise(r => setTimeout(r, 120)); while (top.on) await new Promise(r => setTimeout(r, 300)); if (!first) guide(false); })();      // the room set arrives a moment later: not in the middle of a movement
} catch (e) { fail('It did not load. Check the connection and try again.', e); }
window.WALK3D = { get first() { return first; }, guide, scene, F, PLACES, jump, COL, map, colour, bar, page, dot, gopro, lens, render, get cam() { return cam; }, what: (x, y) => { const q = over({ clientX: x, clientY: y }); return q?.s?.id || q?.name || ''; }, get home() { return home; }, get grab() { return grab; }, get doors() { return doors; }, get top() { return top; }, get fur() { return fur; }, get walk() { return walk; }, renderer, keys };
// what the owner's note button (notes.js) needs to know; it shows only where he is signed in
window.NOTE = { page: '3d', now: () => ({ place: (top?.on && top.name) || (F.area === 'in' && room(F.x, F.z)) || PLACES[F.place].n, spot: { gopro: F.wide, x: +F.x.toFixed(2), z: +F.z.toFixed(2), yaw: +F.yaw.toFixed(2), pitch: +F.pitch.toFixed(2), yard: YARD, up: top?.keep() || undefined, stone: COL.stone, kitchen: COL.kitchen, look: F.look, ms: Math.round(F.ms), ratio: +F.ratio.toFixed(2), light: F.light } }), shot: () => { render(); return renderer.domElement; }, go: s => { if (s.yard !== YARD) return swap(s.yard, s); if (walk.floor(s.x, s.z) !== null) { stand(s.x, s.z, s.yaw, s.pitch); here(true); F.idle = 0; if (s.up) top.go({ at: s.up }); else if (top.on) top.go(false); } } };
import('./notes.js');
