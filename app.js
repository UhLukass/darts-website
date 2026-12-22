{
const FLAG={};for(const k in window.FLAGSVG)FLAG[k]='data:image/svg+xml,'+encodeURIComponent(window.FLAGSVG[k]);
document.head.insertAdjacentHTML('beforeend','<style>'+Object.keys(FLAG).map(k=>`.f-${k}{background-image:url("${FLAG[k]}")}`).join('')+'</style>');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const key=(r,i)=>r+'-'+i;
const P=[],BYN={},R1P=[],CC={};for(const k in NAT)for(const n of NAT[k].split('|'))CC[n]=k;
DRAW.forEach((m,i)=>{R1P[i]=m.map((s,k)=>{const mm=s.match(/^(\d+) (.+)$/);const name=mm?mm[2]:s;const o={id:P.length,name,seed:mm?+mm[1]:0,r1:i,slot:k,q:(i>>4)+1,de:DE.has(name),cc:CC[name],oom:OOM[name]||0};P.push(o);BYN[name]=o;return o})});
const fl=p=>`<i class="fl f-${p.cc}" role="img" aria-label="${CN[p.cc]}" title="${CN[p.cc]}"></i>`;
const SES=[];
R1S.forEach(([d,t,l])=>SES.push({d,t,r:1,refs:l.map(n=>[1,BYN[n].r1])}));
for(const d of ['2026-12-20','2026-12-21','2026-12-22','2026-12-23'])for(const t of ['13:30','20:00'])SES.push({d,t,r:2,n:4});
[['2026-12-27','13:30',3,3],['2026-12-27','20:00',3,3],['2026-12-28','13:30',3,3],['2026-12-28','20:00',3,3],['2026-12-29','13:30',3,3],['2026-12-29','20:00',3,3,'Ein Spiel der 3. Runde, danach die ersten zwei Achtelfinals.'],['2026-12-30','13:30',4,3],['2026-12-30','20:00',4,3],['2027-01-01','13:30',5,2],['2027-01-01','20:00',5,2]].forEach(([d,t,r,n,note])=>SES.push({d,t,r,n,note}));
SES.push({d:'2027-01-02',t:'20:30',r:6,refs:[[6,0],[6,1]]});
SES.push({d:'2027-01-03',t:'21:00',r:7,refs:[[7,0]]});
SES.forEach(s=>{s.at=new Date(s.d+'T'+s.t+':00+01:00');s.cnt=s.refs?s.refs.length:s.n});
let MS={};const indexMS=()=>{MS={};SES.forEach(s=>(s.refs||[]).forEach(([r,i],k)=>{MS[key(r,i)]={s,k}}))};indexMS();

let SHOW=true,ONLYDE=false;
const res=(r,i)=>SHOW?RES[key(r,i)]||null:null;
function sp(r,i,k){return r===1?R1P[i][k]:win(r-1,2*i+k)}
function win(r,i){const x=res(r,i);if(!x)return null;const need=(BO[r]+1)/2;if(x[0]>=need)return sp(r,i,0);if(x[1]>=need)return sp(r,i,1);return null}
function journey(p){const out=[];let r=1,i=p.r1,k=p.slot;while(r<=7){const w=win(r,i);out.push({r,i,k,w});if(!w||w!==p)break;k=i%2;i=i>>1;r++}return out}
const elim=p=>journey(p).some(e=>e.w&&e.w!==p);
function cands(r,i){const a=[];const n=1<<(r-1);for(let j=i*n;j<(i+1)*n;j++)a.push(...R1P[j]);return a.filter(p=>!elim(p))}
const sur=n=>n.split(' ').slice(1).join(' ')||n;
function phLabel(r,i,k){if(r===2){const c=R1P[2*i+k];return sur(c[0].name)+' / '+sur(c[1].name)}return 'offen'}
const dp=s=>{const[y,m,d]=s.split('-').map(Number);return{wd:new Date(Date.UTC(y,m-1,d)).getUTCDay(),dd:d,mm:m}};
const bDay=dt=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(dt);
const TODAY=bDay(new Date()),TOMORROW=bDay(new Date(Date.now()+864e5));
const rel=d=>{const{wd,dd,mm}=dp(d);return d===TODAY?'Heute':d===TOMORROW?'Morgen':WD[wd]+', '+dd+'. '+MO[mm-1]};
function whenOf(r,i){const m=MS[key(r,i)];return m?rel(m.s.d)+', '+m.s.t+' Uhr · Spiel '+(m.k+1)+' der Session':RD[r]+' · Ansetzung folgt'}
const tvChips=(c='')=>`<span class="tv ${c}">${TV.map(t=>`<a href="${t.u}" target="_blank" rel="noopener" title="${t.t}"><i class="${t.p?'pay':''}"></i>${t.n}</a>`).join('')}</span>`;
const oomT=p=>p.oom?'Platz '+p.oom+' der Order of Merit':'nicht in der Order of Merit';
function pBtn(p,w){return `<button class="pn${w===p?' w':''}${w&&w!==p?' l':''}" data-p="${p.id}" title="${oomT(p)}">${p.oom?`<i class="sd">${p.oom}</i>`:''}${fl(p)}${esc(p.name)}</button>`}
function row(r,i,ord){const x=res(r,i),w=win(r,i);const nm=k=>{const p=sp(r,i,k);return p?pBtn(p,w):`<span class="ph">${esc(phLabel(r,i,k))}</span>`};
  return `<div class="mr"><span class="ord">${ord||''}</span><span class="pa">${nm(0)}</span>${x?`<span class="sc num">${x[0]}<em>:</em>${x[1]}</span>`:'<span class="sc vs">vs</span>'}<span class="pb">${nm(1)}</span>${tvChips()}</div>`}
const played=()=>{let n=0;for(let r=1;r<=7;r++)for(let i=0;i<NM[r];i++)if(win(r,i))n++;return n};

/* ===== Ansichten ===== */
const VIEWS=['start','plan','baum','spieler','tv','saison'];let CURV='';
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v=Date.now()>Date.UTC(2027,0,4,4)?'saison':'start';
  document.querySelectorAll('[data-v]').forEach(a=>{if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(v===CURV)return;CURV=v;
  document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
  if(matchMedia('(max-width:899px)').matches)window.scrollTo(0,0);
  if(v==='start')kick();
  if(v==='saison')window.SAISON?.show();
  if(v==='plan')$('dlist').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'})}
const goView=v=>{if(location.hash!=='#'+v)location.hash=v;else route()};
addEventListener('hashchange',route);

/* ===== Start ===== */
function nextSession(){const now=new Date();return SES.find(x=>now<new Date(x.at.getTime()+5*36e5))}
function renderNext(){const now=new Date(),s=nextSession();
  if(!s){const w=win(7,0);$('nWhen').textContent=w?'Weltmeister: '+w.name:'Turnier beendet';$('nState').textContent='';$('nList').innerHTML=row(7,0,'');$('live').textContent=w?'Weltmeister: '+w.name:'Turnier beendet';return}
  const diff=s.at-now;let st;
  if(diff<=0)st='läuft gerade';else{const h=Math.floor(diff/36e5),m=Math.floor(diff%36e5/6e4);st=h>=48?'in '+Math.round(h/24)+' Tagen':h>0?'in '+h+' Std. '+m+' Min.':'in '+m+' Min.'}
  $('nWhen').textContent=rel(s.d)+', '+s.t+' Uhr · '+RN[s.r];$('nState').innerHTML='<i class="pulse"></i>'+esc(st);
  $('nList').innerHTML=(s.refs?s.refs.map(([r,i],k)=>row(r,i,k+1)).join(''):`<p class="tba"><b>${s.cnt} Spiele</b>Reihenfolge folgt.</p>`)+tvChips('foot');
  $('live').innerHTML='<i class="pulse"></i>'+esc((diff<=0?'Live: ':'')+rel(s.d)+', '+s.t+' Uhr')}
const DAYS=[];for(let t=Date.UTC(2026,11,11);t<=Date.UTC(2027,0,3);t+=864e5)DAYS.push(new Date(t).toISOString().slice(0,10));
const PLAY=DAYS.filter(d=>SES.some(s=>s.d===d));
const RCOL=['','#6f6a5b','#8a8472','#a39c88','#1fae66','#e1322b','#f4cd4b','#f1e9d4'];
const RSH=['','1. Runde','2. Runde','3. Runde','Achtel','Viertel','Halb','Finale'];
function renderTL(){const now=new Date(),nx=nextSession();let lastR=0;
  $('tl').innerHTML=DAYS.map(d=>{const ss=SES.filter(s=>s.d===d);const{wd,dd}=dp(d);
    if(!ss.length)return `<button class="td off" disabled aria-label="${dd}. Pause"><span>${WD[wd]}</span><b class="num">${dd}</b><span class="dots"></span></button>`;
    const rmax=Math.max(...ss.map(s=>s.r))+(ss.some(s=>s.note)?1:0);let lab='';
    if(rmax!==lastR){lab=`<span class="rl">${RSH[rmax]}</span>`;lastR=rmax}
    const dots=ss.map(s=>{const end=s.at.getTime()+5*36e5;const c=now>=end?'done':now>=s.at?'live':s===nx?'nx':'';return `<i class="dot ${c}" title="${s.t} Uhr"></i>`}).join('');
    return `<button class="td${d===TODAY?' now':''}" data-d="${d}" aria-label="${WDL[wd]}, ${dd}., ${RN[rmax]}">${lab}<span>${WD[wd]}</span><b class="num">${dd}</b><span class="dots">${dots}</span><i class="rb" style="background:${RCOL[rmax]}"></i></button>`}).join('');
  const t=$('tl').querySelector('.now');t&&($('tl').scrollLeft=t.offsetLeft-$('tl').clientWidth/2)}
$('tl').addEventListener('click',e=>{const b=e.target.closest('.td[data-d]');if(!b)return;CUR=b.dataset.d;renderPlan();goView('plan')});

/* ===== Spielplan ===== */
let CUR=PLAY.find(d=>d>=TODAY)||PLAY[PLAY.length-1];
function renderPlan(){
  $('dlist').innerHTML=DAYS.map(d=>{const ss=SES.filter(s=>s.d===d);const n=ss.reduce((a,s)=>a+s.cnt,0);const{wd,dd,mm}=dp(d);
    return `<button class="dl${d===CUR?' on':''}${d===TODAY?' td2':''}" role="tab" aria-selected="${d===CUR}" data-d="${d}"${n?'':' disabled'}><b class="num">${dd}</b><span>${d===TODAY?'Heute':WDL[wd]}, ${MO[mm-1]}</span><small>${n?n+' Spiele':'Pause'}</small></button>`}).join('');
  const ss=SES.filter(s=>s.d===CUR);const{wd,dd,mm}=dp(CUR);
  const rs=[...new Set(ss.map(s=>s.r))];if(ss.some(s=>s.note))rs.push(4);
  let h=`<div class="dhead"><h3>${WDL[wd]}, ${dd}. ${MOL[mm-1]}</h3><span>${rs.map(r=>RN[r]+', Best of '+BO[r]+' Sätze').join(' · ')}</span></div>`;
  for(const s of ss){let body;
    if(s.refs){let l=s.refs.map(([r,i],k)=>({r,i,k}));if(ONLYDE)l=l.filter(o=>[0,1].some(k=>{const p=sp(o.r,o.i,k);return p&&p.de}));body=l.length?l.map(o=>row(o.r,o.i,o.k+1)).join(''):'<p class="empty">In dieser Session spielt kein Deutscher.</p>'}
    else body=`<p class="tba"><b>${s.cnt} Spiele${s.note?'':', '+RN[s.r]}</b>${s.note?esc(s.note)+' ':''}Die Reihenfolge steht fest, sobald die Vorrunde gespielt ist. Die möglichen Paarungen zeigt der Turnierbaum.</p>${tvChips()}`;
    h+=`<div class="ses"><div class="st"><b class="num">${s.t}</b><span>${+s.t.slice(0,2)<17?'Nachmittag':'Abend'}</span></div><div>${body}</div></div>`}
  $('day').innerHTML=h}
$('dlist').addEventListener('click',e=>{const b=e.target.closest('.dl');if(!b||b.disabled)return;CUR=b.dataset.d;renderPlan();$('day').scrollTop=0});
$('dlist').addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const ix=PLAY.indexOf(CUR)+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1);if(ix<0||ix>=PLAY.length)return;CUR=PLAY[ix];renderPlan();$('dlist').querySelector('.on')?.focus()});
function toggle(b,v){b.setAttribute('aria-pressed',v);b.querySelector('i').textContent=v?'AN':'AUS'}
$('tDe').onclick=()=>{ONLYDE=!ONLYDE;toggle($('tDe'),ONLYDE);renderPlan()};
$('tRes').onclick=()=>{SHOW=!SHOW;toggle($('tRes'),SHOW);renderAll()};

/* ===== Turnierbaum als Scheibe ===== */
const svg=$('bsvg');
const RING=[0,300,256,212,168,124,82],NIN=316;
const A=p=>(p+.5)/128*2*Math.PI-Math.PI/2;
const MA=(r,i)=>{const n=1<<r;return A(i*n+n/2-.5)};
const pt=(rr,t)=>(rr*Math.cos(t)).toFixed(1)+' '+(rr*Math.sin(t)).toFixed(1);
const segP=(r0,r1,t0,t1)=>`M${pt(r0,t0)}L${pt(r1,t0)}A${r1} ${r1} 0 0 ${t1>t0?1:0} ${pt(r1,t1)}`;
const wedge=(ri,ro,t0,t1)=>`M${pt(ri,t0)}L${pt(ro,t0)}A${ro} ${ro} 0 0 1 ${pt(ro,t1)}L${pt(ri,t1)}A${ri} ${ri} 0 0 0 ${pt(ri,t0)}Z`;
let PIN=null,ROT=0;
const SN={};{const g={};P.forEach(p=>(g[sur(p.name)]=g[sur(p.name)]||[]).push(p));for(const k in g){const l=g[k];l.forEach(p=>{if(l.length===1){SN[p.id]=k;return}const f=p.name.split(' ')[0];const one=l.filter(o=>o.name[0]===f[0]).length===1;SN[p.id]=(one?f[0]:f.slice(0,2))+'. '+k})}}
function nameG(p){const t=A(p.id),deg=t*180/Math.PI,right=Math.cos(t+ROT*Math.PI/180)>=-1e-9;const cls=`nm${p.seed?' sd':''}${elim(p)?' out':''}${PIN===p?' hl':''}`;const nm=esc(SN[p.id]);
  return right?[`rotate(${deg.toFixed(2)})`,`<image href="${FLAG[p.cc]}" x="${NIN}" y="-5" width="14" height="10" preserveAspectRatio="none"/><text class="${cls}" data-p="${p.id}" x="${NIN+20}">${nm}</text>`,1]
    :[`rotate(${(deg+180).toFixed(2)})`,`<image href="${FLAG[p.cc]}" x="${-NIN-14}" y="-5" width="14" height="10" preserveAspectRatio="none"/><text class="${cls}" data-p="${p.id}" x="${-NIN-20}" text-anchor="end">${nm}</text>`,0]}
function buildBoard(){let h='';
  for(let s=0;s<8;s++){const t0=A(s*16-.5),t1=A(s*16+15.5),tm=(t0+t1)/2;
    h+=`<path class="sec${s%2?' alt':''}" d="${wedge(290,486,t0,t1)}"/><path class="dbl ${s%2?'g':'r'}" d="${wedge(490,500,t0,t1)}"/>`;
    const lx=(545*Math.cos(tm)).toFixed(1),ly=(545*Math.sin(tm)).toFixed(1);h+=`<text class="secl" x="${lx}" y="${ly}" transform="rotate(${-ROT} ${lx} ${ly})">${esc(SN[R1P[s*8][0].id])}</text>`}
  for(let r=1;r<=6;r++)h+=`<circle class="ring" r="${RING[r]}"/>`;
  for(const p of P){const w=win(1,p.r1);h+=`<path class="bp${w===p?' w':w?' x':''}" data-c="p${p.id}" d="${segP(NIN-6,RING[1],A(p.id),MA(1,p.r1))}"/>`}
  for(let r=1;r<=6;r++)for(let i=0;i<NM[r];i++){const t=MA(r,i),w=win(r,i);
    const d=r<6?segP(RING[r],RING[r+1],t,MA(r+1,i>>1)):`M${pt(RING[6],t)}L${pt(56,t)}`;h+=`<path class="bp${w?' w':''}" data-c="${key(r,i)}" d="${d}"/>`}
  for(let r=1;r<=6;r++)for(let i=0;i<NM[r];i++){const t=MA(r,i);h+=`<circle class="nd${win(r,i)?' d':''}" data-k="${key(r,i)}" cx="${(RING[r]*Math.cos(t)).toFixed(1)}" cy="${(RING[r]*Math.sin(t)).toFixed(1)}" r="4.2"/>`}
  for(const p of P){const[tr,inner,rt]=nameG(p);h+=`<g id="ng${p.id}" data-rt="${rt}" transform="${tr}">${inner}</g>`}
  const ch=win(7,0),f=res(7,0);
  h+=`<circle r="56" fill="#146b41"/><circle r="45" fill="#b52620"/><circle class="nd fh" data-k="7-0" r="45"/>`;
  h+=`<g id="fing" transform="rotate(${-ROT})" style="pointer-events:none">`+(ch?`<text class="fin" y="-7">${esc(sur(ch.name))}</text><text class="fin2" y="15">Weltmeister ${f[0]}:${f[1]}</text>`:`<text class="fin" y="-6">Finale</text><text class="fin2" y="15">3. Januar</text>`)+'</g>';
  svg.innerHTML=`<g id="rotg" transform="rotate(${ROT})">${h}</g>`;hlPath(PIN)}
function applyRot(){const g=$('rotg');if(!g)return;g.setAttribute('transform',`rotate(${ROT.toFixed(2)})`);
  svg.querySelectorAll('.secl').forEach(t=>t.setAttribute('transform',`rotate(${(-ROT).toFixed(2)} ${t.getAttribute('x')} ${t.getAttribute('y')})`));$('fing')?.setAttribute('transform',`rotate(${(-ROT).toFixed(2)})`);
  for(const p of P){const e=$('ng'+p.id);const rt=Math.cos(A(p.id)+ROT*Math.PI/180)>=-1e-9?'1':'0';if(e&&e.dataset.rt!==rt){const[tr,inner]=nameG(p);e.setAttribute('transform',tr);e.innerHTML=inner;e.dataset.rt=rt}}}
function rotateBy(d,cx,cy){const q=toSvg(cx,cy);ROT+=d;const a=d*Math.PI/180,qx=q.x*Math.cos(a)-q.y*Math.sin(a),qy=q.x*Math.sin(a)+q.y*Math.cos(a);vb.x+=qx-q.x;vb.y+=qy-q.y;applyVB();applyRot()}
function hlPath(p){svg.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));svg.querySelector('.mk')?.remove();if(!p)return;
  const t=A(p.id);$('rotg')?.insertAdjacentHTML('beforeend',`<circle class="mk" cx="${((NIN-8)*Math.cos(t)).toFixed(1)}" cy="${((NIN-8)*Math.sin(t)).toFixed(1)}" r="9"/>`);
  svg.querySelector(`.nm[data-p="${p.id}"]`)?.classList.add('hl');
  const j=journey(p),last=j[j.length-1];const keys=[];
  if(!j[0].w||j[0].w===p)keys.push('p'+p.id);
  j.forEach(e=>{if(!e.w||e.w===p){keys.push(key(e.r,e.i))}});
  if(!last.w){let r=last.r,i=last.i;while(r<7){r++;i>>=1;keys.push(key(r,i))}}
  keys.forEach(k=>{svg.querySelector(`.bp[data-c="${k}"]`)?.classList.add('hl');svg.querySelector(`.nd[data-k="${k}"]`)?.classList.add('hl')})}
let vb={x:-590,y:-590,w:1180};
const applyVB=()=>svg.setAttribute('viewBox',`${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.w.toFixed(1)}`);
function toSvg(cx,cy){const m=svg.getScreenCTM();if(!m)return{x:0,y:0};const q=new DOMPoint(cx,cy).matrixTransform(m.inverse());return{x:q.x,y:q.y}}
function zoomAt(cx,cy,k){const q=toSvg(cx,cy);const nw=Math.min(1500,Math.max(150,vb.w*k)),f=nw/vb.w;vb.x=q.x-(q.x-vb.x)*f;vb.y=q.y-(q.y-vb.y)*f;vb.w=nw;applyVB()}
let anim=0;
function animTo(t){cancelAnimationFrame(anim);const s={...vb},r0=ROT,t0=performance.now(),D=matchMedia('(prefers-reduced-motion: reduce)').matches?1:620;
  let dr=t.rot===undefined?0:((t.rot-r0)%360+540)%360-180;
  const step=now=>{let k=Math.min(1,(now-t0)/D);k=1-(1-k)**3;vb={x:s.x+(t.x-s.x)*k,y:s.y+(t.y-s.y)*k,w:s.w+(t.w-s.w)*k};applyVB();if(dr){ROT=r0+dr*k;applyRot()}if(k<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function focusPlayer(p){PIN=p;setMode(false);hlPath(p);info({p});animTo({x:-60,y:-310,w:620,rot:-A(p.id)*180/Math.PI})}
const QV=[{x:-590,y:-590,w:1180},{x:-50,y:-600,w:650},{x:-50,y:-50,w:650},{x:-600,y:-50,w:650},{x:-600,y:-600,w:650}];
$('qbtn').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;setMode(false);animTo({...QV[+b.dataset.q],rot:0})});
const ctr=()=>{const r=svg.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
$('rL').onclick=()=>rotateBy(-15,...ctr());$('rR').onclick=()=>rotateBy(15,...ctr());
$('zIn').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,.7)};
$('zOut').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1.4)};
svg.addEventListener('wheel',e=>{e.preventDefault();if(e.shiftKey)rotateBy((e.deltaY||e.deltaX)*.12,e.clientX,e.clientY);else zoomAt(e.clientX,e.clientY,Math.exp(e.deltaY*.0016))},{passive:false});
const ptrs=new Map();let moved=0,pinch=0,pang=null;
svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);pang=Math.atan2(b.y-a.y,b.x-a.x)}svg.classList.add('drag')});
svg.addEventListener('pointermove',e=>{const o=ptrs.get(e.pointerId);if(!o){hover(e);return}
  const n={x:e.clientX,y:e.clientY};ptrs.set(e.pointerId,n);
  if(ptrs.size===1){const m=svg.getScreenCTM();if(!m)return;vb.x-=(n.x-o.x)/m.a;vb.y-=(n.y-o.y)/m.d;moved+=Math.abs(n.x-o.x)+Math.abs(n.y-o.y);applyVB()}
  else if(ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx2=(a.x+b.x)/2,my2=(a.y+b.y)/2,an=Math.atan2(b.y-a.y,b.x-a.x);if(pinch)zoomAt(mx2,my2,pinch/d);pinch=d;if(pang!==null){let da=an-pang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;rotateBy(da*180/Math.PI,mx2,my2)}pang=an;moved+=10}});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2){pinch=0;pang=null}if(!ptrs.size)svg.classList.remove('drag')};
svg.addEventListener('pointerup',e=>{const was=moved;up(e);if(was<6){const el=document.elementFromPoint(e.clientX,e.clientY)||svg;const n=el.closest('.nm');const d=el.closest('.nd');if(n){PIN=P[+n.dataset.p];hlPath(PIN);info({p:PIN})}else if(d){info({k:d.dataset.k})}else{PIN=null;hlPath(null);info({})}}});
svg.addEventListener('pointercancel',up);
svg.addEventListener('pointerleave',()=>{if(!ptrs.size){hlPath(PIN);info(PIN?{p:PIN}:{})}});
function hover(e){const n=e.target.closest?.('.nm'),d=e.target.closest?.('.nd');if(n){const p=P[+n.dataset.p];hlPath(p);info({p})}else if(d)info({k:d.dataset.k})}
function info(o){let h;
  if(o.p){const p=o.p,j=journey(p),last=j[j.length-1],out=last.w&&last.w!==p,champ=last.r===7&&last.w===p;
    h=`<p class="hint">${p.oom?'Order of Merit: Platz '+p.oom:'Nicht in der Order of Merit'} · ${p.seed?'gesetzt':'ungesetzt'} · Viertel ${p.q}</p><h3>${fl(p)}${esc(p.name)}</h3><p>${champ?'Weltmeister':out?'Ausgeschieden, '+RN[last.r]:'Noch im Turnier'}</p>`;
    if(!out&&!champ)h+=`<p class="hint">Nächstes Spiel, ${esc(whenOf(last.r,last.i))}</p>${row(last.r,last.i,'')}`;
    else h+=row(last.r,last.i,'');
    h+=`<button class="go" data-open="${p.id}">Profil öffnen</button>`}
  else if(o.k){const[r,i]=o.k.split('-').map(Number);h=`<p class="hint">${RN[r]}, Best of ${BO[r]} Sätze</p><h3>${esc(RN[r])}</h3><p>${esc(whenOf(r,i))}</p>${row(r,i,'')}`}
  else{const pl=played(),alive=P.filter(p=>!elim(p)).length;
    h=`<h3>Turnierstand</h3><div class="ist"><div><b class="num">${pl}</b><span>von 127 Spielen gespielt</span></div><div><b class="num">${alive}</b><span>von 128 Spielern noch dabei</span></div></div><p>Außen stehen alle 128 Spieler. Jeder Ring nach innen ist eine Runde, in der Mitte steht der Weltmeister. Helle Linien zeigen, wer schon weiter ist.</p><p class="hint">Zoomen mit Mausrad oder zwei Fingern, drehen mit zwei Fingern oder Umschalttaste und Mausrad, verschieben durch Ziehen. Ein Name zeigt den Weg des Spielers.</p>`}
  $('binfo').innerHTML=h}
$('binfo').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b){select(P[+b.dataset.open]);goView('spieler')}});
/* Suche in der Scheibe */
const normB=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let bh=[],ba=-1;
function bsug(){const v=normB($('bq').value.trim());const ul=$('bsug');if(!v){ul.hidden=true;return}
  bh=P.filter(p=>normB(p.name).includes(v)||normB(CN[p.cc]).startsWith(v)).sort((a,b)=>(a.seed||99)-(b.seed||99)).slice(0,8);ba=bh.length?0:-1;
  ul.innerHTML=bh.length?bh.map((p,i)=>`<li role="option" aria-selected="${i===ba}" data-i="${i}"><span>${fl(p)}${esc(p.name)}</span><small>${p.oom?'OoM '+p.oom:CN[p.cc]}</small></li>`).join(''):'<li aria-disabled="true">Kein Spieler gefunden</li>';ul.hidden=false}
function bpick(i){const p=bh[i];if(!p)return;$('bq').value=p.name;$('bsug').hidden=true;focusPlayer(p);$('bq').blur()}
$('bq').addEventListener('input',bsug);
$('bq').addEventListener('keydown',e=>{if($('bsug').hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!bh.length)return;ba=(ba+(e.key==='ArrowDown'?1:-1)+bh.length)%bh.length;$('bsug').querySelectorAll('li').forEach((l,i)=>l.setAttribute('aria-selected',i===ba))}else if(e.key==='Enter'){e.preventDefault();bpick(ba)}else if(e.key==='Escape')$('bsug').hidden=true});
$('bsug').addEventListener('pointerdown',e=>{const l=e.target.closest('li[data-i]');if(l){e.preventDefault();bpick(+l.dataset.i)}});
$('bq').addEventListener('blur',()=>setTimeout(()=>{$('bsug').hidden=true},120));
/* Runden-Ansicht */
let RR=1;
function renderRounds(){let h=`<div class="rtabs">${[1,2,3,4,5,6,7].map(r=>`<button class="sg" data-r="${r}" aria-pressed="${r===RR}">${RN[r]}</button>`).join('')}</div>`;
  const per=RR<=3?NM[RR]/8:NM[RR];const groups=RR<=3?8:1;
  for(let g=0;g<groups;g++){let cards='';for(let i=g*per;i<(g+1)*per;i++){const x=res(RR,i),w=win(RR,i);
      const ln=k=>{const p=sp(RR,i,k);return `<div class="ml">${p?pBtn(p,w):`<span class="ph">${esc(phLabel(RR,i,k))}</span>`}<b class="${p&&w===p?'w':''}">${x?x[k]:''}</b></div>`};
      cards+=`<div class="mc">${ln(0)}${ln(1)}<small>${esc(whenOf(RR,i))}</small></div>`}
    h+=`<div class="rsec">${groups>1?`<h4>Block ${esc(sur(R1P[g*8][0].name))}</h4>`:''}<div class="rgrid">${cards}</div></div>`}
  $('rounds').innerHTML=h}
$('rounds').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){RR=+b.dataset.r;renderRounds()}});
function setMode(list){$('stage').classList.toggle('list',list);$('mBoard').setAttribute('aria-pressed',!list);$('mList').setAttribute('aria-pressed',list)}
$('mBoard').onclick=()=>setMode(false);$('mList').onclick=()=>setMode(true);
if(matchMedia('(max-width:599px)').matches)setMode(true);

/* ===== Spieler ===== */
let SEL=null,CF='';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function renderCC(){const cnt={};P.forEach(p=>cnt[p.cc]=(cnt[p.cc]||0)+1);const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||CN[a].localeCompare(CN[b]));
  $('cc').innerHTML=`<button data-c="" aria-pressed="${!CF}">Alle 128</button>`+ks.map(k=>`<button data-c="${k}" aria-pressed="${CF===k}" title="${CN[k]}"><i class="fl f-${k}"></i>${cnt[k]}</button>`).join('')}
function renderList(){const v=norm($('q').value.trim());
  const l=P.filter(p=>(!CF||p.cc===CF)&&(!v||norm(p.name).includes(v)||norm(CN[p.cc]).startsWith(v))).sort((a,b)=>(a.oom||999)-(b.oom||999)||sur(a.name).localeCompare(sur(b.name)));
  $('plist').innerHTML=l.length?l.map(p=>{const j=journey(p),last=j[j.length-1],out=last.w&&last.w!==p,ch=last.r===7&&last.w===p;
    return `<button class="pl${SEL===p?' on':''}${out?' out':''}" role="option" aria-selected="${SEL===p}" data-sel="${p.id}" title="${oomT(p)}"><i class="sd">${p.oom||''}</i><span>${fl(p)}${esc(p.name)}</span><i class="st8${out?' out':ch?' ch':''}" title="${out?'ausgeschieden':ch?'Weltmeister':'im Turnier'}"></i></button>`}).join(''):'<p class="empty" style="padding:0 12px">Kein Spieler gefunden.</p>'}
$('q').addEventListener('input',renderList);
$('cc').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;CF=b.dataset.c;renderCC();renderList()});
$('plist').addEventListener('click',e=>{const b=e.target.closest('[data-sel]');if(b){select(P[+b.dataset.sel]);if(matchMedia('(max-width:899px)').matches)$('prof').scrollIntoView({behavior:'smooth'})}});
function renderProfile(p){const j=journey(p),last=j[j.length-1],out=last.w&&last.w!==p,champ=last.r===7&&last.w===p;
  const badge=champ?'<span class="badge ch"><i></i>Weltmeister</span>':out?`<span class="badge out"><i></i>Ausgeschieden, ${RN[last.r]}</span>`:'<span class="badge"><i></i>Noch im Turnier</span>';
  let h=`<div class="pft"><div><span class="big num" aria-hidden="true">${p.oom||'–'}</span><small class="oml">Order of Merit</small></div><div><p>${fl(p)}${CN[p.cc]} · ${p.oom?'Platz '+p.oom+' der Order of Merit':'nicht in der Order of Merit'} · ${p.seed?'gesetzt':'ungesetzt'} · Viertel ${p.q}</p><h2>${esc(p.name)}</h2>${badge}</div></div><div class="pfg"><div>`;
  if(!out&&!champ){const{r,i,k}=last;const o=sp(r,i,1-k);
    h+=`<div class="blk"><h4>Nächstes Spiel, ${RN[r]}, Best of ${BO[r]} Sätze</h4><div class="nm2"><p class="vs2">gegen ${o?pBtn(o,null):'<span>Sieger aus '+esc(phLabel(r,i,1-k))+'</span>'}</p><p>${esc(whenOf(r,i))}</p>${tvChips()}</div></div>`}
  const done=j.filter(e=>e.w);
  h+=`<div class="blk"><h4>Ergebnisse bei dieser WM</h4>${done.length?done.map(e=>`<p class="hint" style="margin:10px 0 0;color:var(--mute);font-size:14px">${RN[e.r]}</p>`+row(e.r,e.i,'')).join(''):`<p class="empty">Noch kein Spiel. Auftakt: ${esc(whenOf(1,p.r1))}.</p>`}</div></div><div>`;
  if(!out&&!champ&&last.r<7){let li='';for(let rr=last.r+1;rr<=7;rr++){const sib=(p.r1>>(rr-2))^1;const c=cands(rr-1,sib);let t;
      if(c.length<=4)t=c.map(x=>(x.oom?'('+x.oom+') ':'')+x.name).join(', ');else{const s=[...c].sort((a,b)=>(a.oom||999)-(b.oom||999))[0];t=(s.oom?'('+s.oom+') ':'')+s.name+' oder einer von '+(c.length-1)+' weiteren'}
      li+=`<li><b>${RN[rr]}</b><span>${RD[rr]}</span><span>${esc(t)}</span></li>`}
    h+=`<div class="blk"><h4>Möglicher Weg ins Finale</h4><ol class="path">${li}</ol></div>`}
  h+=`<button class="go" id="toTree">Im Turnierbaum zeigen</button></div></div>`;
  $('prof').innerHTML=h;
  $('toTree').onclick=()=>{goView('baum');focusPlayer(p)}}
function select(p){SEL=p;renderProfile(p);renderList();try{localStorage.setItem('dwm27-p',p.name)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('.pn[data-p]');if(!b)return;select(P[+b.dataset.p]);goView('spieler')});

function renderAll(){indexMS();renderNext();renderTL();renderPlan();buildBoard();renderRounds();info(PIN?{p:PIN}:{});renderCC();if(SEL)renderProfile(SEL);renderList()}
let saved=null;try{saved=localStorage.getItem('dwm27-p')}catch(e){}
SEL=BYN[saved]||BYN['Martin Schindler'];
renderAll();
const tick=setInterval(()=>{renderNext();renderTL()},30000);
/* Ergebnisse direkt von GitHub laden (kostet bei Netlify keine Veröffentlichung), sonst die mitgelieferte Datei */
const RAW='https://raw.githubusercontent.com/UhLukass/darts-website/main/data.json';
let lastStand='';
function applyData(d){if(!d||d.stand===lastStand)return;lastStand=d.stand||'';
  Object.assign(RES,d.res||{});
  for(const[k,refs]of Object.entries(d.sessions||{})){const s=SES.find(x=>x.d+' '+x.t===k);if(s&&Array.isArray(refs)&&refs.length){s.refs=refs;s.cnt=refs.length}}
  if(d.stand){$('stand').textContent='Datenstand: '+d.stand;$('stand2').textContent='Datenstand: '+d.stand}
  renderAll()}
const getJSON=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(r.status));
function loadData(){getJSON(RAW+'?t='+Math.floor(Date.now()/60000)).catch(()=>getJSON('data.json')).then(applyData).catch(()=>{})}
loadData();
const poll=setInterval(()=>{if(!document.hidden)loadData()},120000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadData()});

/* ===== Dartscheibe aus Punkten (Start) ===== */
const cv=$('board'),ctx=cv.getContext('2d'),fig=$('sfig');
const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const COL=['#34342c','#eee3c4','#e1322b','#1fae66'];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let pts=[];
{let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const sg=Math.PI/10;
 const segi=a=>{let t=(a+Math.PI/2+sg/2)%(2*Math.PI);if(t<0)t+=2*Math.PI;return Math.floor(t/sg)%20};
 const add=(r0,r1,st,fn)=>{for(let r=r0+st/2;r<r1;r+=st){const n=Math.max(8,Math.round(2*Math.PI*r/st));const off=rnd();for(let k=0;k<n;k++){const a=(k+off)/n*2*Math.PI;const rr=r+(rnd()-.5)*st*.25;pts.push({x:Math.cos(a)*rr,y:Math.sin(a)*rr,c:fn(a),sx:(rnd()-.5)*3.4,sy:(rnd()-.5)*2.6,dl:rr*.55+rnd()*.2,ox:0,oy:0})}}};
 add(0,.037,.018,()=>2);add(.037,.094,.018,()=>3);add(.094,.582,.023,a=>segi(a)%2?1:0);add(.582,.629,.0155,a=>segi(a)%2?3:2);add(.629,.953,.023,a=>segi(a)%2?1:0);add(.953,1,.0155,a=>segi(a)%2?3:2);
 pts.sort((a,b)=>a.c-b.c)}
const DARTS=[[-Math.PI/2-.06,.6],[-Math.PI/2+.015,.612],[-Math.PI/2+.07,.596]];
let W=0,H=0,R=0,CX=0,CY=0,dpr=1,t0=performance.now(),mx=-1e4,my=-1e4,tx=0,ty=0,rx=0,ry=0,inside=false,run=false;
function size(){const b=cv.getBoundingClientRect();W=b.width;H=b.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);R=Math.min(W,H)*.39;CX=W/2;CY=H/2}
function frame(now){if(!W||CURV!=='start'){run=false;return}
  const t=RM?1:Math.min(1,(now-t0)/2000);rx+=(ty-rx)*.07;ry+=(tx-ry)*.07;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const cr=Math.cos(rx),sr=Math.sin(rx),cyy=Math.cos(ry),syy=Math.sin(ry);
  const proj=(x,y)=>{const X=x*cyy,Z=-x*syy,Y=y*cr-Z*sr,Z2=y*sr+Z*cr,f=3.4/(3.4+Z2);return[CX+X*R*f,CY+Y*R*f]};
  const s=R>260?2.3:R>180?2:1.6,RR=R*.32;let mv=0,c=-1;
  for(const p of pts){if(p.c!==c){c=p.c;ctx.fillStyle=COL[c]}
    let k=Math.min(1,Math.max(0,(t-p.dl*.62)/.38));k=1-(1-k)**3;
    const q=proj(p.sx+(p.x-p.sx)*k,p.sy+(p.y-p.sy)*k);let gx=0,gy=0;
    if(inside&&!RM){const dx=q[0]-mx,dy=q[1]-my,d=Math.hypot(dx,dy);if(d<RR&&d>.01){const f=(1-d/RR)**2*30;gx=dx/d*f;gy=dy/d*f}}
    p.ox+=(gx-p.ox)*.14;p.oy+=(gy-p.oy)*.14;mv=Math.max(mv,Math.abs(gx-p.ox)+Math.abs(gy-p.oy));ctx.fillRect(q[0]+p.ox-s/2,q[1]+p.oy-s/2,s,s)}
  ctx.globalAlpha=t;ctx.fillStyle='#a39c88';ctx.font=`600 ${Math.round(R*.1)}px "Big Shoulders Display",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  ORDER.forEach((n,i)=>{const a=-Math.PI/2+i*Math.PI/10;const q=proj(Math.cos(a)*1.12,Math.sin(a)*1.12);ctx.fillText(n,q[0],q[1])});
  const da=RM?1:Math.min(1,Math.max(0,(now-t0-2000)/500));
  if(da>0)DARTS.forEach(([a,r])=>{const q=proj(Math.cos(a)*r,Math.sin(a)*r);const g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],R*.07);g.addColorStop(0,'rgba(244,205,75,.55)');g.addColorStop(1,'rgba(244,205,75,0)');ctx.globalAlpha=da;ctx.fillStyle=g;ctx.beginPath();ctx.arc(q[0],q[1],R*.07,0,7);ctx.fill();ctx.fillStyle='#f4cd4b';ctx.beginPath();ctx.arc(q[0],q[1],Math.max(3,R*.014),0,7);ctx.fill()});
  ctx.globalAlpha=1;
  if((t<1||da<1||inside||mv>.05||Math.abs(ty-rx)+Math.abs(tx-ry)>.0004)&&!RM)requestAnimationFrame(frame);else run=false}
function kick(){if(run)return;run=true;requestAnimationFrame(frame)}
fig.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;inside=true;tx=(mx/W-.5)*.55;ty=-(my/H-.5)*.4;kick()});
fig.addEventListener('pointerleave',()=>{inside=false;mx=my=-1e4;tx=ty=0;kick()});
const ro=new ResizeObserver(()=>{size();kick()});ro.observe(cv);
document.fonts&&document.fonts.ready.then(()=>{kick();buildBoard()});
route();
}
