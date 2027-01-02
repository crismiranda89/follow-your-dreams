// Walk through the house: drag to look, a thumb circle or keys to walk, tap a piece of furniture or a door to change it. With the pool or with the garden behind the house.
import * as THREE from '../lib/three.module.min.js';
import { loadFather } from './view.js';
import { loadWalk } from './floor.js';
import { Grab } from './grab.js';
import { loadDoors } from './doors.js';
import { makeReal } from './realism.js';
import { t } from './words.js';
import { makeMap, room } from './map.js';
import { makeColours } from './colours.js';
const $ = id => document.getElementById(id), P = Math.PI, YARD = document.body.dataset.yard, KEEP = 'casa-3d-at', EYE = 1.62, WALK = 2.1, RUN = 5, track = n => window.TRACK?.('3d-' + n), HAND = matchMedia('(pointer: coarse)').matches, MEM = navigator.deviceMemory || (HAND ? 6 : 8);
// yaw: 0 looks to the back of the house, P/2 to the pool, P to the front, -P/2 to the gate
const PLACES = [{ n: 'Living room', x: 3.72, z: -4.05, yaw: 2.45, pitch: -.1 }, { n: 'Kitchen', x: 5.7, z: -4.2, yaw: -P / 2 - .3 }, { n: 'Suite', x: 17.3, z: -1.3, yaw: P / 2 - .9, pitch: -.1 }, { n: 'Office', x: 17.2, z: -5.5, yaw: .5, pitch: -.1 }, { n: 'Bedroom 1', x: 10.6, z: -1.1, yaw: 0, pitch: -.1 }, { n: 'Bedroom 2', x: 13.7, z: -1.1, yaw: 0, pitch: -.1 }, { n: 'Bathroom', x: 11.72, z: -6.62, yaw: 1.12, pitch: -.14 }, { n: 'Second bathroom', x: 14.72, z: -6.62, yaw: 1.12, pitch: -.14 },
  { n: 'Terrace', x: 7.4, z: 2.2, yaw: P / 2 - .5 }, { n: 'Garden', x: -4.5, z: 3.4, yaw: P / 2 }, ...(YARD === 'pool' ? [{ n: 'Pool', x: -13.7, z: 6.4, yaw: 1.15, pitch: -.08 }, { n: 'Pergola', x: -21.6, z: .7, yaw: -P / 2 - .25 }] : [{ n: 'Oak', x: -15.2, z: 5.2, yaw: 1.2, pitch: .14 }, { n: 'Tree house', x: -18.6, z: 5.3, yaw: .9, pitch: .16 }])];
const area = (x, z, was) => { const m = was === 'in' ? .3 : 0; return x > -m && x < 18.3 + m && z < m && z > -8.2 - m && !(x < 5.2 - m && z < -5 - m) ? 'in' : x < (was === 'pool' ? -7 : -8) ? 'pool' : 'front'; };
const F = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, vy: 0, vp: 0, stick: [0, 0], ratio: Math.min(devicePixelRatio || 1, HAND ? MEM >= 8 ? 2 : 1.5 : 2), slow: 0, light: 0, ms: 16, place: 0, area: 'in', fade: 0, to: 1, idle: 0 };
const bar = v => { $('bar').style.transform = `scaleX(${v})`; }, fail = (s, e) => { console.warn(e); document.body.classList.add('bad'); $('msg').textContent = t(s); };
const map = makeMap({ yard: YARD, places: PLACES, go: i => { track(PLACES[i].n.toLowerCase().replace(' ', '-')); jump(i); } });
let home, walk, grab, doors, real, renderer, cam, scene, size = '', last = 0, drawn = 0, walked = false, looked = false, next = null, told = -1e9, bye = 0; const said = {};
const tell = (s, key, ms = 1600) => { if (key) said[key] = 1; told = performance.now(); $('tip').textContent = t(s); $('tip').classList.add('on'); clearTimeout(bye); bye = setTimeout(() => $('tip').classList.remove('on'), ms); };

// ---------- words and buttons
function words() {
  const pt = document.documentElement.lang === 'pt'; document.title = t('Inside the house, 3D'); for (const e of document.querySelectorAll('[data-t]')) { e.dataset.en ||= e.textContent; e.textContent = pt && e.dataset.pt || t(e.dataset.en); } $('back').href = (pt ? './?lang=pt' : './') + '#close'; $('yard').setAttribute('aria-label', t('Your backyard')); for (const b of $('yard').children) b.setAttribute('aria-label', t(b.dataset.v === 'pool' ? 'With pool' : 'With the oak')); map.words();
  $('hint').lastElementChild.textContent = t(HAND ? 'Drag to look. Use the circle to walk.' : 'Drag to look. W A S D or the arrows to walk.');
  here(true);
  if (grab?.on) grab.list(grab.page);
}
function here(force) {      // which place you are at now: the name and the buttons follow your feet
  let best = F.place, d = 1e9; PLACES.forEach((p, i) => { const q = Math.hypot(p.x - F.x, p.z - F.z) + (area(p.x, p.z) === F.area ? 0 : 6) - (i === F.place ? 1 : 0); if (q < d) { d = q; best = i; } }); if (best === F.place && !force) return; F.place = best; window.PLACE = '3d-' + PLACES[best].n.toLowerCase().replace(' ', '-');
  map.near = PLACES[best].n; $('tree').hidden = YARD !== 'garden' || !['Garden', 'Oak', 'Tree house'].includes(PLACES[best].n);
}
const stand = (x, z, yaw, pitch = 0) => { F.x = x; F.z = z; F.yaw = yaw; F.pitch = pitch; F.y = walk.floor(x, z) ?? 0; F.vy = F.vp = 0; F.area = area(x, z, ''); };
const jump = i => { if (grab?.on) grab.close(); next = () => { const p = PLACES[i]; F.place = i; stand(p.x, p.z, p.yaw, p.pitch); here(true); }; F.to = 0; F.idle = 0; };
// the other backyard: another set of light and ground, so the page opens again where you stand, with the last picture under the loading line
function swap(yard) {
  if (yard === YARD) return; track('yard-' + yard); const c = document.createElement('canvas'), k = 360 / renderer.domElement.width; c.width = 360; c.height = Math.round(renderer.domElement.height * k); render(); c.getContext('2d').drawImage(renderer.domElement, 0, 0, c.width, c.height);
  const out = F.area === 'pool'; try { sessionStorage.setItem(KEEP, JSON.stringify({ at: out ? null : [F.x, F.z, F.yaw, F.pitch], place: out ? PLACES.length - 2 : F.place, pic: c.toDataURL('image/jpeg', .7) })); } catch { } const q = new URLSearchParams(location.search); q.set('yard', yard); q.set('lang', document.documentElement.lang); location.replace(location.pathname + '?' + q);
}

// ---------- picture
// how near things may come before they are cut: as far as the closest wall or table allows, so that far away two surfaces 1 cm apart stay apart
let felt = null; const close = () => { if (felt && Math.hypot(F.x - felt[0], F.z - felt[1]) < .05) return; felt = [F.x, F.z]; const n = Math.max(.08, Math.min(.3, (walk.gap(F.x, F.z) - .05) / 2.1)); if (Math.abs(n - cam.near) > .01) { cam.near = n; cam.updateProjectionMatrix(); } };
const fit = () => { const el = renderer.domElement, w = el.clientWidth, h = el.clientHeight, k = w + 'x' + h + F.ratio; if (k === size || !w || !h) return; size = k; renderer.setPixelRatio(F.ratio); renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 62; cam.updateProjectionMatrix(); };
function render() { if (real && !F.light) real.tick(cam.position); renderer.render(scene, cam); }
// too slow on this phone for a second and a half: a little less sharp first, then fewer leaves and no mirrors
const lighter = () => { if (F.ratio > 1) F.ratio = Math.max(1, F.ratio * .82); else if (F.light < 2) F.light++; };
const keys = new Set();
function step(dt, now) {
  const k = (...c) => c.some(c => keys.has(c)) ? 1 : 0; const a = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + F.stick[0], b = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + F.stick[1], m = Math.hypot(a, b);
  if (m > .05) { const v = (k('ShiftLeft', 'ShiftRight') ? RUN : HAND ? 2.6 : WALK) * Math.min(1, m) / m * dt, c = Math.cos(F.yaw), s = Math.sin(F.yaw); [F.x, F.z] = walk.step(F.x, F.z, (a * c + b * s) * v, (-a * s + b * c) * v); F.idle = 0; if (!walked) { walked = true; track('walk'); touched(); } }
  if (!look && Math.abs(F.vy) + Math.abs(F.vp) > 1e-4) { F.yaw += F.vy; F.pitch = Math.max(-1.4, Math.min(1.4, F.pitch + F.vp)); F.vy *= .9; F.vp *= .88; F.idle = 0; }
  const y = walk.floor(F.x, F.z); if (y !== null) F.y += (y - F.y) * Math.min(1, dt * 12); if (F.fade !== F.to) { F.fade = F.to > F.fade ? Math.min(F.to, F.fade + dt / .32) : Math.max(F.to, F.fade - dt / .14); F.idle = 0; if (!F.fade && next) { next(); next = null; F.to = 1; } }
  fit(); close(); cam.position.set(F.x, F.y + EYE, F.z); cam.rotation.set(F.pitch, F.yaw, 0, 'YXZ'); cam.updateMatrixWorld(); doors?.tick(dt, cam.position); F.area = area(F.x, F.z, F.area); here(); map.at(F.x, F.z, F.yaw, F.area !== 'in');
  home.garden.scale1 = F.light > 1 ? .3 : F.light ? .5 : 1; home.near(F.light > 1 ? null : F.area, F.x, F.z, F.y + EYE); home.fine.on = !F.light; home.tick(dt); home.U.uFade.value = F.fade; home.U.uTime.value = now / 1000 % 1000;
  if (grab) { if (F.area !== 'in' && grab.on) grab.close(); grab.show(cam.position); grab.shine(dt); } const out = F.area !== 'in'; if (out !== document.body.classList.contains('out')) document.body.classList.toggle('out', out);
  // what a tap does, said once for each kind of thing when it is in front of you
  if (looked && now - told > 9000) { const r = F.area === 'in' ? room(F.x, F.z) : ''; if (!said.kitchen && r === 'Kitchen') tell('Tap the cupboards to change their colour', 'kitchen', 5200); else if (!said.things && r === 'Living room' && home.living.now) tell('Tap the furniture to change its colour', 'things', 5200); else if (!said.stone && YARD === 'pool' && F.area !== 'in' && F.x < -3) tell('Tap the stone to change its colour', 'stone', 5200); }
}
function tick(now) {
  if (document.hidden) return; const ms = now - last; F.idle += ms; if (F.idle > 2500 && now - drawn < 45) return; const dt = Math.min(.1, Math.max(.001, (now - drawn) / 1000)); last = drawn = now; step(dt, now); renderer.info.reset(); render();
  if (ms < 250 && F.idle < 2500) { F.ms += (ms - F.ms) * .05; F.slow = F.ms > 25 ? F.slow + dt : 0; if (F.slow > 1.5) { lighter(); F.slow = 0; F.ms = 16; } }
}

// ---------- fingers, mouse, keys
let look = null, press = null, thumb = null, hovered = 0; const ray = new THREE.Raycaster();
const aim = e => { const q = $('c').getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), cam); return ray.ray; }, over = e => { if (!grab) return null; const r = aim(e); return grab.look(r.origin, r.direction, F.area === 'in'); };
const hover = q => { if (!grab) return; grab.near = q?.s || null; grab.hover([q]); $('c').style.cursor = q ? 'pointer' : ''; }, touched = () => document.body.classList.add('touched'), calm = () => { keys.clear(); press = look = thumb = null; grab?.drop(); F.stick = [0, 0]; $('knob').style.transform = ''; };
function controls() {
  const c = $('c'), pad = $('pad'), push = e => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } F.stick = [x, y]; $('knob').style.transform = `translate(${x * R * .56}px,${y * R * .56}px)`; };
  pad.addEventListener('pointerdown', e => { thumb = e.pointerId; pad.setPointerCapture(thumb); push(e); e.preventDefault(); }); pad.addEventListener('pointermove', e => { if (e.pointerId === thumb) push(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { if (e.pointerId === thumb) { thumb = null; F.stick = [0, 0]; $('knob').style.transform = ''; } });
  // a tap on a piece opens its menu; pulling it moves it; anything else turns your head
  c.addEventListener('pointerdown', e => { if (look || press) return; F.idle = 0; F.vy = F.vp = 0; const q = over(e), mode = grab?.mode; c.setPointerCapture(e.pointerId); press = { id: e.pointerId, q, x: e.clientX, y: e.clientY, mode, far: false }; });
  c.addEventListener('pointermove', e => {
    F.idle = 0; const p = press; if (p?.id === e.pointerId) {
      const dx = e.clientX - p.x; if (!p.far && Math.hypot(dx, e.clientY - p.y) < 8) return;
      if (!p.far) { p.far = true; p.does = grab?.mode === 'rotate' ? 'turn' : grab?.mode === 'move' ? 'move' : 'look'; if (p.does === 'move') { const r = aim({ clientX: p.x, clientY: p.y }); grab.take(grab.cur, r.origin, r.direction); } if (p.does === 'look') { press = null; look = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } }
      if (p.does === 'turn') { grab.turn(dx * .01); p.x = e.clientX; } else { const r = aim(e); grab.drag(r.origin, r.direction); } return;
    }
    if (look?.id !== e.pointerId) { if (!look && e.pointerType === 'mouse' && e.timeStamp - hovered > 60) { hovered = e.timeStamp; hover(over(e)); } return; }
    const s = (HAND ? 1.5 : 1.15) * 2 * Math.tan(cam.fov * P / 360) / c.clientHeight; F.vy = (e.clientX - look.x) * s; F.vp = (e.clientY - look.y) * s; F.yaw += F.vy; F.pitch = Math.max(-1.4, Math.min(1.4, F.pitch + F.vp)); look.x = e.clientX; look.y = e.clientY; look.t = performance.now(); if (!looked) { looked = true; track('look'); touched(); }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, e => { if (look?.id === e.pointerId) { if (performance.now() - look.t > 60) F.vy = F.vp = 0; look = null; } if (press?.id === e.pointerId) { const p = press; press = null; if (p.far) { grab.drop(); if (grab.mode === 'move') grab.close(); } else if (n === 'pointerup' && grab) { if (p.q?.s) { track('tap-' + p.q.s.id.replace(/\d+$/, '')); looked = true; said.things = 1; $('tip').classList.remove('on'); } else if (p.q?.x) track(p.q.x === paint ? 'colour-' + p.q.name : 'door'); grab.click(p.q); } } });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Key[WASD]$|Shift)/.test(e.code)) { keys.add(e.code); F.idle = 0; if (e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') e.preventDefault(); } if (e.code === 'Escape' && grab?.on) grab.close(); if (e.code === 'KeyM') $('map').click(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', calm); document.addEventListener('visibilitychange', () => { last = drawn = performance.now(); if (document.hidden) calm(); }); addEventListener('resize', () => { F.idle = 0; });
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
}

// ---------- start
$('lang').onclick = () => { const l = document.documentElement.lang = document.documentElement.lang === 'pt' ? 'en' : 'pt'; words(); try { localStorage.casaLang = l; } catch { } }; $('again').onclick = () => location.reload(); $('shut').onclick = () => grab?.close();
for (const b of $('yard').children) { b.setAttribute('aria-pressed', b.dataset.v === YARD); b.onclick = () => swap(b.dataset.v); }
// the next colour of a thing. What he chose stays when the other yard opens
const KINDS = { kitchen: [['white', 'White cupboards'], ['green', 'Green cupboards'], ['blue', 'Blue cupboards'], ['sand', 'Sand cupboards']], stone: [['1', 'Travertine'], ['2', 'Light stone'], ['3', 'Dark stone']] }, COL = { kitchen: 'white', stone: '1' }; let paint = null;
const colour = (k, v, quiet) => { const q = KINDS[k].find(q => q[0] === v) || KINDS[k][0]; COL[k] = q[0]; k === 'kitchen' ? home.fronts?.(q[0]) : home.stone?.(q[0]); try { sessionStorage.setItem('casa-3d-' + k, q[0]); } catch { } F.idle = 0; if (!quiet) { said[k] = 1; tell(q[1]); } };
const nextColour = k => { const L = KINDS[k]; colour(k, L[(L.findIndex(q => q[0] === COL[k]) + 1) % L.length][0]); };
let kept = null; try { kept = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP); } catch { } if (kept?.pic) { $('load').style.backgroundImage = `url(${kept.pic})`; $('load').classList.add('was'); }
words(); bar(.04);
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (e) { fail('This browser cannot show it. Try Chrome or Safari, up to date.', e); throw e; }
try {
  // the loading line: the big files count by how much of them has arrived
  let got = .04; const real0 = window.fetch, more = d => { got = Math.min(.94, got + d); bar(got); }; window.fetch = async (...a) => { const r = await real0(...a); more(.018); return r; };
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.info.autoReset = false; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(78, 1, .05, 4000);
  [walk, home] = await Promise.all([loadWalk(), loadFather(() => more(.2))]); window.fetch = real0; scene.add(home); grab = new Grab(home, walk); grab.flat = true; scene.add(grab.group); doors = await loadDoors(home, walk); scene.add(doors.group); paint = makeColours({ home, tap: nextColour }); grab.extra.push(doors, paint); for (const k of Object.keys(KINDS)) try { const v = sessionStorage.getItem('casa-3d-' + k); if (v && v !== KINDS[k][0][0]) colour(k, v, true); } catch { }
  const w = decodeURIComponent(location.hash.slice(1)), i = kept ? kept.place : Math.max(0, PLACES.findIndex(p => p.n.toLowerCase().replace(' ', '-') === w)), p = PLACES[i] || PLACES[0]; F.place = PLACES.indexOf(p); if (kept?.at && walk.floor(kept.at[0], kept.at[1]) !== null) stand(...kept.at); else stand(p.x, p.z, p.yaw, p.pitch);
  if (MEM >= 8) real = makeReal({ renderer, home, size: HAND ? 384 : 512 }); controls(); here(true); bar(1); drawn = last = performance.now(); step(.001, last); render(); document.body.classList.remove('busy'); $('load').classList.add('gone'); setTimeout(() => { $('load').hidden = true; }, 600); renderer.setAnimationLoop(tick); window.READY = YARD; track('open-' + YARD);
} catch (e) { fail('It did not load. Check the connection and try again.', e); }
window.WALK3D = { scene, F, PLACES, jump, COL, map, colour, get cam() { return cam; }, what: (x, y) => { const q = over({ clientX: x, clientY: y }); return q?.s?.id || q?.name || ''; }, get home() { return home; }, get grab() { return grab; }, get walk() { return walk; }, renderer, keys };
// what the owner's note button (notes.js) needs to know; it shows only where he is signed in
window.NOTE = { page: '3d', now: () => ({ place: (F.area === 'in' && room(F.x, F.z)) || PLACES[F.place].n, spot: { x: +F.x.toFixed(2), z: +F.z.toFixed(2), yaw: +F.yaw.toFixed(2), pitch: +F.pitch.toFixed(2), yard: YARD, stone: COL.stone, kitchen: COL.kitchen, look: F.look, ms: Math.round(F.ms), ratio: +F.ratio.toFixed(2), light: F.light } }), shot: () => { render(); return renderer.domElement; }, go: s => { if (s.yard !== YARD) return swap(s.yard); if (walk.floor(s.x, s.z) !== null) { stand(s.x, s.z, s.yaw, s.pitch); here(true); F.idle = 0; } } };
import('./notes.js');
