/* ====== QUIZ ====== */
let QZ=null,QSCOPE=store.get('qscope','unit');
function qPool(){const started=W.filter(w=>SRS[w.n]&&SRS[w.n].s&&!w.vul);
 if(QSCOPE==='mist')return W.filter(w=>SRS[w.n]&&SRS[w.n].l>0&&!w.vul);
 if(QSCOPE==='started')return started.length>=8?started:W.filter(w=>w.day+1<=SET.unit&&!w.vul);
 if(QSCOPE==='all')return W.filter(w=>!w.vul&&w.n<=2500);
 if(QSCOPE==='lesson'&&SET.lesson&&LWORDS.has(SET.lesson))return LWORDS.get(SET.lesson).filter(w=>!w.vul);
 return W.filter(w=>w.day+1===SET.unit&&!w.vul)}
function makeQ(w,type,pool){const same=pool.filter(x=>x.p===w.p&&x.n!==w.n&&x.en!==w.en);const others=pickN(same.length>=3?same:W.filter(x=>x.p===w.p&&x.n!==w.n&&x.en!==w.en),3);
 if(type==='gender'){return{type,w,q:`Which article goes with <b>${esc(w.fr)}</b>?`,opts:['le','la'],ans:w.art==="l'"?(w.g==='f'?'la':'le'):w.art,note:`${label(w)} (${w.g==='f'?'feminine':'masculine'})`,gend:1}}
 if(type==='rev')return{type,w,q:`Which French word means <b>${esc(w.en)}</b>?`,opts:shuffle([w,...others]).map(label),ans:label(w)};
 if(type==='listen')return{type,w,q:'🔊 Listen and choose the meaning.',audio:label(w),opts:shuffle([w,...others]).map(x=>x.en),ans:w.en};
 if(type==='dict')return{type,w,q:'🔊 Dictation: listen and type the French word.',audio:label(w),typed:true,ans:w.fr};
 return{type:'mean',w,q:`What does <b class="${colClass(w)}">${esc(label(w))}</b> mean?`,opts:shuffle([w,...others]).map(x=>x.en),ans:w.en}}
function startQuiz(kind){const pool=qPool();if(pool.length<4){QZ={err:'Not enough words yet in this scope. Study some cards first or pick another scope.'};return}
 const ws=pickN(pool,10),types=kind==='mix'?['mean','rev','listen','dict','gender','mean']:[kind];const qs=[];
 ws.forEach((w,i)=>{let t=types[i%types.length];if(t==='gender'&&!(w.p==='nc'&&w.art&&(w.g==='m'||w.g==='f')))t='mean';if(t==='dict'&&w.fr.length<3)t='listen';qs.push(makeQ(w,t,pool))});
 QZ={qs,i:0,score:0,wrong:[]}}
VIEWS.quiz=()=>{const m=main();
 if(!QZ){m.innerHTML=`<div class="card"><h2>Quiz</h2><div class="mut">10 questions. Wrong words come back in your flashcards.</div><h3>Scope</h3>${[...(SET.lesson&&LESBY.has(SET.lesson)?[['lesson','Lesson '+lcode(LESBY.get(SET.lesson))]]:[]),['unit','Unit '+SET.unit],['started','Words I started'],['all','Top 2,500 words'],['mist','My mistakes']].map(s=>`<span class="chip ${QSCOPE===s[0]?'on':''}" data-sc="${s[0]}">${s[1]}</span>`).join('')}
  <h3>Type</h3><div class="grid">${[['mix','🎲 Mixed'],['mean','French → English'],['rev','English → French'],['listen','🔊 Listening'],['dict','✍️ Dictation'],['gender','♂♀ Gender']].map(t=>`<button data-k="${t[0]}" class="${t[0]==='mix'?'':'ghost'}">${t[1]}</button>`).join('')}</div></div>`;
  document.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{QSCOPE=b.dataset.sc;store.set('qscope',QSCOPE);VIEWS.quiz()});
  document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{startQuiz(b.dataset.k);VIEWS.quiz()});return}
 if(QZ.err){m.innerHTML=`<div class="card"><p>${esc(QZ.err)}</p><button id="bk">Back</button></div>`;$('#bk').onclick=()=>{QZ=null;VIEWS.quiz()};return}
 if(QZ.i>=QZ.qs.length){const pct=Math.round(QZ.score/QZ.qs.length*100);bump('q');
  m.innerHTML=`<div class="card" style="text-align:center"><h2>${pct>=80?'🎉':'💪'} ${QZ.score} / ${QZ.qs.length}</h2><p>${pct>=80?'Excellent!':pct>=60?'Good, keep going.':'Review these and try again.'}</p>${QZ.wrong.length?`<h3>Review</h3>${QZ.wrong.map(w=>`<div class="wl">${audioBtn(label(w))}<div class="a"><b class="${colClass(w)}">${esc(label(w))}</b> · ${esc(w.en)}</div></div>`).join('')}`:''}<div class="row" style="justify-content:center"><button id="rq">New quiz</button></div></div>`;
  QZ.wrong.forEach(w=>{const c=ensure(w.n);c.s=1;c.l++;c.r=0;c.i=0;c.d=today()});saveSrs();$('#rq').onclick=()=>{QZ=null;VIEWS.quiz()};return}
 const q=QZ.qs[QZ.i];
 m.innerHTML=`<div class="mut">Question ${QZ.i+1} / ${QZ.qs.length}</div><div class="bar"><i style="width:${QZ.i/QZ.qs.length*100}%"></i></div><div class="card" style="margin-top:10px"><h2>${q.q} ${q.audio?audioBtn(q.audio):''}</h2>
  ${q.typed?`<div class="row"><input id="ty" autocomplete="off" autocapitalize="off" placeholder="Type what you hear"><button id="ck">Check</button></div>`:q.opts.map((o,i)=>`<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}<div id="qfb"></div></div>`;
 if(q.audio)say(q.audio);
 const done=ok=>{if(ok)QZ.score++;else QZ.wrong.push(q.w);$('#qfb').innerHTML=`<div class="fb ${ok?'ok':'bad'}">${ok?'✔ Correct!':'✘ The answer: <b>'+esc(q.ans)+'</b>'}${q.note&&!ok?' · '+esc(q.note):''}</div><button id="nx" style="margin-top:8px;width:100%">Next</button>`;$('#nx').onclick=()=>{QZ.i++;VIEWS.quiz()}};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.o===q.ans)x.classList.add('ok')});const ok=b.dataset.o===q.ans;if(!ok)b.classList.add('no');done(ok)});
 if($('#ck')){$('#ck').onclick=()=>{const v=norm($('#ty').value);const ok=v===norm(q.ans);$('#ty').disabled=true;done(ok||(strip(v)===strip(q.ans)&&(QZ.note='accents')))};$('#ty').onkeydown=e=>{if(e.key==='Enter'&&!$('#ty').disabled)$('#ck').click()}}};
if(typeof gendOpts==='undefined'){}
/* ====== VERBS ====== */
let VSEL=null,VTRAIN=null;
function verbList(){return Object.keys(D.v).sort((a,b)=>{const A=byFr.get(a),B=byFr.get(b);return (A?A.n:0)-(B?B.n:0)||a.localeCompare(b)})}
VIEWS.verbs=()=>{const m=main(),vl=verbList();
 if(!VSEL)VSEL='aller';
 m.innerHTML=`<div class="card"><h2>Conjugation</h2><input id="vq" placeholder="Search a verb (${vl.length} verbs), e.g. prendre" value="${esc(VSEL)}" list="vlist"><datalist id="vlist">${vl.slice(0,900).map(v=>`<option value="${esc(v)}">`).join('')}</datalist>
 <div class="row" style="margin-top:8px"><button id="vt">🎯 Practise conjugation</button><button class="ghost" id="vtop">Top 12 verbs</button></div></div><div id="vbox"></div>`;
 const show=()=>{const l=norm($('#vq').value),v=D.v[l];if(!v){$('#vbox').innerHTML=`<div class="mut">Type an infinitive from the list.</div>`;return}VSEL=l;
  const rows=[0,1,2,3,4,5].map(i=>`<tr><td>${PRON[i]}</td>${['P','I','F','C','S'].map(t=>`<td>${esc(conjStr(l,t,i)||'-').replace(/^(que )?(je|tu|il|nous|vous|ils) /,'').replace(/^(que )?j'/,'')}</td>`).join('')}<td>${esc(conjStr(l,'PC',i)||'-').replace(/^(je|tu|il|nous|vous|ils) /,'').replace(/^j'/,'')}</td></tr>`).join('');
  $('#vbox').innerHTML=`<div class="card"><div class="row"><h2 class="grow vb" style="margin:0">${esc(l)}</h2>${audioBtn(l)}</div><div class="mut">${esc(enOf(l))} · aux: <b>${v.aux}</b> · participle: <b>${esc(v.K||'-')}</b> · gerund form: <b>${esc(v.G||'-')}</b></div>
  <div style="overflow-x:auto;margin-top:8px"><table class="t"><tr><th></th><th>Présent</th><th>Imparfait</th><th>Futur</th><th>Cond.</th><th>Subj.</th><th>Passé composé</th></tr>${rows}</table></div>
  <p class="mut" style="margin:8px 0 0">Impératif: ${esc(v.Y.map(x=>x).join(' · '))}${v.aux==='être'?' · passé composé with être: add -e / -s / -es to the participle':''}</p>
  <div class="row" style="margin-top:8px"><button class="ghost" id="sayall">🔊 Say the present tense</button></div></div>`;
  $('#sayall').onclick=()=>say([0,1,2,3,4,5].map(i=>conjStr(l,'P',i)).join('. '))};
 $('#vq').oninput=show;$('#vq').onchange=show;show();
 $('#vtop').onclick=()=>{const top=['être','avoir','aller','faire','pouvoir','vouloir','devoir','savoir','venir','prendre','voir','dire'];$('#vq').value=top[Math.floor(Math.random()*top.length)];show()};
 $('#vt').onclick=()=>{VTRAIN={tenses:['P','PC','F','I'],score:0,n:0,cur:null,pool:'top'};trainNext();};};
function trainNext(){const m=main();if(!VTRAIN)return;
 const pool=VTRAIN.pool==='top'?verbList().slice(0,120).filter(v=>D.v[v]):verbList();
 let tries=0,lem,tn,pi;do{lem=pool[Math.floor(Math.random()*pool.length)];tn=VTRAIN.tenses[Math.floor(Math.random()*VTRAIN.tenses.length)];pi=tn==='Y'?[1,3,4][Math.floor(Math.random()*3)]:Math.floor(Math.random()*6);tries++}while(!expected(lem,tn,pi)&&tries<50);
 VTRAIN.cur={lem,tn,pi};const pro=tn==='Y'?{1:'tu',3:'nous',4:'vous'}[pi]:PRON[pi];
 m.innerHTML=`<div class="row"><button class="ghost" id="tb">← Back</button><span class="mut grow" style="text-align:right">Score ${VTRAIN.score} / ${VTRAIN.n}</span></div><div class="card"><div class="mut">${Object.entries(TN).map(([k,v])=>`<span class="chip ${VTRAIN.tenses.includes(k)?'on':''}" data-tn="${k}">${v}</span>`).join('')}</div>
 <h2 style="margin-top:12px"><span class="vb">${esc(lem)}</span> <span class="mut">(${esc(enOf(lem))})</span></h2><p style="font-size:18px;margin:4px 0">${TN[tn]} · <b>${pro}</b>${tn==='S'?' (que ...)':''}</p>
 <input id="ta" autocomplete="off" autocapitalize="off" placeholder="${tn==='Y'?'Type the command':'Type the full phrase, e.g. '+(tn==='S'?'que je ...':'je ...')}"><div class="row" style="margin-top:8px"><button id="tc">Check</button><button class="ghost" id="ts">Show</button></div><div id="tfb"></div></div>`;
 $('#tb').onclick=()=>{VTRAIN=null;VIEWS.verbs()};
 document.querySelectorAll('[data-tn]').forEach(c=>c.onclick=()=>{const k=c.dataset.tn,i=VTRAIN.tenses.indexOf(k);if(i>=0){if(VTRAIN.tenses.length>1)VTRAIN.tenses.splice(i,1)}else VTRAIN.tenses.push(k);trainNext()});
 const fixIn=s=>{s=norm(s).replace(/^(que |qu')?elles /,'$1ils ').replace(/^(que |qu')?elle /,'$1il ').replace(/^(que |qu')?on /,'$1il ');return s.replace(/^que j /,"que j'").replace(/^qu'/,'que ')};
 const chk=()=>{const exp=expected(lem,tn,pi),u=fixIn($('#ta').value);const ok=exp.some(e=>norm(e).replace(/^qu'/,'que ')===u||(tn!=='Y'&&strip(e)===strip(u)&&false)||norm(e)===u);
  VTRAIN.n++;if(ok)VTRAIN.score++;$('#tfb').innerHTML=`<div class="fb ${ok?'ok':'bad'}">${ok?'✔ Correct!':'✘ Answer: <b>'+esc(exp[0])+'</b>'+(exp.length>1?' (also: '+esc(exp.slice(1).join(', '))+')':'')}</div><button id="tn" style="width:100%;margin-top:8px">Next</button>`;
  $('#tn').onclick=trainNext;$('#tc').disabled=true;$('#ta').disabled=true;say(exp[0])};
 $('#tc').onclick=chk;$('#ta').onkeydown=e=>{if(e.key==='Enter'){if($('#tn'))$('#tn').click();else chk()}};
 $('#ts').onclick=()=>{VTRAIN.n++;const exp=expected(lem,tn,pi);$('#tfb').innerHTML=`<div class="fb"><b>${esc(exp[0])}</b></div><button id="tn" style="width:100%;margin-top:8px">Next</button>`;$('#tn').onclick=trainNext;say(exp[0])};
 $('#ta').focus()}
