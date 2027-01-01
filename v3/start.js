/* The opening: a still, soft picture of the film's first frame. The monarch's wings fill with colour as the film arrives,
   it flaps until somebody taps, then the fog opens from the monarch and the same frame starts to move. */
(()=>{const line=document.querySelector('#load .line i'),R=document.documentElement,L=document.getElementById('load'),c=L.querySelector('canvas'),b=document.getElementById('begin'),v=document.getElementById('vHero');
history.scrollRestoration='manual';
/* a phone opens an old tab from memory without asking the site: when somebody comes back, look once whether there is a newer page, and take it (never while they write) */
(()=>{let last=0;
const freshPage=async()=>{if(document.hidden||Date.now()-last<60000)return;const mine=(document.documentElement.innerHTML.match(/app\.v-(\w+)\.js/)||[])[1];if(!mine)return;last=Date.now();try{const t=await(await fetch(location.pathname,{cache:'no-store'})).text(),now=(t.match(/app\.v-(\w+)\.js/)||[])[1],f=[...document.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([type=checkbox]),textarea')].some(e=>e.value&&e.value!==e.defaultValue);if(!now||now===mine||f||sessionStorage.fresh===now)return;sessionStorage.fresh=now;await fetch(location.href,{cache:'reload'});location.reload()}catch(e){}};
addEventListener('pageshow',freshPage);document.addEventListener('visibilitychange',freshPage)})();
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,tall=innerWidth/innerHeight<1,B='v3/',name=!tall?'hero':/[?&]film=house/.test(location.search)?'house':'follow';
if(name==='house')L.style.backgroundImage=`url(${B}film/house-plate.jpg)`;
const S=window.START={p:0,q:0,begun:false,shown:false,app:false,poster:null,name,film:null};const sub=[];S.on=f=>S.begun?f():sub.push(f);
/* the film itself, with a true progress; it steps aside for the small files */
let beat=performance.now();
/* AV1 is a third smaller, but "can play" is also yes on phones without a chip for it: there the processor does all the work and the film stutters (a 2021 Oppo, 2027-01-01).
   "Efficient" is yes only with the chip. Anything else, or no answer in 1.5 s: H.264, the same picture, every phone has a chip for that */
let av1=false;S.pick=Promise.race([(async()=>!!v.canPlayType('video/mp4; codecs="av01.0.09M.10"')&&(await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.09M.10"',width:1080,height:1920,framerate:48,bitrate:4e6}})).powerEfficient===true)(),new Promise(r=>setTimeout(r,1500,false))]).catch(()=>false).then(y=>av1=S.av1=y);
const use=u=>{v.src=u;v.load();if(S.begun)wake()};const wake=()=>v.play().then(()=>{if(!S.roll){v.pause();v.currentTime=0}}).catch(()=>{});let plain=B+'film/'+name+'.mp4';
v.addEventListener('error',()=>{if(v.src&&(S.q>=1||iOS)&&!v.src.endsWith(plain))use(plain)});
/* it starts before it is all here: ready when, at the speed measured so far (with a fifth to spare), every second of film will have arrived before it is shown.
   CUM: share of the file each second needs, from film-src/parts.py */
const CUMS={"follow.av1":[0,0.081,0.15,0.227,0.274,0.38,0.52,0.665,0.703,0.755,0.809,0.847,0.861,0.892,0.899,0.906,0.927,0.935,0.94,0.946,0.95,0.958,0.964,0.967,0.972,0.983,0.984,0.99,0.996,1.0],"follow":[0,0.074,0.149,0.23,0.29,0.388,0.52,0.634,0.681,0.736,0.792,0.833,0.852,0.88,0.894,0.901,0.913,0.92,0.928,0.934,0.94,0.948,0.955,0.959,0.966,0.974,0.979,0.986,0.994,1.0],"hero.av1":[0,0.098,0.191,0.282,0.335,0.417,0.466,0.479,0.548,0.578,0.637,0.674,0.762,0.839,0.878,0.986,1.0],"hero":[0,0.07,0.15,0.228,0.308,0.383,0.444,0.501,0.531,0.584,0.641,0.721,0.796,0.871,0.944,0.999]},CODECS={"follow.av1":"av01.0.09M.10","follow":"avc1.640032","hero.av1":"av01.0.08M.10","hero":"avc1.640032"},iOS=/iP(hone|ad|od)/.test(navigator.userAgent);let CUM,CODEC;const part=(s,d)=>CUM?CUM[Math.min(CUM.length-1,Math.ceil(s))]:Math.min(1,s/d);
const enough=(f,rate,d)=>{let need=part(2,d);for(let s=1;s<=d;s++)need=Math.max(need,part(s,d)-rate/1.2*(s-1));S.q=Math.max(S.q,Math.min(.99,f/need));return f>=need};
const whole=async()=>{try{const r=await fetch(B+'film/'+name+(av1?'.av1.mp4':'.mp4'),{priority:'low'});if(!r.ok)throw 0;const n=+r.headers.get('content-length')||6e6,rd=r.body.getReader(),a=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);got+=value.length;beat=performance.now();S.q=Math.max(S.q,Math.min(.99,got/n))}use(URL.createObjectURL(new Blob(a,{type:'video/mp4'})))}catch{use(plain)}S.q=1;beat=performance.now()};
S.full=()=>{if(S.all)return true;const b=v.buffered,d=v.duration;return d>0&&b.length>0&&b.end(b.length-1)>d-.6};
/* handed to the player piece by piece as it arrives */
const pieces=()=>new Promise((done,no)=>{const M=new MediaSource,q=[];let sb,end=false,out=false;const u=URL.createObjectURL(M),next=()=>{if(sb.updating||M.readyState!=='open')return;if(q.length)sb.appendBuffer(q.shift());else if(end)M.endOfStream()};
 const bad=e=>{if(out)return;out=true;no(e)};v.addEventListener('error',bad,{once:true});
 M.addEventListener('sourceopen',async()=>{try{URL.revokeObjectURL(u);sb=M.addSourceBuffer(`video/mp4; codecs="${CODEC}"`);sb.addEventListener('updateend',next);sb.addEventListener('error',bad);
  const t0=performance.now(),r=await fetch(B+'film/'+name+(av1?'.av1':'')+'.part.mp4');if(!r.ok)throw r.status;const n=+r.headers.get('content-length')||12e6,rd=r.body.getReader();let got=0,ok=false;const log=[[t0,0]],speed=()=>{while(log.length>2&&log[1][0]<beat-2000)log.shift();const[a,g]=log[0];return Math.max(got/n/((beat-t0)/1000),beat-a>1500?(got-g)/n/((beat-a)/1000):0)};
  for(;;){const{done:z,value}=await rd.read();if(z)break;if(out&&!ok)return;q.push(value);next();got+=value.length;beat=performance.now();log.push([beat,got]);if(!ok&&enough(got/n,speed(),28)&&v.readyState>2){ok=out=true;S.q=1;done()}}
  end=true;S.all=true;next();if(!ok){const w=()=>v.readyState>2?(out=true,S.q=1,done()):out||setTimeout(w,60);w()}}catch(e){if(S.q<1)bad(e);else console.error(e)}},{once:true});v.src=u;v.load()});
/* iPhones have no such player: there the browser streams the file itself. Not yet seen on a real iPhone (owner 2026-12-31: on for everybody). Nothing in 6 s: the whole film first; buffer no longer growing for 3 s: start, the rest comes while it plays */
const stream=()=>new Promise((done,no)=>{const t0=performance.now();let was=0,grew=t0;use(B+'film/'+name+(av1?'.av1.mp4':'.mp4'));wake(); // they fetch little until a film is asked to play
 const iv=setInterval(()=>{const now=performance.now(),b=v.buffered.length?v.buffered.end(0):0,d=v.duration||28;if(b>was){was=b;beat=grew=now}
  if(!b){if(now-t0>6000){clearInterval(iv);no('nothing came')}return}
  const f=part(b,d);if(v.readyState>2&&(enough(f,f/((now-t0)/1000),d)||S.full()||now-grew>3000)){clearInterval(iv);S.q=1;beat=now;done()}},100)});
S.film=S.pick.then(()=>{const k=name+(av1?'.av1':'');CUM=CUMS[k];CODEC=CODECS[k];v.dataset.film=k;return CODEC&&!iOS&&window.MediaSource?.isTypeSupported(`video/mp4; codecs="${CODEC}"`)?pieces():iOS?stream():Promise.reject('no streaming')}).catch(e=>{console.warn('film: all of it first',e);return whole()});
/* the picture in fog */
const g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false}),T={},U={};let ok=false,had=false;
const pic=(k,u)=>new Promise(r=>{const i=new Image;i.onload=()=>{if(g){const t=g.createTexture(),n=Object.keys(T).length;T[k]=n;g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);for(const[a,z]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,z)}r(i)};i.onerror=()=>r(null);i.src=u});
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;varying vec2 v;uniform sampler2D f,b,m;uniform vec2 k,o,ce,bd;uniform vec4 bx;uniform float g,r,fl,hm,as,va;
void main(){vec2 q=(v-.5)*k+.5+o,w=vec2(v.x*as,v.y),cw=vec2(ce.x*as,ce.y);vec3 c=texture2D(b,q).rgb;
 float al=1.;
 if(hm>.5){// flap: every point of a wing turns around the body line, seen from behind and above
  vec2 d=vec2((q.x-bd.x)*va,q.y-bd.y);d.x-=d.y*-.085;float si=sin(fl),co=max(cos(fl),.12),s=abs(d.x)/co;for(int i=0;i<3;i++)s=abs(d.x)*(1.-s*si*1.5)/co;
  vec2 z=vec2(sign(d.x)*s,d.y-s*si*.62);z.x+=z.y*-.085;vec2 qq=vec2(z.x/va+bd.x,z.y+bd.y),mc=(qq-bx.xy)/bx.zw;
  if(mc.x>0.&&mc.x<1.&&mc.y>0.&&mc.y<1.){vec3 M=texture2D(m,mc).rgb;float e=M.g,G=g*1.14-.02,fi=1.-smoothstep(G-.09,G,e),fr=exp(-pow((e-G+.03)/.045,2.))*M.r*(1.-smoothstep(.93,1.,g));
   vec3 C=texture2D(f,qq).rgb;C*=1.+.30*si;c=mix(c,vec3(.93,.98,1.),M.b*(1.-fi)*.50);c=mix(c,C,M.r*fi);c+=vec3(1.,.52,.14)*fr*.62;if(r>0.)al=1.-M.r;}}
 if(r>0.){float e=length(w-cw),R=min(1.,r*12.)*.34+r*(as<1.?1.7:2.4);al*=smoothstep(R-.62,R,e)*mix(1.,smoothstep(.17,.36,e),min(1.,r*11.));}
 gl_FragColor=vec4(c*al,al);}`;
if(g){const mk=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x},P=g.createProgram();g.attachShader(P,mk(g.VERTEX_SHADER,VS));g.attachShader(P,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);for(const k of['f','b','m','k','o','ce','bd','bx','g','r','fl','hm','as','va'])U[k]=g.getUniformLocation(P,k)}
const plate=getComputedStyle(L).backgroundImage.slice(5,-2);
Promise.all([pic('f',B+'film/'+name+'.jpg').then(i=>S.poster=i),pic('b',plate),tall?pic('m',B+(name==='house'?'img/wing-map-house.png':'img/wing-map.png')):0]).then(()=>{ok=!!g;had=true});
let last=0,t=0,r=0,am=0,ph=0;const ease=x=>x*x*(3-2*x);
function draw(ms){if(S.gone)return;requestAnimationFrame(draw);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(!RM)t+=dt;
 const to=S.q>=1&&S.app?1:S.q*.96;if(had)S.p=Math.min(to,S.p+dt/1.9);line.style.transform=`scaleX(${S.p})`;
 if(!S.can&&(S.p>=1||ms-beat>15000)){S.can=true;L.classList.add('can');b.removeAttribute('aria-disabled');if(S.want)begin()}
 if(S.shown){r=Math.min(1,r+dt/(RM?.4:1.5));if(!S.roll&&(r>.1||!g)){S.roll=true;if(v.src)v.play().catch(()=>{})}if(r>=1){S.gone=true;L.remove();g?.getExtension('WEBGL_lose_context')?.loseContext();return}}
 if(!ok)return;const w=c.clientWidth,h=c.clientHeight,D=Math.min(devicePixelRatio||1,tall?2.7:1.25);if(c.width!==Math.round(w*D)||c.height!==Math.round(h*D)){c.width=Math.round(w*D);c.height=Math.round(h*D);g.viewport(0,0,c.width,c.height)}
 const va=tall?9/16:16/9,ca=w/h;let kx=1,ky=1,oy=0;if(ca>va){ky=va/ca;oy=.5*(1-ky)*.55}else kx=ca/va;const bd=name==='house'?[.5296,.4031]:[.5259,.4023],q=tall?[(bd[0]-.5)/kx+.5,(bd[1]-.5-oy)/ky+.5]:[.63,.43];
 // wings at rest = the angle in the film, so the tap can hand over without a jump
 am+=((S.begun||RM?0:1)-am)*(1-Math.exp(-dt*(S.begun?14:1.6)));ph+=dt*(3.1+1.1*Math.sin(t*.7));const fl=am*(.16+.62*Math.sin(ph)-.10*Math.cos(2*ph));
 g.uniform1i(U.f,T.f);g.uniform1i(U.b,T.b);g.uniform1i(U.m,T.m??T.b);g.uniform2f(U.k,kx,ky);g.uniform2f(U.o,0,oy);g.uniform2f(U.ce,q[0],q[1]);g.uniform2f(U.bd,bd[0],bd[1]);g.uniform4f(U.bx,.37037,.328125,.324074,.161458);
 for(const[k,x]of[['g',S.p],['r',S.shown?Math.max(.0001,ease(r)):0],['fl',fl],['hm',T.m!=null?1:0],['as',ca],['va',va]])g.uniform1f(U[k],x);
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
requestAnimationFrame(draw);
/* tap anywhere, the button, a key, or a first swipe */
function begin(now){if(S.begun)return;if(!S.can&&!now){S.want=true;L.classList.add('want');return}S.begun=true;if(v.src)wake();sub.forEach(f=>f());
 const s0=performance.now(),go=()=>{const s=performance.now()-s0;if((S.live&&(Math.abs(am)<.03||RM||!tall))||s>900||now){S.shown=true;R.classList.remove('wait');dispatchEvent(new Event('resize'))}else requestAnimationFrame(go)};go()}
S.begin=begin;L.addEventListener('click',()=>begin());addEventListener('wheel',()=>S.can&&begin(),{passive:true});let ty=null;L.addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});L.addEventListener('touchmove',e=>{if(ty!=null&&Math.abs(e.touches[0].clientY-ty)>28)begin()},{passive:true});
addEventListener('keydown',e=>{if(!S.begun&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown')){e.preventDefault();begin()}});
})();
