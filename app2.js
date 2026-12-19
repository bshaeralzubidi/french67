/* ====== UI shell ====== */
const TABS=[['home','🧭','Path'],['learn','🃏','Learn'],['quiz','✅','Quiz'],['verbs','🔁','Verbs'],['speak','🎤','Speak'],['read','📖','Read'],['words','🔎','Words'],['grammar','📘','Grammar'],['phrases','💬','Phrases']];
let TAB=store.get('tab','home');
function shell(){applyColor();const c=counts();
 $('#app').innerHTML=`<header class="top"><h1>🇫🇷 French 5000</h1><span class="pill">${c.seen} started</span><span class="pill">${c.due} due</span></header><main id="main"></main>
 <nav class="tabs">${TABS.map(t=>`<button data-t="${t[0]}" class="${t[0]===TAB?'on':''}"><span class="i">${t[1]}</span>${t[2]}</button>`).join('')}</nav>`;
 document.querySelectorAll('nav.tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));VIEWS[TAB]()}
function go(t){TAB=t;store.set('tab',t);try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('.pop').forEach(x=>x.remove());shell();window.scrollTo(0,0)}
const main=()=>$('#main');
const audioBtn=(t,cls)=>`<button class="audio ${cls||''}" data-say="${esc(t)}" title="Listen">🔊</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.stopPropagation();say(b.dataset.say)}},true);
const VIEWS={};
/* ====== HOME = PATH ====== */
VIEWS.home=()=>{const c=counts(),total=W.length,u=SET.unit,d=D.days[u-1];SET.done=SET.done||{};SET.steps=SET.steps||{};
 const uw=unitWords(u).filter(w=>!w.vul),useen=uw.filter(w=>SRS[w.n]&&SRS[w.n].s).length,ulist=LS.filter(l=>l.u===u);
 const next=ulist.find(l=>!SET.done[l.id]);const pct=Math.round(c.seen/total*100),doneN=Object.keys(SET.done).length;
 const stepRow=(k,n,title,body,btns)=>`<div class="step"><div class="n">${n}</div><div class="grow"><b>${title}</b> <label class="mut" style="white-space:nowrap"><input type="checkbox" style="width:auto" data-st="${u}-${k}" ${SET.steps[u+'-'+k]?'checked':''}> done</label><div class="mut" style="margin:2px 0 6px">${body}</div><div class="row">${btns}</div></div></div>`;
 main().innerHTML=`<div class="card"><h2>Your path</h2><div class="mut">Follows the Student's Book, unit by unit. Jump to any unit or lesson: there is no timetable. You set the pace.</div>
 <div class="row" style="margin-top:8px">${D.days.map((x,i)=>`<span class="chip ${i+1===u?'on':''}" data-unit="${i+1}" style="${i+1===u?'':'border-color:'+x.color+';color:'+x.color}">Unit ${i+1}</span>`).join('')}</div>
 <h3>${esc(d.name)}: ${esc(d.title)}</h3><div class="mut">${useen} of ${uw.length} words started</div><div class="bar"><i style="width:${Math.round(useen/Math.max(1,uw.length)*100)}%"></i></div>
 <p style="margin:8px 0 2px"><b>In this unit you will:</b></p><ul style="margin:2px 0 6px;padding-left:18px">${d.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>
 <p style="margin:4px 0"><b>Method: ${esc(d.method)}.</b> ${esc(d.how)}</p>
 ${next?`<div class="row"><button data-study="${next.id}">Continue: Lesson ${lcode(next)}</button><button class="ghost" data-study="0">Study the whole unit</button></div>`:`<div class="row"><button class="ghost" data-study="0">Study the whole unit</button><span class="mut">All lessons ticked. Take the unit check.</span></div>`}</div>
 <div class="card">${stepRow('r',1,'Read and listen','A short text and a dialogue. Read, listen, then say the dialogue aloud.',`<button class="ghost" data-go2="read">Open the text</button><button class="ghost" data-go2="dlg">Say the dialogue</button>`)}
 <div class="step"><div class="n">2</div><div class="grow"><b>Lessons</b> <span class="mut">(${ulist.filter(l=>SET.done[l.id]).length} of ${ulist.length} ticked)</span><div class="mut" style="margin:2px 0 4px">Study a lesson, then check it. Tick it when you own it.</div>
 ${ulist.map(l=>{const st=lessonStats(l);return `<div class="les"><div class="grow"><span class="nm">${lcode(l)}</span> ${esc(l.name)} <span class="mut">${st.n} words</span><div class="bar" style="margin-top:4px"><i style="width:${Math.round(st.s/Math.max(1,st.n)*100)}%"></i></div></div><button data-study="${l.id}">Study</button><button class="ghost" data-lchk="${l.id}">Check</button><input type="checkbox" style="width:auto" data-done="${l.id}" ${SET.done[l.id]?'checked':''} title="I own this lesson"></div>`}).join('')}</div></div>
 ${stepRow('g',3,'Language focus: '+esc(d.gram),esc(d.gramtxt),`<button class="ghost" data-go2="gref">Read the grammar</button><button class="ghost" data-go2="gex">Practise</button>`)}
 ${stepRow('s',4,'Speak and write',esc(d.speak),`<button class="ghost" data-go2="speak">Speaking task</button>`)}
 ${stepRow('t',5,'Unit check','Quiz yourself on the whole unit. <b>80% or more</b>: move on. Less: revisit the lessons you missed and try again.',`<button data-go2="uq">Start the unit quiz</button><button class="ghost" data-go2="mock">Grammar mock test</button>`)}</div>
 <div class="grid"><div class="stat"><b>${c.due}</b>cards due</div><div class="stat"><b>${c.seen}</b>words started</div><div class="stat"><b>${c.mature}</b>words mastered</div><div class="stat"><b>${doneN}</b>lessons ticked</div></div><div class="sp"></div>
 <div class="card"><h2>Overall</h2><div class="mut">${c.seen} of ${total} words started (${pct}%) · ${doneN} of ${LS.length} lessons ticked</div><div class="bar"><i style="width:${pct}%"></i></div></div>
 <div class="card"><h2>Honest tip</h2><p style="margin:0">Recognising words is the easy part. Say every word aloud, do the speaking tasks, and use the Speak tab often. Fluency comes from output.</p></div>
 <div class="card"><h2>Your pace</h2><div class="mut">Everything here is yours to set. Study a few cards or a hundred, whenever you like.</div><div class="row" style="margin-top:8px"><label class="grow">New cards per session<input id="nps" type="number" min="1" max="200" value="${SET.nps}"></label><label class="grow">Max reviews per session<input id="rps" type="number" min="5" max="500" value="${SET.rps}"></label></div>
 <div class="row" style="margin-top:8px"><label class="grow">Card direction<select id="dir"><option value="fr2en">French → English</option><option value="en2fr">English → French (type it)</option><option value="listen">Listening → English</option></select></label></div>
 <label class="row" style="margin:8px 0"><input type="checkbox" id="slow" style="width:auto" ${SET.slow?'checked':''}> Slow voice</label><label class="row"><input type="checkbox" id="auto" style="width:auto" ${SET.auto?'checked':''}> Auto-play audio on cards</label>
 <div class="row" style="margin-top:10px"><button class="ghost" id="exp">Export my progress</button><button class="ghost" id="imp">Import</button><button class="ghost" id="rst">Reset all</button></div><textarea id="io" rows="3" style="display:none;margin-top:8px" placeholder="Paste progress here"></textarea></div>`;
 document.querySelectorAll('[data-unit]').forEach(x=>x.onclick=()=>{SET.unit=+x.dataset.unit;SET.lesson=0;saveSet();LQ=null;shell()});
 document.querySelectorAll('[data-study]').forEach(x=>x.onclick=()=>{const id=+x.dataset.study;SET.lesson=id;if(id)SET.unit=LESBY.get(id).u;saveSet();LQ=null;go('learn')});
 document.querySelectorAll('[data-lchk]').forEach(x=>x.onclick=()=>{const id=+x.dataset.lchk;SET.lesson=id;saveSet();QSCOPE='lesson';store.set('qscope',QSCOPE);startQuiz('mix');go('quiz')});
 document.querySelectorAll('[data-done]').forEach(x=>x.onchange=()=>{if(x.checked)SET.done[x.dataset.done]=1;else delete SET.done[x.dataset.done];saveSet();VIEWS.home()});
 document.querySelectorAll('[data-st]').forEach(x=>x.onchange=()=>{if(x.checked)SET.steps[x.dataset.st]=1;else delete SET.steps[x.dataset.st];saveSet()});
 document.querySelectorAll('[data-go2]').forEach(x=>x.onclick=()=>{const k=x.dataset.go2;
  if(k==='read'){RSEL=u-1;RSHOW=false;go('read')}
  else if(k==='dlg'){SPK.mode='dlg';SPK.dlg=u-1;SPK.li=0;go('speak')}
  else if(k==='gref'){GTAB='ref';GDAY=u-1;store.set('gtab',GTAB);go('grammar')}
  else if(k==='gex'){GTAB='ex';GDAY=u-1;store.set('gtab',GTAB);go('grammar')}
  else if(k==='speak'){SPK.mode='drill';go('speak')}
  else if(k==='uq'){SET.lesson=0;saveSet();QSCOPE='unit';store.set('qscope',QSCOPE);startQuiz('mix');go('quiz')}
  else if(k==='mock'){GTAB='test';store.set('gtab',GTAB);MT=null;go('grammar')}});
 $('#dir').value=SET.dir;$('#dir').onchange=e=>{SET.dir=e.target.value;saveSet()};
 $('#nps').onchange=e=>{SET.nps=Math.max(1,Math.min(200,+e.target.value||10));saveSet();LQ=null};
 $('#rps').onchange=e=>{SET.rps=Math.max(5,Math.min(500,+e.target.value||40));saveSet();LQ=null};
 $('#slow').onchange=e=>{SET.slow=e.target.checked;saveSet()};$('#auto').onchange=e=>{SET.auto=e.target.checked;saveSet()};
 $('#exp').onclick=()=>{const io=$('#io');io.style.display='block';io.value=JSON.stringify({SRS,STAT,SET});io.select()};
 $('#imp').onclick=()=>{const io=$('#io');if(io.style.display==='none'){io.style.display='block';io.value='';io.placeholder='Paste exported progress, then press Import again';return}
  try{const o=JSON.parse(io.value);SRS=o.SRS||{};STAT=o.STAT||STAT;SET=Object.assign(SET,o.SET||{});saveSrs();saveStat();saveSet();LQ=null;shell()}catch(e){alert('That does not look like exported progress.')}};
 $('#rst').onclick=()=>{if(confirm('Delete all progress on this device?')){SRS={};STAT={streak:0,last:0,log:{}};SET.done={};SET.steps={};saveSrs();saveStat();saveSet();LQ=null;shell()}}};
/* ====== LEARN (flashcards) ====== */
let LQ=null;
function startLearn(){const q=buildQueue();LQ={queue:[...q.due.map(n=>({n,f:0})),...q.fresh.map(n=>({n,f:1}))],done:0,again:0,flip:false};}
VIEWS.learn=()=>{if(!LQ)startLearn();drawCard()};
function drawCard(){const m=main();
 if(!LQ.queue.length){const c=counts();m.innerHTML=`<div class="card" style="text-align:center"><h2>🎉 Session complete</h2><p>You studied ${LQ.done} cards. ${c.due} still due.</p><p class="mut">📍 ${esc(scopeName())}</p><div class="row" style="justify-content:center"><button id="again">Study more (${SET.nps} new + reviews)</button><button class="ghost" id="toq">Check this lesson</button><button class="ghost" id="topath">Back to the Path</button></div></div>`;
  $('#again').onclick=()=>{startLearn();drawCard()};$('#toq').onclick=()=>{QSCOPE=SET.lesson?'lesson':'unit';store.set('qscope',QSCOPE);startQuiz('mix');go('quiz')};$('#topath').onclick=()=>go('home');return}
 const it=LQ.queue[0],w=byN.get(it.n),dir=SET.dir;
 const front=dir==='fr2en'?`<div class="big ${colClass(w)}">${esc(label(w))}</div><div class="ipa">${w.ipa?'/'+esc(w.ipa)+'/':''}</div>`:dir==='en2fr'?`<div class="en">${esc(w.en)}</div><div class="mut">${POSN[w.p]||''}</div>`:`<div style="font-size:60px">🔊</div><div class="mut">Listen, then recall the meaning</div>`;
 const sent=D.s[w.fr];
 const back=`<div class="big ${colClass(w)}">${esc(label(w))}</div><div class="ipa">${w.ipa?'/'+esc(w.ipa)+'/':''}</div><div class="en">${esc(w.en)}</div><div class="tag">${esc(w.tag)}${w.vul?' · vulgar/slang':''}</div>${w.tip?`<div class="tip"><b>${{T:'⚠ TRAP',M:'💡 MEMO',F:'⭐ FUN',A:'🔎 HINT'}[w.tt]||''}</b> ${esc(w.tip)}</div>`:''}${sent?`<div class="ex"><i>${esc(sent[0])}</i> ${audioBtn(sent[0])}<br><span class="mut">${esc(sent[1])}</span></div>`:''}`;
 const left=LQ.queue.length;
 m.innerHTML=`<div class="mut" style="margin-bottom:6px">${it.f?'🆕 New':'🔁 Review'} · ${left} left · Lesson ${lcode(lessonOf(w))} · rank ${w.n}</div>
 <div class="card fc" id="fc"><div id="face">${LQ.flip?back:front}</div><div class="row" style="margin-top:14px">${audioBtn(label(w))}${LQ.flip?'':'<span class="mut">tap to flip (space)</span>'}</div></div>
 ${dir==='en2fr'&&!LQ.flip?`<div class="row"><input id="typed" placeholder="Type the French word" autocomplete="off" autocapitalize="off"><button id="chk">Check</button></div>`:''}
 <div id="typefb"></div>
 ${LQ.flip?`<div class="rate"><button class="r0" data-r="0">Again<br><small>1</small></button><button class="r1" data-r="1">Hard<br><small>2</small></button><button class="r2" data-r="2">Good<br><small>3</small></button><button class="r3" data-r="3">Easy<br><small>4</small></button></div>`:`<button style="width:100%" id="show">Show answer</button>`}
 <div class="row" style="margin-top:10px"><button class="ghost" id="skip">Skip (I know it well)</button></div>`;
 const flip=()=>{LQ.flip=true;drawCard();if(SET.auto)say(label(w))};
 $('#fc').onclick=e=>{if(!LQ.flip&&!e.target.closest('button'))flip()};
 if($('#show'))$('#show').onclick=flip;
 if($('#chk'))$('#chk').onclick=()=>{const v=norm($('#typed').value),ok=[norm(w.fr),norm(label(w))].includes(v);
   $('#typefb').innerHTML=`<div class="fb ${ok?'ok':'bad'}">${ok?'✔ Correct!':(strip(v)===strip(w.fr)?'Almost: check the accents.':'✘ Not quite.')}</div>`;setTimeout(flip,ok?400:900)};
 if($('#typed'))$('#typed').onkeydown=e=>{if(e.key==='Enter')$('#chk').click()};
 document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>answer(+b.dataset.r));
 $('#skip').onclick=()=>{rateCard(w.n,3,it.f);const c=SRS[w.n];c.i=Math.max(c.i,21);c.d=today()+c.i;saveSrs();LQ.queue.shift();LQ.done++;LQ.flip=false;drawCard()};
 if(!LQ.flip&&SET.auto&&dir!=='en2fr')say(label(w));
 window.onkeydown=e=>{if(TAB!=='learn'||['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;
  if(e.code==='Space'){e.preventDefault();if(!LQ.flip)flip()}else if(LQ.flip&&'1234'.includes(e.key))answer(+e.key-1)}}
function answer(q){const it=LQ.queue.shift();rateCard(it.n,q,it.f);LQ.done++;
 if(q===0){LQ.again++;LQ.queue.splice(Math.min(3,LQ.queue.length),0,{n:it.n,f:0})}
 LQ.flip=false;drawCard();const c=counts(),p=document.querySelectorAll('.pill')[1];if(p)p.textContent=c.due+' due'}
/* ====== WORDS ====== */
let WF={q:'',day:0,les:0,pos:'',th:'',lim:60,tip:false};
VIEWS.words=()=>{const ths=[...new Set(W.map(w=>w.th).filter(Boolean))];
 main().innerHTML=`<div class="card"><input id="wq" placeholder="Search French or English (${W.length} words)" value="${esc(WF.q)}"><div class="row" style="margin-top:8px"><select id="wd" class="grow"><option value="0">All units</option>${D.days.map((d,i)=>`<option value="${i+1}" ${WF.day===i+1?'selected':''}>Unit ${i+1}</option>`).join('')}</select><select id="wls" class="grow"><option value="0">All lessons</option>${LS.filter(l=>!WF.day||l.u===WF.day).map(l=>`<option value="${l.id}" ${WF.les===l.id?'selected':''}>${lcode(l)} ${esc(l.name)}</option>`).join('')}</select>
 <select id="wp" class="grow"><option value="">All types</option>${Object.entries(POSN).map(([k,v])=>`<option value="${k}" ${WF.pos===k?'selected':''}>${v}s</option>`).join('')}</select><select id="wt" class="grow"><option value="">All themes</option>${ths.map(t=>`<option ${WF.th===t?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
 <label class="row" style="margin-top:8px"><input type="checkbox" id="wtip" style="width:auto" ${WF.tip?'checked':''}> Only words with a tip or trap</label></div><div id="wl"></div>`;
 const draw=()=>{const q=strip(WF.q);let r=W.filter(w=>(!WF.day||w.day+1===WF.day)&&(!WF.les||w.les===WF.les)&&(!WF.pos||w.p===WF.pos)&&(!WF.th||w.th===WF.th)&&(!WF.tip||(w.tt&&w.tt!=='A'))&&(!q||strip(w.fr).includes(q)||strip(w.en).includes(q)));
  const shown=r.slice(0,WF.lim);
  $('#wl').innerHTML=`<div class="mut" style="margin:4px 2px">${r.length} words</div><div class="card" style="padding:4px 14px">${shown.map(w=>`<div class="wl" data-w="${w.n}">${audioBtn(label(w))}<div class="a"><b class="${colClass(w)}">${esc(label(w))}</b> <span class="mut">${w.ipa?'/'+esc(w.ipa)+'/':''}</span><br><span>${esc(w.en)}</span></div><span class="mut">#${w.n}</span></div>`).join('')}</div>${r.length>shown.length?'<button class="ghost" id="more" style="width:100%">Show more</button>':''}`;
  document.querySelectorAll('.wl').forEach(e=>e.onclick=()=>wordModal(+e.dataset.w));if($('#more'))$('#more').onclick=()=>{WF.lim+=100;draw()}};
 $('#wq').oninput=e=>{WF.q=e.target.value;WF.lim=60;draw()};$('#wd').onchange=e=>{WF.day=+e.target.value;WF.les=0;WF.lim=60;VIEWS.words()};$('#wls').onchange=e=>{WF.les=+e.target.value;WF.lim=60;draw()};$('#wp').onchange=e=>{WF.pos=e.target.value;WF.lim=60;draw()};$('#wt').onchange=e=>{WF.th=e.target.value;WF.lim=60;draw()};$('#wtip').onchange=e=>{WF.tip=e.target.checked;WF.lim=60;draw()};draw()};
function wordModal(n){const w=byN.get(n),s=D.s[w.fr],hasV=D.v[w.fr];const mo=document.createElement('div');mo.className='modal';
 mo.innerHTML=`<div><div class="row"><h2 class="grow ${colClass(w)}" style="margin:0">${esc(label(w))}</h2>${audioBtn(label(w))}</div><div class="mut">${w.ipa?'/'+esc(w.ipa)+'/ · ':''}rank ${w.n} · Lesson ${lcode(lessonOf(w))}</div><p style="font-size:20px;margin:8px 0">${esc(w.en)}</p><div class="mut">${esc(w.tag)}${w.vul?' · vulgar/slang':''}</div>
 ${w.tip?`<div class="fc" style="min-height:0;padding:0;align-items:flex-start;text-align:left;cursor:default"><div class="tip"><b>${{T:'⚠ TRAP',M:'💡 MEMO',F:'⭐ FUN',A:'🔎 HINT'}[w.tt]||''}</b> ${esc(w.tip)}</div></div>`:''}
 ${s?`<p><i>${esc(s[0])}</i> ${audioBtn(s[0])}<br><span class="mut">${esc(s[1])}</span></p>`:''}
 <div class="row"><button id="mk">${SRS[w.n]&&SRS[w.n].s?'Review soon':'Add to my cards'}</button>${hasV?'<button class="ghost" id="vv">Conjugation</button>':''}<button class="ghost" id="cl">Close</button></div></div>`;
 document.body.appendChild(mo);mo.onclick=e=>{if(e.target===mo)mo.remove()};mo.querySelector('#cl').onclick=()=>mo.remove();
 mo.querySelector('#mk').onclick=()=>{const c=ensure(w.n);c.s=1;c.d=today();c.i=0;c.r=0;saveSrs();mo.remove();shell()};
 if(mo.querySelector('#vv'))mo.querySelector('#vv').onclick=()=>{mo.remove();VSEL=w.fr;go('verbs')}}
