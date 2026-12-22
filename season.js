/* Saison 2027: Kalender aller PDC-Turniere nach der WM, mit Siegern und Premier-League-Tabelle.
   Kalender: saison.json, Ergebnisse: data.json unter "saison" (beides trägt GitHub Actions ein). */
{
const RAWB='https://raw.githubusercontent.com/UhLukass/darts-website/main/';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* zusätzliche Flaggen für Austragungsorte */
const XF={
fr:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2"><path fill="#0055a4" d="M0 0h1v2H0z"/><path fill="#fff" d="M1 0h1v2H1z"/><path fill="#ef4135" d="M2 0h1v2H2z"/></svg>',
ch:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path fill="#da291c" d="M0 0h4v3H0z"/><path fill="#fff" d="M1.75.6h.5v.65h.65v.5h-.65v.65h-.5v-.65H1.1v-.5h.65z"/></svg>',
sk:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 6"><path fill="#fff" d="M0 0h9v2H0z"/><path fill="#0b4ea2" d="M0 2h9v2H0z"/><path fill="#ee1c25" d="M0 4h9v2H0z"/><path fill="#fff" d="M2 1.2h2.6v2.3c0 .9-.6 1.5-1.3 1.8C2.6 5 2 4.4 2 3.5z"/><path fill="#ee1c25" d="M2.2 1.4h2.2v2.1c0 .8-.5 1.3-1.1 1.6-.6-.3-1.1-.8-1.1-1.6z"/><path fill="#fff" d="M3.15 1.7h.3v.45h.45v.3h-.45v.3h.6v.3h-.6v.85h-.3v-.85h-.6v-.3h.6v-.3H2.7v-.3h.45z"/><path fill="#0b4ea2" d="M2.4 4.2c.3-.3.6-.3.9 0 .3-.3.6-.3.9 0-.2.4-.5.6-.9.8-.4-.2-.7-.4-.9-.8z"/></svg>',
bh:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 3"><path fill="#ce1126" d="M0 0h5v3H0z"/><path fill="#fff" d="M0 0h1.25l.5.3-.5.3.5.3-.5.3.5.3-.5.3.5.3-.5.3.5.3-.5.3.5.3-.5.3H0z"/></svg>',
ae:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 6"><path fill="#00732f" d="M0 0h12v2H0z"/><path fill="#fff" d="M0 2h12v2H0z"/><path d="M0 4h12v2H0z"/><path fill="#f00" d="M0 0h3v6H0z"/></svg>'};
document.head.insertAdjacentHTML('beforeend','<style>'+Object.keys(XF).map(k=>`.f-${k}{background-image:url("data:image/svg+xml,${encodeURIComponent(XF[k])}")}`).join('')+'</style>');
Object.assign(CN,{fr:'Frankreich',ch:'Schweiz',sk:'Slowakei',bh:'Bahrain',ae:'Vereinigte Arabische Emirate'});

/* Spieler zu Land, aus der WM-Liste */
const PCC={};for(const k in NAT)for(const n of NAT[k].split('|'))PCC[n]=k;
const flagOf=n=>PCC[n]?`<i class="fl f-${PCC[n]}" role="img" aria-label="${CN[PCC[n]]}" title="${CN[PCC[n]]}"></i>`:'';
const sur=n=>{const p=String(n).split(' ');return p.length>1&&/^(van|de|der|den|von)$/i.test(p[p.length-2])?p.slice(-2).join(' '):p[p.length-1]};

const KAT={major:'Majors',pl:'Premier League',ws:'World Series',et:'European Tour',pc:'Players Championships'};
const KAT1={major:'Major',pl:'Premier League',ws:'World Series',et:'European Tour',pc:'Players Championship'};
const TVT={
  dazn:'DAZN (Abo)',
  p7:'ProSiebenSat.1 und Joyn (kostenlos), DAZN (Abo)',
  s1:'SPORT1 (kostenlos), DAZN (Abo)',
  wm:'ProSiebenSat.1 und Joyn (kostenlos), DAZN (Abo)',
  pl:'SPORT1 (kostenlos), DAZN (Abo)',
  ws:'SPORT1 (kostenlos), DAZN (Abo)',
  et:'DAZN (Abo), einzelne Turniere kostenlos bei SPORT1 oder ProSiebenSat.1',
  pc:'DAZN (Abo)'};
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const MK=['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sep.','Okt.','Nov.','Dez.'];

let CAL=null,RES={},PLT=null,KF='',SELID='',shown=false,timer=0;
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const state=e=>{const t=today();if(e.offen)return 'offen';if(D(e.b)<t)return 'vorbei';if(D(e.v)<=t)return 'laeuft';return 'kommt'};
const days=e=>Math.round((D(e.v)-today())/864e5);
function range(e){const a=D(e.v),b=D(e.b);
  if(e.offen)return{big:'Dez.',mon:'Termin folgt',short:'Dez.'};
  if(+a===+b)return{big:a.getDate()+'.',mon:MON[a.getMonth()]+' '+a.getFullYear(),short:a.getDate()+'.'};
  if(a.getMonth()===b.getMonth())return{big:a.getDate()+'.–'+b.getDate()+'.',mon:MON[a.getMonth()]+' '+a.getFullYear(),short:a.getDate()+'.–'+b.getDate()+'.'};
  return{big:a.getDate()+'.–'+b.getDate()+'.',mon:a.getDate()+'. '+MON[a.getMonth()]+' bis '+b.getDate()+'. '+MON[b.getMonth()]+' '+b.getFullYear(),short:a.getDate()+'.–'+b.getDate()+'.'}}
const title=e=>{const r=RES[e.id];return e.k==='et'&&r&&r.t?r.t:e.n};
const short=e=>e.k==='pl'?(e.id==='plf'?'Premier League, Finals':'Premier League '+e.id.slice(2)):title(e);

function pick(){const l=CAL.events;return l.find(e=>state(e)==='laeuft')||l.find(e=>state(e)==='kommt')||l[l.length-1]}

function renderKat(){const cnt={};CAL.events.forEach(e=>cnt[e.k]=(cnt[e.k]||0)+1);
  $('kat').innerHTML=`<button data-k="" aria-pressed="${!KF}">Alle <em>${CAL.events.length}</em></button>`+
    Object.keys(KAT).map(k=>`<button data-k="${k}" aria-pressed="${KF===k}"><i class="dot k-${k}"></i>${KAT[k]} <em>${cnt[k]||0}</em></button>`).join('')}

function renderList(){const l=CAL.events.filter(e=>!KF||e.k===KF||(KF==='major'&&e.id==='wm28'));let m=-1,h='';
  for(const e of l){const mo=D(e.v).getMonth();if(mo!==m){m=mo;h+=`<h3>${MON[mo]}</h3>`}
    const st=state(e),r=RES[e.id],rg=range(e);
    let right='';
    if(r&&r.s)right=`${flagOf(r.s)}${esc(sur(r.s))}`;
    else if(st==='laeuft')right='<i class="pulse"></i>läuft';
    else if(st==='kommt'&&days(e)<=7)right=days(e)===0?'heute':days(e)===1?'morgen':'in '+days(e)+' Tagen';
    h+=`<button class="se${e.id===SELID?' on':''}${st==='vorbei'?' past':''}" data-id="${e.id}" role="option" aria-selected="${e.id===SELID}">
      <span class="dt num">${rg.short}</span><span class="nm"><i class="dot k-${e.k}"></i><span>${esc(short(e))}</span></span>
      <span class="ort">${CN[e.l]?`<i class="fl f-${e.l}" style="width:14px;height:10px;margin-right:6px"></i>`:''}${esc(e.o)}</span><span class="st">${right}</span></button>`}
  $('slist').innerHTML=h}

function plTable(){if(!PLT||!PLT.tab||!PLT.tab.length)return '';
  return `<div class="splt"><h3>Tabelle</h3><table><thead><tr><th class="n">Platz</th><th>Spieler</th><th class="n">Punkte</th><th class="n">Abendsiege</th></tr></thead><tbody>`+
    PLT.tab.map((r,i)=>`<tr${i===3?' class="cut"':''}><td class="n num">${i+1}</td><td>${flagOf(r[0])}${esc(r[0])}</td><td class="n num">${r[1]}</td><td class="n">${r[2]||''}</td></tr>`).join('')+
    `</tbody></table><p class="snote">Die besten vier erreichen die Finals Night in London. Stand laut Wikipedia.</p></div>`}

function plNights(){const l=CAL.events.filter(e=>e.k==='pl');
  return `<div class="splt"><h3>Alle Abende</h3><div class="snights">`+l.map((e,i)=>{const r=RES[e.id];
    return `<button data-id="${e.id}"><span class="num">${e.id==='plf'?'F':i+1}</span><span>${esc(e.o)} · ${D(e.v).getDate()}. ${MK[D(e.v).getMonth()]}</span><small>${r&&r.s?'Sieger: '+esc(r.s):e.id==='plf'?'Finale der besten vier':'noch offen'}</small></button>`}).join('')+`</div></div>`}

function renderDetail(){const e=CAL.events.find(x=>x.id===SELID);if(!e)return;
  const st=state(e),r=RES[e.id]||{},rg=range(e),tv=TVT[e.tv||e.k]||TVT.dazn;
  let kick=KAT1[e.k];
  if(e.k==='pl')kick+=e.id==='plf'?' · Finals Night':' · Abend '+e.id.slice(2)+' von 16';
  if(e.k==='et')kick+=' · Turnier '+e.id.slice(2)+' von 15';
  if(e.k==='pc')kick+=' · Turnier '+e.id.slice(2)+' von 34';
  let win='';
  if(r.s){win=`<div class="swin"><span class="lb">${e.k==='pl'&&e.id!=='plf'?'Sieger des Abends':'Sieger'}</span><div class="who">${flagOf(r.s)}${esc(r.s)}</div>`+
    (r.z?`<div class="fin">${r.e?`<span>Finale</span><b class="num">${esc(r.e)}</b><span>gegen</span>`:'<span>Im Finale gegen</span>'}${flagOf(r.z)}<span>${esc(r.z)}</span></div>`:'')+`</div>`}
  else if(st==='laeuft')win=`<div class="swin"><span class="lb">Stand</span><div class="now"><i class="pulse"></i>Läuft gerade, der Sieger steht hier nach dem Finale.</div></div>`;
  else if(st==='vorbei')win=`<div class="swin"><span class="lb">Ergebnis</span><div class="wait">Noch nicht eingetragen</div></div>`;
  else if(st==='kommt'){const d=days(e);win=`<div class="swin"><span class="lb">Beginn</span><div class="wait">${d===0?'Heute':d===1?'Morgen':'In '+d+' Tagen'}</div></div>`}
  const wiki=e.w?e.w:(e.k==='pc'||e.k==='et')?CAL.jahr+' PDC Pro Tour':e.k==='pl'?CAL.jahr+' Premier League Darts':'';
  $('sdt').innerHTML=`<div class="sdh"><div><b class="big num">${rg.big}</b><span class="mon">${rg.mon}</span></div>
    <div><p class="kick"><i class="dot k-${e.k}"></i>${kick}</p><h2>${esc(title(e))}</h2>${e.k==='et'&&r.t?`<p class="alt">European Tour ${e.id.slice(2)}</p>`:''}</div></div>
    <dl class="sfa"><div><dt>Ort</dt><dd>${CN[e.l]?`<i class="fl f-${e.l}"></i>`:''}${esc(e.o)}${e.o===CN[e.l]?'':e.l==='eng'?', England':CN[e.l]?', '+CN[e.l]:''}</dd></div>
    <div><dt>Termin</dt><dd>${rg.mon.includes(' bis ')?rg.mon:(e.offen?'Dezember 2027, genaue Daten folgen':rg.big+' '+rg.mon)}</dd></div>
    <div><dt>Im deutschen TV</dt><dd>${tv}</dd></div></dl>
    ${win}${e.k==='pl'?plTable()+plNights():''}
    ${wiki&&st!=='kommt'&&st!=='offen'?`<a class="slink" href="https://en.wikipedia.org/wiki/${encodeURIComponent(wiki.replace(/ /g,'_'))}" target="_blank" rel="noopener">Alle Ergebnisse bei Wikipedia</a>`:''}
    <p class="snote">Termine laut PDC-Kalender 2027. Die Verteilung auf die Sender beruht auf den Ankündigungen von DAZN, SPORT1 und ProSiebenSat.1 vom Herbst 2026, welche Tage kostenlos laufen, legen die Sender kurzfristig fest. Sieger und Ergebnisse werden automatisch aus Wikipedia übernommen.</p>`;
  $('sdt').scrollTop=0}

function select(id,scroll){SELID=id;renderList();renderDetail();
  const b=$('slist').querySelector('.se.on');if(b&&scroll!==false)b.scrollIntoView({block:'nearest'});
  if(scroll==='detail'&&matchMedia('(max-width:899px)').matches)$('sdt').scrollIntoView({behavior:'smooth'})}

function render(){if(!CAL)return;renderKat();if(!SELID||!CAL.events.some(e=>e.id===SELID))SELID=pick().id;renderList();renderDetail()}

$('kat').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;KF=b.dataset.k;renderKat();
  const l=CAL.events.filter(e=>!KF||e.k===KF);if(KF&&!l.some(e=>e.id===SELID)){const t=today();SELID=(l.find(e=>D(e.b)>=t)||l[l.length-1]).id;renderDetail()}
  renderList();$('slist').querySelector('.se.on')?.scrollIntoView({block:'center'})});
$('slist').addEventListener('click',ev=>{const b=ev.target.closest('.se');if(b)select(b.dataset.id,'detail')});
$('sdt').addEventListener('click',ev=>{const b=ev.target.closest('.snights button');if(b)select(b.dataset.id)});

const getJSON=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(r.status));
const fresh=()=>'?t='+Math.floor(Date.now()/60000);
function loadCal(){return getJSON(RAWB+'saison.json'+fresh()).catch(()=>getJSON('saison.json')).then(c=>{CAL=c})}
function loadRes(){return getJSON(RAWB+'data.json'+fresh()).catch(()=>getJSON('data.json')).then(d=>{const s=d.saison||{};RES=s.ev||{};PLT=s.pl||null}).catch(()=>{})}

window.SAISON={show(){if(!shown){shown=true;loadCal().then(()=>{render();
    const b=$('slist').querySelector('.se.on');if(b)$('slist').scrollTop=Math.max(0,b.offsetTop-$('slist').clientHeight/3);
    return loadRes()}).then(render).catch(()=>{$('sdt').innerHTML='<p class="snote">Der Kalender konnte gerade nicht geladen werden.</p>'})}
  else loadRes().then(render);
  clearInterval(timer);timer=setInterval(()=>{if(!document.hidden&&$('v-saison').classList.contains('on'))loadRes().then(render)},300000)}};
if($('v-saison').classList.contains('on'))window.SAISON.show();
}
