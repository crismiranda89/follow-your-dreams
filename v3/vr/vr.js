// The house from fixed places: six pictures around your head plus the distance of every point, so near things move in front of far ones, and in a headset each eye gets its own view.
// Room axes as in WebXR: x right, y up, -z forward, metres; the middle of the pictures is your head. Made by film-src/vr (page_js.py puts the drawing part in).
const $ = id => document.getElementById(id), canvas = $('c'), DATA = 'places/', CELL = 8, LEAN = .3, NECK = .11, EYE = 1.6, FACES = ['front', 'right', 'back', 'left', 'up', 'down'];
const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
const BASE = [[0, 0, -1, 1, 0, 0, 0, 1, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 0, 1, -1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 0, -1, 0, 1, 0], [0, 1, 0, 1, 0, 0, 0, 0, 1], [0, -1, 0, 1, 0, 0, 0, 0, -1]];
let SPOTS = [], marks = [], cur = -1, lift = 0, session = null, space = null, home = null, yaw = 0, fade = 0, going = false, aimed = -1, rays = [], pt = document.documentElement.lang === 'pt';
const T = { en: { tree: 'The treehouse is only an idea. It is not included in the price.', back: '← The house', drag: 'Drag to look around', load: 'Loading', off: 'This did not load. Check the connection and try again.', again: 'Try again', none: 'This browser cannot show it. Try Chrome or Safari, up to date.', vr: 'Enter in VR', places: 'Places', title: 'Inside the house, 360°' },
  pt: { tree: 'A casa na árvore é apenas uma ideia. Não está incluída no preço.', back: '← A casa', drag: 'Arraste para olhar à volta', load: 'A carregar', off: 'Não carregou. Veja a ligação e tente outra vez.', again: 'Tentar outra vez', none: 'Este navegador não consegue mostrar. Experimente o Chrome ou o Safari, atualizados.', vr: 'Entrar em VR', places: 'Lugares', title: 'Dentro da casa, 360°' } };
const t = k => T[pt ? 'pt' : 'en'][k], named = o => o[pt ? 'pt' : 'en'], track = n => window.TRACK && TRACK(n);
if (!gl) { $('msg').textContent = t('none'); document.body.classList.add('bad'); throw Error('no WebGL 2'); }

// ---------- drawing
function prog(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n' + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = { p }; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return u;
}
// The shape of a spot is made of rectangles (spots/layers.cpp): plain ones, ones cut out along the edge of a thing, and what is hidden behind things. A point's place in the picture follows from its place in the room.
const VS = `layout(location=0) in vec3 at;layout(location=1) in uvec2 cut;uniform mat4 vp;uniform mat3 base;uniform vec3 eye;out vec3 q;flat out uvec2 c;void main(){q=at*base;c=cut;gl_Position=vp*vec4(at-eye,1.);}`;
const PLACE = `in vec3 q;flat in uvec2 c;out vec4 o;uniform sampler2D pic;uniform float fade;vec2 uv(){return vec2(q.y,-q.z)/q.x*.5+.5;}`;
const plain = prog(VS, PLACE + `void main(){o=vec4(texture(pic,uv()).rgb*fade,1.);}`);
const cutout = prog(VS, PLACE + `uniform highp usampler2D sheet;uniform float size;
void main(){vec2 p=uv(),d=p*size-vec2(c.y&65535u,c.y>>16)*${CELL}.-.5;vec3 rgb=texture(pic,p).rgb;ivec2 i=ivec2(floor(d));vec2 f=d-vec2(i);uint me=(c.x>>24)&15u;ivec2 t=ivec2(c.x&255u,(c.x>>8)&65535u)*${CELL};float a=0.;
for(int k=0;k<4;k++){ivec2 e=ivec2(k&1,k>>1);vec2 w=mix(1.-f,f,vec2(e));if(texelFetch(sheet,t+clamp(i+e,0,${CELL - 1}),0).r==me)a+=w.x*w.y;}
a=clamp((a-((c.x>>28)>0u?.9:.5))/max(fwidth(a),.001)+.5,0.,1.);if(a<.05)discard;o=vec4(rgb*fade,a);}`);
const mark = prog(`uniform mat4 vp;uniform vec3 at,right,up;out vec2 a;void main(){a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=vp*vec4(at+a.x*right+a.y*up,1.);}`,
`in vec2 a;out vec4 o;uniform float kind,on,fade;uniform sampler2D pic;
void main(){vec3 c=on>.5?vec3(1.,.78,.35):vec3(1.);
if(kind<.5){float r=length(a),w=fwidth(r),ring=smoothstep(.72-w,.72,r)*(1.-smoothstep(1.-w,1.,r)),f=(1.-smoothstep(.72-w,.72,r))*(on>.5?.45:.18);o=vec4(c,(ring*.95+f)*fade);}
else if(kind<1.5){vec4 t=texture(pic,vec2(a.x,-a.y)*.5+.5);o=vec4(t.rgb*(on>.5?c:vec3(1.)),t.a*fade);}
else o=vec4(c,.8*(1.-abs(a.x))*fade);}`);
const empty = gl.createVertexArray();
function tex(min, mag) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, mag], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
const pics = [...FACES, ...FACES, ...FACES].map(() => tex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR)), sheet = tex(gl.NEAREST, gl.NEAREST);      // the six pictures, the six of what is hidden, the six small soft ones behind everything
const shape = gl.createVertexArray(), points = gl.createBuffer(), order = gl.createBuffer(); let parts = [], ordered = 0;
gl.bindVertexArray(shape); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_INT, 20, 12); gl.bindVertexArray(null);
/** the file of rectangles -> points in the room, and which run of them belongs to which picture */
async function unfold(buf) {
  const h = new Uint32Array(buf, 0, 4), n = h[1], size = h[3], LEN = 28; if (h[0] !== 0x31534748 || buf.byteLength !== 16 + n * LEN + h[2] * CELL * CELL) throw Error('The shape of this spot does not fit.');
  const b = new Uint8Array(buf, 16), w = new Uint16Array(buf, 16), f = new Float32Array(buf, 16), u = new Uint32Array(buf, 16), out = new ArrayBuffer(n * 80), F = new Float32Array(out), U = new Uint32Array(out), runs = [];
  for (let i = 0, t = performance.now(); i < n; i++) {
    if (!(i & 4095) && performance.now() - t > 5) { await nextFrame(); t = performance.now(); }
    const p = i * LEN, face = b[p], layer = b[p + 1], s = b[p + 2], label = b[p + 3], x = w[p / 2 + 2], y = w[p / 2 + 3], tile = u[p / 4 + 2], cells = layer === 2 ? 64 : size / CELL >> layer, B = BASE[face], cut = label !== 255, last = runs[runs.length - 1];
    if (last && last.face === face && last.layer === layer && last.cut === cut) last.n++; else runs.push({ face, layer, cut, from: i, n: 1 });
    for (let k = 0; k < 4; k++) { const r = 1 / f[p / 4 + 3 + k], a = 2 * (x + (k & 1) * s) / cells - 1, c = 1 - 2 * (y + (k >> 1) * s) / cells, o = i * 20 + k * 5; for (let e = 0; e < 3; e++) F[o + e] = r * (B[e] + a * B[3 + e] + c * B[6 + e]); if (cut) { U[o + 3] = (tile | label << 24) >>> 0; U[o + 4] = (x | y << 16) >>> 0; } }
  }
  return { out, runs, n, size, sheet: new Uint8Array(buf, 16 + n * LEN), rows: h[2] / 256 * CELL };
}
const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
const mul = (p, v) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += p[k * 4 + i] * v[j * 4 + k]; return o; };
const rotY = (a, v) => { const c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], c * v[2] - s * v[0]]; };
const quat = (q, v) => { const t = [2 * (q.y * v[2] - q.z * v[1]), 2 * (q.z * v[0] - q.x * v[2]), 2 * (q.x * v[1] - q.y * v[0])]; return [v[0] + q.w * t[0] + q.y * t[2] - q.z * t[1], v[1] + q.w * t[1] + q.z * t[0] - q.x * t[2], v[2] + q.w * t[2] + q.x * t[1] - q.y * t[0]]; };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** proj: projection; f, r, u: where the eye looks, right and up; eye: its place from the middle of the pictures */
function draw(proj, f, r, u, eye) {
  const vp = mul(proj, [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, 0, 0, 0, 1]);
  if (cur < 0) return;
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(shape); gl.colorMask(true, true, true, false);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.activeTexture(gl.TEXTURE0); let now = null;
  for (const p of parts) {
    const b = BASE[p.face]; if (dot(f, b) < -.6) continue;           // behind the head
    const g = p.cut ? cutout : plain; if (g !== now) { now = g; gl.useProgram(g.p); gl.uniformMatrix4fv(g.vp, false, vp); gl.uniform3fv(g.eye, eye); gl.uniform1f(g.fade, fade); gl.uniform1i(g.pic, 0); if (p.cut) gl.uniform1i(g.sheet, 1); p.cut ? gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE) : gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
    if (p.cut) gl.uniform1f(g.size, p.size);
    gl.bindTexture(gl.TEXTURE_2D, pics[p.face + 6 * p.layer]); gl.uniformMatrix3fv(g.base, false, b); gl.drawElements(gl.TRIANGLES, p.n * 6, gl.UNSIGNED_INT, p.from * 24);
  }
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(true, true, true, true);
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(empty); gl.useProgram(mark.p); gl.uniformMatrix4fv(mark.vp, false, vp); gl.uniform1f(mark.fade, fade); gl.uniform1i(mark.pic, 0);
  const quad = (kind, at, right, up, on) => { gl.uniform1f(mark.kind, kind); gl.uniform1f(mark.on, on ? 1 : 0); gl.uniform3fv(mark.at, at.map((x, i) => x - eye[i])); gl.uniform3fv(mark.right, right); gl.uniform3fv(mark.up, up); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  marks.forEach((m, i) => { if (!m || !(touched || session)) return; const s = SPOTS[i], at = [m[0], lift - EYE, m[2]], side = norm(cross(norm([at[0], 0, at[2]]), [0, 1, 0]));
    gl.bindTexture(gl.TEXTURE_2D, s.sign); quad(1, [at[0], at[1] + 1.15, at[2]], side.map(x => x * s.wide * .115), [0, .115, 0], i === aimed); });
  for (const a of rays) { const w = norm(cross(a.d, norm(a.o.map((x, i) => x - eye[i])))); quad(2, a.o.map((x, i) => x + a.d[i] * 1.5), w.map(x => x * .004), a.d.map(x => x * 1.4), aimed >= 0); }
}

// ---------- where the other places are, seen from here: true direction, at most 3.6 m away, circles closer than 20 degrees pushed apart
function findMarks() {
  const s = SPOTS[cur], m = SPOTS.map((o, k) => ({ k, o })).filter(({ k, o }) => k !== cur && s.to.includes(o.place) && o === best(o.place)).map(({ k, o }) => { const x = o.at[0] - s.at[0], z = o.at[2] - s.at[2]; return { k, w: Math.atan2(x, -z), n: Math.min(3.6, Math.max(1.7, Math.hypot(x, z))) }; });
  for (let r = 0; r < 40; r++) for (const p of m) for (const q of m) if (p.k < q.k) { const d = Math.atan2(Math.sin(q.w - p.w), Math.cos(q.w - p.w)), miss = .35 - Math.abs(d); if (miss > 0) { const g = (d < 0 ? -1 : 1) * miss / 2; p.w -= g; q.w += g; } }
  marks = []; for (const x of m) marks[x.k] = [Math.sin(x.w) * x.n, 0, -Math.cos(x.w) * x.n];
}
const aimAt = (o, d, wide = .16) => { let b = -1, top = Math.cos(wide); marks.forEach((m, i) => { if (m) for (const up of [1.15]) { const c = dot(d, norm([m[0] - o[0], lift - EYE + up - o[1], m[2] - o[2]])); if (c > top) { top = c; b = i; } } }); return b; };
/** the picture of a place with the choices made so far (kitchen colour, pool stone ...); a choice that was not taken there is ignored */
const picked = {}, best = place => { const all = SPOTS.filter(s => s.place === place); return all.reduce((a, s) => { const n = Object.entries(s.opt).reduce((n, [k, v]) => n + (k in picked ? (picked[k] === v ? 1 : -2) : 0) * (k === 'yard' ? 4 : 1), 0); return n > a[1] ? [s, n] : a; }, [all[0], -99])[0]; };

// ---------- loading
const get = async (p, how) => { let r; for (let n = 0; ; n++) { r = await fetch(DATA + p, how).catch(e => { if (n > 2) throw e; }); if (r && (r.ok || n > 2 || (r.status < 500 && r.status !== 429))) break; await new Promise(f => setTimeout(f, 500 << n)); } if (!r.ok) throw Error(p + ' ' + r.status); return r; };
// how sharp a picture this device can hold (18 pictures at once): 3072 for computers, headsets and phones with 8 GB, 2048 for the others and iPhones, 1536 for weak phones
const MEM = navigator.deviceMemory, HAND = navigator.maxTouchPoints > 0 && !/OculusBrowser|Quest/.test(navigator.userAgent), SIDE = gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192 || MEM < 4 ? 1536 : HAND && !(MEM >= 8) ? 2048 : 3072;
/** AVIF is half the size; older browsers get JPG at 2048 */
const AVIF = fetch('data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAD5bWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAaAAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGppcHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAAAQAAAAEAAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAIAAAAAF2lwbWEAAAAAAAAAAQABBAECgwQAAAAibWRhdAoKAgAABUz/xq+QBDIMEADTgLLFlhAAEABo').then(r => r.blob()).then(createImageBitmap).then(() => true, () => false), file = (f, avif) => f + (avif ? (SIDE < 3072 ? '-m' : '') + '.avif' : '.jpg');
const files = new Map(), FILES = 14; let heard = null;
function load(i) {
  if (files.has(i)) return files.get(i); const s = SPOTS[i]; let n = 0; const one = p => p.then(x => { n++; if (heard === i) bar(n / FILES); return x; });
  const job = Promise.all([...FACES.map(f => one(AVIF.then(a => get(`${s.name}/${file(f, a)}?v=${s.v}`)).then(r => r.blob()))), ...[...FACES.map(f => f + '-behind'), 'far'].map(f => one(AVIF.then(a => get(`${s.name}/${f}.${a ? 'avif' : 'jpg'}?v=${s.v}`)).then(r => r.blob()))), one(get(`${s.name}/shape.gz?v=${s.v}`).then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))]);
  files.set(i, job); job.catch(() => files.delete(i)); if (files.size > 4) for (const k of files.keys()) if (k !== i && k !== cur) { files.delete(k); break; } return job;
}
const nextFrame = () => new Promise(r => session ? session.requestAnimationFrame(() => r()) : setTimeout(r, 16));
const fadeTo = async v => { const a = fade, t0 = performance.now(), ms = v ? 420 : 160; for (let k = 0; k < 1;) { await nextFrame(); k = Math.min(1, (performance.now() - t0) / ms); fade = a + (v - a) * k; dirty = true; } };
const bar = v => { $('bar').style.transform = `scaleX(${v})`; };
let wish = null;      // a tap while a place is still loading: remembered (the last one counts) and done right after
async function go(i, keep) {
  if (going) { wish = null; if (i >= 0 && i !== heard) wish = [i, keep]; return; } if (i === cur || i < 0) return; going = true; heard = i; bar(.02); document.body.classList.add('busy'); document.body.classList.remove('bad');
  try {
    const f = await load(i), pic = b => SIDE < 2048 ? createImageBitmap(b, { resizeWidth: SIDE, resizeHeight: SIDE, resizeQuality: 'high' }) : createImageBitmap(b);
    const [bits, m] = await Promise.all([Promise.all([...f.slice(0, 6).map(pic), ...f.slice(6, 12).map(b => createImageBitmap(b)), ...FACES.map((_, k) => createImageBitmap(f[12], 0, 256 * k, 256, 256))]), unfold(f[13])]);
    if (cur >= 0) await fadeTo(0); parts = [];
    for (let k = 0; k < 18; k++) {                                  // one picture per frame, while it is black
      await nextFrame(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pics[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bits[k]); gl.generateMipmap(gl.TEXTURE_2D); bits[k].close();
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    await nextFrame(); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8UI, 256 * CELL, m.rows, 0, gl.RED_INTEGER, gl.UNSIGNED_BYTE, m.sheet); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    await nextFrame(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, m.out, gl.STATIC_DRAW);
    if (m.n > ordered) { const ix = new Uint32Array(m.n * 6); for (let q = 0, k = 0; q < m.n; q++) { const v = q * 4; ix[k++] = v; ix[k++] = v + 2; ix[k++] = v + 1; ix[k++] = v + 1; ix[k++] = v + 2; ix[k++] = v + 3; } gl.bindVertexArray(shape); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null); ordered = m.n; }
    await nextFrame(); parts = m.runs.map(r => ({ ...r, size: m.size >> r.layer }));
    const s = SPOTS[i]; if (!wish) Object.assign(picked, s.opt); cur = i; aimed = -1; lift = EYE - (s.floor || EYE); findMarks();
    if (!keep) { look.yaw = yaw = s.yaw; look.pitch = s.pitch ?? -.08; look.fov = 1; sway = touched ? null : performance.now(); }      // a new place opens with its best view; another colour keeps yours; the fireplace stands somewhere else, so you turn to it
    history.replaceState(null, '', location.pathname + location.search + '#' + s.place); $('load').hidden = true; show(); await fadeTo(1); window.READY = s.name; window.PLACE = 'vr-' + s.place;
    if (session || !navigator.connection?.saveData) setTimeout(() => cur === i && ahead(), session ? 0 : 1500);
  } catch (e) { console.warn(e); document.body.classList.add('bad'); $('msg').textContent = t('off'); fade = cur < 0 ? 0 : 1; retry = i; }
  document.body.classList.remove('busy'); going = false; dirty = true; if (wish) { const w = wish; wish = null; return go(...w); }
}
let retry = -1;
/** in a headset, where the next place should come at once: what can be next. On a phone only the other choices of this place */
const ahead = () => { const s = SPOTS[cur]; SPOTS.forEach((o, k) => { if (k !== cur && (o.place === s.place && Object.keys({ ...o.opt, ...s.opt }).filter(q => o.opt[q] !== s.opt[q]).length < 2 || session && marks[k]) && files.size < 4) load(k).catch(() => {}); }); };

// ---------- the words and buttons
function show() {
  document.documentElement.lang = pt ? 'pt' : 'en'; document.title = t('title'); for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t); $('places').setAttribute('aria-label', t('places')); $('back').href = './#close'; if (pt) $('back').href = './?lang=pt#close';
  for (const o of SPOTS) { const n = named(o.label); if (o.said !== n) { o.said = n; [o.sign, o.wide] = label(n); } }
  const s = SPOTS[cur], list = [...new Set(SPOTS.map(o => o.place))]; if (!s) return; $('name').textContent = named(s.label); $('tree').hidden = !(s.opt.yard === 'garden' && ['terrace', 'lawn', 'pool', 'pergola'].includes(s.place));
  $('places').replaceChildren(...list.map(p => { const b = document.createElement('button'), o = best(p); b.textContent = named(o.label); b.setAttribute('aria-pressed', p === s.place); b.onclick = () => { track('vr-' + p); go(SPOTS.indexOf(best(p))); }; return b; })); $('places').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  const ways = {}; for (const o of SPOTS) if (o.place === s.place) for (const [k, v] of Object.entries(o.opt)) if (k === 'yard' || o.opt.yard === s.opt.yard) (ways[k] ||= new Map).set(v, o);
  $('pick').replaceChildren(...['fire', 'colour', 'bath', 'plus', 'yard', 'stone'].filter(k => ways[k]?.size > 1).map(k => [k, ways[k]]).map(([k, m]) => { const g = document.createElement('div'); g.append(...[...m].map(([v, o]) => { const b = document.createElement('button'); b.textContent = named(o.say[k]); b.setAttribute('aria-pressed', s.opt[k] === v); b.onclick = () => { track('vr-' + k + '-' + v); picked[k] = v; for (const q of g.children) q.setAttribute('aria-pressed', q === b); go(SPOTS.indexOf(best(s.place)), k !== 'fire'); }; return b; })); return g; })); $('pick').hidden = !$('pick').children.length; dirty = true;
}
function label(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '650 64px -apple-system,BlinkMacSystemFont,system-ui,Roboto,sans-serif'; x.font = F; const w = Math.ceil(x.measureText(text).width) + 88; c.width = w; c.height = 128;
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(2, 10, w - 4, 108, 54); x.fill(); x.fillStyle = '#0c1914'; x.font = F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, 67);
  const g = tex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); return [g, w / 128];
}

// ---------- looking round on a phone or computer
const look = { yaw: 0, pitch: 0, fov: 1, vy: 0, vp: 0 }, fingers = new Map(); let dirty = true, sway = null, touched = false, moved = 0, span = 0;
const half = () => { const a = canvas.width / canvas.height; return (a < 1 ? Math.tan(25.5 * Math.PI / 180) / a : Math.tan(33 * Math.PI / 180)) * look.fov; };      // half the height of the view: a phone held upright sees 51 degrees across, a computer 66 degrees from top to bottom
const clampP = p => Math.max(-1.45, Math.min(1.45, p));
function view() { const cp = Math.cos(look.pitch), sp = Math.sin(look.pitch), f = rotY(look.yaw, [0, sp, -cp]); return { f, r: rotY(look.yaw, [1, 0, 0]), u: rotY(look.yaw, [0, cp, sp]), eye: [f[0] * NECK, lift + f[1] * NECK * .5, f[2] * NECK] }; }      // your eyes sit in front of your neck: turning moves them, and near things slide past far ones
function paint() {
  dirty = false; const t = half(), a = canvas.height / canvas.width, v = view();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); draw([a / t, 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, -1, -1, 0, 0, -.1, 0], v.f, v.r, v.u, v.eye);
}
function page(now) {
  if (session) return; requestAnimationFrame(page); const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 3)), h = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 3)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  if (sway !== null && cur >= 0) { const s = (now - sway) / 1000; look.yaw = SPOTS[cur].yaw + .2 * Math.sin(s * .42) * Math.min(1, s / 2); dirty = true; }      // until somebody touches it, the view turns slowly from side to side
  if (!fingers.size && (Math.abs(look.vy) > 1e-4 || Math.abs(look.vp) > 1e-4)) { look.yaw += look.vy; look.pitch = clampP(look.pitch + look.vp); look.vy *= .94; look.vp *= .92; dirty = true; }
  if (dirty) paint();
}
const ray = e => { const b = canvas.getBoundingClientRect(), t = half(), v = view(), x = ((e.clientX - b.left) / b.width * 2 - 1) * t * b.width / b.height, y = (1 - (e.clientY - b.top) / b.height * 2) * t; return [v.eye, norm(v.f.map((q, i) => q + v.r[i] * x + v.u[i] * y))]; };
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) moved = 0; else { const [p, q] = [...fingers.values()]; span = Math.hypot(p[0] - q[0], p[1] - q[1]); moved = 99; } look.vy = look.vp = 0; sway = null; };
canvas.onpointermove = e => {
  const p = fingers.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && cur >= 0) { const i = aimAt(...ray(e), .1); if (i !== aimed) { aimed = i; canvas.style.cursor = i >= 0 ? 'pointer' : ''; dirty = true; } } return; }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy);
  if (fingers.size === 2) { const [a, b] = [...fingers.values()], s = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(span / s); span = s; return; }
  const k = 2 * half() / canvas.clientHeight; look.vy = dx * k; look.vp = dy * k; look.yaw += look.vy; look.pitch = clampP(look.pitch + look.vp); dirty = true; if (moved > 24 && !touched) { touched = true; document.body.classList.add('touched'); track('vr-look'); }
};
canvas.onpointerup = canvas.onpointercancel = e => { const had = fingers.delete(e.pointerId); if (fingers.size) { look.vy = look.vp = 0; return; } if (had && moved < 9 && e.type === 'pointerup' && cur >= 0) { const i = aimAt(...ray(e), .13); if (i >= 0) { track('vr-mark-' + SPOTS[i].place); go(i); } } };
const zoom = k => { look.fov = Math.max(.42, Math.min(1.12, look.fov * k)); dirty = true; };
canvas.addEventListener('wheel', e => { e.preventDefault(); sway = null; zoom(Math.exp(e.deltaY * .0015)); }, { passive: false });
addEventListener('keydown', e => { const d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!d || e.target.closest?.('button,a')) return; sway = null; look.yaw += d[0]; look.pitch = clampP(look.pitch + d[1]); dirty = true; e.preventDefault(); });
addEventListener('resize', () => { dirty = true; });

// ---------- headset
let snapped = false, held = 0; const st = { seen: 0 };
function onXR(now, xf) {
  session.requestAnimationFrame(onXR); const layer = session.renderState.baseLayer; gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const pose = xf.getViewerPose(space); if (!pose) return;
  const p = pose.transform.position, step = st.seen ? Math.min(.1, (now - st.seen) / 1000) : 0, hf = quat(pose.transform.orientation, [0, 0, -1]); if (!home) home = { p: [p.x, p.y, p.z], yaw: Math.atan2(-hf[0], -hf[2]) };
  // Standing or sitting, your eyes come to 1.6 m above the floor; a nod or a quick bend still moves the view and eases back in about two seconds
  st.seen = now; home.p[1] += (p.y - home.p[1]) * (1 - Math.exp(-step / 1.2));
  const a = yaw - home.yaw, rel = rotY(a, [p.x - home.p[0], p.y - home.p[1], p.z - home.p[2]]), far = Math.hypot(...rel), keep = far > LEAN ? LEAN / far : 1, body = rel.map(x => x * (1 - keep)), place = q => rotY(a, [q.x - home.p[0], q.y - home.p[1], q.z - home.p[2]]).map((x, i) => x - body[i] + (i === 1 ? lift : 0));
  rays = []; aimed = -1; let back = false, stick = 0;
  for (const s of session.inputSources) {
    const ip = s.targetRaySpace && xf.getPose(s.targetRaySpace, space); if (ip) { const o = place(ip.transform.position), d = rotY(a, quat(ip.transform.orientation, [0, 0, -1])); s.hit_ = cur < 0 ? -1 : aimAt(o, d); rays.push({ o, d }); if (s.hit_ >= 0) aimed = s.hit_; }
    const g = s.gamepad; if (!g) continue; if (Math.abs(g.axes[2] || 0) > Math.abs(stick)) stick = g.axes[2]; back ||= !!g.buttons[5]?.pressed; const x = !!g.buttons[4]?.pressed; if (x && !s.was_) other(); s.was_ = x;
  }
  if (Math.abs(stick) > .6 && !snapped) { yaw -= Math.sign(stick) * Math.PI / 6; snapped = true; } if (Math.abs(stick) < .3) snapped = false;
  if (!back) held = 0; else if (!held) held = now; else if (now - held > 600) { home = null; held = Infinity; }
  for (const v of pose.views) { const vp = layer.getViewport(v), q = v.transform.orientation; gl.viewport(vp.x, vp.y, vp.width, vp.height); draw(v.projectionMatrix, rotY(a, quat(q, [0, 0, -1])), rotY(a, quat(q, [1, 0, 0])), rotY(a, quat(q, [0, 1, 0])), place(v.transform.position)); }
}
/** A or X in the headset: the next choice of this place */
function other() { const s = SPOTS[cur], all = SPOTS.filter(o => o.place === s.place); if (all.length > 1) { const o = all[(all.indexOf(s) + 1) % all.length]; Object.assign(picked, o.opt); go(SPOTS.indexOf(o), true); } }
$('vr').onclick = async () => {
  try {
    session = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] }); await gl.makeXRCompatible(); const layer = new XRWebGLLayer(session, gl, { antialias: true, framebufferScaleFactor: 1.3 }); if ('fixedFoveation' in layer) layer.fixedFoveation = 0;
    session.updateRenderState({ baseLayer: layer, depthNear: .1, depthFar: 2000 }); space = await session.requestReferenceSpace('local-floor'); home = null; yaw = look.yaw; st.seen = 0; track('vr-enter'); session.addEventListener('select', e => { const h = e.inputSource.hit_; if (h >= 0) { track('vr-mark-' + SPOTS[h].place); go(h); } });
    session.addEventListener('end', () => { session = null; rays = []; look.yaw = yaw; dirty = true; requestAnimationFrame(page); }); session.requestAnimationFrame(onXR); ahead();
  } catch (e) { session = null; console.warn(e); requestAnimationFrame(page); }
};

// ---------- start
$('lang').onclick = () => { pt = !pt; show(); try { localStorage.casaLang = pt ? 'pt' : 'en'; } catch {} }; $('again').onclick = () => go(retry < 0 ? 0 : retry); document.addEventListener('visibilitychange', () => { dirty = true; }); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
// what the owner's note button (../walk/notes.js) needs to know; it shows only where he is signed in
window.NOTE = { page: 'vr', now: () => ({ place: SPOTS[cur]?.label.en || '', spot: { name: SPOTS[cur]?.name, yaw: +look.yaw.toFixed(2), pitch: +look.pitch.toFixed(2), fov: +look.fov.toFixed(2) } }), shot: () => { paint(); return canvas; }, go: async o => { const i = SPOTS.findIndex(s => s.name === o.name); if (i < 0) return; await go(i); sway = null; look.yaw = o.yaw; look.pitch = o.pitch; look.fov = o.fov || 1; dirty = true; } };
import('../walk/notes.js');
show(); requestAnimationFrame(page);
try { SPOTS = await (await get('index.json', { cache: 'no-cache' })).json(); const w = decodeURIComponent(location.hash.slice(1)), i = SPOTS.findIndex(s => s.place === w); await go(Math.max(0, i)); } catch (e) { console.warn(e); document.body.classList.add('bad'); $('msg').textContent = t('off'); $('again').onclick = () => location.reload(); }
if (navigator.xr && await navigator.xr.isSessionSupported('immersive-vr').catch(() => false) && /Quest|Oculus|Pico|VR\b|Vision/i.test(navigator.userAgent) | !/Android|iPhone/i.test(navigator.userAgent)) $('vr').hidden = false;
