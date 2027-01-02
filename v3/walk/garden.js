// The garden: tree pictures that turn to the eye, light shrubs and flowers, and grass that follows you. Places and shapes come from tools/garden.py.
import * as THREE from '../lib/three.module.min.js';
const SUN = 'normalize(vec3(-.426,.669,.609))';
export const EYE = 'vec3 eye=-(transpose(mat3(modelViewMatrix))*modelViewMatrix[3].xyz);';
// one finishing touch per drawing style: colour c, light l (0..), facing k (0..1), distance d, view direction v, surface place q, edge e (1 = outline)
export const END = `vec3 fin(vec3 c, float l, float k, float d, vec3 v, vec2 q, float e){
#if STYLE==0
 c*=l*mix(vec3(.50,.56,.62),vec3(1.10,1.04,.92),k); return mix(sky(vec3(v.x,.03,v.z))*.9,c,exp(-max(d-30.,0.)/900.));
#else
 float g=dot(c,vec3(.3,.55,.15)), x=1.-exp(-l*mix(.35,1.5,k));
 #if STYLE==1
  float s=(floor(x*3.)+smoothstep(.4,.6,fract(x*3.)))/3.; c=pow(max(mix(vec3(g),c,1.35),0.),vec3(.72))*mix(vec3(.17,.22,.36),vec3(1.10,1.05,.95),s)*1.1; c=mix(c,vec3(.012,.010,.016),e*exp(-d/120.));
 #elif STYLE==2
  c=pow(max(mix(vec3(g),c,1.4),0.),vec3(.70))*mix(vec3(.36,.36,.48),vec3(1.05,1.,.88),smoothstep(.05,.9,x)); c=mix(c,vec3(.96,.88,.72),.08); c=mix(c,vec3(.10,.05,.03),e*.6*exp(-d/80.));
 #else
  float y=x*mix(.70,1.,smoothstep(0.,.3,g)); float h=abs(fract((q.x+q.y)*.7+ns(q*.5)*.35)-.5), t=.42*(1.-smoothstep(.15,.75,y)); c=mix(vec3(.90,.87,.80),c/max(g,.05)*.55,.22)*(1.-.72*(1.-smoothstep(t-.08,t+.08,h))*step(.02,t)); c=mix(c,vec3(.02),e*exp(-d/90.));
 #endif
 return mix(sky(vec3(v.x,.03,v.z)),c,exp(-max(d-30.,0.)/500.));
#endif
}`;
const TREEV = `attribute vec3 at; attribute vec4 kd; varying vec2 vU,vQ; varying vec3 vW; varying float vL; varying vec2 vC;
void main(){ ${EYE} vec3 w=eye-at; float d=length(w.xz); vec3 r=vec3(w.z,0.,-w.x)/max(d,.01); vec3 p=at+r*(position.x-.5)*kd.x+vec3(0.,position.y*kd.x,0.); vec2 c=vec2(mod(kd.y,4.),floor(kd.y/4.)); vU=(c+vec2(kd.w>0.?position.x:1.-position.x,1.-position.y)*.99+.005)/vec2(4.,2.); vQ=position.xy; vL=kd.z; vW=p-eye; vC=vec2(dot(normalize(r.xz),vec2(-.573,.819)),0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const TREEF = `varying vec2 vU,vQ; varying vec3 vW; varying float vL; varying vec2 vC; uniform sampler2D map; uniform float uFade;`;
const TREEB = `void main(){
#if STYLE==0
 vec4 t=texture2D(map,vU,-.4); float cut=.42;
#else
 vec4 t=texture2D(map,vU,1.); float cut=.30;
#endif
 float cov=clamp((t.a-cut)/max(fwidth(t.a),1e-4)+.5,0.,1.); if(cov<=.05) discard; float d=length(vW); vec3 v=vW/d; float e=1.-smoothstep(.36,.60,t.a); float k=clamp(.55+(vQ.x-.5)*1.5*vC.x+(vQ.y-.5)*.5,0.,1.);
#if STYLE==0
 vec3 c=fin(t.rgb*1.5,vL,k*.6+.4,d,v,vQ*60.,0.);
#else
 vec3 c=fin(t.rgb*1.3,vL*1.4,k,d,v,vQ*60.,e);
#endif
 gl_FragColor=vec4(c,1.);`, SOFT = '\n gl_FragColor.a=cov; }';
const PLV = `attribute vec3 at; attribute vec4 kd; attribute vec3 nor, col; varying vec2 vQ; varying vec3 vW,vC; varying float vL,vK; uniform float uTime;
void main(){ ${EYE} float c=cos(kd.y), s=sin(kd.y); vec3 p=position*kd.x; p.xz=mat2(c,s,-s,c)*p.xz; vec3 n=nor; n.xz=mat2(c,s,-s,c)*n.xz; p.xz+=vec2(sin(uTime*1.3+at.x*2.+at.z),cos(uTime*1.1+at.z*2.))*.018*position.y*position.y; p+=at; vQ=p.xz+p.y; vC=col; vL=kd.w*mix(.42,1.,smoothstep(-.05,.65,position.y)); vK=clamp(dot(normalize(n),${SUN})*.55+.5,0.,1.); vW=p-eye; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const PLF = `varying vec2 vQ; varying vec3 vW,vC; varying float vL,vK; uniform float uFade;`;
const PLB = `void main(){ float d=length(vW); vec3 c=fin(vC,vL,vK,d,vW/d,vQ*28.,0.); gl_FragColor=vec4(c,1.);`;
// grass: blades stay in one place in the world; the patch of world shown moves with the eye
const GRV = `attribute vec4 at; uniform sampler2D grid; uniform vec4 uG; uniform float uTime; varying vec3 vW,vC; varying vec2 vQ; varying float vL,vK; const float W=13.;
void main(){ ${EYE} vec2 o=at.xy*W, b=eye.xz+mod(o-eye.xz+W*.5,W)-W*.5; vec4 g=texture2D(grid,(b-uG.xy)/uG.zw); float e=max(abs(b.x-eye.x),abs(b.y-eye.z))/(W*.5), h=(.045+.055*at.w)*smoothstep(.3,.9,g.y)*(1.-smoothstep(.72,1.,e)), far=length(b-eye.xz);
 float a=at.z*6.283+position.z*2.1, w=.0024+.0011*far; vec2 s=vec2(cos(a),sin(a)), f=vec2(-s.y,s.x); vec3 p=vec3(b.x,g.x,b.y); p.xz+=s*position.x*w+f*(.012+.045*position.y*at.w)*(position.z-1.)+vec2(sin(uTime*1.7+b.x*1.5+b.y),0.)*.008*position.y; p.y+=position.y*h-.004; vC=mix(vec3(.040,.066,.012),mix(vec3(.095,.150,.028),vec3(.175,.205,.060),at.w*at.w*.7),position.y); vL=g.z; vK=.45+.5*position.y; vQ=p.xz; vW=p-eye; gl_Position=h>.004?projectionMatrix*modelViewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.); }`;
const GRF = `varying vec3 vW,vC; varying vec2 vQ; varying float vL,vK; uniform float uFade;`;
const GRB = `void main(){ float d=length(vW); vec3 c=fin(vC,vL,vK,d,vW/d,vQ*30.,0.); gl_FragColor=vec4(c,1.);`;
// leaves cut out of a picture: their edge is shared out over the dots' samples, so it does not sparkle. The picture's own alpha (how much of the real room shows) stays what the sky behind left there, so these are drawn after the sky.
export const soft = m => { m.fragmentShader = m.fragmentShader.replace(/\}\s*$/, SOFT); m.alphaToCoverage = true; Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); return m; };
export async function loadGarden({ get, tex, U, SKYF, OUT }) {
  const [J, bin, cards] = await Promise.all([get('garden.json', 'json'), get('garden.bin', 'arrayBuffer'), tex('cards.webp', true)]);
  cards.wrapS = cards.wrapT = THREE.ClampToEdgeWrapping; cards.anisotropy = 2;
  const [go, [nz, nx]] = J.grid, h3 = new Uint16Array(bin, go, nx * nz * 3), h4 = new Uint16Array(nx * nz * 4); for (let i = 0; i < nx * nz; i++) { h4[i * 4] = h3[i * 3]; h4[i * 4 + 1] = h3[i * 3 + 1]; h4[i * 4 + 2] = h3[i * 3 + 2]; h4[i * 4 + 3] = 15360; }
  const grid = new THREE.DataTexture(h4, nx, nz, THREE.RGBAFormat, THREE.HalfFloatType); grid.minFilter = grid.magFilter = THREE.LinearFilter; grid.needsUpdate = true;
  const G = new THREE.Group(), all = [], tail = `\n${OUT}\n gl_FragColor*=uFade; }`, mat = (v, f, b, u) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f + SKYF + END + b + tail, defines: { STYLE: 0 }, uniforms: { ...U, ...u }, side: THREE.DoubleSide, blending: THREE.NoBlending });
  const add = (geo, m, name) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 1; o.userData = { name }; G.add(o); all.push(o); return o; }, F = (o, n) => new Float32Array(bin, o, n);
  // trees, in eight slices of the compass so that those behind you cost nothing
  const [to, [tn]] = J.trees, T = F(to, tn * 7), quad = new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3), tm = soft(mat(TREEV, TREEF, TREEB, { map: { value: cards } })), bins = Array.from({ length: 10 }, () => []);
  for (let i = 0; i < tn; i++) { const x = T[i * 7], z = T[i * 7 + 2]; bins[Math.hypot(x + 5, z) < 45 ? 8 + (x > -5) : Math.floor((Math.atan2(z, x) / Math.PI + 1) * 3.9999)].push(i); }
  bins.forEach((L, b) => { if (!L.length) return; const at = new Float32Array(L.length * 3), kd = new Float32Array(L.length * 4), box = new THREE.Box3(); L.forEach((i, k) => { at.set(T.subarray(i * 7, i * 7 + 3), k * 3); kd.set(T.subarray(i * 7 + 3, i * 7 + 7), k * 4); const s = T[i * 7 + 3]; box.expandByPoint(new THREE.Vector3(at[k * 3] - s / 2, at[k * 3 + 1], at[k * 3 + 2] - s / 2)); box.expandByPoint(new THREE.Vector3(at[k * 3] + s / 2, at[k * 3 + 1] + s, at[k * 3 + 2] + s / 2)); });
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', quad); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('kd', new THREE.InstancedBufferAttribute(kd, 4)); g.instanceCount = L.length; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const o = add(g, tm, 'trees'); o.frustumCulled = true; o.renderOrder = 2.5; });
  // shrubs and flowers: full shape near you, a light one further off
  const [po, [pn]] = J.plants, P = F(po, pn * 7), pm = mat(PLV, PLF, PLB, {}), kinds = [];
  for (const q of J.meshes) { const b = new THREE.InterleavedBuffer(F(q.at, q.verts * 11), 11), g = new THREE.InstancedBufferGeometry(); [['position', 3, 0], ['nor', 3, 3], ['col', 3, 8]].forEach(([n, c, o]) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, c, o))); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, q.idx, q.tris * 3), 1));
    const o = new THREE.Group(), cells = new Map(); o.material = pm; o.userData = { name: 'plants' }; G.add(o); all.push(o); for (let i = 0; i < pn; i++) if (P[i * 7 + 5] === q.kind) { const c = Math.floor(P[i * 7] / 4) + ',' + Math.floor(P[i * 7 + 2] / 4); cells.has(c) ? cells.get(c).push(i) : cells.set(c, [i]); }
    for (const L of cells.values()) { const at = new Float32Array(L.length * 3), kd = new Float32Array(L.length * 4), box = new THREE.Box3(), v = new THREE.Vector3(); L.forEach((i, k) => { const w = P.subarray(i * 7, i * 7 + 7), s = w[3] * 1.5; at.set(w.subarray(0, 3), k * 3); kd.set([w[3], w[4], 0, w[6]], k * 4); box.expandByPoint(v.set(w[0] - s, w[1] - .3, w[2] - s)); box.expandByPoint(v.set(w[0] + s, w[1] + s, w[2] + s)); });
      const c = new THREE.InstancedBufferGeometry(); for (const n of ['position', 'nor', 'col']) c.setAttribute(n, g.attributes[n]); c.setIndex(g.index); c.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); c.setAttribute('kd', new THREE.InstancedBufferAttribute(kd, 4)); c.instanceCount = L.length; c.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(c, pm); m.renderOrder = 1; m.userData = { name: 'patch', box }; o.add(m); }
    kinds.push({ q, o }); }
  // grass
  const n = 24000, ga = new Float32Array(n * 4).map(Math.random), gp = []; for (let b = 0; b < 3; b++) gp.push(-1, 0, b, 1, 0, b, 0, 1, b); const gg = new THREE.InstancedBufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(gp), 3)); gg.setAttribute('at', new THREE.InstancedBufferAttribute(ga, 4)); gg.instanceCount = n;
  const grass = add(gg, mat(GRV, GRF, GRB, { grid: { value: grid }, uG: { value: new THREE.Vector4(J.x0, J.z0, nx * J.s, nz * J.s) } }), 'grass');
  let lx = 1e9, lz = 1e9, la = '';
  G.uGrid = { grid: { value: grid }, uG: grass.material.uniforms.uG }; G.all = all; G.scale1 = 1;
  G.look = (x, z, area) => { grass.visible = area !== 'in' && G.scale1 > .3; gg.instanceCount = Math.round(n * G.scale1); for (const o of all) if (o !== grass) o.visible = true; if (Math.hypot(x - lx, z - lz) < .8 && la === area) return; lx = x; lz = z; la = area; const R = area === 'in' ? 0 : 5.5 * G.scale1, near = area === 'in' ? 24 : 48;
    for (const k of kinds) for (const m of k.o.children) { const b = m.userData.box, d = Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)); m.visible = d < near && (d < R * .8) === (k.q.lod === 0); } };
  G.look(5, -2, 'in'); return G;
}
