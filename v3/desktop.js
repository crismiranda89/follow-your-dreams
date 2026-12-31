// The page computers get: the house is made for the phone. The code carries the visit number, so the statistics know when somebody carries on with the phone
const T={en:{h:'Best seen on your phone.',p:'We put a lot of care into making this house a pleasure to explore on a phone.',s:'Scan the code with your phone’s camera, or open this address on it:',l:'PT',ll:'Português',q:'QR code that opens the house on your phone'},
pt:{h:'Veja no seu telemóvel.',p:'Pusemos muito cuidado em fazer desta visita um prazer no telemóvel.',s:'Leia o código com a câmara do telemóvel ou abra lá este endereço:',l:'EN',ll:'English',q:'Código QR que abre a casa no seu telemóvel'}};
const $=s=>document.querySelector(s);let L=/lang=pt/.test(location.search)||!/lang=en/.test(location.search)&&/^pt/i.test(navigator.language)?'pt':'en';
function lang(){document.documentElement.lang=L;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T[L][e.dataset.t]);$('#lang').textContent=T[L].l;$('#lang').setAttribute('aria-label',T[L].ll);$('#qr').setAttribute('aria-label',T[L].q)}
$('#lang').onclick=()=>{L=L==='en'?'pt':'en';lang()};lang();if(matchMedia('(prefers-reduced-motion:reduce)').matches)$('video').pause();
// QR code, version 4, error correction M, mask 0: up to 62 letters
function qr(text){const N=33,E=new Array(255),G=[];for(let i=0,x=1;i<255;i++){E[i]=x;G[x]=i;x<<=1;if(x>255)x^=285}const mul=(a,b)=>a&&b?E[(G[a]+G[b])%255]:0,by=[...new TextEncoder().encode(text)];
 let bits='0100'+by.length.toString(2).padStart(8,0)+by.map(b=>b.toString(2).padStart(8,0)).join('');bits+='0'.repeat(Math.min(4,512-bits.length));bits=bits.padEnd(Math.ceil(bits.length/8)*8,'0');const d=bits.match(/.{8}/g).map(b=>parseInt(b,2));for(let p=236;d.length<64;p^=253)d.push(p);
 let g=[1];for(let i=0;i<18;i++){const h=[...g,0];g.forEach((c,j)=>h[j+1]^=mul(c,E[i]));g=h}const ec=b=>{const r=[...b,...Array(18).fill(0)];for(let i=0;i<b.length;i++){const f=r[i];if(f)g.forEach((c,j)=>r[i+j]^=mul(c,f))}return r.slice(-18)};
 const A=[d.slice(0,32),d.slice(32)],C=A.map(ec),out=[];for(let i=0;i<32;i++)out.push(A[0][i],A[1][i]);for(let i=0;i<18;i++)out.push(C[0][i],C[1][i]);const s=out.map(b=>b.toString(2).padStart(8,0)).join('')+'0000000';
 const m=Array.from({length:N},()=>Array(N)),put=(r,c,v)=>{if(r>=0&&c>=0&&r<N&&c<N)m[r][c]=v};for(const[r,c]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const k=Math.max(Math.abs(i-3),Math.abs(j-3));put(r+i,c+j,k!==2&&k<4?1:0)}
 for(let i=8;i<N-8;i++)m[6][i]=m[i][6]=i%2?0:1;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)m[26+i][26+j]=Math.max(Math.abs(i),Math.abs(j))!==1?1:0;
 const F='101010000010010';for(let i=0;i<15;i++){const v=+F[i];if(i<6)m[8][i]=v;else if(i<8)m[8][i+1]=v;else if(i===8)m[7][8]=v;else m[14-i][8]=v;if(i<7)m[N-1-i][8]=v;else m[8][N-15+i]=v}m[N-8][8]=1;
 let k=0;for(let c=N-1,up=1;c>0;c-=2,up^=1){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const x of[c,c-1])if(m[r][x]===undefined)m[r][x]=+s[k++]^((r+x)%2?0:1)}}return m}
{const from=(window.FROM||'').replace(/[^a-z0-9_-]/g,''),v=window.VISIT;let u='https://backwall.studio/one/?'+(v?'s='+v:'from=qr');const more='&from='+from;if(v&&from&&(u+more).length<=62)u+=more;
 $('#qr path').setAttribute('d',qr(u).map((r,y)=>r.map((v,x)=>v?`M${x} ${y}h1v1h-1z`:'').join('')).join(''));window.QR=u}
