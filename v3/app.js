import * as T from './lib/three.module.min.js';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],B='v3/';
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,root=document.documentElement;
let W=innerWidth,H=innerHeight,tall=W/H<1,DPR=Math.min(devicePixelRatio||1,2),sy=scrollY,now=0,held=false;

/* ---------- words ---------- */
const PT={studio:'Feito pelo Backwall Studio',room:'Ver o quarto',bed:'A primeira luz é sua',load:'A carregar a sua experiência',contact:'Contacto',mat:'Escolha os seus materiais',cred:'Créditos',cgi:'* Imagens geradas por computador',end:'Até se sentir em casa',dream:'Siga os seus sonhos',from:'Moradia T3 perto de Guimarães, desde\u00a0450\u00a0000\u00a0€',where:'Onde fica',kitchen:'Explorar cozinha',living:'Sala de estar',white:'Branco',green:'Verde',escape:'Um refúgio verde, sem isolamento',lg:'Castelo de\nGuimarães',lb:'Sé de Braga',lp:'Aeroporto Sá Carneiro',sea:'Atlântico',clock:'minutos de carro',garden:'O seu jardim',tree:'* A casa na árvore é apenas uma ideia. Não está incluída no preço.',pool:'Escolha a piscina',pw:'Piscina',plans:'As plantas',p_plan:'Planta',p_elev:'Alçados',e_sul:'Sul',e_norte:'Norte',e_nascente:'Nascente',e_poente:'Poente',pg:'Jardim',pp:'Piscina +50\u00a0000\u00a0€',q1:'Gostou desta experiência?',q3d:'Passear em 3D',qvr:'VR, em breve',sg:'Com o jardim',sp:'Jardim e piscina',inc:'Três quartos, duas casas de banho e 109 m² úteis, em 1 000 m² de terreno. Inclui ar condicionado por condutas e cozinha equipada.',pay:'Pague à medida que se constrói',paynote:'Um exemplo. A divisão real é combinada consigo.',bnote:'Datas de exemplo e um modelo desenhado. As filmagens reais da obra entram aqui.',own:'À sua medida',o_kit:'Cozinha',o_bath:'Casa de banho',stone:'Pedra',o_fire:'Lareira',o_a:'Junto ao jardim',o_b:'Junto à TV',close:'Vamos conversar',flex:'Somos flexíveis. Contacte-nos para mais detalhes.',d_price:'O preço ainda não está definido. É uma estimativa com base nos preços atuais. O preço final será anunciado em privado ou atualizado aqui mais tarde.',d_img:'Todas as imagens são geradas por computador, por isso a casa final pode não corresponder exatamente.',mock:'Uma maqueta para recolher opiniões. Ainda não é uma proposta de venda.'};
const EN={};$$('[data-t]').forEach(e=>EN[e.dataset.t]=e.textContent);EN.living='Living room';EN.room='See the bedroom';
const STAGE=[['Foundations','Fundações',1],['Walls','Paredes',21],['Roof','Telhado',70],['Windows','Janelas',105],['Finishes','Acabamentos',154],['Your keys','As chaves',212]];
const PAY=[[.02,'to reserve','na reserva','#f7b267'],[.18,'at the contract','no contrato','#ff8a1a'],[.5,'in steps, as the house grows','por fases, com a obra','#d9620a'],[.3,'with the keys','com as chaves','#0c1914']];
let pt=false;const ST=window.START;const tx=k=>(pt?PT:EN)[k],eur=n=>{const s=String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,pt?'\u202f':',');return pt?s+' €':'€'+s};

/* ---------- small helpers ---------- */
async function glb(u){const b=await(await fetch(u)).arrayBuffer(),n=new DataView(b).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),o=28+n;
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],A={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType],s=o+(v.byteOffset||0)+(a.byteOffset||0);return new T.BufferAttribute(new A(b.slice(s,s+a.count*N*A.BYTES_PER_ELEMENT)),N,!!a.normalized)};
 const out={};for(const nd of j.nodes){if(nd.mesh==null)continue;const p=j.meshes[nd.mesh].primitives[0],g=new T.BufferGeometry();for(const[k,m]of[['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv'],['COLOR_0','color']])if(p.attributes[k]!=null)g.setAttribute(m,acc(p.attributes[k]));g.setIndex(acc(p.indices));out[nd.name]={g,t:nd.translation||[0,0,0]}}return out}
const img=u=>new Promise((r,x)=>{const i=new Image;i.onload=()=>r(i);i.onerror=x;i.src=u});
const gl=(c,o={})=>{const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,powerPreference:'high-performance',...o});r.setPixelRatio(DPR);return r};
const fit=(r,c)=>{const w=c.clientWidth,h=c.clientHeight,D=r.D?Math.min(devicePixelRatio||1,r.D/h):DPR,k=w+'x'+h+D;if(r.k!==k){r.k=k;r.setPixelRatio(D);r.setSize(w,h,false)}return[w,h]};
const S={};const probe=document.createElement('div');probe.style.cssText='position:absolute;top:0;left:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';document.body.append(probe);
function measure(){W=root.clientWidth;H=Math.max(innerHeight,probe.offsetHeight);tall=W/H<1;for(const e of $$('section'))S[e.id]={e,t:e.offsetTop,h:e.offsetHeight,tone:e.dataset.tone};const v=$('#close .vid');S.close.vt=S.close.t+v.offsetTop;S.close.vh=v.offsetHeight;stops();if(live)plans?.fit()}
const pr=(id,y=sy)=>cl((y-S[id].t)/Math.max(1,S[id].h-H)),seen=(id,m=0)=>sy+H>S[id].t-m&&sy<S[id].t+S[id].h+m;
const srcs=(v,n)=>{for(const[f,t]of[['.av1.mp4','video/mp4; codecs="av01.0.08M.10"'],['.mp4','video/mp4']]){const s=document.createElement('source');s.src=B+'film/'+n+f+(n==='bedroom'?'?v=2':'');/* phones keep a film for a day: raise the number when the film changes */s.type=t;v.append(s)}v.poster=B+'film/'+n+'.jpg';v.load()};
const quad=(frag,uni)=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uni,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 v;'+frag}));m.frustumCulled=false;const s=new T.Scene;s.add(m);return s};
const raw=t=>{t.colorSpace=T.NoColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;return t},cam0=new T.Camera;

/* ---------- 1. the film, with the title standing behind the trees and the roof ---------- */
const vH=$('#vHero'),vK=$('#vKit');let hero,kit=false,km=0,kl=0,kin=false,wh=false,wm=0,kco=false;const vW=$('#vKitW'),KL=17.6667; // wh: white fronts chosen, wm 0..1 how much of them is seen; KL: the kitchen's repeat starts here, green; kit: the visitor wants the kitchen; km 0..1 how much of it is seen
vW.addEventListener('ended',()=>{vW.currentTime=0;vW.play().catch(()=>{})});
vK.addEventListener('ended',()=>{vK.currentTime=KL;vK.play().catch(()=>{})});
// moments of the two upright films, in seconds: first line out, materials line, through the door, darker behind the text, end line, where the quiet loop starts. ?film=house shows the second one
const F={follow:{title:[2,2.45],mat:[2.5,4.5],in:[6.9375,7.25],dk:[7.25,8.25],line:11.1625,loop:14.5},house:{title:[2.896,3.354],mat:[3.417,5.3],in:[7.458,7.854],dk:[6.658,7.558],line:14.062,loop:16.5208}}[ST.name==='house'?'house':'follow'];let fin=false;if(tall){vH.loop=false;vH.addEventListener('ended',()=>{vH.currentTime=F.loop;vH.play().catch(()=>{})})}
function heroInit(){const c=$('#cHero'),r=gl(c,{alpha:false,antialias:false});if(tall)r.D=2160;r.outputColorSpace=T.LinearSRGBColorSpace;
 const tc=document.createElement('canvas'),tt=raw(new T.CanvasTexture(tc)),u={f:{value:raw(new T.VideoTexture(vH))},t:{value:tt},k:{value:new T.Vector2(1,1)},o:{value:new T.Vector2},hz:{value:.37},p:{value:0},ti:{value:1},sk:{value:1},dk:{value:0},g:{value:raw(new T.VideoTexture(vK))},m:{value:0},h:{value:raw(new T.VideoTexture(vW))},n:{value:0}};
 const vt=u.f.value,po=raw(new T.Texture());let vl=false,fresh=true,was='';const rv='requestVideoFrameCallback'in vH,vf=()=>{vl=fresh=true;if(rv)vH.requestVideoFrameCallback(vf)};rv?vH.requestVideoFrameCallback(vf):vH.addEventListener('timeupdate',vf);if(rv){const kf=()=>{fresh=true;vK.requestVideoFrameCallback(kf)};vK.requestVideoFrameCallback(kf);const wf=()=>{fresh=true;vW.requestVideoFrameCallback(wf)};vW.requestVideoFrameCallback(wf)}
 const s=quad(`uniform sampler2D f,t,g,h;uniform vec2 k,o;uniform float hz,p,ti,sk,dk,m,n;
 void main(){vec2 q=(v-.5)*k+.5+o;vec3 c=m<1.?texture2D(f,q).rgb:vec3(0.);if(m>0.){vec3 e=texture2D(g,q).rgb;if(n>0.)e=mix(e,texture2D(h,q).rgb,n);c=mix(c,e,m);}float y=1.-q.y,l=dot(c,vec3(.3,.59,.11));
 float sky=smoothstep(.44,.56,l)*smoothstep(-.035,.012,c.b-c.r)*(1.-smoothstep(hz-.03,hz,y))*sk;
 vec3 g=mix(vec3(.13,.31,.43),vec3(.62,.75,.80),smoothstep(-.02,hz,y));float cloud=smoothstep(.66,.86,l)*(1.-smoothstep(hz*.45,hz*.9,y));
 vec3 s=mix(g,vec3(.93,.95,.95),cloud*.55);c=mix(c,mix(c,s,.80),sky);
 vec4 w=texture2D(t,vec2(v.x,v.y-p));c=mix(c,vec3(1.),w.a*sky*ti);c*=1.-dk*(.62*smoothstep(.66,1.,1.-v.y)*(1.-.25*m)+.34*(1.-m)*(1.-smoothstep(0.,.42,1.-v.y)));gl_FragColor=vec4(c,1.);}`,u);
 hero={r,c,u,title(){const w=c.clientWidth,h=c.clientHeight,g=tc.getContext('2d');const D=r.getPixelRatio();tc.width=w*D;tc.height=h*D;g.scale(D,D);g.fillStyle='#fff';g.textBaseline='alphabetic';g.textAlign='center';
   const F=z=>`700 ${z}px -apple-system,BlinkMacSystemFont,"SF Pro Display",system-ui,"Segoe UI",Roboto,sans-serif`,L=tall?(pt?['Siga os','seus sonhos']:['Follow','your dreams']):[tx('dream')];g.font=F(100);if('letterSpacing'in g)g.letterSpacing='-5px';
   const m=Math.max(...L.map(x=>g.measureText(x).width)),z=Math.min(100*w*(tall?.9:.80)/m,h*(tall?.115:.30));g.font=F(z);if('letterSpacing'in g)g.letterSpacing=-z*.05+'px';
   const base=tall?h*.238-(L.length-1)*z*.9:Math.min(h*.322,h*.19+z*.62);L.forEach((x,i)=>g.fillText(x,w*(tall?.5:.558)-z*.025,base+i*z*.9));tt.needsUpdate=true;tt.dispose()},
  draw(){const[w,h]=fit(r,c),va=(vH.videoWidth||(tall?9:16))/(vH.videoHeight||(tall?16:9)),ca=w/h;if(!vl&&ST.poster&&po.image!==ST.poster){po.image=ST.poster;po.needsUpdate=true}u.f.value=vl&&vH.readyState>1?vt:po;if(!vl&&!ST.poster)return;ST.live=true;if(this.key!==w+'x'+h+pt+DPR){this.key=w+'x'+h+pt+DPR;this.title()}
   ca>va?(u.k.value.set(1,va/ca),u.o.value.set(0,.5*(1-va/ca)*.55)):(u.k.value.set(ca/va,1),u.o.value.set(0,0));u.hz.value=tall?.30:.41;{const n=performance.now(),d=Math.min(60,n-kl)/320,w=kit&&(km>0||vK.readyState>1&&!vK.seeking)?1:0,o=km,e=Math.min(60,n-kl)/600,a=wh&&(wm>0||vW.readyState>1&&!vW.seeking&&!vW.paused)?1:0,b=wm;kl=n;wm=a>wm?Math.min(1,wm+e):a<wm?Math.max(0,wm-e):wm;if(wm!==b){fresh=true;u.n.value=wm*wm*(3-2*wm)}km=w>km?Math.min(1,km+d):w<km?Math.max(0,km-d):km;if(km!==o){fresh=true;u.m.value=km*km*(3-2*km);if(!km){vK.pause();vK.currentTime=0;wh=false;wm=0;u.n.value=0;dots()}}}const p=(sy-S.dream.t)/H,sig=this.key+p.toFixed(4)+vl;if(rv&&vl&&!fresh&&sig===was)return;was=sig;fresh=false;u.p.value=-p*.22;if(tall){const t=vH.currentTime,o=1-ss(.3,.75,p),end=ss(F.line,F.line+.9,t);u.ti.value=1-ss(...F.title,t);u.sk.value=1-ss(...F.in,t);u.dk.value=ss(...F.dk,t);if(t>=F.line!==fin){root.classList.toggle('fin',fin=!fin);}if(t>F.line-4)kload();const ki=kit&&vK.currentTime>9.5;if(ki!==kin){root.classList.toggle('kin',kin=ki);if(ki)wload()}const kc=kit&&vK.currentTime>16.1;if(kc!==kco)root.classList.toggle('kco',kco=kc);$('#cMat').style.opacity=o*ss(F.mat[0],F.mat[0]+.35,t)*(1-ss(F.mat[1],F.mat[1]+.35,t));$('#cEnd').style.opacity=o*end*(1-km)}r.render(s,cam0)}}}

/* ---------- 2. the map ---------- */
let map;const UPR=.68;const LINE=`attribute vec3 a,b,col;attribute vec3 k;uniform vec2 res,at;uniform float px,off;varying vec3 vc;varying float vt0,vt1,vr,vf;varying vec4 e;
 void main(){vec4 A=projectionMatrix*modelViewMatrix*vec4(a,1.),C=projectionMatrix*modelViewMatrix*vec4(b,1.);float n=.05;if(A.w<n&&C.w<n){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(A.w<n)A=mix(A,C,(n-A.w)/(C.w-A.w));else if(C.w<n)C=mix(C,A,(n-C.w)/(A.w-C.w));
 vec2 p=(A.xy/A.w*.5+.5)*res,q=(C.xy/C.w*.5+.5)*res,d=q-p;float L=length(d);d=L>1e-4?d/L:vec2(1.,0.);vec2 sh=vec2(-d.y,d.x)*off*px;p+=sh;q+=sh;vr=k.x*px*.5;float m=vr+1.5;
 vec2 o=position.x<.5?p-d*m:q+d*m;o+=vec2(-d.y,d.x)*(position.y*2.-1.)*m;e=vec4(p,q);vc=col;vt0=k.y;vt1=k.z;vf=length((modelMatrix*vec4(position.x<.5?a:b,1.)).xy-at);
 float w=position.x<.5?A.w:C.w,z=position.x<.5?A.z:C.z;gl_Position=vec4((o/res*2.-1.)*w,z,w);}`;
const LFR=`precision highp float;varying vec3 vc;varying float vt0,vt1,vr,vf;varying vec4 e;uniform float al,M,glow,time,far;
 void main(){vec2 p=gl_FragCoord.xy-e.xy,d=e.zw-e.xy;float h=clamp(dot(p,d)/max(dot(d,d),1e-4),0.,1.),r=length(p-d*h),t=mix(vt0,vt1,h);
 float g=glow>0.?exp(-r*r/(vr*vr)*5.)*glow:1.-smoothstep(vr-.6,vr+.6,r);float s=al*(1.-smoothstep(far*.62,far,vf));vec3 c=vc;
 if(M>=0.){if(t>M)discard;float z=fract((time*2.2-t)/7.);float car=1.-smoothstep(0.,.035,abs(z-.5));c=mix(c,vec3(1.,.93,.8),car*.9);c*=.86+.3*(1.-smoothstep(0.,1.6,M-t));}
 gl_FragColor=vec4(c*g*s,1.);}`;
function lines(seg,o={}){const n=seg.length/12,g=new T.InstancedBufferGeometry;g.setIndex([0,1,2,2,1,3]);g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,1,1,0],3));const ib=new T.InstancedInterleavedBuffer(new Float32Array(seg),12);
 for(const[nm,of]of[['a',0],['b',3],['col',6],['k',9]])g.setAttribute(nm,new T.InterleavedBufferAttribute(ib,3,of));g.instanceCount=n;
 const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:LINE,fragmentShader:LFR,uniforms:{res:map.res,px:map.px,time:map.time,al:{value:1},off:{value:0},M:{value:-1},glow:{value:0},far:{value:4300},at:{value:new T.Vector2(-500,-100)},...o},side:T.DoubleSide,depthTest:!!o.solid,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor}));m.frustumCulled=false;return m}
async function mapInit(){const d=await(await fetch(B+'data/map.json')).json(),c=$('#cMap'),r=gl(c,{alpha:false,antialias:false});r.outputColorSpace=T.LinearSRGBColorSpace;r.setClearColor(new T.Color().setRGB(.02,.055,.04),1);
 map={r,c,res:{value:new T.Vector2},px:{value:DPR},time:{value:0}};const s=new T.Scene,cam=new T.PerspectiveCamera(30,1,1,60000),hex=h=>{const x=parseInt(h.slice(1),16);return[(x>>16&255)/255,(x>>8&255)/255,(x&255)/255]};
 const net=(L,col,w)=>{const o=[],q=hex(col);for(const l of L)for(let i=2;i<l.length;i+=2)o.push(l[i-2],l[i-1],0,l[i],l[i+1],0,...q,w,0,0);return o};
 // the sea: from the coast out to the west
 const ground=new T.Mesh(new T.PlaneGeometry(26000,26000),new T.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 w;void main(){w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 w;void main(){float r=length(w-vec2(-400.,-100.));vec3 c=mix(vec3(.052,.150,.098),vec3(.02,.055,.04),smoothstep(100.,4200.,r));gl_FragColor=vec4(c,1.);}'})),co=d.coast.slice().sort((a,b)=>b.length-a.length),pts=[];for(const l of co)for(let i=0;i<l.length;i+=2)pts.push([l[i],l[i+1]]);pts.sort((a,b)=>a[1]-b[1]);const v=[],ix=[];pts.unshift([pts[0][0]+500,-9000]);pts.push([pts[pts.length-1][0]-900,9000]);pts.forEach(([x,y],i)=>{v.push(x,y,-1,x-9000,y,-1);if(i)ix.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)});
 const sg=new T.BufferGeometry;sg.setAttribute('position',new T.Float32BufferAttribute(v,3));sg.setIndex(ix);const sea=new T.Mesh(sg,new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,vertexShader:'varying vec2 w;void main(){w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 w;void main(){float f=1.-smoothstep(2600.,4600.,length(w-vec2(-500.,-100.)));gl_FragColor=vec4(mix(vec3(.02,.055,.04),vec3(.02,.15,.20),f),1.);}'}));sea.frustumCulled=false;sea.renderOrder=-1;ground.renderOrder=-2;ground.frustumCulled=false;s.add(ground,sea);
 const street=lines(net(d.street,'#5f9478',1.2),{far:{value:760},at:{value:new T.Vector2(0,0)}}),mid=lines(net(d.mid,'#7db594',2)),main=lines(net(d.main,'#3d6a53',1.1)),motor=lines(net(d.motor,'#6c9d80',1.7)),river=lines(net(d.river,'#1d6373',1.8)),coast=lines(net(d.coast,'#3f8b9c',1.6));s.add(river,main,street,mid,motor,coast);
 const R={},seg=(p,w,q)=>{const o=[];for(let i=3;i<p.length;i+=3)o.push(p[i-3],p[i-2],0,p[i],p[i+1],0,...q,w,p[i-1]/100,p[i+2]/100);return o};
 for(const[k,x]of Object.entries(d.route)){const off={value:{porto:3.4,braga:-3.4,guimaraes:0}[k]},g=lines(seg(x.p,30,hex('#a8480a')),{M:{value:0},glow:{value:.95},off}),l=lines(seg(x.p,4.4,hex({porto:'#ff8f22',braga:'#ffb347',guimaraes:'#ff6f1a'}[k])),{M:{value:0},off});g.renderOrder=2;l.renderOrder=3;s.add(g,l);R[k]={p:x.p,min:x.min,g,l,end:x.p.slice(-3,-1)}}
 // little line drawings of the places
 const bx=(o,x,y,z,w,d2,h)=>{const P=[[x-w,y-d2],[x+w,y-d2],[x+w,y+d2],[x-w,y+d2]];(o.box||(o.box=[])).push([x,y,z+h/2,2*w,2*d2,h]);P.forEach((a,i)=>{const b=P[(i+1)%4];o.push([a[0],a[1],z,b[0],b[1],z],[a[0],a[1],z+h,b[0],b[1],z+h],[a[0],a[1],z,a[0],a[1],z+h])})},py=(o,x,y,z,w,h)=>{for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])o.push([x+i*w,y+j*w,z,x,y,z+h])};
 const castle=[],see=[],air=[];bx(castle,0,0,0,.3,.3,1.55);for(const i of[-.22,.22])for(const j of[-.22,.22])bx(castle,i,j,1.55,.08,.08,.16);for(const i of[-1,1])for(const j of[-.75,.75]){bx(castle,i,j,0,.22,.22,.95);for(const m of[-.15,.15])bx(castle,i+m,j,.95,.06,.2,.13)}for(const j of[-.75,.75])castle.push([-.78,j,.6,.78,j,.6],[-.78,j,0,.78,j,0]);for(const i of[-1,1])castle.push([i,-.53,.6,i,.53,.6],[i,-.53,0,i,.53,0]);
 bx(see,0,.55,0,.42,1.05,.85);see.push([-.42,-.5,.85,0,-.5,1.25],[.42,-.5,.85,0,-.5,1.25],[0,-.5,1.25,0,1.6,1.25],[-.42,1.6,.85,0,1.6,1.25],[.42,1.6,.85,0,1.6,1.25]);for(const i of[-.62,.62]){bx(see,i,-.62,0,.22,.22,1.35);bx(see,i,-.62,1.35,.17,.17,.3);py(see,i,-.62,1.65,.17,.4)}
 const hull=[[0,1.55],[.15,1.2],[.17,.5],[1.5,-.38],[1.5,-.62],[.17,-.22],[.11,-1.02],[.6,-1.36],[.6,-1.54],[0,-1.4],[-.6,-1.54],[-.6,-1.36],[-.11,-1.02],[-.17,-.22],[-1.5,-.62],[-1.5,-.38],[-.17,.5],[-.15,1.2]],up=y=>.62+.26*y;hull.forEach(([x,y],i)=>{const[X,Y]=hull[(i+1)%hull.length];air.push([x,y,up(y),X,Y,up(Y)])});air.push([0,-.86,up(-.86),0,-1.36,up(-1.36)+.62],[0,-1.36,up(-1.36)+.62,0,-1.6,up(-1.6)+.62],[0,-1.6,up(-1.6)+.62,0,-1.4,up(-1.4)]);
 for(const x of[-.5,.5])air.push([x,-2.1,0,x,2.1,0]);for(const y of[-2.1,2.1])air.push([-.5,y,0,.5,y,0]);for(let y=-1.8;y<1.8;y+=.62)air.push([0,y,0,0,y+.3,0]);
 const DARK={transparent:true,opacity:0,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:6}; // the dark walls stay just behind their lines and fade in with them
 for(const[k,L]of[['guimaraes',castle],['braga',see],['porto',air]]){const m=lines(L.flatMap(q=>[...q,...hex('#ffd9ae'),1.7,0,0]),{far:{value:9e5},solid:1}),G=new T.Group;m.renderOrder=6;G.add(m);if(L.box){const q=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:new T.Color().setRGB(.13,.085,.05),...DARK}),L.box.length),X=new T.Matrix4;L.box.forEach((b,i)=>q.setMatrixAt(i,X.makeScale(b[3]*.97,b[4]*.97,b[5]*.985).setPosition(b[0],b[1],b[2])));q.renderOrder=-.5;q.frustumCulled=false;G.add(q)}if(L===air){const dk=new T.MeshBasicMaterial({color:new T.Color().setRGB(.13,.085,.05),side:T.DoubleSide,...DARK}),sp=new T.Shape(hull.map(p=>new T.Vector2(...p))),q=new T.Mesh(new T.ShapeGeometry(sp),dk),w=new T.Mesh(new T.PlaneGeometry(1,4.2),new T.MeshBasicMaterial({color:new T.Color().setRGB(.05,.07,.055),...DARK})),A=q.geometry.attributes.position;for(let i=0;i<A.count;i++)A.setZ(i,up(A.getY(i))-.02);w.position.z=-.02;for(const m of[w,q]){m.renderOrder=-.5;m.frustumCulled=false;G.add(m)}}G.position.set(...R[k].end,0);s.add(G);R[k].m=G;R[k].ml=m;R[k].dk=G.children.filter(x=>x!==m).map(x=>x.material)}
 const at=(k,M)=>{const p=R[k].p,t=M*100;let i=3;while(i<p.length-3&&p[i+2]<t)i+=3;const f=cl((t-p[i-1])/Math.max(1,p[i+2]-p[i-1]));return[mix(p[i-3],p[i],f),mix(p[i-2],p[i+1],f)]};
 // camera plan: how far back it must be at each minute to keep the three heads in sight
 const plan=()=>{const key=W+'x'+H;if(map.pk===key)return;map.pk=key;const N=69,be=tall?UPR:-.84,ti=tall?.62:.98,s0=tall?1.5:1.9,cb=Math.cos(be),sb=Math.sin(be),raw=[];
  for(let i=0;i<N;i++){const M=i/2;let a=[0,0,0,0];for(const k in R){for(const f of[1,.5]){const[x,y]=at(k,Math.min(M,R[k].min)*f),u=x*cb-y*sb,w=x*sb+y*cb;a=[Math.min(a[0],u),Math.max(a[1],u),Math.min(a[2],w),Math.max(a[3],w)]}}
   const mw=tall?.60:.60,mh=tall?.57:.50,sc=Math.min(s0,W*mw/Math.max(1,a[1]-a[0]),H*mh/Math.max(1,(a[3]-a[2])*Math.cos(ti)));raw.push([(a[0]+a[1])/2,(a[2]+a[3])/2,Math.log(sc)])}
  map.plan=raw.map((_,i)=>[0,1,2].map(c=>{let t=0,w=0;for(let j=-14;j<=14;j++){const g=Math.exp(-j*j/60);t+=g*raw[cl(i+j,0,N-1)][c];w+=g}return t/w}));map.plan.forEach((q,i)=>{const k=ss(0,10,i);q[0]*=k;q[1]*=k});map.be=be;map.ti=ti;map.cb=cb;map.sb=sb};
 const V=new T.Vector3;map.xy=(x,y,z=0)=>{V.set(x,y,z).project(cam);return[(V.x*.5+.5)*W,(-V.y*.5+.5)*map.h]};map.R=R;map.at=at;
 map.draw=(M,open)=>{const[w,h]=fit(r,c);map.h=h;plan();map.res.value.set(w*DPR,h*DPR);map.px.value=DPR;map.time.value=RM?0:now;const i=cl(M*2,0,67.99),a=map.plan[i|0],b=map.plan[(i|0)+1],q=[0,1,2].map(c=>mix(a[c],b[c],i%1)),pull=ss(0,30,M),be=mix(map.be*.25,map.be,pull)+(RM?0:.02*Math.sin(now*.13)),ti=mix(map.ti*.72,map.ti,ss(0,22,M));
  const x=q[0]*map.cb+q[1]*map.sb,y=-q[0]*map.sb+q[1]*map.cb,sc=Math.exp(q[2])*mix(1.5,1,open),D=h/(2*Math.tan(Math.PI/12)*sc),up=[Math.sin(be),Math.cos(be)];cam.aspect=w/h;cam.up.set(up[0],up[1],0);cam.position.set(x-up[0]*Math.sin(ti)*D,y-up[1]*Math.sin(ti)*D,Math.cos(ti)*D);cam.near=D*.02;cam.far=D*8;cam.lookAt(x,y,0);
  const oy=tall?h*.005:-h*.055;cam.setViewOffset(w,h,tall?w*.055*ss(10,20,M):w*.05*ss(4,20,M),oy,w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  street.material.uniforms.al.value=ss(.22,.7,sc)*.8;street.visible=sc>.225;mid.material.uniforms.al.value=mix(.30,.95,ss(.2,.8,sc));main.material.uniforms.al.value=mix(1,1.5,ss(.3,.8,sc));
  for(const k in R){const o=R[k];o.g.material.uniforms.M.value=o.l.material.uniforms.M.value=M+.001;const on=ss(o.min-1.6,o.min-.1,M);o.m.visible=on>0;const z=(tall?24:40)*(k==='porto'?.82:1)/sc;o.m.scale.set(z,z,z*mix(.45,1,on));for(const d of o.dk)d.opacity=on;o.m.rotation.z=-be+(k==='porto'?.62:.32);o.ml.material.uniforms.al.value=on}
  r.render(s,cam)};await r.compileAsync(s,cam);for(const M of[34,1])map.draw(M,1)}

/* ---------- 3. garden to pool ---------- */
const vP=$('#vPool'),vG=$('#vGarden'),KP=tall?884/48:12.5;let pool; // KP: from here the pool's end repeats, light waves on the water
vP.addEventListener('ended',()=>{vP.currentTime=KP;vP.play().catch(()=>{})});
function pickNames(){$$('.gardens').forEach(e=>e.setAttribute('aria-label',pt?'Jardim ou piscina':'Garden or pool'))}
async function poolInit(){const c=$('#cPool'),r=gl(c,{alpha:false,antialias:false});r.outputColorSpace=T.LinearSRGBColorSpace;const still=await Promise.all(['garden','pool-door'].map(async name=>{const t=raw(new T.Texture(await img(B+'film/'+name+(tall?'-up':'')+'.jpg')));t.needsUpdate=true;return t})),
  film=[vG,vP].map(v=>{const f={v,t:raw(new T.VideoTexture(v)),on:false},yes=()=>{f.on=true};'requestVideoFrameCallback'in v?v.requestVideoFrameCallback(yes):v.addEventListener('timeupdate',yes,{once:true});return f}),show=i=>film[i].on&&film[i].v.readyState>1?film[i].t:still[i],va=tall?9/16:16/9;
 const u={g:{value:still[0]},f:{value:still[1]},kg:{value:new T.Vector2(1,1)},kf:{value:new T.Vector2(1,1)},as:{value:1},at:{value:new T.Vector2(.5,.4)},R:{value:0},time:{value:0},z:{value:1}};
 const s=quad(`uniform sampler2D g,f;uniform vec2 kg,kf,at;uniform float as,R,time,z;
 void main(){vec2 a=vec2(as,1.),d=(v-at)*a;float r=length(d),an=atan(d.y,d.x),q=r-R+.012*sin(an*5.+time*1.3)*min(1.,R*4.),on=smoothstep(0.,.05,R)*(1.-smoothstep(1.7,2.2,R));vec2 n=r>1e-4?d/r:vec2(0.);
 float w=sin(q*58.)*exp(-abs(q)*9.)*on;vec2 o=n*w*.034/a;
 vec3 A=texture2D(g,((v-.5)*z+o)*kg+.5).rgb,P=texture2D(f,((v-.5)+o)*kf+.5).rgb;float m=1.-smoothstep(-.012,.012,q);m*=step(.0005,R);
 vec3 c=mix(A,P,m);float rim=exp(-abs(q)*46.)*on;c+=vec3(.55,.85,.85)*rim*.42+vec3(.5,.8,.8)*max(0.,w)*.16;gl_FragColor=vec4(c,1.);}`,u);
 pool={r,c,u,draw(R,x,y,p){const[w,h]=fit(r,c),ca=w/h,cov=(k,a)=>ca>a?k.set(1,a/ca):k.set(ca/a,1);u.g.value=show(0);u.f.value=show(1);cov(u.kg.value,va);cov(u.kf.value,va);u.as.value=ca;u.at.value.set(x/w,1-y/h);u.R.value=R*(ca>1?ca*1.25:1.35);u.time.value=RM?0:now;u.z.value=1-.07*p;r.render(s,cam0)}};await r.compileAsync(s,cam0);pool.draw(.01,9,9,0)}

/* ---------- 5. the house, built by scrolling ---------- */
let house;
async function houseInit(){const g=await glb(B+'data/house.glb'),c=$('#cBuild'),r=gl(c);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.localClippingEnabled=true;r.toneMapping=T.NoToneMapping;
 const s=new T.Scene,cam=new T.PerspectiveCamera(24,1,1,400),P={};s.add(new T.HemisphereLight(0xf1f8ff,0xa7aca6,1.75));const sun=new T.DirectionalLight(0xfff6ea,2.35);sun.position.set(-16,30,24);sun.target.position.set(7,0,0);sun.castShadow=true;sun.shadow.mapSize.setScalar(tall?1536:2048);Object.assign(sun.shadow.camera,{left:-27,right:27,top:24,bottom:-24,near:5,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;s.add(sun,sun.target);
 const col={wall:'#cf8257',slab:'#d9dbd8',tile:'#c9683d',chim:'#f4f2ec',frame:'#2f3432',glass:'#9fc3cc',floor:'#c5c9c6',pave:'#d3d5d1',stone:'#cbc7bc',ground:'#cfd3cb',skirt:'#fff',foot:'#b4b9b6',rod:'#8a4d32'};
 const trees=[];for(const[k,o]of Object.entries(g)){const n=k.split('_')[0],geo=n==='tree'||n==='ground'?o.g:o.g.toNonIndexed();if(n!=='ground'&&n!=='tree')geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:n==='tree'?['#87a37a','#97b087','#7a9670'][trees.length%3]:col[n]||'#ccc',roughness:n==='glass'?.15:.95,side:T.DoubleSide}));m.position.set(...o.t);m.castShadow=n!=='ground'&&n!=='glass'&&n!=='skirt';m.receiveShadow=true;s.add(m);if(n==='tree')trees.push(m);else P[n]=m}
 {const p=P.skirt.geometry.attributes.position,k=new Float32Array(p.count*3),a=new T.Color('#cdd6d6'),b=new T.Color('#b4c0be'),q=new T.Color;for(let i=0;i<p.count;i++){q.lerpColors(a,b,ss(-5.4,-.5,p.getY(i)));q.toArray(k,i*3)}P.skirt.geometry.setAttribute('color',new T.BufferAttribute(k,3));P.skirt.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})}
 P.glass.material.transparent=true;P.glass.castShadow=false;const cp=(m,n)=>{const p=new T.Plane(n,0);m.material.clippingPlanes=[p];m.material.clipShadows=true;return p},UP=new T.Vector3(0,-1,0),XX=new T.Vector3(-1,0,0);
 const cw=cp(P.wall,UP),ct=cp(P.tile,XX),cf=cp(P.frame,XX),cg=cp(P.pave,XX),cs=cp(P.stone,UP),C=h=>new T.Color(h),brick=C('#cf8257'),white=C('#f7f5ef'),earth=C('#cfd3cb'),grass=C('#a9c08e');
 const V=new T.Vector3;
 r.shadowMap.autoUpdate=false;let ub=-1;house={r,c,P,xy(x,y,z){V.set(x,y,z).project(cam);return[(V.x*.5+.5)*W,(-V.y*.5+.5)*c.clientHeight]},draw(u){const[w,h]=fit(r,c),a=i=>cl(u-i);
  const f=ss(0,.8,a(0));P.foot.scale.y=Math.max(.001,f);P.foot.position.y=-.55*(1-f);P.floor.visible=u>.55;P.floor.position.y=-.02;P.rod.scale.y=Math.max(.001,ss(.45,1,a(0)));P.rod.visible=u>.4&&u<1.95;
  P.wall.visible=u>1;cw.constant=mix(-.35,2.75,ss(0,.92,a(1)));P.slab.visible=u>2;P.slab.position.y=mix(9,0,1-Math.pow(1-ss(0,.45,a(2)),1.5));ct.constant=mix(-2,20.2,ss(.42,.98,a(2)));P.tile.visible=u>2.4;
  cf.constant=mix(-.2,18.6,ss(0,.8,a(3)));P.frame.visible=u>3;P.glass.visible=u>3.3;P.glass.material.opacity=.62*ss(.3,.9,a(3));P.chim.visible=u>3.9;P.chim.scale.y=1;
  P.wall.material.color.lerpColors(brick,white,ss(.05,.6,a(4)));P.slab.material.color.lerpColors(C('#d9dbd8'),white,ss(.05,.6,a(4)));cg.constant=mix(-13,21,ss(.2,.95,a(4)));P.pave.visible=u>4.15;cs.constant=mix(-4.4,3.2,ss(0,.7,a(4)));P.stone.visible=u>4;
  const gr=ss(0,.6,a(5));P.ground.material.color.lerpColors(earth,grass,gr);P.glass.material.emissive.set('#ffb25c');P.glass.material.emissiveIntensity=.85*ss(.45,1,a(5));trees.forEach((t,i)=>{const q=ss(.1+.03*i,.45+.03*i,a(5));t.visible=q>0;t.scale.setScalar(Math.max(.001,q*(1+.12*Math.sin(q*3.14))))});
  const an=tall?mix(-1.32,-.72,ss(0,6,u))+(RM?0:.02*Math.sin(now*.3)):mix(-.95,.28,ss(0,6,u))+(RM?0:.02*Math.sin(now*.3)),D=tall?mix(112,130,ss(2.5,5.6,u)):mix(70,76,ss(3,6,u)),el=tall?mix(.78,.62,ss(0,5,u)):mix(.62,.46,ss(0,5,u));cam.aspect=w/h;cam.position.set(7.4+Math.sin(an)*Math.cos(el)*D,1+Math.sin(el)*D,1+Math.cos(an)*Math.cos(el)*D);tall?cam.lookAt(mix(8.6,8,ss(3,6,u)),-1,1.2):cam.lookAt(6.6,-1,.6);cam.setViewOffset(w,h,tall?0:-w*.13,tall?-h*.035:-h*.045,w,h);cam.updateProjectionMatrix();if(Math.abs(u-ub)>1e-4){ub=u;r.shadowMap.needsUpdate=true}r.render(s,cam)}};await r.compileAsync(s,cam);for(const u of[5.95,3.5,.7,.001])house.draw(u)}

/* ---------- the monarch ---------- */
let mon,warm=false;
async function monInit(){const[g,U,L,A]=await Promise.all([glb(B+'data/monarch.glb'),img(B+'data/wing_U.jpg'),img(B+'data/wing_L.jpg'),img(B+'data/wing_A.jpg')]),r=gl($('#fly')),s=new T.Scene,cam=new T.PerspectiveCamera(30,1,10,20000);
 const tex=(i,m)=>{const t=new T.Texture(i);t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;return t},tu=tex(U),tl=tex(L),ta=tex(A),G=new T.Group;s.add(G);s.add(new T.HemisphereLight(0xffffff,0x5a5040,2.2));const sun=new T.DirectionalLight(0xfff1dc,2.6);sun.position.set(-.45,.8,.55);s.add(sun);
 const sh={ph:{value:0},mean:{value:.4},amp:{value:0},cup:{value:.1},lite:{value:1},grow:{value:1}},wings=[];
 for(const[n,h]of[['MonarchWing_Fore_L',0],['MonarchWing_Hind_L',1]])for(const sd of[-1,1]){const m=new T.Mesh(g[n].g,new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:true,uniforms:{...sh,sw:{value:0},sd:{value:sd},hi:{value:h?new T.Vector3(-.07,.16,.15):new T.Vector3(.10,.165,.185)},lo:{value:h?.035:0},tu:{value:tu},tl:{value:tl},ta:{value:ta},sun:{value:new T.Vector3(-.45,.8,.55).normalize()}},
  vertexShader:`uniform float ph,mean,amp,cup,sw,sd,lo;uniform vec3 hi;varying vec2 u;varying vec3 n,p;varying float gr;void main(){u=uv;gr=length(position.xz)*100./5.4;float o=-position.z*100.,h=position.x*100.,z=position.y*100.-lo;float d=clamp((o*.572-h*.82)/3.5,0.,1.1),c=cos(sw),s=sin(sw),o1=o*c-h*s,h1=o*s+h*c,r=(o1*o1+h1*h1)/25.,a=mean+amp*cos(ph-(.62*d+.30*r))+cup*r,ca=cos(a),sa=sin(a);
  vec3 P=vec3(hi.x+h1,hi.z+o1*sa+z*ca,(hi.y+o1*ca-z*sa)*sd);vec3 m=normal*sign(normal.y+1e-5);float no=-m.z;vec3 N=vec3(m.x,no*sa+m.y*ca,(no*ca-m.y*sa)*sd);n=normalize(normalMatrix*N);vec4 q=modelViewMatrix*vec4(P,1.);p=q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform sampler2D tu,tl,ta;uniform vec3 sun;uniform float lite,grow;varying vec2 u;varying vec3 n,p;varying float gr;void main(){float a=texture2D(ta,u).r;a=clamp((a-.5)/max(fwidth(a),1e-3)+.5,0.,1.);if(a<.02)discard;if(gr>grow*1.25){float k=dot(texture2D(tu,u).rgb,vec3(.33));if(k>.16)discard;gl_FragColor=vec4(.80,.90,.92,a*.8);return;}vec3 N=normalize(n);float f=dot(N,normalize(-p));vec3 c=pow(f>0.?texture2D(tu,u).rgb:texture2D(tl,u).rgb,vec3(2.2));if(f<0.)N=-N;float l=dot(N,sun);
  vec3 o=c*(.62+.85*max(l,0.))+c*vec3(1.5,1.12,.6)*.95*max(-l,0.);o+=vec3(.05)*pow(max(dot(reflect(-sun,N),normalize(-p)),0.),18.);gl_FragColor=vec4(pow(o*lite,vec3(1./2.2)),a);}`}));m.frustumCulled=false;m.userData={h,sd};G.add(m);wings.push(m)}
 const bg=g.Monarch_Body.g;bg.scale(100,100,100);const body=new T.Mesh(bg,new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));body.frustumCulled=false;G.add(body);G.matrixAutoUpdate=false;
 const p=new T.Vector3(W/2,H*.46,0),v=new T.Vector3,F=new T.Vector3(.2,.8,-.35),Uv=new T.Vector3(0,.4,.9),X=new T.Vector3,Y=new T.Vector3,Z=new T.Vector3,M=new T.Matrix4;let size=tall?W*.5:300,sit=0,ph=0,opa=0;if(!tall)p.set(W*.63,H*.57,0);const fc=$('#fly');let off=null;
 mon={p,get sit(){return sit},draw(t,dt){const w=W,h=H,D=h/(2*Math.tan(Math.PI/12));cam.aspect=w/h;cam.position.z=D;
  const dx=t.x-p.x,dy=t.y-p.y,dist=Math.hypot(dx,dy);const land=t.sit&&dist<Math.max(8,size*.10)?1:0;sit=cl(sit+(land?dt*2.2:-dt*3.2));if(t.sit&&sit>.98){p.x=t.x;p.y=t.y;v.set(0,0,0)}else{const om=t.sit?5:3.4,mx=2.6*Math.max(W,H);let ax=om*om*dx-2*om*.92*v.x,ay=om*om*dy-2*om*.92*v.y;v.x=cl(v.x+ax*dt,-mx,mx);v.y=cl(v.y+ay*dt,-mx,mx);p.x+=v.x*dt;p.y+=v.y*dt}
  size=mix(size,t.s,1-Math.exp(-dt*2.6));opa=mix(opa,t.gone?0:1,1-Math.exp(-dt*7));const sp=Math.hypot(v.x,v.y)/Math.max(300,size*3),k=1-ss(0,1,sit);
  const gl0=RM?1:ss(.25,.75,Math.sin(now*.62)+.55*Math.sin(now*1.31+1))*(1-ss(.35,1,sp))*(t.sit?0:1);ph+=(held?0:dt)*mix(5.4,7.8,cl(sp))*6.2832*(1-.75*gl0);
  const amp=mix(1.01,.12,gl0)*k,open=t.open!=null?t.open:.5+.5*Math.sin(now*.9);sh.ph.value=ph;sh.grow.value=ST.p;sh.amp.value=amp;sh.mean.value=mix(mix(1.42,.5,open),mix(.36,.35,gl0),k);sh.cup.value=mix(.07,.10+.05*Math.sin(ph),k);
  for(const m of wings)m.material.uniforms.sw.value=m.userData.h?.03-.07*amp*Math.cos(ph-.45)-.12*(1-k):-.02-.17*amp*Math.cos(ph-.25);
  X.set(v.x,-v.y,-Math.hypot(v.x,v.y)*.45).multiplyScalar(1/Math.max(300,size*3));X.addScaledVector(t.f,t.sit&&dist<size?2.5:1).normalize();F.lerp(X,1-Math.exp(-dt*(land?6:3.4))).normalize();X.copy(t.u).addScaledVector(Y.set(cl(v.x/900,-.5,.5),0,0),k);Uv.lerp(X,1-Math.exp(-dt*4)).normalize();
  Z.crossVectors(F,Uv).normalize();Y.crossVectors(Z,F).normalize();const px=size/9.6,nose=(.30+.12*amp*Math.sin(ph))*k,cn=Math.cos(nose),sn=Math.sin(nose),bob=.42*amp*Math.sin(ph)*px;const f=F.clone().multiplyScalar(cn).addScaledVector(Y,sn),y=Y.clone().multiplyScalar(cn).addScaledVector(F,-sn);
  M.makeBasis(f,y,Z);M.scale(new T.Vector3(px,px,px));M.setPosition(p.x-w/2,h/2-p.y+bob+(RM?0:3*Math.sin(now*2.1)*k),0);G.matrix.copy(M);G.matrixWorldNeedsUpdate=true;G.visible=opa>.03;const no=opa<.03&&t.gone&&!warm;if(no!==off){off=no;fc.style.display=no?'none':'block'}if(no)return;if(tall){const b=Math.round(w*.66),bx=Math.round((p.x-b/2)*DPR)/DPR,by=Math.round((p.y-b/2)*DPR)/DPR;if(fc.k!==b){fc.k=b;fc.style.width=fc.style.height=b+'px'}fit(r,fc);cam.setViewOffset(w,h,bx,by,b,b);fc.style.transform=`translate(${bx}px,${by}px)`}else{fit(r,fc);cam.updateProjectionMatrix()}fc.style.opacity=opa;r.render(s,cam)}};await r.compileAsync(s,cam);warm=true;mon.draw({x:p.x,y:p.y,s:size,f:FLY,u:UPV},.016);warm=false;if(tall){opa=0;off=true;fc.style.display='none'}}

/* ---------- choice and price ---------- */
/* ---------- the plans: this screen is left out of the public copy until the designers agree (film-src/push.sh) ---------- */
const plans=(()=>{const e=$('#plans');if(!e)return null;const A={living:['Living room','Sala de estar',12.35],dining:['Dining room','Sala de jantar',13.49],kitchen:['Kitchen','Cozinha',12.87],hall:['Entrance hall','Vestíbulo',4.21],corridor:['Corridor','Corredor',6.83],bed1:['Bedroom 1','Quarto 1',11.75],bed2:['Bedroom 2','Quarto 2',11.75],suite:['Suite','Suíte',12.22],dress:['Suite entrance','Entrada da suíte',10.25],bath:['Bathroom','Casa de banho',4.82],ensuite:['Suite bathroom','Casa de banho da suíte',4.73],laundry:['Laundry','Lavandaria',3.94],park:['Covered parking','Estacionamento coberto',15.14],terrace:['Terrace','Terraço',58.74]};
 const SHORT={living:['Living','Estar'],dining:['Dining','Jantar'],bath:['Bath','Banho'],ensuite:['Bath','Banho'],park:['Parking','Carro'],laundry:['Laundry','Lavand.']},NO=['hall','corridor','dress'];let on='',up=null;const box=$('#plan .box');
 const say=()=>{const m=x=>x.toLocaleString(pt?'pt-PT':'en-GB',{minimumFractionDigits:2}),a=A[on];$('#plans .say').textContent=e.dataset.v==='1'?(pt?'A casa vista de cada lado':'The house from each side'):a?a[pt?1:0]+', '+m(a[2])+' m²':(pt?'109 m² num só piso. Toque numa divisão.':'109 m² on one floor. Tap a room.')};
 const names=()=>{for(const b of $$('#plan b')){const k=b.dataset.k;b.textContent=(SHORT[k]||A[k])[pt?1:0]}for(const p of $$('#plan [data-r]'))p.setAttribute('aria-label',A[p.dataset.r][pt?1:0])};
 const fit=()=>{const f=$('#plan svg');if(!f)return;const v=f.viewBox.baseVal,r=$('#plan'),k=Math.min(r.clientWidth/v.width,r.clientHeight/v.height);box.style.width=v.width*k+'px';box.style.height=v.height*k+'px'};
 async function load(){if(up===tall)return;up=tall;const t=await fetch('v3/plans/plan'+(tall?'':'-wide')+'.svg').then(r=>r.ok?r.text():'').catch(()=>'');box.innerHTML=t;if(!t)return;on='';const v=$('#plan svg').viewBox.baseVal;
  for(const p of $$('#plan [data-r]')){const k=p.dataset.r;p.onclick=()=>{on=on===k?'':k;buzz(8);$$('#plan [data-r]').forEach(q=>q.classList.toggle('on',q.dataset.r===on));say()};p.onkeydown=q=>{if(q.key==='Enter'||q.key===' '){q.preventDefault();p.onclick()}};if(NO.includes(k))continue;
   const g=p.getBBox(),b=document.createElement('b');b.dataset.k=k;b.style.left=(g.x+g.width/2)/v.width*100+'%';b.style.top=(g.y+g.height/2)/v.height*100+'%';box.append(b)}names();say();fit()}
 $$('[data-plan]').forEach(b=>b.onclick=()=>{e.dataset.v=b.dataset.plan;buzz(10);$$('[data-plan]').forEach(q=>q.setAttribute('aria-pressed',q===b));say()});
 return{words(){names();say()},fit(){if(up!==null)load().then(fit)},see(){const t=e.getBoundingClientRect().top;if(up===null&&t<H*2.5)load();if(t<H*.7&&t>-H*.9&&$('#plan svg'))e.classList.add('in')}}})();
let choice=0,shown=450000;
function words(){$('#dream .go').dataset.t=kit&&(tall||innerWidth<innerHeight)?'room':'where';pickNames();root.lang=pt?'pt':'en';$$('[data-t]').forEach(e=>e.textContent=tx(e.dataset.t));$('#lang').textContent=pt?'EN':'PT';$('#lang').lang=pt?'en':'pt';$('#lang').ariaLabel=pt?'English':'Português';document.title=tx('dream');lastStage=-1;bar(true);$('#total').textContent=$('#total').dataset.v=eur(450000+50000*choice);plans?.words();measure()}
function bar(make){const e=$('#bar');if(make)e.innerHTML=PAY.map((p,i)=>`<div style="flex:${[.9,1.5,3.2,2.1][i]};--w:${[12,36,100,60][i]}%"><i><u style="background:${p[3]}"></u></i><b></b><span>${p[pt?2:1]}</span></div>`).join('');$$('#bar b').forEach((b,i)=>b.textContent=eur(PAY[i][0]*shown))}
function setChoice(c){choice=c;$$('[data-set]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.set===c))}
$$('[data-set]').forEach(b=>b.onclick=()=>setChoice(+b.dataset.set));
$$('[data-pick]').forEach(b=>b.onclick=()=>{const c=+b.dataset.pick;setChoice(c);if(steps())return go(P.findIndex(q=>q.k===c));const s=S.pool;scrollTo({top:s.t+(s.h-H)*(c?.86:.16),behavior:RM?'auto':'smooth'})});
$('#dream .go').onclick=e=>{e.preventDefault();const bed=kit&&tall;if(steps())return go(bed?1:P.findIndex(q=>q.k==='pic'));scrollTo({top:S[bed?'room':'escape'].t,behavior:RM?'auto':'smooth'})};
$('#bedGo .go').onclick=e=>{e.preventDefault();if(steps())return go(P.findIndex(q=>q.k==='pic'));scrollTo({top:S.escape.t,behavior:RM?'auto':'smooth'})};
$('nav a').onclick=e=>{if(!steps())return;e.preventDefault();const y=Math.min(S.close.t,P[P.length-1].y),i=P.findIndex(q=>q.y>=y-2);way.legs=[];way.i=i;scrollTo(0,sy=P[i].y);buzz(22)};
for(const a of $$('#quote a'))a.onclick=()=>buzz(12);
$('#lang').onclick=()=>{pt=!pt;words();try{localStorage.casaLang=pt?'pt':'en'}catch{}};
$('#hold').onclick=()=>{held=!held;root.classList.toggle('held',held);$('#hold').ariaLabel=held?(pt?'Continuar o filme':'Play the film'):(pt?'Parar o filme':'Pause the film')};
// back to the first picture: a short fade, then the same film from the start
const again=()=>{const d=$('#dream');if(d.classList.contains('again'))return;d.classList.add('again');if(held)$('#hold').click();buzz(12);setTimeout(()=>{let on=()=>{if(!on)return;on=null;d.classList.remove('again');vH.play().catch(()=>{})};vH.addEventListener('seeked',()=>on?.(),{once:true});setTimeout(()=>on?.(),1200);vH.currentTime=0},300)};
let kd=false;function kload(){if(kd||!tall)return;kd=true;srcs(vK,'kitchen');vK.preload='auto'}
let wd=false;function wload(){if(wd)return;wd=true;srcs(vW,'kitchen-white');vW.preload='auto'}function dots(){for(const b of $$('#fronts button'))b.setAttribute('aria-pressed',(b.dataset.c==='white')===wh)}
function fronts(w){if(w===wh||!kit)return;wh=w;buzz(10);dots();if(!w)return;wload();
 const go=()=>{if(!wh)return;if(wm===0)vW.currentTime=Math.max(0,vK.currentTime-KL)%4;vW.play().catch(()=>{})};vW.readyState?go():vW.addEventListener('loadedmetadata',go,{once:true})}
for(const b of $$('#fronts button'))b.onclick=()=>fronts(b.dataset.c==='white');
function kitchen(on){if(on===kit||!fin)return;kload();kit=on;buzz(12);root.classList.toggle('kit',on);setTimeout(()=>{const s=$('#kit');s.dataset.t=kit?'living':'kitchen';s.textContent=tx(s.dataset.t);const g=$('#dream .go');g.dataset.t=kit&&tall?'room':'where';g.textContent=tx(g.dataset.t)},on?330:0);if(on){if(vK.currentTime>.05)vK.currentTime=0;vK.play().catch(()=>{})}else vH.play().catch(()=>{})}
$('#kit').onclick=()=>kitchen(!kit);
$('#line').insertAdjacentHTML('beforeend',STAGE.map((s,i)=>`<button style="left:${i/5*100}%" data-i="${i}"></button>`).join(''));
$$('#line button').forEach(b=>b.onclick=()=>{const s=S.build;if(steps())return ride([{to:s.t+(s.h-H)*(+b.dataset.i+.95)/6.12,d:1.1,a:.2,b:.6}]);scrollTo({top:s.t+(s.h-H)*(+b.dataset.i+.92)/6,behavior:RM?'auto':'smooth'})});
const play=(v,on)=>{if(way.legs[0]&&!way.legs[0].show)return;on=on&&!held&&(!RM||v===vH||v===vK||v===vW);if(on&&v.paused&&!v.ended&&v.readyState>1)v.play().catch(()=>{});else if(!on&&!v.paused)v.pause()};
/* choices: the kitchen's colour; the fireplace film goes to the TV side until FT, back again until its end */
const vF=$('#vFire'),FT=4.3333;let fire=0,fon=false;
$$('#own [data-own]').forEach(b=>b.onclick=()=>{const c=b.closest('.card'),k=+b.dataset.own;buzz(10);for(const x of c.querySelectorAll('[data-own]'))x.setAttribute('aria-pressed',x===b);if(c.id!=='oFire')return c.classList.toggle('on',!!k);if(k===fire)return;fire=k;const t=vF.currentTime,L=FT*2;
 if(RM){vF.currentTime=k?FT:0;return}const at=k?(t>FT+.02?L-t:t<.05?0:t):(t<FT-.05?L-t:FT);if(Math.abs(at-t)>.03)vF.currentTime=Math.min(at,L-.05);fon=true;vF.play().catch(()=>{})});
vF.addEventListener('ended',()=>{fon=false;vF.currentTime=0});
function hearth(){if(fon&&fire===1&&vF.currentTime>=FT-.03&&vF.currentTime<FT+1){vF.pause();fon=false}}
const vE=$('#vEnd');vE.addEventListener('ended',()=>{vE.currentTime=3.62;vE.play().catch(()=>{})});let ended=false;

/* ---------- phones: one swipe, small or big, is one whole scene ---------- */
const way={legs:[],t:0,from:0,i:0},buzz=ms=>{try{navigator.vibrate?.(ms)}catch{}};let P=[];
let live=false;const steps=()=>live&&tall&&!RM&&P.length&&navigator.maxTouchPoints>0&&!root.classList.contains('wait');
// speed up over a, slow down over b
const glide=(x,a,b)=>{const v=1/(1-a/2-b/2);return x<a?v*x*x/(2*a):x<1-b?v*(x-a/2):1-v*(1-x)*(1-x)/(2*b)};
function stops(){const at=(k,p)=>S[k].t+(S[k].h-H)*p,vh=innerHeight,max=root.scrollHeight-vh,pr=S.price,py=$('#pay'),one=$('#price .first'),q=[];
 q.push({y:0},{y:S.room.t},{y:S.escape.t,k:'pic'},{y:at('escape',.885),s:S.escape.t,show:5.6},{y:at('pool',.16),k:0},{y:at('pool',.86),k:1});
 {const d=one.offsetHeight-vh;if(d>40)q.push({y:pr.t});q.push({y:pr.t+Math.max(0,d)})};const a=Math.min(pr.t+py.offsetTop-Math.min(96,vh*.12),S.build.t-vh),b=pr.t+py.offsetTop+py.offsetHeight+26-vh;if(b>pr.t+8){if(b<=a+4||b>a+140)q.push({y:a});if(b>a+4)q.push({y:b})}
 q.push({y:at('build',.985),s:S.build.t,show:7.4});q.push({y:Math.min(S.own.t,max)});if(S.own.h>vh+40)q.push({y:S.own.t+S.own.h-vh});q.push({y:Math.min(S.close.t,max)});if(max>S.close.t+30)q.push({y:max});P=q;
 if(steps()&&!way.legs.length&&ST.gone&&scrollY>4&&Math.abs(P[way.i]?.y-scrollY)>2&&Math.abs(P[way.i].y-scrollY)<H*.4)scrollTo(0,P[way.i].y)}
function ride(l){way.legs=l;way.t=0;way.from=sy;buzz(12)}
function go(i){i=cl(i,0,P.length-1);if(i===way.i&&!way.legs.length&&Math.abs(P[i].y-scrollY)<4)return;const q=P[i],down=q.y>sy,l=[];way.i=i;pic=q.k==='pic'&&down?0:-1;
 if(q.show&&down){if(sy<q.s-2)l.push({to:q.s,d:1.05,a:.2,b:.6,land:1});l.push({to:q.y,d:q.show*cl((q.y-Math.max(sy,q.s))/(q.y-q.s),.15,1),a:.1,b:.22,show:1})}
 else l.push({to:q.y,d:q.k===1&&down?1.7:1.05,a:.2,b:.6});ride(l)}
function travel(dt){const l=way.legs[0];way.t+=dt;const x=cl(way.t/l.d),y=mix(way.from,l.to,glide(x,l.a,l.b));scrollTo(0,y);sy=y;if(x>=1){way.legs.shift();way.t=0;way.from=y;if(!way.legs.length||l.land)buzz(22)}}
let pic=-1; // seconds on the picture of the house after arriving from above; after PICT (seen as about 3.5 s, the ride starts softly) the page goes on to the map by itself, a finger on the screen starts the count again
const PICT=2.7;let sw=null;addEventListener('touchstart',e=>{if(pic>0)pic=0;sw=e.touches.length===1&&steps()?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;if(sw&&!way.legs.length){let b=0;P.forEach((q,i)=>{if(Math.abs(q.y-scrollY)<Math.abs(P[b].y-scrollY))b=i});way.i=b;sw.y0=scrollY}},{passive:true});
addEventListener('touchmove',e=>{if(!sw)return;if(e.touches.length>1){sw=null;return}const dy=e.touches[0].clientY-sw.y,dx=e.touches[0].clientX-sw.x;if(way.i===0&&!way.legs.length&&dy>0&&!sw.on){if(!fin)return;if(e.cancelable)e.preventDefault();if(dy>44&&dy>Math.abs(dx)){sw=null;kit?kitchen(false):again()}return}
 if(e.cancelable)e.preventDefault();if(!sw.on&&Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){sw.on=true;tap.t=-9;if(sw.y0===undefined)go(way.i+(dy<0?1:-1));else{const i=dy<0?P.findIndex(q=>q.y>sw.y0+4):P.reduce((r,q,j)=>q.y<sw.y0-4?j:r,0);go(i<0?P.length-1:i)}}},{passive:false});

/* ---------- where the monarch goes ---------- */
const FLY=new T.Vector3(.35,.62,-.5),UPV=new T.Vector3(-.1,.42,.9),SIDE=new T.Vector3(-.95,.16,.22),SU=new T.Vector3(.1,.95,.42),tg={x:0,y:0,s:200,sit:false,f:FLY,u:UPV};const mouse={x:0,y:0,on:0};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=1}});
const tap={x:0,y:0,t:-9};addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&ST.begun&&!e.target.closest?.('a,button,#load')){tap.x=e.clientX;tap.y=e.clientY;tap.t=performance.now()/1000}});
let homeXY=[0,0],headXY=[0,0],touch=[0,0];
function goal(){const w=RM?0:1,n=now;let x,y,s,sit=false,f=FLY,u=UPV,gone=false,open=null;
 if(root.classList.contains('wait'))return Object.assign(tg,{x:W*(tall?.5:.63),y:H*.57,s:Math.min(W*.19,H*.36),sit:false,f:FLY,u:UPV,open:null,gone:tall});
 const pd=(sy-S.dream.t)/H,pe=pr('escape'),pp=pr('pool'),pb=pr('build'),mid=sy+H*.5;
 if(mid<S.escape.t){x=W*(tall?.60:.63)+w*W*(.075*Math.sin(n*.47)+.03*Math.sin(n*1.1));y=H*(tall?.62:.57)+w*H*(.055*Math.sin(n*.71+1)+.02*Math.sin(n*1.7));s=tall?W*.34:Math.min(W*.135,H*.26);if(mouse.on&&!tall){x=mix(x,mouse.x,.22);y=mix(y,mouse.y,.22)}y-=pd*H*.25;}
 else if(mid<S.escape.t+S.escape.h){const a=ss(.13,.30,pe),b=ss(.30,.36,pe),e=ss(.90,1,pe);x=mix(W*(tall?.76:.78),homeXY[0],a)+w*W*.03*Math.sin(n*.6)*(1-a*.7);y=mix(H*(tall?.56:.60),homeXY[1]-60,a)+w*H*.03*Math.sin(n*.9);x=mix(x,headXY[0],b);y=mix(y,headXY[1]-(tall?34+26*ss(.80,.87,pe):46),b);s=mix(mix(tall?W*.27:W*.10,tall?84:110,a),tall?70:104,b);x=mix(x,touch[0],e);y=mix(y,touch[1],e)}
 else if(mid<S.pool.t+S.pool.h){const a=ss(.36,.5,pp),off=Math.max(0,S.pool.t-sy);x=touch[0];y=touch[1]+off;s=tall?W*.33:Math.min(W*.125,H*.25);if(pp<.37){sit=pp>.02;f=SIDE;u=SU}else{x=mix(x,W*(tall?.64:.76),a)+w*W*.05*Math.sin(n*.5);y=mix(y,H*(tall?.52:.40),a)+w*H*.045*Math.sin(n*.77)}}
 else if(mid<S.price.t+S.price.h){const r=$('#total').getBoundingClientRect(),q=$('#bar').getBoundingClientRect();s=tall?W*.27:Math.min(W*.115,H*.23);f=SIDE;u=SU;sit=true;if(q.top>H*.80){x=r.right-r.height*(tall?1.35:1.42);y=r.top+r.height*.03-s*.045}else{const c=$$('#bar div')[tall?2:3].getBoundingClientRect(),i=$$('#bar div i')[tall?2:3].getBoundingClientRect();x=i.left+i.width*(tall?.72:.8);y=i.top-s*.05}
  if(y<-s||y>H+s){sit=false;y=cl(y,H*.2,H*.8)}}
 else if(mid<S.build.t+S.build.h){const a=n*.55*w+pb*9,rx=tall?W*.33:W*.21,cx=tall?W*.5:W*.63,cy=H*(tall?.54:.52);x=cx+rx*Math.cos(a);y=cy+H*.12*Math.sin(a)-H*.05;s=(tall?W*.13:W*.055)*(1+.34*Math.sin(a));f=FLY}
 else{const r={left:0,width:W,top:S.close.vt-sy,height:S.close.vh};if(!tall){r.left=W-vE.offsetWidth;r.width=vE.offsetWidth}x=r.left+r.width*.47;y=r.top+r.height*.33;s=tall?52:70;gone=ended||r.top<H*.6;if(mid>S.close.t+S.close.h)y=H*.4}
 if(mid>=S[tall?'room':'escape'].t)gone=true; // the drawn monarch only flies over the wide opening film
 if(tall&&pd<1.4&&mid<S.escape.t+H){gone=true;x=W*.52;y=H*(.57-Math.max(0,pd-.9));s=W*.34}
 const q=performance.now()/1000-tap.t;if(q<1.7&&!gone){const k=q<1.2?1:1-ss(1.2,1.7,q);x=mix(x,tap.x,k*.92);y=mix(y,tap.y-s*.12,k*.92);if(k>.3){sit=false;f=FLY;u=UPV}}
 return Object.assign(tg,{x,y,s,sit,f,u,gone,open})}

/* ---------- each frame ---------- */
const nav=$('nav'),TXT=$$('.txt');let navC='',dayD=0,dayL='';let navY=0,navUp=false,lastStage=-1,last=0,dirty=1;const d0=Date.UTC(2026,11,1);
function lab(e,x,y,o){e.style.opacity=o;if(o>0)e.style.transform=`translate(${x}px,${y}px)`}
let eT=0; // phone: seconds the picture of the house has been on screen, it comes slowly closer
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(!held)now+=dt;if(way.legs.length)travel(dt);else sy=RM?scrollY:Math.abs(scrollY-sy)>H*3?scrollY:mix(sy,scrollY,1-Math.exp(-dt*9));if(Math.abs(scrollY-sy)<.3)sy=scrollY;
 const y0=sy;let tone='light';for(const k in S)if(S[k].t<=scrollY+36)tone=S[k].tone;if(Math.abs(scrollY-navY)>6){navUp=scrollY>navY&&scrollY>H*.4;navY=scrollY}const nc=(tone==='dark'?'dark':'')+(navUp&&tall?' up':'');if(nc!==navC)nav.className=navC=nc;
 // 1
 const hv=seen('dream');play(vH,hv&&ST.roll&&km<1);play(vK,hv&&kit);if(wd)play(vW,hv&&kit&&(wh||wm>0));if(hv&&hero){hero.draw();const p=ss(.25,1,(y0-S.dream.t)/H),i=p*(tall?5:7);{const o=1-ss(.3,.75,(y0-S.dream.t)/H);$('#hold').style.opacity=o;for(const e of TXT)e.style.opacity=o}$('#dream .pin').style.clipPath=p>0?`inset(${i*.8}vh ${i}vw round ${p*44}px)`:'none'}
 // 2
 if(seen('escape',H*.3)&&map){const p=pr('escape');if(tall){if(!RM&&!held&&p<.2)eT=Math.min(eT+dt,18);const x=1-eT/18;$('#photo picture').style.transform=`scale(${mix(1.16,1.09,x*x)})`}const M=34*Math.pow(ss2(cl((p-.30)/.56)),1),open=ss(.10,.30,p);if(p>.075||!homeXY[0])map.draw(M,open);homeXY=map.xy(0,0);
  const w=W,h=map.h,ph=$('#photo'),hx=w*.55,hy=h*(tall?.57:.68),q=ss(.08,.19,p),q2=ss(.165,.30,p),R0=Math.hypot(w,h),Rm=Math.min(hx,w-hx,hy,h*(tall?1:1.2)-hy)*.99,rf=Math.min(Rm,h*(tall?.17:.40)),rl=mix(mix(R0,Rm,q),rf,q2),sc=Math.pow((tall?23:37)/rf,q2),X=mix(hx,homeXY[0],q2),Y=mix(hy,homeXY[1],q2);
  ph.style.clipPath=q>0?`circle(${rl}px at ${hx}px ${hy}px)`:'none';ph.style.transform=`translate(${X-hx*sc}px,${Y-hy*sc}px) scale(${sc})`;const ri=$('#ring');ri.style.opacity=ss(.27,.30,p);ri.style.transform=`translate(${X}px,${Y}px)`;
  const hh=$('#escape h2');hh.style.opacity=1-ss(.09,.17,p);hh.style.transform=`translateY(${-ss(.05,.2,p)*90}px)`;
  const L=(k,e,dx,dy)=>{const o=map.R[k],a=ss(o.min-1,o.min-.1,M),[x,y]=map.xy(...o.end);lab(e,cl(x+dx,14,w-e.offsetWidth-14),y+dy+(1-a)*18,a)};
  if(tall){L('guimaraes',$('#lG'),-34,-104);L('braga',$('#lB'),-26,-112);L('porto',$('#lP'),46,-8)}else{L('guimaraes',$('#lG'),104,-62);L('braga',$('#lB'),84,-70);L('porto',$('#lP'),-40,44)}
  lab($('#lHome'),homeXY[0]+(tall?-116:48),homeXY[1]+(tall?-12:22),ss(.28,.32,p)*(tall?1-ss(14,20,M):1));const se=map.xy(tall?-3050:-3700,tall?300:-500);lab($('#lSea'),se[0],se[1],ss(24,32,M));
  $('#clock').style.opacity=ss(.29,.33,p);$('.osm').style.opacity=ss(.29,.33,p);const mi=Math.round(M);if($('#mins').textContent!=mi)$('#mins').textContent=mi;const a=map.at('porto',M);headXY=map.xy(...a)}
 if(sy<S.escape.t-H*.5)eT=0;
 if(pic>=0&&!way.legs.length&&steps()&&!document.hidden){if(P[way.i]?.k!=='pic')pic=-1;else if((pic+=dt)>PICT){pic=-1;go(way.i+1)}}
 // 1b: from above the flight starts anew, from below it is still in the bedroom
 if(tall){const on=seen('room');play(vR,on);if(on){const o=RM?1:ss(CB,CB+.9,vR.currentTime),g=$('#bedGo').style;$('#cBed').style.opacity=g.opacity=o;g.visibility=o>.05?'visible':'hidden'}else if(!RM&&sy<S.room.t&&vR.currentTime>.1&&!vR.seeking)vR.currentTime=0}
 if(fon)hearth();
 // 3
 const pv=seen('pool',H*.4);{const p=pr('pool'),o=pv&&p>.36;play(vG,pv&&p<.8);play(vP,o);if(!o&&!vP.seeking&&vP.readyState&&vP.currentTime>.05&&!RM){vP.pause();vP.currentTime=0}}touch=[W*(tall?.60:.615),H*(tall?.60:.56)];if(pv&&pool){const p=pr('pool'),R=ss(.38,.74,p),on=p>.5;pool.draw(R,touch[0],touch[1],p);$('#hG').className=$('#tree').className=p>.44?'off':'';$('#hP').className=on?'':'off';$$('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',(+b.dataset.pick===1)===on));}
 // 4
 if(seen('price')){const to=450000+50000*choice;shown=Math.abs(shown-to)<60?to:mix(shown,to,1-Math.exp(-dt*7));const v=eur(shown===to?to:Math.round(shown/100)*100);if($('#total').dataset.v!==v){$('#total').dataset.v=v;$('#total').textContent=v;bar()}const q=$('#bar').getBoundingClientRect(),z=cl((H*.96-q.top)/(H*.62))*4.2;$$('#bar u').forEach((e,i)=>e.style.transform=`scaleX(${ss(0,1,z-i)})`)}
 // 5
 if(seen('build',H*.2)&&house){const u=pr('build')*6.12;house.draw(Math.min(6,u));const i=Math.min(5,u|0),f=cl(u-i),a=STAGE[i],d=Math.round(mix(a[2],(STAGE[i+1]||a)[2],ss(.35,1,f)));if(lastStage!==i){lastStage=i;$('#stage').textContent=a[pt?1:0];$$('#line button').forEach((b,j)=>{b.className=j<i?'on':j===i?'on now':'';b.ariaLabel=STAGE[j][pt?1:0]})}
  if(d!==dayD||pt!==dayL){dayD=d;dayL=pt;const t=new Date(d0+(d-1)*864e5).toLocaleDateString(pt?'pt-PT':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+(pt?', dia ':', day ')+d;if($('#date').textContent!==t)$('#date').textContent=t}$('#line b').style.transform=`scaleX(${cl((u-.0)/5)})`}
 plans?.see();
 // 6
 const et=S.close.vt-sy,ev=et<H*.6&&et+S.close.vh>0;if(ev&&!ended&&vE.readyState>1)ended=true;play(vE,ev);
 if(mon&&!document.hidden)mon.draw(goal(),dt);if(meter)meter(ms)}
let meter=null;
const ss2=x=>x<.5?2*x*x*.5+x*.5:1-(1-x)*(1-x)*.5-(1-x)*.5;

/* ---------- start ---------- */
try{const q=new URLSearchParams(location.search).get('lang')||localStorage.casaLang;pt=q==='pt'}catch{}
setChoice(0);words();measure();addEventListener('resize',measure);addEventListener('load',measure);new ResizeObserver(measure).observe($('main'));
const vR=$('#vRoom'),RL=18.5,CB=16.2;vR.addEventListener('ended',()=>{vR.currentTime=RL;vR.play().catch(()=>{})}); // RL: the end repeats from here; CB: the line comes in
// the later films come one by one, each when the visitor gets near it, and none before the opening film has all arrived (unless its screen is already in view)
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent),here=v=>v.readyState>3||v.networkState===1&&v.readyState>1,LATE=[[vR,()=>tall&&'bedroom','room',2.5,RL],[vG,()=>tall?'garden-up':'garden','pool',3.2],[vP,()=>tall?'pool-door-up':'pool-door','pool',3.2,KP,vG],[vF,()=>'fireplace','own',3],[vE,()=>'end','close',2.5]];
function later(){if(!ST.begun)return;for(const l of LATE){const[v,n,id,far,still,after]=l;if(l.ok||!n()||!S[id])continue;const d=S[id].t-sy;if(d>far*H||d>H*.5&&(!ST.full()||after&&!here(after)))continue;l.ok=1;v.preload='auto';if(RM&&still)v.addEventListener('loadedmetadata',()=>v.currentTime=still,{once:true});srcs(v,n());if(iOS&&!RM&&v!==vF)v.play().catch(()=>{});if(v===vF)for(const i of $$('#own img'))i.loading='eager'}}
setInterval(later,250);ST.on(later);if(iOS&&!RM)addEventListener('touchend',()=>{for(const[v]of LATE)if(v!==vF&&v.currentSrc&&v.paused&&!v.currentTime&&v.isConnected)v.play().catch(()=>{})},{passive:true}); // iPhones saving power only play after a touch
try{heroInit();live=true;requestAnimationFrame(frame)}catch(e){console.error(e);root.classList.add('nogl')}
root.classList.add('app');{const ok=p=>p.catch(console.error),m=monInit().catch(e=>{console.error(e);mon={draw(){}}});
 // map, pool and 3D house: when the opening film has all arrived and rests on the flower, or as soon as somebody scrolls on
 let went=false;const below=()=>{if(went||!ST.begun||!(sy>H*.12||ST.full()&&(RM||!tall||vH.currentTime>F.line)))return;went=true;clearInterval(bi);ok(mapInit());ok(poolInit());ok(houseInit());$('#photo img').loading='eager'},bi=setInterval(below,150);
 // the film decides when the opening is ready; the monarch gets at most 4 s more
 const wait=ms=>ST.film.then(()=>new Promise(r=>setTimeout(r,ms)));Promise.race([Promise.all([m,ST.film]),wait(4000)]).then(()=>ST.app=true)}
if(/[?&]perf/.test(location.search)){const o=document.createElement('pre'),L=[];o.style.cssText='position:fixed;left:8px;top:60px;z-index:99;font:12px/1.35 monospace;color:#fff;background:#000b;padding:6px 8px;pointer-events:none;border-radius:6px';document.body.append(o);let l=0,m=null;meter=t=>{const d=t-l;l=t;const on=way.legs.length>0;if(on&&!m)m={n:'to '+(way.i+1),f:[],};if(m&&d<900)m.f.push(d);if(m&&!on){const f=m.f.slice(1).sort((a,b)=>a-b),md=f[f.length>>1];L.push(`${m.n.padEnd(6)} ${(1000/md).toFixed(0)} fps, worst ${f[f.length-1].toFixed(0)} ms, late ${f.filter(x=>x>md*1.6).length}/${f.length}`);m=null;o.textContent=L.slice(-10).join('\n')}}}
if(location.hash)addEventListener('load',()=>setTimeout(()=>{ST.begin(true);document.querySelector(location.hash)?.scrollIntoView()},300));
window.casa={S,get mon(){return mon},get map(){return map},get house(){return house},get pool(){return pool},way,go,get stops(){return P}};
