'use strict';
/* ====== data ====== */
const W=D.w.map(a=>({n:a[0],fr:a[1],art:a[2],en:a[3],ipa:a[4],p:a[5],g:a[6],day:a[7],th:a[8],tt:a[9],tip:a[10],tag:a[11],vul:a[12],les:a[13]}));
const byN=new Map(W.map(w=>[w.n,w])),byFr=new Map();
W.forEach(w=>{if(!byFr.has(w.fr))byFr.set(w.fr,w)});
const LS=D.lessons,LESBY=new Map(LS.map(l=>[l.id,l])),LWORDS=new Map();
W.forEach(w=>{if(!LWORDS.has(w.les))LWORDS.set(w.les,[]);LWORDS.get(w.les).push(w)});
const unitWords=u=>W.filter(w=>w.day+1===u);
const lessonOf=w=>LESBY.get(w.les),lcode=l=>l.u+'.'+l.k;
const CORE_EN={être:'be',avoir:'have',aller:'go',faire:'do, make',pouvoir:'can, be able',vouloir:'want',devoir:'must, owe'};
const POSN={nc:'noun',v:'verb',adj:'adjective',adv:'adverb',func:'small word'};
/* ====== helpers ====== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mem={};
const store={get(k,d){try{const v=localStorage.getItem('fr7_'+k);return v==null?(k in mem?mem[k]:d):JSON.parse(v)}catch(e){return k in mem?mem[k]:d}},
 set(k,v){mem[k]=v;try{localStorage.setItem('fr7_'+k,JSON.stringify(v))}catch(e){}}};
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const label=w=>w.p==='nc'&&w.art?(w.art.endsWith("'")?w.art+w.fr:w.art+' '+w.fr):w.fr;
const colClass=w=>w.p==='nc'?(w.g==='f'?'fm':'m'):w.p==='v'?'vb':w.p==='adj'?'aj':w.p==='adv'?'av':'';
const norm=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim();
const strip=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pickN=(a,n)=>shuffle(a).slice(0,n);
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){let c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const sim=(a,b)=>{a=strip(a).replace(/[^a-z0-9' ]/g,'');b=strip(b).replace(/[^a-z0-9' ]/g,'');const L=Math.max(a.length,b.length);return L?1-lev(a,b)/L:1};
/* ====== state ====== */
let SET=Object.assign({nps:10,rps:40,unit:1,lesson:0,dir:'fr2en',slow:false,auto:true,done:{},steps:{}},store.get('set',{}));
let SRS=store.get('srs',{}),STAT=store.get('stat',{streak:0,last:0,log:{}});
const saveSet=()=>store.set('set',SET),saveSrs=()=>store.set('srs',SRS),saveStat=()=>store.set('stat',STAT);
function bump(kind){const t=today();STAT.log[t]=STAT.log[t]||{r:0,n:0,q:0};STAT.log[t][kind]++;
 if(STAT.last!==t){STAT.streak=(STAT.last===t-1)?STAT.streak+1:1;STAT.last=t}saveStat()}
function dayColor(){return D.days[SET.unit-1].color}
function applyColor(){const c=dayColor();document.documentElement.style.setProperty('--c',c);document.documentElement.style.setProperty('--ct',D.days[SET.unit-1].tint)}
/* ====== audio ====== */
let VOICE=null;
function loadVoices(){try{const v=speechSynthesis.getVoices().filter(x=>/^fr/i.test(x.lang));VOICE=v.find(x=>/fr-FR/i.test(x.lang)&&/google|thomas|amelie|audrey|marie/i.test(x.name))||v.find(x=>/fr-FR/i.test(x.lang))||v[0]||null}catch(e){}}
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices}catch(e){}
function say(text,slow){if(!VOICE&&TTSNS){return TTSNS.speak(String(text).replace(/\s*\/\s*/g,', '),{language:'fr',rate:(slow||SET.slow)?0.75:1}).catch(()=>{})}
 return new Promise(res=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text).replace(/\s*\/\s*/g,', '));u.lang='fr-FR';if(VOICE)u.voice=VOICE;u.rate=(slow||SET.slow)?0.65:0.92;u.onend=res;u.onerror=res;speechSynthesis.speak(u)}catch(e){res()}})}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let DICT=null,DCUR=null,TTSNS=null;
(async()=>{try{if(window.claude&&claude.use){const d=await claude.use('dictation');if(d){DICT=d;
 d.onFinal(({text})=>{if(!DCUR)return;DCUR.text+=(DCUR.text?' ':'')+text;clearTimeout(DCUR.t);DCUR.t=setTimeout(()=>{try{d.stop()}catch(e){}},1300)});
 d.onState(({state,reason})=>{if(state==='idle'&&DCUR){const c=DCUR;DCUR=null;clearTimeout(c.t);clearTimeout(c.m);if(c.text)c.res([c.text]);else c.rej(new Error(reason==='not_granted'?'not_granted':'nospeech'))}})}}
 }catch(e){}
 const t=window.claude&&claude.use?await claude.use('tts').catch(()=>null):null;TTSNS=t;})();
function listen(){if(DICT){return new Promise((res,rej)=>{if(DCUR){try{DICT.stop()}catch(e){}}
  DCUR={text:'',res,rej,t:0,m:setTimeout(()=>{try{DICT.stop()}catch(e){}},12000)};
  DICT.start().catch(e=>{const c=DCUR;DCUR=null;if(c){clearTimeout(c.m);}rej(new Error((e&&e.code)||'err'))})})}
 return new Promise((res,rej)=>{if(!SR){rej(new Error('nosr'));return}
 const r=new SR();r.lang='fr-FR';r.interimResults=false;r.maxAlternatives=3;let done=false;
 r.onresult=e=>{done=true;const alts=[];for(const a of e.results[0])alts.push(a.transcript);res(alts)};
 r.onerror=e=>{if(!done){done=true;rej(new Error(e.error||'err'))}};r.onend=()=>{if(!done){done=true;rej(new Error('nospeech'))}};
 try{r.start()}catch(e){rej(e)}})}
const canListen=()=>!!(DICT||SR);
function scoreSpeech(alts,target){let best=0,hit='';for(const a of alts){const s=sim(a,target);if(s>best){best=s;hit=a}}
 const tw=strip(target).replace(/[^a-z0-9' ]/g,'').split(' ').filter(Boolean),hw=new Set(strip(hit).replace(/[^a-z0-9' ]/g,'').split(' '));
 const marks=tw.map(w=>({w,ok:hw.has(w)||[...hw].some(h=>sim(h,w)>0.8)}));return{score:best,heard:hit,marks}}
function speechFeedbackHTML(r){const pct=Math.round(r.score*100);const cls=pct>=80?'ok':pct>=55?'':'bad';
 return `<div class="fb"><b class="${cls}">${pct}%</b> · I heard: <i>${esc(r.heard)}</i><br>${r.marks.map(m=>`<span class="${m.ok?'ok':'bad'}">${esc(m.w)}</span>`).join(' ')}</div>`}
const speechErr=e=>({nosr:'Speech input is not available here. Open this page in Chrome or Edge on a computer, or in the Claude app, and allow the microphone.',not_granted:'Microphone access was declined. Allow it and tap again.',dismissed:'The microphone prompt was closed. Tap the button again.','not-allowed':'Microphone is blocked. Allow the microphone for this page and try again.','service-not-allowed':'Microphone is blocked. Allow the microphone for this page and try again.',nospeech:'I did not hear anything. Try again, a bit louder.'}[e.message]||'Could not listen ('+e.message+').');
/* ====== SRS ====== */
function ensure(n){return SRS[n]||(SRS[n]={e:2.5,i:0,r:0,l:0,d:today(),s:0})}
function rateCard(n,q,fresh){const c=ensure(n);const t=today();
 if(q===0){c.l++;c.r=0;c.i=0;c.e=Math.max(1.3,c.e-0.2);c.d=t}
 else{c.r++;
  if(c.r===1)c.i=q===3?4:q===1?1:1;
  else if(c.r===2)c.i=q===3?7:q===1?2:4;
  else c.i=Math.max(c.i+1,Math.round(c.i*c.e*(q===1?0.8:q===3?1.35:1)));
  c.e=Math.min(3,Math.max(1.3,c.e+(q===1?-0.15:q===3?0.1:0)));c.d=t+c.i}
 c.s=1;saveSrs();bump(fresh?'n':'r')}
function counts(){const t=today();let due=0,seen=0,mature=0;for(const k in SRS){const c=SRS[k];if(c.s){seen++;if(c.d<=t)due++;if(c.i>=21)mature++}}
 const log=STAT.log[t]||{r:0,n:0,q:0};return{due,seen,mature,newToday:log.n,revToday:log.r}}
function scopeWords(){if(SET.lesson&&LWORDS.has(SET.lesson))return LWORDS.get(SET.lesson);return unitWords(SET.unit).slice().sort((x,y)=>x.les-y.les||x.n-y.n)}
function scopeName(){if(SET.lesson&&LESBY.has(SET.lesson)){const l=LESBY.get(SET.lesson);return 'Lesson '+lcode(l)+' '+l.name}return 'Unit '+SET.unit+' (all lessons)'}
function buildQueue(){const t=today(),due=[],fresh=[];for(const k in SRS){const c=SRS[k];if(c.s&&c.d<=t)due.push(+k)}
 due.sort((x,y)=>SRS[x].d-SRS[y].d);
 for(const w of scopeWords()){if(fresh.length>=SET.nps)break;if(!(w.n in SRS)||!SRS[w.n].s){if(!w.vul)fresh.push(w.n)}}
 return{due:due.slice(0,SET.rps),fresh}}
const lessonStats=l=>{const ws=(LWORDS.get(l.id)||[]).filter(w=>!w.vul);let s=0,m=0;ws.forEach(w=>{const c=SRS[w.n];if(c&&c.s){s++;if(c.i>=7)m++}});return{n:ws.length,s,m}};
/* ====== conjugation ====== */
const PRON=['je','tu','il/elle','nous','vous','ils/elles'],TN={P:'Présent',I:'Imparfait',F:'Futur',C:'Conditionnel',S:'Subjonctif',Y:'Impératif',PC:'Passé composé'};
const vow=/^[aeiouyàâäéèêëîïôöùûüh]/i;
function withPron(pi,form,tense){let p=pi===2?'il':pi===5?'ils':PRON[pi];const q=tense==='S'?'que ':'';
 if(pi===0&&vow.test(form))return q+"j'"+form;if(pi===2&&form&&false)return form;return q+p+' '+form}
function formsOf(lem,tense,pi){const v=D.v[lem];if(!v)return null;
 if(tense==='PC'){const au=D.v[v.aux==='être'?'être':'avoir'];if(!au||!v.K)return null;const a=au.P[pi].split(' / ');const pp=v.K;
  const outs=[];const pl=pi>=3;for(const x of a){if(v.aux==='être'){const ends=pl?['s','es']:['','e'];for(const e of ends)outs.push(x+' '+pp+e)}else outs.push(x+' '+pp)}return outs}
 if(tense==='Y'){const x=v.Y[pi===1?0:pi===3?1:2];return x&&x!=='-'?x.split(' / '):null}
 const x=v[tense][pi];return x&&x!=='-'?x.split(' / '):null}
function conjStr(lem,tense,pi){const f=formsOf(lem,tense,pi);if(!f)return null;
 if(tense==='Y')return f[0];if(tense==='PC'){const f0=f[0];return withPron(pi,f0,'P')}
 return withPron(pi,f[0],tense)}
function expected(lem,tense,pi){const f=formsOf(lem,tense,pi);if(!f)return null;
 if(tense==='Y')return f.map(norm);
 return f.map(x=>norm(withPron(pi,x,tense)))}
const enOf=l=>CORE_EN[l]||(byFr.get(l)?byFr.get(l).en:'');
