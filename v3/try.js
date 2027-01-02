/* try.js : three ways to show the menu while the page loads (owner, 2 Jan 2027). Only on try.html, never on the sales page.
   ?v=1 the menu builds itself   ?v=2 the page in miniature   ?v=3 the architect's drawing   ?t=seconds the loading is made to last (default 10)
   The real page and the real menu lie underneath: an entry opens its real screen, and only when it is ready. */
(()=>{
const q=new URLSearchParams(location.search),V=['1','2','3'].includes(q.get('v'))?q.get('v'):'1',T=Math.min(60,Math.max(3,+q.get('t')||10)),R=document.documentElement,L=document.getElementById('load'),ST=window.START,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LA=(q.get('lang')||(()=>{try{return localStorage.casaLang}catch{}})()||(/^pt/i.test(navigator.language)?'pt':'en'))==='pt'?'pt':'en',cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x);
R.classList.add('try','try'+V);
// what is built when, as a share of the whole time: small things first, the opening film last
const WHEN={m_pay:[.02,.14],m_plan:[.1,.25],contact:[.2,.34],m_site:[.29,.44],m_gar:[.38,.53],m_pool:[.47,.61],m_room:[.55,.69],m_kit:[.63,.77],m_own:[.71,.85],m_map:[.79,.94],m_home:[0,1]},K=Object.keys(WHEN),ORDER=['m_home','m_kit','m_room','m_map','m_gar','m_pool','m_plan','m_pay','m_site','m_own','contact'];
const p={},done={},rush={};K.forEach(k=>p[k]=0);
const t0=performance.now();let want=null,left=false;
// the opening is ready only when the film is really here and the time of this test is over
{let rq=ST.q,ra=ST.app;const sim=()=>cl((performance.now()-t0)/1000/T);Object.defineProperty(ST,'q',{configurable:true,get:()=>sim()>=1?rq:Math.min(rq,.02+sim()*.96),set:v=>rq=Math.max(rq,v)});Object.defineProperty(ST,'app',{configurable:true,get:()=>ra&&sim()>=1,set:v=>ra=v})}
// small pictures of the screens: a screen is ready only when its picture is here
const pic={};for(const k of K){const i=new Image;i.decoding='async';i.fetchPriority='high';i.src=`v3/try/${LA}/${k}.webp`;i.decode?.().then(()=>pic[k]=i,()=>pic[k]=i)}
const name=k=>$(`#menu [data-go="${k}"]`).textContent;
const css=document.createElement('style');document.head.append(css);{const c=document.createElement('style');c.textContent='.leaving #load>:not(canvas){opacity:0!important;transition:opacity .12s!important}';document.head.append(c)}

/* ---------- opening a screen ---------- */
const jump=k=>{if(left)return;left=true;const fast=V==='2';if(k==='m_home'){R.classList.remove('menu');ST.begin();return}
 if(fast)zoom(k);ST.begin(true);R.classList.remove('menu');
 const go=()=>{if(R.classList.contains('wait'))return requestAnimationFrame(go);setTimeout(()=>{$(`#menu [data-go="${k}"]`).click();if(fast)L.style.opacity=0},60)};requestAnimationFrame(go)};
const tap=k=>{if(left)return;if(done[k])return jump(k);want=k;rush[k]=performance.now();$$('.want').forEach(e=>e.classList.remove('want'));$$(`[data-k="${k}"]`).forEach(e=>e.classList.add('want'));navigator.vibrate?.(8)};
const stop=e=>e.stopPropagation();
const btn=(k,cls)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.dataset.k=k;b.setAttribute('aria-disabled','true');for(const t of['touchstart','touchmove','pointerdown','click'])b.addEventListener(t,stop,{passive:true});b.addEventListener('click',()=>tap(k));return b};
const label=k=>{const s=document.createElement('span');s.dataset.t=k;s.textContent=name(k);return s};

/* ---------- 1. the menu builds itself ---------- */
function one(){css.textContent=`
.try1 #load>canvas{transition:transform .35s}.try1.wait.menu:not(.leaving) #load>canvas{transform:translateX(-17vw);-webkit-mask-image:linear-gradient(90deg,#000 64%,#0000 80%);mask-image:linear-gradient(90deg,#000 64%,#0000 80%)}
.try1 #load>p{opacity:0!important}
.try1.wait nav{z-index:61}.try1.wait #menu .sheet{width:154px;transition:width .3s,transform .42s cubic-bezier(.2,1.25,.35,1),opacity .14s}
.try1.wait #menu .ex{display:none}.try1.wait #menu [data-go]{padding:0 12px;font-size:17px;border-radius:18px}
#menu [data-go].mk{position:relative;background:linear-gradient(90deg,#fff calc(var(--p)*1%),#fff0 calc(var(--p)*1% + 1px)) 12px 0/var(--w) 100% no-repeat;-webkit-background-clip:text;background-clip:text;color:transparent;cursor:default}
#menu [data-go].mk:before{content:"";position:absolute;left:12px;top:50%;height:9px;margin-top:-4px;width:var(--w);border-radius:5px;background:#ffffff3d;clip-path:inset(0 calc((1 - var(--d))*100%) 0 calc(var(--p)*1%))}
#menu [data-go].mk:after{content:"";position:absolute;left:12px;top:50%;height:22px;margin-top:-11px;width:2px;border-radius:2px;background:#ff8a1a;transform:translateX(calc(var(--w)*var(--p)/100));opacity:var(--on2,0)}
#menu [data-go].want{box-shadow:inset 0 0 0 1.5px #ff8a1a}
#menu [data-go].up{animation:up .7s}@keyframes up{0%{background-color:#ffffff66}100%{background-color:#ffffff00}}`;
 R.classList.add('menu');const B=K.map(k=>{const b=$(`#menu [data-go="${k}"]`);b.classList.add('mk');b.dataset.k=k;b.addEventListener('click',e=>{if(!R.classList.contains('wait'))return;e.stopImmediatePropagation();tap(k)},true);return b});
 let m=0;const wide=()=>B.forEach(b=>{const g=document.createRange();g.selectNodeContents(b);b.style.setProperty('--w',Math.ceil(g.getBoundingClientRect().width)+'px')});
 return{draw(now){if(now-m>250){m=now;wide()}K.forEach((k,i)=>{const b=B[i];if(done[k])return;const u=p[k],w=cl((u-.18)/.82);b.style.setProperty('--d',cl((now-t0)/500-ORDER.indexOf(k)*.09));b.style.setProperty('--p',(ease(w)*100).toFixed(1));b.style.setProperty('--on2',w>0&&w<1?1:0)})},
  ready(k){const b=B[K.indexOf(k)];b.classList.remove('mk','want');b.classList.add('up')}}}

/* ---------- 2. the page in miniature ---------- */
const S=(...a)=>a; // what every screen is drawn with first, in an 84 x 134 box
const DRAW={m_home:S('M14 20H70','M8 32H76','M4 62L42 48L80 62','M42 96C34 80 26 82 28 92C30 102 38 102 42 96C46 102 54 102 56 92C58 82 50 80 42 96','M8 116H44'),
 m_kit:S('M8 20H76V44H8Z','M30 20V44M54 20V44','M4 74H80','M8 74V108H76V74','M30 74V108M54 74V108','M42 66V56H50'),
 m_room:S('M20 14H64V58H20Z','M42 14V58','M10 104V80H74V104','M14 80V70H38V80M46 80V70H70V80','M10 92H74'),
 m_map:S('M4 24C20 34 30 14 46 26S70 30 80 18','M6 60C24 50 36 70 54 58S74 64 80 54','M40 22C34 44 48 52 42 78','M42 78L62 66L76 50','M42 92C34 82 36 74 42 74S50 82 42 92Z'),
 m_gar:S('M8 18H56','M42 92V62','M42 66C22 70 20 48 32 46C32 32 54 32 54 46C66 50 62 70 42 66','M4 92H80','M12 92L24 100H36L48 110H62','M14 120H70'),
 m_pool:S('M8 18H60','M6 62L30 48H78L66 74Z','M18 64C26 60 32 68 40 64S54 60 62 64','M26 56C32 53 38 59 46 56S60 53 66 56','M4 92H80','M14 120H70'),
 m_plan:S('M24 16H62V112H24Z','M24 44H62','M24 72H62','M44 44V112','M44 92H62','M30 16V8H54V16'),
 m_pay:S('M8 18H56','M8 34H48','M8 48H22V58H8Z','M8 70H22V80H8Z','M8 92H76V102H8Z','M8 118H76'),
 m_site:S('M10 10H74V78H10Z','M18 66L40 26M30 70L54 28M44 72L68 32','M20 48L66 58','M10 90H52','M10 102H70','M10 118H74'),
 m_own:S('M8 16H58','M8 28H66V64H8Z','M14 56H34','M8 76H66V112H8Z','M14 104H34','M74 28H80M74 64H80M74 76H80M74 112H80'),
 contact:S('M8 16H52','M8 28H40','M8 42H50V54H8Z','M8 66H70M8 76H70','M30 84H56V108H30Z','M12 118H72')};
function two(){css.textContent=`
.try2.wait:not(.leaving) #load>canvas{opacity:0}.try2 #load:before{content:"";position:absolute;inset:0;background:linear-gradient(#0c191466,#0c191433 70%,#0c191400);transition:opacity .3s}.try2.leaving #load:before{opacity:0}.try2 #load>p{color:#fff}
#mini{position:absolute;left:var(--pad);right:var(--pad);top:52px;height:min(66svh,540px);max-height:calc(100svh - 236px);display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:10px 12px;transition:opacity .3s}
.leaving #mini{opacity:0}
#mini button{display:grid;grid-template-rows:1fr 19px;padding:0;min-height:0;min-width:0;color:#fff;text-align:left;font-size:min(12.5px,3.05vw);font-weight:650;letter-spacing:-.025em;cursor:default}
#mini .s{position:relative;min-height:0;border-radius:12px;overflow:hidden;background:#ffffff1f;transition:transform .5s cubic-bezier(.2,1.6,.4,1)}
#mini .s svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
#mini path{stroke-dasharray:1;stroke-dashoffset:1}
#mini .s i{position:absolute;inset:0;background:top center/cover no-repeat;clip-path:inset(calc(100% - var(--r)*1%) 0 0)}
#mini .s b{position:absolute;left:0;right:0;height:2px;top:calc(100% - var(--r)*1%);background:#ff8a1a;box-shadow:0 0 12px 2px #ff8a1a;opacity:var(--g)}
#mini span{align-self:end;white-space:nowrap;opacity:.6;transition:opacity .4s;text-shadow:0 1px 8px #06130d80}#mini .ok span{opacity:1}
#mini .ok .s{box-shadow:0 0 0 1.5px #ffffffd9,0 8px 22px #06130d4d;animation:pop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{0%{transform:scale(.94)}}
#mini .want .s{box-shadow:0 0 0 2px #ff8a1a}
#mini .more{display:grid;grid-template-rows:1fr 1fr 20px;gap:8px}#mini .more a{display:grid;place-items:center;border-radius:12px;background:#ffffff2e;color:#fff;font-size:15px;font-weight:650;text-decoration:none}#mini .more a:last-of-type{margin-bottom:0}
.ptw:not(.app) #mini span{opacity:0}
#zoom{position:fixed;z-index:80;overflow:hidden;background:top center/cover no-repeat;transition:all .46s cubic-bezier(.3,0,.1,1);will-change:transform,opacity}`;
 const G=document.createElement('div');G.id='mini';const B={};for(const k of ORDER){const b=btn(k,'');b.innerHTML=`<div class="s"><svg viewBox="0 0 84 134" preserveAspectRatio="xMidYMid slice">${DRAW[k].map(d=>`<path pathLength="1" d="${d}"/>`).join('')}</svg><i></i><b></b></div>`;b.append(label(k));b.style.setProperty('--r',0);b.style.setProperty('--g',0);B[k]={b,P:[...b.querySelectorAll('path')],i:b.querySelector('i')};G.append(b)}
 const m=document.createElement('div');m.className='more';m.innerHTML='<a href="3d.html">3D</a><a href="vr.html">VR</a>';m.querySelectorAll('a').forEach(a=>a.addEventListener('click',stop));G.append(m);L.append(G);
 return{draw(){for(const k of ORDER){const o=B[k];if(o.ok)continue;const u=p[k],a=cl(u/.58),r=k==='m_home'?cl((u-.3)/.7):cl((u-.55)/.45),n=o.P.length;o.P.forEach((e,i)=>{const x=cl((k==='m_home'?cl(u/.22):a)*n-i);e.style.opacity=x>0?1:0;e.style.strokeDashoffset=1-ease(x)});if(r>0&&pic[k]&&!o.src){o.src=1;o.i.style.backgroundImage=`url(${pic[k].src})`}o.b.style.setProperty('--r',(ease(r)*100).toFixed(1));o.b.style.setProperty('--g',r>0&&r<1?1:0);if(done[k])o.ok=1}},
  ready(k){const b=B[k].b;b.style.setProperty('--r',100);b.style.setProperty('--g',0);b.classList.remove('want');b.classList.add('ok')}}}
function zoom(k){const r=$(`#mini [data-k="${k}"] .s`).getBoundingClientRect(),z=document.createElement('div');z.id='zoom';Object.assign(z.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:'12px',backgroundImage:`url(${pic[k].src})`});document.body.append(z);z.offsetWidth;Object.assign(z.style,{left:0,top:0,width:'100vw',height:'100vh',borderRadius:'0px'});setTimeout(()=>{z.style.transition='opacity .45s';z.style.opacity=0;setTimeout(()=>z.remove(),500)},900)}

/* ---------- 3. the architect's drawing ---------- */
// traced on the first picture of the film, in its own pixels (1080 x 1920); a = where the line to the name starts, at = the name on the screen (share of the width, px from the top at 796 px high)
const ART={
 m_plan:{d:['M71 622L538 495L910 624','M71 627L842 629L910 627','M96 637L864 638','M538 495L846 624','M405 640V671M734 640V697M846 640V697','M742 673H759V697H742ZM769 670H780V697H769ZM792 666H801V697H792ZM808 662H817V697H808Z'],a:[640,638],at:[.61,352]},
 m_site:{d:['M110 612L530 499M200 612L534 503M300 614L538 507M400 616L541 509','M548 503L640 620M552 501L740 622M556 499L830 624'],a:[330,553],at:[.05,108]},
 m_own:{d:['M455 449H497V553H455Z','M451 449V461H499V449Z','M500 453H517V518H500Z','M651 497H665V538H651Z'],a:[476,446],at:[.37,62]},
 m_map:{d:['M744 557C830 553 940 548 1080 546','M845 575C900 570 980 574 1080 570','M850 640C900 620 960 632 1000 618S1050 626 1080 620'],a:[960,546],at:[.66,112]},
 m_gar:{d:['M95 470L70 520H84L52 575H78L34 640','M95 470L118 520H106L140 575H118L158 640','M303 438L280 480H290L262 530H282L250 562','M303 438L326 480H316L334 530H318L338 556'],a:[95,468],at:[.05,151]},
 m_pay:{d:['M0 506L565 487M0 551L562 541M0 589L562 587M0 628L562 626','M135 504L146 670M338 498L344 672M563 487V674'],a:[230,664],at:[.05,314]},
 m_pool:{d:['M0 670L643 678V697L0 780','M0 810L626 699','M643 699L1080 704','M0 880C120 850 200 900 330 868S560 850 690 884S930 860 1080 890','M0 960C160 930 260 990 420 950S700 940 820 972S1000 950 1080 968'],a:[985,790],at:[.76,398]},
 m_room:{d:['M700 1010C760 980 820 1030 880 1000S1000 990 1080 1016'],a:[780,690],at:[.7,310]},
 m_kit:{d:['M120 1010C200 990 260 1040 340 1008'],a:[400,668],at:[.33,314]},
 contact:{d:['M118 196L232 150L176 240L158 208Z','M158 208L232 150','M158 208L154 236L168 222'],a:[150,183],at:[.05,0]}};
function three(){css.textContent=`
#art{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px #0c19144d);pointer-events:none;transition:opacity .4s}
#art path{stroke-dasharray:1;stroke-dashoffset:1}#art .lead{stroke:#0c1914;stroke-width:1.2;vector-effect:non-scaling-stroke;stroke-dasharray:none;stroke-dashoffset:0}
#tags{position:absolute;inset:0;pointer-events:none;transition:opacity .3s}.leaving :is(#art,#tags){opacity:0}
#tags button{position:absolute;pointer-events:auto;height:36px;padding:0 13px;border-radius:99px;font-size:15px;font-weight:650;letter-spacing:-.01em;white-space:nowrap;color:#0c1914;background:#ffffff38;opacity:0;cursor:default;transition:background .4s,box-shadow .4s}
#tags button:before{content:"";position:absolute;inset:-4px}
#tags .ok{background:#fff;box-shadow:0 4px 16px #06130d33;animation:pop3 .45s cubic-bezier(.2,1.7,.4,1)}@keyframes pop3{0%{transform:scale(.86)}}
#tags .want{box-shadow:0 0 0 2px #ff8a1a}
#tags .in{opacity:1}#tags i{position:absolute;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#ff8a1a;box-shadow:0 0 0 2px #fff;opacity:0;transition:opacity .3s}#tags i.in{opacity:1}
.ptw:not(.app) #tags span{opacity:0}.try3 #load>p{opacity:0!important}`;
 const N='http://www.w3.org/2000/svg',A=document.createElementNS(N,'svg');A.id='art';A.setAttribute('viewBox','0 0 1080 1920');A.setAttribute('preserveAspectRatio','xMidYMid slice');const G=document.createElement('div');G.id='tags';L.append(A,G);const O={};
 const LIST=ORDER.filter(k=>k!=='m_home');
 for(const k of LIST){const a=ART[k],ps=a.d.map(d=>{const e=document.createElementNS(N,'path');e.setAttribute('pathLength','1');e.setAttribute('d',d);A.append(e);return e}),b=btn(k,'');b.append(label(k));const dot=document.createElement('i');G.append(dot,b);O[k]={ps,b,dot}}
 const V2=document.createElementNS(N,'svg');V2.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible';V2.setAttribute('fill','none');G.prepend(V2);for(const k of LIST){const e=document.createElementNS(N,'path');e.setAttribute('stroke','#0c1914');e.setAttribute('stroke-opacity','.55');e.setAttribute('stroke-width','1');e.setAttribute('pathLength','1');e.setAttribute('stroke-dasharray','1');e.setAttribute('stroke-dashoffset','1');V2.append(e);O[k].l=e}
 const place=()=>{const w=L.clientWidth,h=L.clientHeight,s=Math.max(w/1080,h/1920),ox=(w-1080*s)/2,oy=(h-1920*s)/2,f=h/796;for(const k of LIST){const o=O[k],a=ART[k],x=ox+a.a[0]*s,y=oy+a.a[1]*s,bw=o.b.offsetWidth,bx=cl(a.at[0]*w,12,w-bw-12),by=Math.max(10,(a.at[1]+(k==='contact'?14:0))*f);o.dot.style.left=x+'px';o.dot.style.top=y+'px';o.b.style.left=bx+'px';o.b.style.top=by+'px';const ex=cl(x,bx+14,bx+bw-14),ey=y>by+18?by+36:by;o.l.setAttribute('d',`M${x} ${y}L${ex} ${ey}`)}};
 let m=0;return{draw(now){if(now-m>300){m=now;place()}for(const k of LIST){const o=O[k],u=p[k],n=o.ps.length;if(o.ok)continue;o.ps.forEach((e,i)=>{const x=cl(cl(u/.7)*n-i);e.style.opacity=x>0?1:0;e.style.strokeDashoffset=1-ease(x)});o.dot.classList.toggle('in',u>.45);o.l.setAttribute('stroke-dashoffset',1-cl((u-.45)/.25));o.b.classList.toggle('in',u>.66);if(done[k])o.ok=1}},
  ready(k){const o=O[k];if(!o)return;o.b.classList.remove('want');o.b.classList.add('ok')}}}

const W={1:one,2:two,3:three}[V]();
/* ---------- the clock ---------- */
(function tick(now){if(!R.classList.contains('wait')&&V!=='1')return;const s=(now-t0)/1000/T;
 for(const k of K){if(done[k])continue;const[a,b]=WHEN[k];let u=cl((s-a)/(b-a));if(rush[k]&&k!=='m_home')u=Math.max(u,p[k]+.02);if(k==='m_home')u=Math.min(u,ST.can?1:.99);else if(!pic[k])u=Math.min(u,.5);p[k]=Math.max(p[k],u);
  if(p[k]>=1){done[k]=1;const e=$$(`[data-k="${k}"]`);e.forEach(x=>x.removeAttribute('aria-disabled'));W.ready(k);if(want===k){want=null;setTimeout(()=>jump(k),350)}}}
 W.draw(now);if(K.every(k=>done[k]))return;requestAnimationFrame(tick)})(t0);
ST.on(()=>{left=true;R.classList.add('leaving');if(V==='1')R.classList.remove('menu')});
/* ---------- which test: 1 2 3, and again ---------- */
{const d=document.createElement('div');d.style.cssText='position:absolute;right:var(--pad);bottom:max(18px,env(safe-area-inset-bottom));display:flex;gap:6px;z-index:5';for(const n of['1','2','3']){const a=document.createElement('a'),u=new URL(location.href);u.searchParams.set('v',n);a.href=u.href;a.textContent=n;a.ariaLabel='Test '+n;a.style.cssText='width:40px;height:40px;display:grid;place-items:center;border-radius:50%;font-weight:700;font-size:15px;text-decoration:none;'+(n===V?'background:#fff;color:#0c1914':'background:#0c191459;color:#fff');a.addEventListener('click',stop);a.addEventListener('touchstart',stop,{passive:true});d.append(a)}L.append(d)}
})();
