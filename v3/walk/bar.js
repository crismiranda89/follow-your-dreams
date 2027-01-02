// The frame around the walk: how the page lies, the menu top right (the same one as on the house page), the two sticks, and the GoPro lens.
import { t } from './words.js';
const $ = id => document.getElementById(id), root = document.documentElement, buzz = ms => { try { navigator.vibrate?.(ms); } catch { } };

// ---------- the page as it is read. Where a phone cannot lock its screen lying down the whole body is turned by a quarter (class turned): the left of the page is then the top of the phone.
// at(e): where a finger is on the page, box(el): where a thing is on the page. Everything that reads a position goes through these two.
export const page = { w: innerWidth, h: innerHeight, turned: false };
export const at = e => page.turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
export const box = el => { const r = el.getBoundingClientRect(); return page.turned ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : r; };

// ---------- a stick: a ring with a knob. The finger that pressed it keeps it, also outside the ring; free() lets go; held: a finger is on it
export function makeStick(pad, move) {
  const knob = pad.lastElementChild; let id = null; const put = (x, y) => { const k = pad.clientWidth * .28; knob.style.transform = x || y ? `translate(${x * k}px,${y * k}px)` : ''; move(x, y); };
  const push = e => { const b = box(pad), R = b.width / 2, [px, py] = at(e); let x = (px - b.left - R) / R, y = (py - b.top - R) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } put(x, y); };
  const free = () => { if (id === null) return; const was = id; id = null; put(0, 0); try { pad.releasePointerCapture(was); } catch { } };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; pad.setPointerCapture(id); pad.classList.add('used'); push(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id) push(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { if (e.pointerId === id) free(); }); return { free, get held() { return id !== null; } };
}

// ---------- two fingers. A browser sends a click only for a finger that is alone on the screen: with one thumb on a stick every button was dead for the other.
// So a touch that shared the screen and comes up on the button where it went down clicks it here. Alone it stays the click of the browser; should that one come as well, it is left out
function twoThumbs() {
  const down = new Map(), on = e => { const q = document.elementFromPoint(e.clientX, e.clientY); return q?.closest('button,a') || q; }; let did = null;
  addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; if (e.isPrimary) down.clear(); down.set(e.pointerId, { q: on(e), x: e.clientX, y: e.clientY }); if (down.size > 1) for (const p of down.values()) p.two = true; }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { const p = down.get(e.pointerId); down.delete(e.pointerId); if (n === 'pointerup' && p?.two && p.q && on(e) === p.q && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 24) { did = { x: e.clientX, y: e.clientY, t: e.timeStamp }; p.q.click?.(); } }, true);
  addEventListener('click', e => { if (e.isTrusted && did && e.timeStamp - did.t < 400 && Math.hypot(e.clientX - did.x, e.clientY - did.y) < 30) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}

// ---------- the menu, and lying down in full screen
// on.open(): the menu opens, on.turn(): the page lies the other way now, on.words(), on.gopro(yes), on.how(): how to move; hand: a touch screen; levels, level, set: the Quality switch of the newer look (the same three the map takes), without it its place stays hidden
export function makeBar({ hand, track, on, levels = [], level = () => '', set: choose = () => { } }) {
  const M = $('menu'), B = $('burger'), sheet = M.querySelector('.sheet'), isOpen = () => root.classList.contains('menu'), cl = v => Math.min(1, Math.max(0, v));
  twoThumbs();
  // Chrome bends what lies behind the edge of the glass; the others blur it (app.js of the house page)
  let lw = 0, lh = 0; const lens = () => { if (!navigator.userAgentData) return; const w = sheet.offsetWidth, h = sheet.offsetHeight; if (w === lw && h === lh) return; lw = w; lh = h; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h), R = 29, E = 26;
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) { const X = x + .5 - w / 2, Y = y + .5 - h / 2, qx = Math.abs(X) - w / 2 + R, qy = Math.abs(Y) - h / 2 + R, ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay), deep = R - l - Math.min(Math.max(qx, qy), 0), k = Math.pow(cl(1 - deep / E), 2.2); let nx = 0, ny = 0; if (l > 0) { nx = ax / l; ny = ay / l; } else if (qx > qy) nx = 1; else ny = 1; d.data[p] = 128 - 127 * k * nx * Math.sign(X); d.data[p + 1] = 128 - 127 * k * ny * Math.sign(Y); d.data[p + 2] = 128; d.data[p + 3] = 255; }
    g.putImageData(d, 0, 0); const f = $('glass'), i = f.querySelector('feImage'); for (const e of [f, i]) { e.setAttribute('width', w); e.setAttribute('height', h); } i.setAttribute('href', c.toDataURL()); sheet.classList.add('lens'); };
  const set = o => { if (o === isOpen()) return; if (o) { lens(); sheet.scrollTop = 0; on.open(); track('menu'); } root.classList.toggle('menu', o); B.setAttribute('aria-expanded', o); B.setAttribute('aria-label', t(o ? 'Close the menu' : 'Open the menu')); if (!o && sheet.contains(document.activeElement)) B.focus({ preventScroll: true }); buzz(10); };      // the keys do not lose their place when the row that had them goes away
  B.onclick = () => set(!isOpen()); M.onclick = e => { if (e.target === M) set(false); };
  // while it is open the keys belong to it: Escape closes, Tab goes round inside
  addEventListener('keydown', e => { if (!isOpen()) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { set(false); B.focus(); } else if (e.key === 'Tab') { const b = [B, ...sheet.querySelectorAll('button,a')].filter(q => q.offsetParent !== null || q === B), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
  addEventListener('pageshow', e => e.persisted && set(false));

  // want: he asked for lying down. wait: the phone is still turning by itself. With the lock the phone lies down; without it the page is turned, as long as the phone is held upright
  // none: this phone has no full screen for a page, or refused it. Then the row can only turn the page: it is named after that, and it goes while the phone lies down by itself
  const ask = root.requestFullscreen || root.webkitRequestFullscreen, full = () => document.fullscreenElement || document.webkitFullscreenElement || null, isOn = () => hand ? want : !!full(); let want = false, wait = false, had = false, none = !ask, pushed = false, was = '', nth = 0, lay;
  const say = () => { const L = $('lie'), o = isOn(), gone = none && !o && !(hand && innerWidth < innerHeight); L.firstElementChild.textContent = t(o ? full() || wait ? 'Leave full screen' : 'Back to upright' : hand ? 'Landscape, full screen' : 'Full screen'); L.dataset.on = o ? 1 : 0; if (L.hidden !== gone) { L.hidden = gone; if (isOpen()) lens(); } };
  const back = () => { if (pushed) { pushed = false; history.back(); } };
  lay = () => { const W = innerWidth, H = innerHeight; if (none && want && !wait && W > H && !full()) { want = false; back(); } const k = [W, H, want, wait].join(); if (k === was || !W || !H) return; was = k; const before = page.w > page.h, turned = hand && want && !wait && W < H, moved = turned !== page.turned; page.turned = turned; page.w = turned ? H : W; page.h = turned ? W : H;
    root.style.setProperty('--pw', page.w + 'px'); root.style.setProperty('--ph', page.h + 'px'); root.classList.toggle('turned', turned); root.classList.toggle('lie', page.w > page.h && page.h < 600); say(); if (moved || before !== page.w > page.h) on.turn(); };
  const leave = () => { want = wait = had = false; try { screen.orientation.unlock(); } catch { } back(); lay(); say(); }, out = async () => { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { } };
  async function lie(yes) {
    const me = ++nth; if (!yes) { const f = full(); leave(); if (f) await out(); return; }
    want = true; if (ask) {
      wait = true; lay(); try { await (ask.call(root, { navigationUI: 'hide' }) || new Promise(r => { document.addEventListener('webkitfullscreenchange', r, { once: true }); setTimeout(r, 900); })); } catch { }      // an older Safari answers only with the event
      if (me !== nth) { if (!want && full()) await out(); return; }      // he pressed again before the browser answered: out of it again, and no lock
      had = !!full(); none = hand && !had; if (had && hand) try { await Promise.race([screen.orientation.lock('landscape'), new Promise((_, no) => setTimeout(no, 1500))]); } catch { }
      if (me !== nth) return; wait = false; if (!hand && !had) want = false; }
    lay(); say(); if (want && hand && !full() && !pushed) { history.pushState({ lie: 1 }, ''); pushed = true; }      // no full screen here: the back gesture leaves it too
  }
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { if (full()) { had = true; none = false; } else if (had) leave(); say(); });
  addEventListener('popstate', () => { if (pushed) { pushed = false; if (want && !full()) leave(); } }); for (const n of ['resize', 'orientationchange']) addEventListener(n, () => lay()); window.visualViewport?.addEventListener('resize', () => lay());
  addEventListener('keydown', e => { if (e.key === 'Escape' && want && page.turned) lie(false); });
  // a page that opens again lying down (the other backyard): turned at once, and the first touch asks for the full screen again, which needs a finger
  const stay = () => { want = true; lay(); say(); addEventListener('pointerup', () => { if (want && !full()) lie(true); }, { once: true, capture: true }); };
  const away = f => { if (!pushed) return f(); pushed = false; addEventListener('popstate', f, { once: true }); history.back(); };      // leave this page for another without our own step in the history

  const Q = $('level'); if (levels.length) { Q.hidden = false; Q.append(Object.assign(document.createElement('span'), { id: 'q' }), ...levels.map(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.dataset.n = n; b.onclick = () => { if (v !== level()) { set(false); choose(v); } }; return b; })); }
  $('gopro').onclick = () => { const o = $('gopro').getAttribute('aria-checked') !== 'true'; track('gopro-' + (o ? 'on' : 'off')); on.gopro(o); buzz(12); setTimeout(() => set(false), 240); };      // the switch is seen to move, then the glass opens the view
  $('lie').onclick = () => { const o = !isOn(); track(o ? 'landscape' : 'landscape-off'); set(false); lie(o); };
  $('how').onclick = () => { track('how'); set(false); on.how(); };
  $('lang').onclick = () => { root.lang = root.lang === 'pt' ? 'en' : 'pt'; on.words(); try { localStorage.casaLang = root.lang; } catch { } };
  (window.requestIdleCallback || setTimeout)(lens); lay();
  return { set, lie, lay, stay, away, get open() { return isOpen(); }, get on() { return isOn(); }, wide(o) { $('gopro').setAttribute('aria-checked', o); },
    words() { const p = root.lang === 'pt'; B.setAttribute('aria-label', t(isOpen() ? 'Close the menu' : 'Open the menu')); $('lang').setAttribute('aria-label', p ? 'Português' : 'English'); $('lang').setAttribute('aria-checked', !p); $('vr').href = 'vr.html' + (p ? '?lang=pt' : '?lang=en'); for (const b of Q.children) { b.textContent = t(b.id ? 'Quality' : b.dataset.n); if (!b.id) b.setAttribute('aria-pressed', b.dataset.v === level()); } Q.setAttribute('aria-label', t('Quality')); say(); if (isOpen()) lens(); } };
}

// ---------- the lens. k bends: 1 is an ordinary camera, K a GoPro. A thing at the angle a from the middle stands f / k * tan(k * a) dots from the middle of the page; f is the size of things in the middle
export const K = .43, SIDE = Math.PI / 3, spread = (r, f, k) => Math.atan(k * r / f) / k, reach = (a, f, k) => k * a < 1.5 ? f / k * Math.tan(k * a) : null;
// The scene is drawn straight and wide into a picture (4 samples a dot, so edges stay smooth), then bent in one pass. isXRRenderTarget: three.js writes the same finished colours there as on the page, with the same programs, so nothing is compiled again
export function makeLens(THREE, renderer) {
  const u = { uT: { value: null }, uH: { value: new THREE.Vector2() }, uL: { value: new THREE.Vector4() } }, mesh = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    // uH: half the page. uL: f, k, tangent at the corner / distance of the corner, dots of the wide picture for one dot here in the middle
    fragmentShader: `varying vec2 vQ; uniform sampler2D uT; uniform vec2 uH; uniform vec4 uL;
void main(){ vec2 p=vQ*uH; float r=max(length(p),1e-3), q=uL.y*r/uL.x, a=atan(q)/uL.y, n=tan(a); vec2 d=p/r, s=.5/(uH*uL.z); vec2 m=.5+d*n*s;
 float w=(1.+n*n)/(1.+q*q)*uL.w; vec2 N=vec2(textureSize(uT,0)); vec3 c=vec3(0.);   // w: dots of the wide picture along one dot here
 if(w<1.7){ // the middle is a little larger than it was drawn: read so that it stays sharp, sixteen dots in five reads
  vec2 x=m*N, b=floor(x-.5)+.5, e=x-b, w0=e*(-.5+e*(1.-.5*e)), w1=1.+e*e*(-2.5+1.5*e), w2=e*(.5+e*(2.-1.5*e)), w3=e*e*(-.5+.5*e), h=w1+w2, A=(b-1.)/N, B=(b+w2/h)/N, C=(b+2.)/N;
  vec4 t=vec4(texture2D(uT,B).rgb,1.)*h.x*h.y+vec4(texture2D(uT,vec2(B.x,A.y)).rgb,1.)*h.x*w0.y+vec4(texture2D(uT,vec2(A.x,B.y)).rgb,1.)*w0.x*h.y+vec4(texture2D(uT,vec2(C.x,B.y)).rgb,1.)*w3.x*h.y+vec4(texture2D(uT,vec2(B.x,C.y)).rgb,1.)*h.x*w3.y; c=clamp(t.rgb/t.w,0.,1.); }
 if(w>1.1){ // towards the corners much is pressed into one dot: read along it, so that nothing flickers
  vec2 g=d*w*.2/N; vec3 o=vec3(0.); for(int i=-2;i<=2;i++) o+=texture2D(uT,m+g*float(i)).rgb; c=mix(c,o*.2,smoothstep(1.1,1.7,w)); }
 gl_FragColor=vec4(c,1.); }` })), cam = new THREE.Camera(), size = new THREE.Vector2(); mesh.frustumCulled = false; let T = null;
  return { scale: 1.5, get target() { return T; }, drop() { T?.dispose(); T = null; },
    // w, h: the page; f, k: the lens; c: the camera, already wide enough for the corner
    draw(scene, c, w, h, f, k) {
      renderer.getDrawingBufferSize(size); const m = Math.min(Math.max(1, Math.min(this.scale, Math.sqrt(8e6 / (size.x * size.y)))), renderer.capabilities.maxTextureSize / Math.max(size.x, size.y)), W = Math.round(size.x * m), H = Math.round(size.y * m);
      if (!T) { T = new THREE.WebGLRenderTarget(W, H, { samples: 4, colorSpace: THREE.SRGBColorSpace, internalFormat: 'RGBA8', generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, resolveDepthBuffer: false }); T.isXRRenderTarget = true; } else if (T.width !== W || T.height !== H) T.setSize(W, H);
      const R = Math.hypot(w, h) / 2, n = Math.tan(spread(R, f, k)); u.uT.value = T.texture; u.uH.value.set(w / 2, h / 2); u.uL.value.set(f, k, n / R, (H / h) * (R / n) / f * (h / size.y)); renderer.setRenderTarget(T); renderer.render(scene, c); renderer.setRenderTarget(null); renderer.render(mesh, cam);
    } };
}
