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
  const t0=performance.now(),r=await fetch(B+'film/'+name+(av1?'.av1':'')+'.part.mp4',{priority:M?'low':'auto'});if(!r.ok)throw r.status;const n=+r.headers.get('content-length')||12e6,rd=r.body.getReader();let got=0,ok=false;const log=[[t0,0]],speed=()=>{while(log.length>2&&log[1][0]<beat-2000)log.shift();const[a,g]=log[0];return Math.max(got/n/((beat-t0)/1000),beat-a>1500?(got-g)/n/((beat-a)/1000):0)};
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
/* the menu while the page loads (owner, 2 Jan 2027: number 2 of three). Every screen is a small page: drawn in lines, then filled from the top as its own files arrive. A finished one opens at once;
   one that is not ready goes first and opens by itself. When all are ready the button shows, and a tap anywhere starts from the beginning: the pages fly into the menu, which closes over them */
// the first words in Portuguese do not wait for the page code
if(R.classList.contains('ptw')){const p=L.querySelector(':scope>p');p.textContent='A carregar a sua experiência';p.classList.add('on')}
const M=(()=>{const menu=document.getElementById('menu');if(!tall||!menu||!g)return null;
const F=n=>B+'film/'+n+'.jpg',lang=R.classList.contains('ptw')?'pt':'en',
// what each screen needs before it can show itself in full quality; the later films come when somebody gets there
N={m_home:[],m_kit:[F('kitchen')],m_room:[F('bedroom')+'?v=3'],m_map:[B+'data/map.json?v=2',B+'img/escape-up.jpg'],m_gar:[F('garden-up')],m_pool:[F('pool-door-up')+'?v=3'],m_plan:[B+'plans/plan.svg'],m_pay:[],m_site:[F('site-foundation')],m_own:[B+'own/kitchen-green.jpg',B+'own/plus-closet.jpg'],contact:[F('end')]},
// the lines every page is drawn with, in an 84 x 134 box
D={m_home:['M14 20H70','M8 32H76','M4 62L42 48L80 62','M42 96C34 80 26 82 28 92C30 102 38 102 42 96C46 102 54 102 56 92C58 82 50 80 42 96','M8 116H44'],
 m_kit:['M8 20H76V44H8Z','M30 20V44M54 20V44','M4 74H80','M8 74V108H76V74','M30 74V108M54 74V108','M42 66V56H50'],
 m_room:['M20 14H64V58H20Z','M42 14V58','M10 104V80H74V104','M14 80V70H38V80M46 80V70H70V80','M10 92H74'],
 m_map:['M4 24C20 34 30 14 46 26S70 30 80 18','M6 60C24 50 36 70 54 58S74 64 80 54','M40 22C34 44 48 52 42 78','M42 78L62 66L76 50','M42 92C34 82 36 74 42 74S50 82 42 92Z'],
 m_gar:['M8 18H56','M42 92V62','M42 66C22 70 20 48 32 46C32 32 54 32 54 46C66 50 62 70 42 66','M4 92H80','M12 92L24 100H36L48 110H62','M14 120H70'],
 m_pool:['M8 18H60','M6 62L30 48H78L66 74Z','M18 64C26 60 32 68 40 64S54 60 62 64','M26 56C32 53 38 59 46 56S60 53 66 56','M4 92H80','M14 120H70'],
 m_plan:['M24 16H62V112H24Z','M24 44H62','M24 72H62','M44 44V112','M44 92H62','M30 16V8H54V16'],
 m_pay:['M8 18H56','M8 34H48','M8 48H22V58H8Z','M8 70H22V80H8Z','M8 92H76V102H8Z','M8 118H76'],
 m_site:['M10 10H74V78H10Z','M18 66L40 26M30 70L54 28M44 72L68 32','M20 48L66 58','M10 90H52','M10 102H70','M10 118H74'],
 m_own:['M8 16H58','M8 28H66V64H8Z','M14 56H34','M8 76H66V112H8Z','M14 104H34','M74 28H80M74 64H80M74 76H80M74 112H80'],
 contact:['M8 16H52','M8 28H40','M8 42H50V54H8Z','M8 66H70M8 76H70','M30 84H56V108H30Z','M12 118H72']},
G=document.createElement('div'),T=[],by={},keep=[],stop=e=>e.stopPropagation(),x01=x=>Math.min(1,Math.max(0,x)),soft=x=>x*x*(3-2*x);G.id='mini';R.classList.add('pages');let want=null,busy=false,asked=false;
const load=(u,f)=>{if(/\.(json|svg)/.test(u))return fetch(u).then(r=>r.blob()).then(f,f);const i=new Image;i.fetchPriority='high';i.onload=i.onerror=()=>f(i);i.src=u;keep.push(i)};
Object.keys(N).forEach((k,n)=>{const row=menu.querySelector(`[data-go="${k}"]`),b=document.createElement('button');b.type='button';b.dataset.k=k;b.dataset.via='';b.setAttribute('aria-disabled','true');
 b.innerHTML=`<div class="s"><svg viewBox="0 0 84 134" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${D[k].map(d=>`<path pathLength="1" d="${d}"/>`).join('')}</svg><i></i><b></b></div><span data-t="${row.dataset.t}">${row.textContent}</span>`;
 const o={k,b,row,s:b.firstChild,L:[...b.querySelectorAll('path')],n:N[k].length+1,got:0,p:0,at:n*.12,pic:''};T.push(o);by[k]=o;G.append(b);const one=()=>{o.got++;beat=performance.now()};
 load(`${B}mini/${lang}/${k}.webp?v=1`,i=>{o.pic=i.src;o.s.querySelector('i').style.backgroundImage=`url(${i.src})`;one()});o.more=()=>N[k].forEach(u=>load(u,one));
 b.addEventListener('click',e=>{if(S.can)return;stop(e);window.TRACK?.('early-'+k.replace('m_',''));if(o.ok)return jump(o);want=o;T.forEach(q=>q.b.classList.toggle('want',q===o))})});
{const m=document.createElement('div');m.className='more';m.innerHTML='<a href="3d.html" data-t="m_3d">3D</a><a href="vr.html" data-t="m_vr">VR</a>';m.querySelectorAll('a').forEach(a=>a.addEventListener('click',stop));G.append(m)}
L.append(G);
// straight to one screen: its page grows until it is the screen
const jump=o=>{if(S.begun||busy)return;busy=true;const r=o.s.getBoundingClientRect(),z=document.createElement('div');z.id='zoom';Object.assign(z.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',backgroundImage:`url(${o.pic})`});document.body.append(z);z.offsetWidth;z.classList.add('big');R.classList.add('jump');begin(true);
 requestAnimationFrame(()=>setTimeout(()=>{S.to(o.k);L.style.opacity=0;setTimeout(()=>{z.classList.add('out');setTimeout(()=>z.remove(),420)},620)},60))};
return{busy:()=>busy,share:()=>T.reduce((a,o)=>a+o.got/o.n,0)/T.length,ready:()=>T.every(o=>o.ok||o.k==='m_home'),
 step(s,dt){if(!asked&&(S.to||performance.now()>4000)){asked=true;T.forEach(o=>o.more())}for(const o of T){if(o.ok)continue;const home=o.k==='m_home';o.at-=dt;if(o.at>0&&want!==o)continue;
  const cap=home?(S.can?1:Math.min(.985,.3+.7*S.p)):!S.to?.5:o.got>=o.n?1:o.pic?.5+.45*o.got/o.n:.5;o.p=Math.min(cap,o.p+dt/(want===o?.4:.8));const a=x01(o.p/(home?.24:.5)),r=soft(x01(home?(o.p-.3)/.7:(o.p-.5)/.5));
  o.L.forEach((e,i)=>{const x=x01(a*o.L.length-i);e.style.opacity=x>0?1:0;e.style.strokeDashoffset=1-soft(x)});o.b.style.setProperty('--r',(r*100).toFixed(1)+'%');o.b.style.setProperty('--g',r>0&&r<1?1:0);
  if(o.p>=1){o.ok=1;o.b.classList.remove('want');o.b.classList.add('ok');o.b.removeAttribute('aria-disabled');if(want===o)setTimeout(()=>jump(o),260)}}},
 // every screen collapses into its name; the names become the names of the menu, each slots into its own line; then the menu closes the way it always does
 stow(){busy=true;return new Promise(done=>{const sheet=menu.querySelector('.sheet'),X=sheet.offsetLeft,Y=sheet.offsetTop,end=Y+sheet.offsetHeight-6,q=menu.querySelectorAll('.ex a'),GAP=30,FLY=480;let left=T.length+2;
  const ends=(e,to)=>{to.classList.add('in');e.remove();if(--left)return;setTimeout(()=>{done();G.remove();S.menu?S.menu(false):R.classList.remove('menu');document.getElementById('burger')?.animate([{transform:'none'},{transform:'scale(1.22)',offset:.45},{transform:'none'}],{duration:420,delay:150,easing:'ease-in-out'});setTimeout(()=>{R.classList.remove('stow');menu.querySelectorAll('.in').forEach(e=>e.classList.remove('in'))},300)},340)};
  // the names, written like in the menu and made as small as they are under the screens
  const word=(t,to)=>{const g=document.createRange(),c=getComputedStyle(to),e=document.createElement('em');g.selectNodeContents(t);e.textContent=t.textContent;e.style.cssText=`font-size:${c.fontSize};font-weight:${c.fontWeight};letter-spacing:${c.letterSpacing};color:${c.color}`;return{e,to,t:g.getBoundingClientRect(),x:X+to.offsetLeft+parseFloat(c.paddingLeft),y:Y+to.offsetTop+to.offsetHeight/2}},
   fly=({e,t,x,y},delay,mid)=>{const w=e.offsetWidth,h=e.offsetHeight;if(mid)x+=mid/2-w/2;return e.animate([{transform:`translate(${t.left}px,${t.top+t.height/2-h/2}px) scale(${t.width/w})`},{transform:`translate(${x}px,${y-h/2}px)`}],{duration:FLY,delay,easing:'cubic-bezier(.5,0,.24,1)',fill:'both'})},
   gone=(e,delay)=>e.animate([{opacity:1},{opacity:0}],{duration:FLY*.8,delay,fill:'both'}), // on a very short phone the last lines are below the edge of the menu
   N=T.map(o=>({s:o.s,...word(o.b.querySelector('span'),o.row)}));
  const P=[...G.querySelectorAll('.more a')].map((a,i)=>({a,r:a.getBoundingClientRect(),...word(a,q[i])}));
  document.body.append(G);G.classList.add('fly');[...N,...P].forEach(n=>G.append(n.e));R.classList.add('stow');setTimeout(()=>S.menu?S.menu(true):R.classList.add('menu'),210);
  N.forEach((n,i)=>{const{s,e,y,to}=n,d=i*GAP;
   s.animate([{transform:'none',opacity:1},{transform:'scale(1.035)',opacity:1,offset:.2,easing:'cubic-bezier(.6,0,.7,.3)'},{opacity:1,offset:.72},{transform:'scale(.06)',opacity:0}],{duration:330,delay:d*.45,easing:'ease-out',fill:'both'});
   fly(n,210+d).onfinish=()=>ends(e,to);if(y>end)gone(e,210+d)});
  // 3D and VR are buttons here and there: they only change place and size
  P.forEach((n,i)=>{const{a,to,r,e}=n;n.x-=parseFloat(getComputedStyle(to).paddingLeft);const d=210+(T.length+i)*GAP;fly(n,d,to.offsetWidth);if(n.y>end){gone(e,d);gone(a,d)}a.animate([{},{transform:`translate(${X+to.offsetLeft+to.offsetWidth/2-r.left-r.width/2}px,${Y+to.offsetTop+to.offsetHeight/2-r.top-r.height/2}px) scale(${to.offsetWidth/r.width},${to.offsetHeight/r.height})`,borderRadius:'40px'}],{duration:FLY,delay:d,easing:'cubic-bezier(.5,0,.24,1)',fill:'both'}).onfinish=()=>{e.remove();ends(a,to)}})})}}})();
/* try: how the start button forms. 1 drawn in lines  2 filled by a light  3 dust from every screen that is ready */
const TV=RM?2:Math.min(3,+(new URLSearchParams(location.search).get('v')||1)||1),forge=(()=>{if(!M)return null;
const txt=b.parentNode,word=R.classList.contains('ptw')?'Começar':b.textContent,F=document.createElement(TV===3?'canvas':'div'),x01=x=>Math.min(1,Math.max(0,x)),soft=x=>x*x*(3-2*x);F.id='forge';F.className='f'+TV;F.setAttribute('aria-hidden','true');
let w=0,h=0,X=0,Y=0,A=[],font,D=1,P=[],k,bang=0,CW,CH;const spring='cubic-bezier(.2,1.7,.35,1)';
const make=()=>{w=b.offsetWidth;h=b.offsetHeight;if(!w)return false;const c=getComputedStyle(b);font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
 if(TV<3){txt.append(F);Object.assign(F.style,{left:b.offsetLeft+'px',top:b.offsetTop+'px',width:w+'px',height:h+'px',font,letterSpacing:c.letterSpacing})}
 if(TV===1){const q=h/2,e=.8;F.innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="${q}" fill="#fff" opacity="0"/><path pathLength="1" d="M${w/2} ${h-e}H${q}A${q-e} ${q-e} 0 0 1 ${q} ${e}H${w/2}"/><path pathLength="1" d="M${w/2} ${h-e}H${w-q}A${q-e} ${q-e} 0 0 0 ${w-q} ${e}H${w/2}"/><text x="${w/2}" y="${q}" style="clip-path:inset(-9px 100% -9px 0)">${word}</text><circle r="2.6"/><circle r="2.6"/></svg>`;A=[...F.querySelectorAll('path,text,circle,rect')]}
 if(TV===2){F.innerHTML=`<i></i><b></b><span>${word}</span>`;A=[...F.children]}
 if(TV===3){D=Math.min(2,devicePixelRatio||1);X=txt.offsetLeft+b.offsetLeft;Y=txt.offsetTop+b.offsetTop;CW=L.clientWidth;CH=L.clientHeight;F.width=CW*D;F.height=CH*D;F.style.cssText=`left:0;top:0;width:${CW}px;height:${CH}px`;L.insertBefore(F,G0());k=F.getContext('2d');
  // where the grains go: the edge, the word, and a few in between
  const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d',{willReadFrequently:true}),take=(n,s)=>{const d=g.getImageData(0,0,w,h).data,a=[];for(let i=3,j=0;i<d.length;i+=4,j++)if(d[i]>110)a.push(j);for(let i=0;i<n&&a.length;i++){const j=a[Math.random()*a.length|0];P.push({x:j%w+Math.random(),y:(j/w|0)+Math.random(),s,g:P.length%10,t:-1,e:P.length%20<10,o:Math.random()<.45,f:Math.random()*6.3,u:Math.random()})}g.clearRect(0,0,w,h)};
  g.lineWidth=2;g.beginPath();g.roundRect(1,1,w-2,h-2,h/2);g.stroke();take(460,1.75);g.font=font;g.letterSpacing=c.letterSpacing;g.textAlign='center';g.textBaseline='middle';g.fillText(word,w/2,h/2+1);take(340,1.4);g.beginPath();g.roundRect(2,2,w-4,h-4,h/2);g.fill();take(260,1.2)}
 return true};
const G0=()=>document.getElementById('mini');let on=false,hop=0,sent=0;
const dust=now=>{k.setTransform(D,0,0,D,0,0);k.clearRect(0,0,CW,CH);let live=0;for(const q of P){if(q.t<0)continue;const a=x01((now-q.t-q.u*.35)/.95),e=1-Math.pow(1-a,3);if(!a)continue;let x=q.sx+(X+q.x-q.sx)*e+Math.sin(a*3.1+q.f)*16*(1-e),y=q.sy+(Y+q.y-q.sy)*(a*a*.35+e*.65),al=Math.min(1,a*4)*.95;
  if(a>=1){x+=Math.sin(now*2.3+q.f)*.35;y+=Math.cos(now*1.9+q.f)*.35}
  if(bang){const d=now-bang,v=1-Math.exp(-d*5);x+=Math.cos(q.f)*v*(26+40*q.u);y+=Math.sin(q.f)*v*(16+30*q.u)-10*v;al*=x01(1-d/.75)}
  if(al<=0)continue;live++;k.globalAlpha=al;k.fillStyle=q.o?'#ff9a38':'#fff';const s=q.s;k.fillRect(x-s/2,y-s/2,s,s)}return live};
return{step(p,dt,now){if(!on&&!(on=make()))return;
  if(TV===1){const a=x01(p/.86),z=x01((p-.25)/.7);for(const i of[0,1]){const e=A[i+1];e.style.strokeDasharray=1;e.style.strokeDashoffset=1-a;const n=e.getTotalLength()*a,c=e.getPointAtLength(n);A[i+4].setAttribute('cx',c.x);A[i+4].setAttribute('cy',c.y);A[i+4].style.opacity=a>0&&a<1?1:0}A[3].style.clipPath=`inset(-9px ${(100-100*soft(z)).toFixed(1)}% -9px 0)`;A[0].setAttribute('opacity',(.1*a).toFixed(3))}
  if(TV===2){A[0].style.clipPath=`inset(0 ${(100-p*100).toFixed(2)}% 0 0)`;A[1].style.transform=`translateX(${(p*w).toFixed(1)}px)`;A[1].style.opacity=p>.005&&p<.995?1:0;A[2].style.opacity=.35+.65*p}
  if(TV===3){const a=[...document.querySelectorAll('#mini button')].filter(e=>e.dataset.k!=='m_home');a.forEach((e,i)=>{const full=e.classList.contains('ok'),n=full?2:e.querySelector('path:last-of-type').style.opacity==='1'?1:0;if((e.forged||0)>=n)return;e.forged=n;const r=e.firstChild.getBoundingClientRect();for(const q of P)if(q.g===i&&q.t<0&&(full||q.e)){q.t=now;q.sx=r.left+r.width*Math.random();q.sy=r.bottom-6-Math.random()*r.height*.3}});dust(now)}},
 pop(){if(!on)return;const r={left:b.offsetLeft+'px',top:b.offsetTop+'px',width:w+'px',height:h+'px'},u=document.createElement('div');u.id='pulse';Object.assign(u.style,r);txt.append(u);b.style.transition='none';if(RM){F.remove();u.remove();return}
  u.animate([{opacity:.9,transform:'none'},{opacity:0,transform:`scale(${1+44/w},${1+44/h})`}],{duration:700,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=()=>u.remove();
  if(TV===1)b.animate([{clipPath:`inset(${h*.3}px ${w*.47}px round 27px)`},{clipPath:`inset(0px ${w*.34}px round 27px)`,offset:.3},{clipPath:'inset(0px 0px round 27px)'}],{duration:420,easing:'cubic-bezier(.3,0,.2,1)'});
  if(TV===2)b.animate([{clipPath:'inset(0 0 0 100% round 27px)'},{clipPath:'inset(0 0 0 0% round 27px)'}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)'});
  b.animate([{transform:'scale(.965)'},{transform:'none'}],{duration:520,easing:spring});
  if(TV===3){b.animate([{opacity:0},{opacity:1}],{duration:160});bang=performance.now()/1000;const go=()=>{if(dust(performance.now()/1000)&&performance.now()/1000-bang<1)requestAnimationFrame(go);else F.remove()};go()}else setTimeout(()=>F.remove(),500)}}})();
/* everything is here: the screens collapse by themselves and the fog opens on the first picture; the film waits for a tap */
let clear,stowed;const seen=Promise.all([new Promise(r=>clear=r),new Promise(r=>stowed=r)]).then(()=>{R.classList.add('seen')});
const peek=()=>{if(!M||S.begun||S.peek||M.busy())return;S.rest=true;R.classList.add('rest');if(RM)stowed();else M.stow().then(stowed);const t=performance.now(),go=()=>{if(S.begun)return;if(S.live&&(Math.abs(am)<.03||RM)&&performance.now()-t>380||performance.now()-t>1200){S.peek=true;R.classList.add('peek')}else requestAnimationFrame(go)};go()};
/* the menu works before the film: another screen goes straight there, "start" starts */
if(M){document.getElementById('menu').addEventListener('click',e=>{const k=e.target.closest('[data-go]')?.dataset.go;if(!k||S.begun)return;e.stopPropagation();S.menu(false);if(k==='m_home')return begin();begin(true);S.to(k)},true);
 const sw=document.createElement('div');sw.id='sw';for(const n of[1,2,3]){const a=document.createElement('a'),u=new URL(location.href);u.searchParams.set('v',n);a.href=u.href;a.textContent=n;a.ariaLabel='Test '+n;if(n===TV)a.setAttribute('aria-current','true');a.addEventListener('click',e=>e.stopPropagation());sw.append(a)}L.append(sw)}
let last=0,t=0,r=0,am=0,ph=0;const ease=x=>x*x*(3-2*x);
function draw(ms){if(S.gone||S.clear)return;requestAnimationFrame(draw);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(!RM)t+=dt;
 const to=S.q>=1&&S.app&&(!M||M.ready())?1:(M?S.q*.65+M.share()*.35:S.q)*.96;if(had)S.p=Math.min(to,S.p+dt/1.9);if(!S.begun)M?.step(ms/1000,dt);if(!S.can)forge?.step(S.p,dt,ms/1000);line.style.transform=`scaleX(${S.p})`;
 if(!S.can&&(S.p>=1||ms-beat>15000)){S.can=true;L.classList.add('can');b.removeAttribute('aria-disabled');forge?.pop();if(M)setTimeout(peek,RM?250:720);if(S.want)begin()}
 if(S.peek&&!S.shown){r=Math.min(1,r+dt/(RM?.4:1.5));if(r>=1){S.clear=true;c.remove();g?.getExtension('WEBGL_lose_context')?.loseContext();clear();return}}
 if(S.shown){r=Math.min(1,r+dt/(RM?.4:1.5));if(!S.roll&&(r>.1||!g)){S.roll=true;if(v.src)v.play().catch(()=>{})}if(r>=1){S.gone=true;L.remove();g?.getExtension('WEBGL_lose_context')?.loseContext();return}}
 if(!ok)return;const w=c.clientWidth,h=c.clientHeight,D=Math.min(devicePixelRatio||1,tall?2.7:1.25);if(c.width!==Math.round(w*D)||c.height!==Math.round(h*D)){c.width=Math.round(w*D);c.height=Math.round(h*D);g.viewport(0,0,c.width,c.height)}
 const va=tall?9/16:16/9,ca=w/h;let kx=1,ky=1,oy=0;if(ca>va){ky=va/ca;oy=.5*(1-ky)*.55}else kx=ca/va;const bd=name==='house'?[.5296,.4031]:[.5259,.4023],q=tall?[(bd[0]-.5)/kx+.5,(bd[1]-.5-oy)/ky+.5]:[.63,.43];
 // wings at rest = the angle in the film, so the tap can hand over without a jump
 am+=((S.begun||S.rest||RM?0:1)-am)*(1-Math.exp(-dt*(S.begun||S.rest?14:1.6)));ph+=dt*(3.1+1.1*Math.sin(t*.7));const fl=am*(.16+.62*Math.sin(ph)-.10*Math.cos(2*ph));
 g.uniform1i(U.f,T.f);g.uniform1i(U.b,T.b);g.uniform1i(U.m,T.m??T.b);g.uniform2f(U.k,kx,ky);g.uniform2f(U.o,0,oy);g.uniform2f(U.ce,q[0],q[1]);g.uniform2f(U.bd,bd[0],bd[1]);g.uniform4f(U.bx,.37037,.328125,.324074,.161458);
 for(const[k,x]of[['g',S.p],['r',S.shown||S.peek?Math.max(.0001,ease(r)):0],['fl',fl],['hm',T.m!=null?1:0],['as',ca],['va',va]])g.uniform1f(U[k],x);
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
requestAnimationFrame(draw);
/* tap anywhere, the button, a key, or a first swipe */
const slim=()=>{const g=document.querySelector('#dream .go'),w=b.getBoundingClientRect(),r=g.getBoundingClientRect(),c=getComputedStyle(g),d=RM?1:520,was=document.createElement('span'),now=document.createElement('span'),fill='both',t0=performance.now();let on=false;
 was.textContent=b.textContent;now.textContent=g.textContent;now.dataset.t='where';now.style.cssText=`width:${r.width}px;font-size:${c.fontSize};font-weight:${c.fontWeight};letter-spacing:${c.letterSpacing}`;b.removeAttribute('data-t');b.dataset.via='';b.replaceChildren(was,now);R.classList.add('stick');
 if(M)b.animate([{backgroundColor:getComputedStyle(b).backgroundColor},{backgroundColor:'#fff'}],{duration:d,fill});b.animate([{clipPath:'inset(0px 0px 0px 0px round 27px)'},{clipPath:`inset(0px ${w.right-r.right}px 0px ${r.left-w.left}px round 27px)`}],{duration:d,easing:'cubic-bezier(.5,0,.15,1)',fill});was.animate([{transform:'none',opacity:1},{transform:`translateX(${(r.left+r.width/2-w.left-w.width/2)*.6}px)`,opacity:0}],{duration:d*.5,easing:'ease-in',fill});now.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:d,fill});
 // a tap on it before the film is there is kept and goes as soon as the page is free; the second half of a double tap is not one
 b.addEventListener('click',e=>{e.stopPropagation();if(on||performance.now()-t0<500)return;on=true;const go=()=>!S.begun||R.classList.contains('wait')?setTimeout(go,50):g.click();go()})};
function begin(now){if(S.begun||S.tapped&&!now)return;if(!S.can&&!now){S.want=true;L.classList.add('want');return}S.tapped=true;R.classList.add('leaving');if(M&&!now){const t=performance.now();slim();seen.then(()=>{open(false);setTimeout(()=>{S.gone=true;L.remove()},Math.max(0,560-performance.now()+t))});return}open(now);if(now&&S.clear){S.gone=true;L.remove()}}
function open(now){if(S.begun)return;S.begun=true;if(v.src)wake();sub.forEach(f=>f());
 const s0=performance.now(),go=()=>{const s=performance.now()-s0;if((S.live&&(Math.abs(am)<.03||RM||!tall))||s>900||now){S.shown=true;R.classList.remove('wait');if(S.clear&&!S.roll){S.roll=true;v.play().catch(()=>{})}dispatchEvent(new Event('resize'))}else requestAnimationFrame(go)};go()}
S.begin=begin;L.addEventListener('click',()=>begin());addEventListener('wheel',()=>S.can&&begin(),{passive:true});let ty=null;L.addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});L.addEventListener('touchmove',e=>{if(ty!=null&&Math.abs(e.touches[0].clientY-ty)>28)begin()},{passive:true});
addEventListener('keydown',e=>{if(!S.begun&&!(e.key==='Enter'&&document.activeElement?.closest('#mini')&&(!S.can||document.activeElement.matches('a')))&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown')){e.preventDefault();begin()}});
})();
