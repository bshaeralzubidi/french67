/* ====== SPEAK ====== */
let SPK={mode:'words',dlg:0,li:0};
VIEWS.speak=()=>{const m=main();
 m.innerHTML=`<div class="card"><h2>Speaking lab</h2><div class="mut">Listen, repeat, and get scored. Needs a microphone and Chrome, Edge or Safari. ${canListen()?'':'<b class="bad">Speech input is not available in this browser. Listening and reading aloud still work.</b>'}</div>
 <div class="row" style="margin-top:8px">${[['words','Words'],['sent','Sentences'],['dlg','Role-play'],['drill','Unit speaking task']].map(t=>`<span class="chip ${SPK.mode===t[0]?'on':''}" data-m="${t[0]}">${t[1]}</span>`).join('')}</div></div><div id="sp"></div>`;
 document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{SPK.mode=b.dataset.m;VIEWS.speak()});SPV[SPK.mode]()};
const SPV={};
function recBlock(target,boxId){return `<div class="row" style="margin-top:8px"><button class="rec" data-t="${esc(target)}" data-b="${boxId}">🎤 Say it</button><button class="ghost" data-say="${esc(target)}">🔊 Listen</button><button class="ghost slowb" data-slow="${esc(target)}">🐢 Slow</button></div><div id="${boxId}"></div>`}
function wireRec(root){root.querySelectorAll('.rec').forEach(b=>b.onclick=async()=>{const box=document.getElementById(b.dataset.b);box.innerHTML='<div class="fb">🎤 Listening…</div>';
  try{const alts=await listen();box.innerHTML=speechFeedbackHTML(scoreSpeech(alts,b.dataset.t))}catch(e){box.innerHTML=`<div class="fb bad">${esc(speechErr(e))}</div>`}});
 root.querySelectorAll('[data-slow]').forEach(b=>b.onclick=e=>{e.stopPropagation();say(b.dataset.slow,true)})}
let SW=null;
SPV.words=()=>{const pool=W.filter(w=>w.day+1<=SET.unit&&!w.vul&&w.p!=='func'&&w.fr.length>2);if(!SW||SW.skip)SW=pickN(pool.filter(w=>w.day+1===SET.unit).length>20?pool.filter(w=>w.day+1===SET.unit):pool,1)[0];const w=SW;
 $('#sp').innerHTML=`<div class="card" style="text-align:center"><div class="big ${colClass(w)}" style="font-size:34px;font-weight:800">${esc(label(w))}</div><div class="ipa mut">${w.ipa?'/'+esc(w.ipa)+'/':''}</div><div>${esc(w.en)}</div>${recBlock(label(w),'rb')}<div style="margin-top:12px"><button class="ghost" id="nw">Next word</button></div></div>`;
 wireRec($('#sp'));$('#nw').onclick=()=>{SW=null;SPV.words()}};
let SS=null;
SPV.sent=()=>{const keys=Object.keys(D.s).filter(k=>{const w=byFr.get(k);return w&&w.day+1<=SET.unit});const list=keys.length?keys:Object.keys(D.s);if(!SS)SS=list[Math.floor(Math.random()*list.length)];const s=D.s[SS];
 $('#sp').innerHTML=`<div class="card"><div style="font-size:20px;font-weight:700">${esc(s[0])}</div><div class="mut">${esc(s[1])}</div>${recBlock(s[0],'rb')}<div style="margin-top:12px"><button class="ghost" id="ns">Next sentence</button></div></div>`;
 wireRec($('#sp'));$('#ns').onclick=()=>{SS=null;SPV.sent()}};
SPV.dlg=()=>{const ds=Object.entries(D.dlg);const cur=D.dlg[String(SPK.dlg)]?SPK.dlg:0;
 $('#sp').innerHTML=`<div class="card"><h2>Role-play</h2><div class="mut">The app plays the other person. You say the highlighted lines. Pick a dialogue:</div><div class="row" style="margin-top:6px">${ds.map(([k,v])=>`<span class="chip ${+k===cur?'on':''}" data-dl="${k}">D${+k+1}: ${esc(v.t.slice(0,22))}</span>`).join('')}</div></div><div id="dlg"></div>`;
 document.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>{SPK.dlg=+b.dataset.dl;SPV.dlg()});
 const d=D.dlg[String(cur)];$('#dlg').innerHTML=`<div class="card"><h3 style="margin-top:0">${esc(d.t)}</h3>${d.l.map((l,i)=>{const you=i%2===1;return `<div class="gx" style="${you?'background:var(--ct);border-radius:12px;padding:10px':''}"><div class="row"><b class="grow">${you?'You':'Partner'}: ${esc(l[0])}</b>${audioBtn(l[0])}</div><div class="mut">${esc(l[1])}</div>${you?recBlock(l[0],'rb'+i):''}</div>`}).join('')}<div class="row" style="margin-top:8px"><button id="pl">▶ Play the whole dialogue</button></div></div>`;
 wireRec($('#dlg'));
 $('#pl').onclick=async()=>{for(const l of d.l){await say(l[0]);await new Promise(r=>setTimeout(r,350))}}};
SPV.drill=()=>{const d=D.days[SET.unit-1];const ps=(D.spk[String(SET.unit-1)]||[]);
 $('#sp').innerHTML=`<div class="card"><h2>${esc(d.name)} speaking task</h2><p>${esc(d.speak)}</p><h3>Drills (say them aloud)</h3>${ps.map((p,i)=>`<div class="gx"><b>${i+1}.</b> ${esc(p)}<div class="row" style="margin-top:6px"><button class="ghost free" data-i="${i}">🎤 Answer aloud</button></div><div id="fr${i}"></div></div>`).join('')}<p class="mut">The app shows what it heard, so you can see whether your French was understood. Aim for 2 or 3 full sentences each.</p></div>`;
 document.querySelectorAll('.free').forEach(b=>b.onclick=async()=>{const box=$('#fr'+b.dataset.i);box.innerHTML='<div class="fb">🎤 Listening…</div>';try{const alts=await listen();box.innerHTML=`<div class="fb">I heard: <i>${esc(alts[0])}</i><br><span class="mut">Does it match what you meant? If not, slow down and stress each word.</span></div>`}catch(e){box.innerHTML=`<div class="fb bad">${esc(speechErr(e))}</div>`}})};
/* ====== READ ====== */
let RSEL=Math.max(0,(SET.unit||1)-1),RSHOW=false;
let FORMIDX=null;
function buildFormIdx(){if(FORMIDX)return;FORMIDX=new Map();for(const l in D.v){const v=D.v[l];const add=f=>{if(!f||f==='-')return;f.split(' / ').forEach(x=>{if(!FORMIDX.has(x))FORMIDX.set(x,l)})};
 ['P','I','F','C','S'].forEach(t=>v[t].forEach(add));v.Y.forEach(add);add(v.K);add(v.G);if(v.K){['e','s','es'].forEach(s=>{if(!FORMIDX.has(v.K+s))FORMIDX.set(v.K+s,l)})}}}
function lookup(tok){const t=tok.toLowerCase().replace(/’/g,"'");const strip1=t.replace(/^(l'|d'|j'|qu'|n'|s'|m'|t'|c')/,'');
 const tries=[strip1,strip1.replace(/(s|x)$/,''),strip1.replace(/(es|e)$/,''),strip1.replace(/aux$/,'al'),strip1.replace(/(ère)$/,'er'),strip1.replace(/(se)$/,'x')];
 for(const k of tries){const w=byFr.get(k);if(w)return{form:tok,w}}
 buildFormIdx();const lem=FORMIDX.get(strip1);if(lem){const w=byFr.get(lem);return{form:tok,w:w||{fr:lem,en:enOf(lem),art:'',p:'v'},verb:lem}}
 const stems={le:'the',la:'the',les:'the',un:'a, one',une:'a, one',des:'some',de:'of, from',du:'of the',au:'to the',aux:'to the',et:'and',ou:'or',mais:'but',je:'I',tu:'you',il:'he, it',elle:'she, it',nous:'we, us',vous:'you',ils:'they',elles:'they',on:'one, we',ce:'this',cette:'this',ces:'these',mon:'my',ma:'my',mes:'my',ton:'your',ta:'your',ses:'his, her',son:'his, her',sa:'his, her',leur:'their, to them',leurs:'their',à:'to, at',en:'in, some of it',y:'there',qui:'who',que:'that, what',est:'is',sont:'are',a:'has',ont:'have',pas:'not',ne:'not',ni:'nor',se:'oneself',me:'me',te:'you',lui:'to him/her',dans:'in',sur:'on',sous:'under',avec:'with',sans:'without',pour:'for',par:'by',chez:'at the house of'};
 if(stems[strip1])return{form:tok,w:{fr:strip1,en:stems[strip1],art:'',p:'func'}};return null}
VIEWS.read=()=>{const r=D.rd[RSEL];
 main().innerHTML=`<div class="card"><h2>Reading</h2><div class="row">${D.rd.map((x,i)=>`<span class="chip ${i===RSEL?'on':''}" data-rs="${i}">Unit ${x.day}</span>`).join('')}</div></div>
 <div class="card"><div class="row"><h2 class="grow" style="margin:0">${esc(r.title)}</h2><span class="pill" style="background:var(--ct);color:var(--c);padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700">${esc(r.level)}</span>${audioBtn(r.fr)}</div>
 <p style="font-size:18px;line-height:1.7" id="rtext">${r.fr.replace(/([\p{L}'’-]+)/gu,m=>`<span class="tok">${esc(m)}</span>`)}</p>
 <div class="row"><button class="ghost" id="rt">${RSHOW?'Hide':'Show'} English</button><button class="ghost" id="rs">🐢 Slow</button></div>${RSHOW?`<p class="mut" style="margin-top:8px">${esc(r.en)}</p>`:''}<div class="mut">Tap any word to see its meaning.</div></div>
 <div class="card"><h2>Questions</h2>${r.q.map((q,qi)=>`<div class="gx"><b>${qi+1}. ${esc(q[0])}</b>${q[1].map((o,oi)=>`<button class="opt" data-q="${qi}" data-o="${oi}">${esc(o)}</button>`).join('')}</div>`).join('')}<div id="rscore" class="fb"></div></div>`;
 document.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{RSEL=+b.dataset.rs;RSHOW=false;VIEWS.read()});
 $('#rt').onclick=()=>{RSHOW=!RSHOW;VIEWS.read()};$('#rs').onclick=()=>say(r.fr,true);
 document.querySelectorAll('.tok').forEach(t=>t.onclick=()=>{const l=lookup(t.textContent);document.querySelectorAll('.pop').forEach(p=>p.remove());const p=document.createElement('div');p.className='pop';
  p.innerHTML=l?`<b>${esc(t.textContent)}</b> → ${l.verb?`<i>${esc(l.verb)}</i> `:''}${esc(l.w.art?label(l.w):l.w.fr)}: ${esc(l.w.en)} <button class="audio" style="background:#fff3;color:#fff;width:32px;height:32px" data-say="${esc(t.textContent)}">🔊</button>`:`<b>${esc(t.textContent)}</b>: not found in the 5,000 list (maybe a name or a rare form).`;
  document.body.appendChild(p);setTimeout(()=>p.remove(),4500);say(t.textContent)});
 let right=0,answered=0;document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const qi=+b.dataset.q,oi=+b.dataset.o,q=r.q[qi];document.querySelectorAll(`[data-q="${qi}"]`).forEach(x=>{x.disabled=true;if(+x.dataset.o===q[2])x.classList.add('ok')});if(oi===q[2])right++;else b.classList.add('no');answered++;$('#rscore').textContent=`Score: ${right} / ${answered}`})};
/* ====== GRAMMAR ====== */
let GTAB=store.get('gtab','ex'),GDAY=Math.max(0,(SET.unit||1)-1);
VIEWS.grammar=()=>{main().innerHTML=`<div class="card"><h2>Grammar</h2><div class="row">${[['ex','Exercises'],['ref','Reference'],['test','Mock test']].map(t=>`<span class="chip ${GTAB===t[0]?'on':''}" data-gt="${t[0]}">${t[1]}</span>`).join('')}</div></div><div id="gb"></div>`;
 document.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{GTAB=b.dataset.gt;store.set('gtab',GTAB);VIEWS.grammar()});GV[GTAB]()};
const GV={};
function accept(ans){const out=new Set();ans.split(/\s*\/\s*|\s+or\s+/).forEach(a=>{a=a.trim();if(!a)return;out.add(norm(a));if(/\(e\)|\(s\)|\(e\)s/.test(a)){out.add(norm(a.replace(/\(e\)s?/g,'')));out.add(norm(a.replace(/\(e\)/g,'e')));out.add(norm(a.replace(/\(e\)/g,'es').replace(/\(s\)/g,'')))}
  out.add(norm(a.replace(/\s*\(.*?\)/g,'')))});return[...out]}
function exItem(p,a,idp){return `<div class="gx"><div>${esc(p)}</div><div class="row"><input id="${idp}" autocomplete="off" autocapitalize="off" placeholder="Your answer"><button class="ghost" data-chk="${idp}">Check</button></div><div class="fb" id="${idp}f"></div></div>`}
function wireEx(root,items,idp,scoreEl){let sc=0,ans=0;items.forEach(([p,a],i)=>{const inp=root.querySelector('#'+idp+i),b=root.querySelector(`[data-chk="${idp}${i}"]`),fb=root.querySelector('#'+idp+i+'f');let done=false;
 const run=()=>{if(done)return;const u=norm(inp.value).replace(/[.!?]$/,'').replace(/\s+([?!:;])/g,'$1');const acc=accept(a).map(x=>x.replace(/\s+([?!:;])/g,'$1').replace(/[.!?]$/,''));const ok=acc.includes(u)||acc.includes(u.replace(/ ?[?!]$/,''))||acc.some(x=>strip(x)===strip(u)&&strip(x).length>3&&false);
  done=true;ans++;if(ok)sc++;fb.innerHTML=ok?`<span class="ok">✔ Correct</span>`:`<span class="bad">✘</span> Answer: <b>${esc(a)}</b> <button class="ghost" style="padding:2px 8px" data-ov="1">I was right</button>`;inp.disabled=true;b.disabled=true;
  const ov=fb.querySelector('[data-ov]');if(ov)ov.onclick=()=>{sc++;fb.innerHTML='<span class="ok">✔ Marked correct</span>';scoreEl.textContent=`Score: ${sc} / ${items.length}`};scoreEl.textContent=`Score: ${sc} / ${items.length}`;
  if(ans===items.length)bump('q')};
 b.onclick=run;inp.onkeydown=e=>{if(e.key==='Enter')run()}})}
GV.ex=()=>{const sets=D.ex[String(GDAY)];$('#gb').innerHTML=`<div class="card"><div class="row">${D.days.map((d,i)=>`<span class="chip ${i===GDAY?'on':''}" data-gd="${i}">Unit ${i+1}</span>`).join('')}</div></div>${sets.map((s,si)=>`<details ${si===0?'open':''}><summary>${esc(s.t)}</summary><div><div class="mut">${esc(s.i)}</div>${s.items.map((it,i)=>exItem(it[0],it[1],`g${si}_`+i)).join('')}<div class="fb" id="gs${si}"></div></div></details>`).join('')}`;
 document.querySelectorAll('[data-gd]').forEach(b=>b.onclick=()=>{GDAY=+b.dataset.gd;GV.ex()});sets.forEach((s,si)=>wireEx($('#gb'),s.items,`g${si}_`,$('#gs'+si)))};
GV.ref=()=>{const blocks=D.gr;let html=`<div class="card"><b>Language focus for ${esc(D.days[GDAY].name)}:</b> ${esc(D.days[GDAY].gram)}. The matching sections are open below.<div class="row" style="margin-top:8px">${D.days.map((d,i)=>`<span class="chip ${i===GDAY?'on':''}" data-gd="${i}">Unit ${i+1}</span>`).join('')}</div></div>`,open=false;for(const b of blocks){const k=b[0],v=b[1];
  if(k==='h1')continue;if(k==='h2'){if(open)html+='</div></details>';html+=`<details ${(D.days[GDAY].gsec||[]).includes(parseInt(v))?'open':''}><summary>${esc(v)}</summary><div class="gr">`;open=true;continue}
  if(k==='p')html+=`<p>${v}</p>`;else if(k==='ul')html+=`<ul>${v.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  else if(k==='table')html+=`<div style="overflow-x:auto"><table class="t">${v.map((r,i)=>`<tr>${r.map(c=>i===0?`<th>${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`}
 if(open)html+='</div></details>';$('#gb').innerHTML=html;document.querySelectorAll('[data-gd]').forEach(b=>b.onclick=()=>{GDAY=+b.dataset.gd;GV.ref()})};
let MT=null;
GV.test=()=>{if(!MT){const all=[];for(const d in D.ex)D.ex[d].forEach(s=>s.items.forEach(it=>{if(!/Translate|Liaison|Final/.test(s.t))all.push(it)}));MT=pickN(all,20)}
 $('#gb').innerHTML=`<div class="card"><h2>Mock test: 20 mixed questions</h2><div class="mut">From all seven units. 80% or more means you are on track.</div><div class="fb" id="mts" style="font-weight:700"></div></div><div class="card">${MT.map((it,i)=>exItem(it[0],it[1],'mt'+i)).join('')}<button id="mtn" class="ghost" style="width:100%;margin-top:8px">New test</button></div>`;
 wireEx($('#gb'),MT,'mt',$('#mts'));$('#mtn').onclick=()=>{MT=null;GV.test()}};
/* ====== PHRASES ====== */
VIEWS.phrases=()=>{main().innerHTML=`<div class="card"><input id="pq" placeholder="Search phrases"></div><div id="pl"></div>`;
 const draw=()=>{const q=strip($('#pq').value);$('#pl').innerHTML=D.ph.map(g=>{const items=g.i.filter(x=>!q||strip(x[0]+x[1]).includes(q));if(!items.length)return'';return `<div class="card"><h2 style="color:${g.c}">${esc(g.n)}</h2>${items.map(x=>`<div class="wl">${audioBtn(x[0])}<div class="a"><b>${esc(x[0])}</b><br><span class="mut">${esc(x[1])}</span></div></div>`).join('')}</div>`}).join('')};
 $('#pq').oninput=draw;draw()};
/* ====== init ====== */
shell();
