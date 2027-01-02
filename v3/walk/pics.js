// Small real pictures of the furniture, for the rows in furnish.js: each kind is drawn once into a picture of its own, from the front and a little above, with the light it has in the room. Nothing is moved for it: the same shapes and surfaces are drawn a second time.
import * as THREE from '../lib/three.module.min.js';
import { dye } from './dye.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = 176, UP = V(0, 1, 0);
// where the front of a piece looks in the room when it is not turned (x, z), and how far above it the eye is (degrees)
const FRONT = { couch: [0, -1], tvunit: [0, 1], chair: [-.92, .38], stool: [1, 0], dchair: [1, 0], coffee: [.5, 1], dining: [1, .35] }, HIGH = { rug: 52, dlight: -4, klight: -4, coffee: 36, dining: 32, stool: 20, dchair: 22 };
// Leaves leave the alpha of the page alone (garden.js). In a picture of its own it is what tells where the piece is, so there they write it
export const filled = (L, draw) => { const M = L.map(o => o.material).filter(m => m.blendSrcAlpha === THREE.ZeroFactor && m.alphaToCoverage); for (const m of M) m.blendSrcAlpha = THREE.OneFactor; draw(); for (const m of M) m.blendSrcAlpha = THREE.ZeroFactor; };
export function makePics({ renderer }) {
  const kept = new Map(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 60), turn = new THREE.Group(); scene.add(turn); let T = null, line = Promise.resolve();
  async function draw(m, s, kind) {
    const fam = s.id.replace(/\d+$/, ''), f = FRONT[fam] || [.35, 1], a = Math.atan2(f[0], f[1]) + .55, e = (HIGH[fam] ?? 24) * Math.PI / 180, d = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), face = kind === 'own' || fam === 'dchair' && !s.face ? 0 : s.face || 0;
    turn.clear(); for (const o of m.g.children) if (o.userData.state === 'item' && !o.userData.ink) { const q = new THREE.Mesh(o.geometry, o.material); q.position.set(-m.c.x, -m.c.y - m.size.y / 2, -m.c.z); q.frustumCulled = false; turn.add(q); } turn.rotation.y = face;
    // as near as its corners allow
    cam.position.copy(d); cam.up.copy(UP); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); const t = Math.tan(cam.fov * Math.PI / 360) * .93, r = cam.matrixWorld.clone().setPosition(0, 0, 0).invert(); let far = 0; for (let i = 0; i < 8; i++) { const c = V((i & 1 ? .5 : -.5) * m.size.x, (i & 2 ? .5 : -.5) * m.size.y, (i & 4 ? .5 : -.5) * m.size.z).applyAxisAngle(UP, face).applyMatrix4(r); far = Math.max(far, Math.abs(c.x) / t + c.z, Math.abs(c.y) / t + c.z); } cam.position.multiplyScalar(far * (m.size.y > 1 ? 1 : .96)); cam.updateMatrixWorld();
    if (!T) { T = new THREE.WebGLRenderTarget(W, W, { samples: 4, colorSpace: THREE.SRGBColorSpace, internalFormat: 'RGBA8' }); T.isXRRenderTarget = true; }      // isXRRenderTarget: as in bar.js, the same programs as on the page
    const c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(), u = m.u, glow = u.uGlow.value, tint = u.uTint.value.clone(); u.uGlow.value = 0; u.uTint.value.setRGB(1, 1, 1); dye(m, s.id, kind, 0); renderer.setClearColor(0, 0); renderer.setRenderTarget(T); renderer.clear(); filled(turn.children, () => renderer.render(scene, cam)); renderer.setRenderTarget(null); renderer.setClearColor(c0, a0); u.uGlow.value = glow; u.uTint.value.copy(tint); dye(m, s.id, kind, s.shown === kind ? s.p.look : 0, s.looks); turn.clear();
    const B = new Uint8Array(W * W * 4); await renderer.readRenderTargetPixelsAsync(T, 0, 0, W, W, B); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = W; const D = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = ((W - 1 - y) * W + x) * 4, j = (y * W + x) * 4, k = B[i + 3] ? 255 / B[i + 3] : 0; D.data[j] = B[i] * k; D.data[j + 1] = B[i + 1] * k; D.data[j + 2] = B[i + 2] * k; D.data[j + 3] = B[i + 3]; } g.putImageData(D, 0, 0); return c.toDataURL();
  }
  // get: gives the piece (it may have to be fetched). One after the other, so the page stays quick
  return { of(s, kind, get) { const k = (kind === 'own' ? s.id.replace(/\d+$/, '') + '/' : '') + kind; if (!kept.has(k)) { const p = line.then(async () => { const m = await get(); if (!m) throw Error('no piece'); return draw(m, s, kind); }); line = p.catch(() => {}); p.then(u => kept.set(k, u), () => kept.delete(k)); kept.set(k, p); } return kept.get(k); } };
}
