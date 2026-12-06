/* Eina! Hospitaal – knoppies, kieslyste, klank en die hooflus */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let hudT=0,toastT=0,saveT=0;
function toast(m){const t=$('toast');t.textContent=m;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,3200)}
function bad(m){toast('🚫 '+m);sfx('bad');return false}
function award(id){if(!PD||PD.troph[id])return;PD.troph[id]=Date.now();saveProf();const t=TROPH[id];setTimeout(()=>{toast('🏆 Nuwe trofee: '+t[0]+' '+t[1]);sfx('win')},400)}

/* ---------- klank, musiek en stem ---------- */
let ac=null;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
const SFX={cash:[[880,.06],[1320,.1]],build:[[160,.14]],bad:[[130,.2]],cure:[[523,.08],[659,.08],[784,.16]],angry:[[400,.1],[240,.22]],ding:[[1046,.07]],pop:[[720,.05]],win:[[523,.1],[659,.1],[784,.1],[1046,.3]],alarm:[[880,.15],[660,.15],[880,.15],[660,.15]],chime:[[784,.25],[622,.35]]};
function sfx(k){if(!SET.sound||!ac)return;try{let t=ac.currentTime;for(const[f,d]of SFX[k]){const o=ac.createOscillator(),g=ac.createGain();o.type=k=='bad'||k=='angry'||k=='alarm'?'square':k=='chime'?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(k=='chime'?.14:.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02);t+=d;}}catch(e){}}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const MUS={next:0,step:0,gain:null};
const CHORDS=[[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[2,5,9],[7,11,14]];
function note(m,t,d,type,vol){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=mtof(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(MUS.gain);o.start(t);o.stop(t+d+.05)}
const JB=(()=>{const C=72,D=74,E=76,F=77,G5=79,a=[[E,2],[E,2],[E,4],[E,2],[E,2],[E,4],[E,2],[G5,2],[C,3],[D,1],[E,8]];
 return [...a,[F,2],[F,2],[F,3],[F,1],[F,2],[E,2],[E,2],[E,1],[E,1],[E,2],[D,2],[D,2],[E,2],[D,4],[G5,4],...a,[F,2],[F,2],[F,2],[F,2],[F,2],[E,2],[E,2],[E,1],[E,1],[G5,2],[G5,2],[F,2],[D,2],[C,8]]})();
const JBB=[0,0,0,0,5,0,7,7,0,0,0,0,5,0,7,0];let jbI=0,jbLeft=0,noiseBuf=null;
function bell(t){try{if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);}
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=noiseBuf;f.type='highpass';f.frequency.value=6000;g.gain.value=.25;src.connect(f).connect(g).connect(MUS.gain);src.start(t);}catch(e){}}
function jingleStep(t,e8){const st=MUS.step;
 if(jbLeft<=0){const n=JB[jbI%JB.length];note(n[0],t,e8*n[1]*.95,'square',.07);note(n[0],t,e8*n[1]*.95,'triangle',.16);jbLeft=n[1];jbI++;}
 jbLeft--;const bar=(st/8|0)%16,root=48+JBB[bar];if(st%4==0)note(root,t,e8*3,'triangle',.45);if(st%4==2)for(const k of[4,7])note(root+12+k-(JBB[bar]==7&&k==4?1:0),t,e8*1.5,'sine',.1);
 if(st%2==0)bell(t);}
function musicTick(){
 if(!ac||!SET.music||!SET.sound||!running||paused)return;
 try{if(!MUS.gain){MUS.gain=ac.createGain();MUS.gain.gain.value=.05;MUS.gain.connect(ac.destination);}
  const e8=60/104/2;if(MUS.next<ac.currentTime)MUS.next=ac.currentTime+.05;
  while(MUS.next<ac.currentTime+.5){const st=MUS.step%64,ch=CHORDS[(st/8|0)%8],t=MUS.next;
   if(xmasOn()){jingleStep(t,e8*.85);MUS.next+=e8*.85;MUS.step++;continue;}
   if(st%4==0)note(48+ch[0],t,e8*3.5,'triangle',.5);
   if(st%8==0)for(const n of ch)note(60+n,t,e8*7,'sine',.12);
   if(st%2==0||R()<.35){const mel=[72,74,76,79,81,84],pref=ch.map(n=>72+n%12);note(R()<.6?pick(pref):pick(mel),t,e8*1.6,'triangle',.18);}
   MUS.next+=e8;MUS.step++;}}catch(e){}
}
setInterval(musicTick,150);
let voice=null,lastSpeak=0;
function pickVoice(){try{const vs=speechSynthesis.getVoices();voice=vs.find(v=>/^en-ZA/i.test(v.lang))||vs.find(v=>/^en-GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null;}catch(e){}}
try{speechSynthesis.onvoiceschanged=pickVoice;pickVoice();}catch(e){}
function speak(txt){
 if(!SET.voice||!SET.sound||!running)return;const n=performance.now();if(n-lastSpeak<6500)return;lastSpeak=n;sfx('chime');
 try{if(!voice)pickVoice();if(!voice)return;const u=new SpeechSynthesisUtterance(txt);u.voice=voice;u.lang=voice.lang;u.rate=.95;u.pitch=1.05;setTimeout(()=>{try{speechSynthesis.speak(u)}catch(e){}},600);}catch(e){}
}
function announce(key,txt,cool){if(!G)return;if(G.ann[key]!=null&&G.time-G.ann[key]<cool)return;G.ann[key]=G.time;speak(txt);}

/* ---------- wenke & tutoriaal ---------- */
function hint(){
 if(tool&&tool.k=='room')return tool.mv?'✋ Sleep die '+ROOMS[tool.t].n+' na sy nuwe plek en tik ✅ Skuif hier. ✖ sit dit terug.':'✋ Sleep die '+ROOMS[tool.t].n+' na die regte plek, draai die deur as nodig, en tik ✅ Bou.';
 if(tool&&tool.k=='item')return '✋ Sleep die '+ITEMS[tool.t].n+' na die regte plek en tik ✅ Sit neer. Tik ✖ as jy klaar is.';
 if(tool&&tool.k=='move')return "✋ Tik op 'n kamer om dit te skuif.";
 if(tool&&tool.k=='sloop')return "🧨 Tik op 'n kamer, ding of werker om dit te verwyder.";
 if(!hasItem('desk'))return "Kies 🛎️ Ontvangs en sit die toonbank in die gang neer.";
 if(!hs('recep'))return "Huur 'n 💁‍♀️ Ontvangsdame vir die toonbank.";
 if(!has('gp'))return "Bou 'n 🩺 Spreekkamer: die dokter vind uit wat skort.";
 if(!hs('doc'))return "Huur 'n 🧑‍⚕️ Dokter.";
 if(G.mice.length)return '🐭 Muise! Tik op hulle om hulle te vang (R50 elk).';
 if(G.gifts.length)return '🎁 Daar is \'n Kersgeskenk! Tik daarop om dit oop te maak.';
 if(G.vipA)return G.vipA.santa?'🎅 Kersvader kyk rond: hou die vloer skoon en die toue kort!':'🎩 Die VIP kyk rond: hou die vloer skoon, masjiene heel en toue kort!';
 const brk=G.rooms.find(r=>r.broken);if(brk&&!hs('handy'))return "💥 Die "+ROOMS[brk.type].n+" is stukkend. Huur 'n 🧑‍🔧 Instandhouer!";
 if(G.epi&&!hs('nurse'))return "🦠 Epidemie! Huur 'n 👩‍⚕️ verpleegster om pasiënte in te ent.";
 const lost=G.pats.find(p=>p.state=='lost'&&p.need!='desk');
 if(lost){const n=lost.need,rd=ROOMS[n];if(!G.avail.has(n))return has('nav')?'🧪 Pasiënte wag vir \'n '+rd.n+'. Sit \'n dokter in Navorsing.':"❓ Pasiënte het 'n "+rd.n+" nodig: bou eers 'n 🧪 Navorsingskamer.";return "❓ Pasiënte soek 'n "+rd.e+' '+rd.n+'!';}
 if((has('apt')||has('gips')||has('saal'))&&!hs('nurse'))return "Jy het 'n 👩‍⚕️ Verpleegster nodig vir die Apteek, Gipskamer en Saal.";
 const unh=G.staff.find(a=>a.ask);if(unh)return '💬 '+unh.name+' is ongelukkig. Tik op hom om \'n verhoging te gee.';
 if(G.staff.some(a=>a.e<30)&&!has('pers'))return "😩 Jou personeel is moeg. Bou 'n ☕ Personeelkamer.";
 if(G.litter.length>4&&!hs('handy'))return "Dis vuil! Huur 'n 🧑‍🔧 Instandhouer, of tik self op die rommel.";
 if(!hasItem('bench'))return "Sit 🪑 banke neer: pasiënte wat sit, word nie so gou kwaad nie.";
 if(!hasItem('toilet')&&G.time>40)return "Pasiënte moet toilet toe gaan! Sit 'n 🚽 toilet neer.";
 if(G.avail.has('klas')&&!has('klas')&&G.time>90)return "🎓 Bou 'n Klaskamer: personeel leer daar en word bevorder.";
 const g=G.L.g;return `Doel: genees ${g.cure} · reputasie ${g.rep}+`+(g.cash?` · R${fmt(g.cash)} in die bank`:'')+(G.L.days?` · voor dag ${G.L.days}`:'');
}
const TUT=[
 {t:"Welkom! Tik onder op 🛎️ Ontvangs.",el:()=>tbtn('item','desk'),ok:()=>tool&&tool.t=='desk'||hasItem('desk')},
 {t:"Sleep die toonbank in die gang en tik ✅ Sit neer.",el:()=>$('pOk'),ok:()=>hasItem('desk')},
 {t:"Tik ✖ om klaar te maak. Huur dan 'n 💁‍♀️ Ontvangsdame.",el:()=>tool?$('pNo'):tbtn('hire','recep'),ok:()=>hs('recep')},
 {t:"Kies nou die 🩺 Spreekkamer.",el:()=>tbtn('room','gp'),ok:()=>tool&&tool.t=='gp'||G.rooms.some(r=>r.type=='gp')},
 {t:"Sleep die kamer na 'n oop plek. Die deur moet na die gang wys. Tik ✅ Bou.",el:()=>$('pOk'),ok:()=>G.rooms.some(r=>r.type=='gp')},
 {t:"Huur 'n 🧑‍⚕️ Dokter vir die Spreekkamer.",el:()=>tbtn('hire','doc'),ok:()=>hs('doc')},
 {t:"Bou 'n 💊 Apteek: daar word die siektes genees.",el:()=>tool&&tool.t=='apt'?$('pOk'):tbtn('room','apt'),ok:()=>G.rooms.some(r=>r.type=='apt')},
 {t:"Huur 'n 👩‍⚕️ Verpleegster vir die Apteek.",el:()=>tbtn('hire','nurse'),ok:()=>hs('nurse')},
 {t:"Sit 'n paar 🪑 banke neer sodat pasiënte kan sit.",el:()=>tool&&tool.t=='bench'?$('pOk'):tbtn('item','bench'),ok:()=>hasItem('bench')},
 {t:"Baie goed! 🎉 Genees nou 6 pasiënte. Tik op 'n pasiënt om te sien wat makeer.",el:()=>null,ok:()=>G.cured>=1}
];
function tbtn(k,t){return document.querySelector(`.tb[data-k="${k}"][data-t="${t}"]`)}
function tutUpdate(){
 for(const e of document.querySelectorAll('.pulse'))e.classList.remove('pulse');
 const box=$('tut');if(!G.tut||!running){box.style.display='none';return;}
 while(G.tutI<TUT.length&&TUT[G.tutI].ok())G.tutI++;
 if(G.tutI>=TUT.length){G.tut=false;if(PD){PD.tutDone=true;saveProf();}box.style.display='none';return;}
 const s=TUT[G.tutI],el=s.el();box.style.display='flex';$('tutT').textContent=(G.tutI+1)+'/'+TUT.length+'  '+s.t;
 if(el){if(CFG.mini){const g=el.closest('.grp');if(g&&g.style.display=='none'){CAT=+g.dataset.g;buildBar();fit();}}el.classList.add('pulse');}
}

/* ---------- HUD ---------- */
function hud(){
 $('hMoney').textContent='💰 R'+fmt(G.money);$('hMoney').style.color=G.money<0?'#ff8a80':'';
 $('hDay').textContent='📅 Dag '+(Math.floor(G.time/DAY)+1)+(G.L.days?'/'+G.L.days:'');$('hDay').style.color=G.L.days&&G.L.days-G.day<=3?'#ff8a80':'';
 const se=SEASONS[seasonIdx()];$('hSea').textContent=se[0]+(CFG.mini?'':' '+se[1]);
 $('hCure').textContent='✅ '+G.cured+'/'+G.L.g.cure;
 $('repb').style.width=G.rep+'%';$('repb').style.background=G.rep>=G.L.g.rep?'#3cb371':'#ffc93c';
 const hr=$('hRes');if(G.resQ.length&&G.rooms.some(r=>r.type=='nav')){hr.style.display='';hr.textContent='🧪 '+ROOMS[G.resQ[0]].sn+' '+Math.floor(G.rp/RCOST*100)+'%';}else hr.style.display='none';
 const he=$('hEm');if(G.em){he.style.display='';he.textContent='🚨 '+AIL[G.em.ail].e+' '+G.em.done+'/'+G.em.need+' · '+Math.ceil(G.em.t)+'s';}
 else if(G.epi){he.style.display='';he.textContent='🦠 Epidemie · '+Math.ceil(G.epi.t)+'s';}
 else if(G.vipA){he.style.display='';he.textContent=G.vipA.santa?'🎅 Kersvader besoek':'🎩 VIP-besoek';}else he.style.display='none';
 $('hint').textContent=hint();placePanel();tutUpdate();
 for(const b of document.querySelectorAll('.tb[data-c]'))b.style.opacity=G.money<+b.dataset.c?.55:'';
}

/* ---------- gereedskapbalk ---------- */
function roomBtn(k,d){const on=G.avail.has(k),res=G.resQ.includes(k),nm=CFG.mini||innerWidth<1150?d.sn:d.n;
 if(!on&&!res)return`<button class="tb off"><b>🔒</b><span>${nm}</span><i style="color:#677">later</i></button>`;
 if(!on)return`<button class="tb off"><b>🧪</b><span>${nm}</span><i style="color:#3aa6c9">navorsing</i></button>`;
 return`<button class="tb" data-k="room" data-t="${k}" data-c="${d.c}"><b>${d.e}</b><span>${nm}</span><i>R${fmt(d.c)}</i></button>`}
function buildBar(){
 const rooms=Object.entries(ROOMS).map(([k,d])=>roomBtn(k,d)).join('');
 const items=Object.entries(ITEMS).filter(([k,d])=>!d.xmas||xmasOn()).map(([k,d])=>`<button class="tb" data-k="item" data-t="${k}" data-c="${d.c}"><b>${d.e}</b><span>${d.n}</span><i>R${fmt(d.c)}</i></button>`).join('');
 const staff=Object.entries(STAFF).map(([k,d])=>`<button class="tb hire" data-k="hire" data-t="${k}"><b>${d.e}</b><span>+ ${k=='recep'?'Ontvangster':d.n}</span><i>huur</i></button>`).join('');
 const tools=`<button class="tb tool" data-k="sloop"><b>🧨</b><span>Sloop</span><i style="color:#677">${easy?'vol terug':'half terug'}</i></button><button class="tb tool" data-k="move"><b>✋</b><span>Skuif kamer</span><i style="color:#677">gratis</i></button><button class="tb tool" data-k="undo"><b>↩️</b><span>Ontdoen</span><i style="color:#677">geld terug</i></button>`;
 if(CFG.mini){
  const gs=[rooms,items,staff,tools],tabs=[['🏗️','Kamers'],['🪑','Goed'],['👥','Span'],['🛠️','Ekstra']];
  $('bar').innerHTML=gs.map((g,i)=>`<div class="grp" data-g="${i}" style="display:${i==CAT?'grid':'none'}">${g}</div>`).join('')+
   `<div id="tabs">${tabs.map((t,i)=>`<button class="tab${i==CAT?' on':''}" data-g="${i}">${t[0]}<span>${t[1]}</span></button>`).join('')}</div>`;
  for(const b of $('bar').querySelectorAll('.tab'))b.onclick=()=>{const g=+b.dataset.g;CAT=CAT==g?-1:g;buildBar();fit();};
 }else{const ni=Object.values(ITEMS).filter(d=>!d.xmas||xmasOn()).length;$('bar').innerHTML=`<div class="brow" style="--n:${Object.keys(ROOMS).length}">${rooms}</div><div class="brow" style="--n:${ni+7}">${items}${staff}${tools}</div>`;}
 for(const b of $('bar').querySelectorAll('.tb[data-k]'))b.onclick=()=>barTap(b);
 markTool();
}
function markTool(){for(const x of $('bar').querySelectorAll('.tb'))x.classList.toggle('on',!!tool&&x.dataset.k==tool.k&&(x.dataset.t||'')==(tool.t||'')&&!tool.mv)}
function barTap(b){
 audio();const k=b.dataset.k,t=b.dataset.t;
 if(tool&&tool.mv){cancelMove();tool=null;pend=null;}
 if(k=='hire')return hireMenu(t);
 if(k=='undo'){selOff();return undo();}
 const same=tool&&tool.k==k&&tool.t==t;tool=same?null:{k,t};
 if(tool&&k=='room'){bigSel=!!ROOMS[t].big;pend=findSpot(t);}else if(tool&&k=='item')pend=findItemSpot(t);else pend=null;
 placePanel();markTool();
 if(tool&&k=='room')toast('Sleep die '+ROOMS[t].n+' rond en tik ✅ Bou');
 if(tool&&k=='sloop')toast("Tik op 'n kamer, ding of werker");
 if(tool&&k=='move')toast("Tik op die kamer wat jy wil skuif");
}
function findSpot(t){const cx=W>>1,cy=H>>1,c=[];for(let y=2;y<=H-3;y++)for(let x=2;x<=W-3;x++)if(canRoom(geom(t,x,y,doorDir,bigSel)))c.push({x,y,d:Math.abs(x-cx)+Math.abs(y-cy)});c.sort((a,b)=>a.d-b.d);return c[0]?{x:c[0].x,y:c[0].y}:{x:cx,y:cy}}
function itemSpots(t,x,y){return t=='desk'?[[x,y-1],[x,y+1]]:(t=='drink'||t=='toilet')?[[x,y+1]]:[]}
function itemOk(t,x,y){return freeFloor(x,y)&&x>=1&&y>=1&&x<=W-2&&G.money>=ITEMS[t].c&&itemSpots(t,x,y).every(s=>{const u=tl(s[0],s[1]);return u&&!u.wall&&!u.room&&!u.item&&s[1]<H-1})}
function findItemSpot(t,nx,ny){const cx=nx==null?(t=='desk'?EX:W>>1):nx,cy=ny==null?(t=='desk'?H-4:H>>1):ny,c=[];for(let y=1;y<=H-2;y++)for(let x=1;x<=W-2;x++)if(freeFloor(x,y)&&itemSpots(t,x,y).every(s=>freeFloor(s[0],s[1])))c.push({x,y,d:Math.abs(x-cx)+Math.abs(y-cy)+(x==cx&&y==cy?99:0)});c.sort((a,b)=>a.d-b.d);return c[0]?{x:c[0].x,y:c[0].y}:{x:cx,y:cy}}
function movePend(t){if(tool.k=='item'){pend.x=Math.max(1,Math.min(W-2,t.x-drag.ox));pend.y=Math.max(1,Math.min(H-2,t.y-drag.oy));}
 else{const r=geom(tool.t,0,0,doorDir,bigSel),lx=-r.x,hx=r.x+r.w-1,ly=-r.y,hy=r.y+r.h-1;pend.x=Math.max(1+lx,Math.min(W-2-hx,t.x-drag.ox));pend.y=Math.max(1+ly,Math.min(H-2-hy,t.y-drag.oy));}placePanel()}
function selOff(cancel){if(cancel&&tool&&tool.mv)cancelMove();tool=null;pend=null;markTool();placePanel()}
function placePanel(){
 const on=!!(tool&&(tool.k=='room'||tool.k=='item')&&pend&&running);$('place').style.display=on?'flex':'none';if(!on)return;
 const isR=tool.k=='room';let ok,txt;
 if(isR){const c=roomCost(tool.t,bigSel);ok=canRoom(geom(tool.t,pend.x,pend.y,doorDir,bigSel))&&(tool.mv||G.money>=c);txt=tool.mv?'✅ Skuif hier':'✅ Bou · R'+fmt(c);}
 else{ok=itemOk(tool.t,pend.x,pend.y);txt='✅ Sit neer · R'+fmt(ITEMS[tool.t].c);}
 $('pOk').textContent=txt;$('pOk').classList.toggle('no',!ok);$('pRot').style.display=isR?'':'none';
 const canBig=isR&&!ROOMS[tool.t].big&&!tool.mv;$('pBig').style.display=canBig?'':'none';$('pBig').textContent=bigSel?'📐 Groot ✓':'📐 Groot';$('pBig').classList.toggle('on',bigSel);
}
$('pOk').onclick=()=>{audio();if(!tool||!pend)return;
 if(tool.k=='room'){if(tool.mv){const r=placeRoom(tool.t,pend.x,pend.y,{free:1});if(r){finishMove(r);selOff();}}else if(placeRoom(tool.t,pend.x,pend.y))selOff();}
 else if(placeItem(tool.t,pend.x,pend.y)){pend=findItemSpot(tool.t,pend.x,pend.y);placePanel();}};
$('pRot').onclick=()=>{audio();doorDir=(doorDir+1)%4;placePanel()};
$('pBig').onclick=()=>{audio();bigSel=!bigSel;toast(bigSel?'📐 Groot kamer: 40% duurder, maar 30% vinniger':'Gewone grootte');placePanel()};
$('pNo').onclick=()=>{audio();selOff(true)};

/* ---------- invoer ---------- */
function evT(e){const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,py=(e.clientY-r.top)/r.height*H;return{px:px-.5,py:py-.5,x:Math.floor(px),y:Math.floor(py)}}
cv.addEventListener('pointermove',e=>{hover=evT(e);if(drag&&pend)movePend(hover)});
cv.addEventListener('pointerup',()=>{drag=null});cv.addEventListener('pointercancel',()=>{drag=null});
cv.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')hover=null});
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();audio();if(!running||!G||G.over)return;const t=evT(e);hover=t;
 if(tool){
  if(tool.k=='room'||tool.k=='item'){const isR=tool.k=='room';if(!pend)pend=isR?findSpot(tool.t):findItemSpot(tool.t);
   let inside;if(isR){const r=geom(tool.t,pend.x,pend.y,doorDir,bigSel);inside=t.x>=r.x&&t.x<r.x+r.w&&t.y>=r.y&&t.y<r.y+r.h;}else inside=t.x==pend.x&&t.y==pend.y;
   drag=inside?{ox:t.x-pend.x,oy:t.y-pend.y}:{ox:0,oy:0};if(!inside)movePend(t);try{cv.setPointerCapture(e.pointerId)}catch(_){}placePanel();return;}
  if(tool.k=='sloop'){demolish(t.x,t.y,t.px,t.py);return;}
  if(tool.k=='move'){const u=tl(t.x,t.y);if(u&&u.room&&!(u.room.bt>0))startMove(u.room);else bad("Tik op 'n kamer om dit te skuif");return;}
 }
 const gf=G.gifts.find(g=>Math.abs(g.x-t.px)<.8&&Math.abs(g.y-t.py)<.8);if(gf)return openGift(gf);
 const ms=G.mice.find(m=>Math.hypot(m.x-t.px,m.y-t.py)<.9);if(ms){if(ms.tg){ms.tg.mouse=null;ms.tg.state='idle';ms.tg.path=[];}return catchMouse(ms);}
 const l=G.litter.find(l=>Math.abs(l.x-t.px)<.7&&Math.abs(l.y-t.py)<.7);
 if(l){if(l.tg){l.tg.lit=null;l.tg.state='idle';l.tg.path=[];}G.litter.splice(G.litter.indexOf(l),1);fl(l.x,l.y,'✨','#fff');sfx('pop');return;}
 const s=G.staff.find(a=>Math.hypot(a.x-t.px,a.y-t.py)<.6);
 if(s)return staffPanel(s);
 const p=G.pats.find(p=>p.state!='emWait'&&Math.hypot(p.x-t.px,p.y-t.py)<.6);
 if(p){const a=AIL[p.ail],nd=p.mood?'🏠 huis toe':p.need=='desk'?'🛎️ Ontvangs':ROOMS[p.need].e+' '+ROOMS[p.need].n;let w='';
  if(!p.mood){if(p.state=='toToilet'||p.state=='toileting')w=' · eers toilet toe';else if(p.state=='inService'||p.state=='toService')w=' · word nou gehelp';
   else if(p.svc){const i=p.svc.q.indexOf(p);if(i>=0)w=' · nr '+(i+1)+' in die tou';if(!(p.svc.st&&p.svc.st.state=='work'))w+=" · wag vir 'n "+STAFF[p.svc.need].n.toLowerCase();}
   else if(p.state=='lost'||p.state=='toLost')w=' · daardie kamer bestaan nie!';
   w+=' · gesondheid '+Math.round(p.hp)+'%';if(p.inf>0&&!p.vac)w+=' · 🦠 besmet!';}
  toast((p.dx>=100?a.e+' '+a.n:'🤔 Nog onbekend')+' → '+nd+w);}
});
function setSpeed(s){speed=s;paused=false;$('b1').classList.toggle('on',s==1);$('b2').classList.toggle('on',s==3);$('bP').classList.remove('on')}
$('b1').onclick=()=>setSpeed(1);$('b2').onclick=()=>setSpeed(3);
$('bP').onclick=()=>{paused=!paused;$('bP').classList.toggle('on',paused)};
function sndIcon(){$('bS').textContent=SET.sound?'🔊':'🔇'}
$('bS').onclick=()=>{SET.sound=!SET.sound;store.set('eina-settings',SET);sndIcon();if(!SET.sound)try{speechSynthesis.cancel()}catch(e){}};
$('bM').onclick=()=>{if(tool&&tool.mv)selOff(true);saveGame();saveProf();menu()};
$('tutSkip').onclick=()=>{G.tut=false;if(PD){PD.tutDone=true;saveProf();}tutUpdate()};

/* ---------- personeel-vensters ---------- */
function roomLabel(r){const same=G.rooms.filter(x=>x.type==r.type);return ROOMS[r.type].e+' '+ROOMS[r.type].n+(same.length>1?' '+(same.indexOf(r)+1):'')}
function treats(t){return Object.entries(AIL).filter(([k,x])=>x.r==t&&G.L.ail.includes(k)).map(([k,x])=>x.e+' '+x.n).join(', ')}
function task(a){
 if(a.state=='rest'||a.state=='toRest')return '☕ Rus in die personeelkamer';
 if(a.state=='train'||a.state=='toTrain')return '🎓 Leer in die klaskamer';
 if(a.state=='vac'||a.state=='toVac')return '💉 Ent pasiënte in';
 if(a.state=='sweep'||a.state=='toLit')return '🧹 Vee die vloer';
 if((a.state=='fixing'||a.state=='toFix')&&a.fix)return '🔧 Maak die '+ROOMS[a.fix.type].n+' reg';
 if(a.job)return(a.state=='work'?'Werk in ':'Op pad na ')+(a.job.kind=='desk'?'🛎️ Ontvangs':roomLabel(a.job.owner));
 return '💤 Ledig, wag vir werk';
}
function setPin(a,r){
 a.pin=r;if(a.job&&a.job.owner!==r&&!busyIn(a.job))freeStaff(a.job);
 toast(r?'📌 '+a.name+' werk nou net in '+roomLabel(r):'🤖 '+a.name+' gaan weer self waar hy nodig is');
}
function closeOv(was){$('ov').style.display='none';running=was;}
function staffPanel(a){
 const d=STAFF[a.role],was=running,free=a.role=='recep'||a.role=='handy';
 const opts=free?[]:G.rooms.filter(r=>r.svc&&r.svc.need==a.role);
 const what=r=>r.type=='gp'?'vind siektes uit':r.type=='diag'?'ekstra toetse':r.type=='nav'?'navorsing':(treats(r.type)||'geen siektes in hierdie vlak');
 const need=4+a.sk*4,mood=a.hap>70?'😊 gelukkig':a.hap>40?'😐 orraait':'😟 ongelukkig',raise=Math.round(a.wage*.15/10)*10;
 const html=`<h1 style="font-size:32px">${a.e0} ${esc(a.name)}</h1><p>${d.n} · ${'⭐'.repeat(a.sk)}${a.sk<5?` <small>(${Math.floor(a.xp/need*100)}% na volgende ster)</small>`:''}<br>energie ${Math.round(a.e)}% · ${mood} · R${fmt(a.wage)}/week</p><p><b>Nou:</b> ${task(a)}</p>`+
  (a.ask?`<p style="background:#fff1ef;border-radius:12px;padding:8px">💬 "Ek werk so hard! Kan ek asseblief R${fmt(raise)} meer per week kry?"</p><div class="row"><button class="lv sel" id="rY">💰 Gee verhoging<small>+R${fmt(raise)}/week</small></button><button class="lv" id="rN">🙅 Nee<small>hy word ongelukkiger</small></button></div>`:'')+
  (free?'<p>Hierdie werker kies self waar om te werk.</p>':
  `<h2>Waar moet ${esc(a.name)} werk?</h2><div class="row"><button class="lv${a.pin?'':' sel'}" data-p="-1">🤖 Outomaties<small>gaan waar nodig</small></button>${opts.map((r,i)=>`<button class="lv${a.pin===r?' sel':''}" data-p="${i}">${roomLabel(r)}<small>${what(r)}<br>👥 ${r.svc.q.length} in die tou</small></button>`).join('')}</div>${opts.length?'':"<p>Bou eers 'n kamer waar 'n "+d.n.toLowerCase()+' kan werk.</p>'}`);
 show(html,[['Klaar',()=>closeOv(was)],['Afdank',()=>{fire(a);closeOv(was);}]]);
 for(const b of $('card').querySelectorAll('[data-p]'))b.onclick=()=>{const i=+b.dataset.p;setPin(a,i<0?null:opts[i]);closeOv(was);};
 if(a.ask){$('rY').onclick=()=>{a.wage+=raise;a.hap=95;a.ask=0;toast('😊 '+a.name+' is baie dankbaar!');sfx('cash');closeOv(was);};$('rN').onclick=()=>{a.hap=Math.max(1,a.hap-10);a.ask=0;toast('😕 '+a.name+' is teleurgesteld.');closeOv(was);};}
}
function hireMenu(role){
 const d=STAFF[role],f=easy?.5:1,c=[];
 for(let i=0;i<3;i++){const sk=1+(R()*(i==2?3:5)|0);let nm=d.names.filter(n=>!G.usedNames.has(n)&&!c.some(x=>x.name==n));nm=nm.length?pick(nm):pick(d.names)+' '+(i+2);
  c.push({name:nm,sk,wage:Math.round(d.p*(.6+sk*.2)*f/10)*10});}
 const was=running;
 show(`<h1 style="font-size:34px">${d.e} Huur 'n ${d.n}</h1><p>Kies wie jy wil hê. Meer ⭐ werk vinniger, maar kos meer per week. Werkers leer by en word later bevorder.</p><div class="row">${c.map((x,i)=>`<button class="lv" data-c="${i}">${esc(x.name)}<small>${'⭐'.repeat(x.sk)}<br>R${fmt(x.wage)} per week</small></button>`).join('')}</div>`,[['Kanselleer',()=>closeOv(was)]]);
 for(const b of $('card').querySelectorAll('[data-c]'))b.onclick=()=>{const x=c[+b.dataset.c];hire(role,x);toast(d.e+' '+x.name+' het begin werk!');sfx('cash');closeOv(was);};
}

/* ---------- skerms ---------- */
function show(html,btns){
 $('card').innerHTML=html+'<div class="row">'+btns.map((b,i)=>`<button class="big" data-i="${i}">${b[0]}</button>`).join('')+'</div>';
 $('ov').style.display='flex';running=false;placePanel();tutUpdate();
 for(const el of $('card').querySelectorAll('.big'))el.onclick=()=>{audio();btns[+el.dataset.i][1]();};
}
function start(){$('ov').style.display='none';running=true;setSpeed(1);fit();buildBar();placePanel();hud();}
function go(li){clearSave();newGame(li);start();toast('Vlak '+(li+1)+': '+LEVELS[li].n);announce('hallo','Welcome to Eina Hospital!',1);}
function continueGame(){const s=loadSave();if(!s)return menu();restore(s);start();toast('Welkom terug! Vlak '+(G.li+1)+', dag '+(G.day+1));}
function starsOf(i){return PD?(PD.prog[i+(easy?'m':'n')]||0):0}
function menu(){
 if(!PROFS.list.length)return newProfile();
 if(!PD)return profilePicker();
 const p=curProf(),sv=loadSave();
 const lv=LEVELS.map((L,i)=>{const st=starsOf(i),open=i==0||starsOf(i-1)>0;
  const tag=(L.xmas?'🎄':'')+(L.quake?'🌋':'')+(L.mice>1?'🐭':'')+(L.vip?'🎩':'')+(L.days?'⏰':'');return `<button class="lv sm${open?'':' lock'}" data-l="${i}">${open?'':'🔒 '}${i+1}. ${L.n}${tag?' '+tag:''}<small>${st?'★'.repeat(st)+'☆'.repeat(3-st):'genees '+L.g.cure}</small></button>`}).join('');
 $('card').innerHTML=`<h1>${CFG.title}</h1>
 <div class="row"><button class="chip" id="mProf">${p.av} ${esc(p.name)} · <u>wissel</u></button></div>
 ${sv?`<div class="row"><button class="big" id="mCont">▶ Gaan voort<small style="display:block;font-size:13px;font-weight:500">Vlak ${sv.li+1}: ${LEVELS[sv.li].n} · dag ${(sv.day||0)+1}</small></button></div>`:''}
 <div class="row"><button class="tg${easy?' on':''}" id="dE">😊 Maklik</button><button class="tg${easy?'':' on'}" id="dN">😤 Normaal</button></div>
 <h2>Kies 'n vlak</h2><div class="row lvs">${lv}</div>
 <div class="row"><button class="tg" id="mTro">🏆 Trofeë (${Object.keys(PD.troph).length}/${Object.keys(TROPH).length})</button><button class="tg" id="mHow">❓ Hoe speel</button><button class="tg${SET.music?' on':''}" id="mMus">🎵 Musiek</button><button class="tg${SET.voice?' on':''}" id="mVoi">🗣️ Stem</button><button class="tg${xmasOn()?' on':''}" id="mXm">🎄 Kersfees</button></div>`;
 $('ov').style.display='flex';running=false;placePanel();tutUpdate();
 $('mProf').onclick=profilePicker;if(sv)$('mCont').onclick=()=>{audio();continueGame()};
 $('dE').onclick=()=>{easy=true;menu()};$('dN').onclick=()=>{easy=false;menu()};
 $('mTro').onclick=trophies;$('mHow').onclick=howTo;
 $('mXm').onclick=()=>{audio();SET.xmas=!xmasOn();store.set('eina-settings',SET);if(G)G.dirty=true;buildBar();menu()};
 $('mMus').onclick=()=>{audio();SET.music=!SET.music;store.set('eina-settings',SET);menu()};
 $('mVoi').onclick=()=>{audio();SET.voice=!SET.voice;store.set('eina-settings',SET);if(SET.voice){const r0=running;running=true;lastSpeak=0;speak('Hello! I am the hospital announcer.');running=r0;}menu()};
 for(const b of $('card').querySelectorAll('.lv[data-l]'))b.onclick=()=>{audio();const li=+b.dataset.l;if(sv&&!confirmNew(li))return;go(li)};
}
let pendingNew=null;
function confirmNew(li){if(pendingNew===li){pendingNew=null;return true;}pendingNew=li;toast('Tik weer om \'n nuwe spel te begin. Jou gestoorde spel gaan dan verlore.');setTimeout(()=>{if(pendingNew===li)pendingNew=null},4000);return false}
function howTo(){
 show(`<h1 style="font-size:32px">❓ Hoe speel jy?</h1><ul class="how">
 <li>Sit 'n 🛎️ toonbank neer en huur 'n 💁‍♀️ ontvangsdame. Die 🧑‍⚕️ dokter in die 🩺 spreekkamer (en 🔬 diagnosekamer) vind uit wat skort.</li>
 <li>Elke siekte het sy eie kamer. Sommige kamers moet eers in die 🧪 Navorsingskamer uitgevind word. 📐 Groot kamers werk vinniger.</li>
 <li>Kies 'n kamer of ding, sleep dit na die regte plek en tik ✅. ✋ Skuif kamer skuif dit later gratis; ↩️ Ontdoen gee jou geld terug.</li>
 <li>Moeë personeel werk stadig: gee hulle 'n ☕ personeelkamer. Ongelukkige personeel 💬 wil 'n verhoging hê. In die 🎓 klaskamer leer hulle en word bevorder.</li>
 <li>Die 🧑‍🔧 instandhouer maak masjiene reg en vee die vloer. Sit 🚽 toilette, 🪑 banke en 🪴 plante neer.</li>
 <li>Tik op 'n dokter om hom aan 'n kamer vas te pen 📌. Die borreltjie by 'n pasiënt wys waarheen hy volgende gaan. Wag pasiënte te lank, word hulle te siek en word 🚑 oorgeplaas.</li>
 <li>🚨 Noodgevalle: genees hulle betyds vir 'n bonus. ❄️ In die winter kom griep: 🦠 besmette pasiënte gloei groen, en 👩‍⚕️ verpleegsters ent hulle in 💉.</li>
 <li>🎩 <b>VIP-besoeke</b>: hou die vloer skoon, masjiene heel en toue kort vir 'n bonus. 🌋 <b>Aardbewings</b> beskadig masjiene. 🐭 <b>Muise</b>: tik op hulle! ⏰ Sommige vlakke het 'n dag-limiet.</li>
 <li>🎄 <b>Kersfees</b>: sit Kersbome neer, tik op 🎁 geskenke, en wag vir Kersvader se besoek. Skakel dit aan of af in die kieslys.</li>
 <li>Die spel stoor homself. Elke speler het sy eie sterre en 🏆 trofeë.</li></ul>`,[['Terug',menu]]);
}
function trophies(){
 const h=Object.entries(TROPH).map(([k,t])=>{const got=PD.troph[k];return`<div class="tro${got?' got':''}"><b>${got?t[0]:'🔒'}</b><span>${t[1]}</span></div>`}).join('');
 const s=PD.stats;show(`<h1 style="font-size:32px">🏆 Trofeë</h1><div class="tros">${h}</div><p>Altesaam ${s.cured||0} pasiënte genees · ${s.fixed||0} masjiene reggemaak · ${s.ems||0} noodgevalle gered · ${s.vac||0} ingeënt</p>`,[['Terug',menu]]);
}
function profilePicker(){
 const ls=PROFS.list.map(p=>{const d=store.get(profKey(p.id),{prog:{}}),st=Object.values(d.prog||{}).reduce((a,b)=>a+b,0);return`<button class="lv prof" data-id="${p.id}"><b style="font-size:34px">${p.av}</b>${esc(p.name)}<small>★ ${st}</small></button>`}).join('');
 show(`<h1 style="font-size:34px">Wie speel?</h1><div class="row">${ls}<button class="lv prof" id="pNew"><b style="font-size:34px">➕</b>Nuwe speler<small>&nbsp;</small></button></div>`,PROFS.list.length?[['Verwyder \'n speler',delProfile]]:[]);
 for(const b of $('card').querySelectorAll('.prof[data-id]'))b.onclick=()=>{audio();PROFS.cur=+b.dataset.id;saveProfs();loadProf();menu()};
 $('pNew').onclick=newProfile;
}
function delProfile(){
 const ls=PROFS.list.map(p=>`<button class="lv prof" data-id="${p.id}"><b style="font-size:30px">${p.av}</b>${esc(p.name)}</button>`).join('');
 show(`<h1 style="font-size:30px">Verwyder watter speler?</h1><p>Sy sterre, trofeë en gestoorde spel gaan verlore. Tik twee keer om seker te maak.</p><div class="row">${ls}</div>`,[['Terug',profilePicker]]);
 let armed=null;for(const b of $('card').querySelectorAll('.prof[data-id]'))b.onclick=()=>{const id=+b.dataset.id;if(armed!==id){armed=id;b.classList.add('sel');b.querySelector('small')||b.insertAdjacentHTML('beforeend','<small>tik weer</small>');return;}
  PROFS.list=PROFS.list.filter(p=>p.id!==id);store.del(profKey(id));store.del(profKey(id)+'-save');if(PROFS.cur===id){PROFS.cur=PROFS.list[0]?PROFS.list[0].id:null;}saveProfs();loadProf();profilePicker();};
}
function newProfile(){
 let av=AVATARS[PROFS.list.length%AVATARS.length];
 show(`<h1 style="font-size:32px">Nuwe speler</h1><p>Wat is jou naam?</p><input id="pName" maxlength="14" autocomplete="off" placeholder="Naam"><p>Kies jou dier:</p><div class="row" id="avs">${AVATARS.map(a=>`<button class="av${a==av?' sel':''}" data-a="${a}">${a}</button>`).join('')}</div>`,
  [['✅ Begin',()=>{const n=$('pName').value.trim().slice(0,14);if(!n){$('pName').focus();return bad('Tik eers jou naam');}
   const id=Date.now();PROFS.list.push({id,name:n,av});PROFS.cur=id;saveProfs();PD={prog:{},stats:{},troph:{},tutDone:false};saveProf();menu();}]].concat(PROFS.list.length?[['Terug',profilePicker]]:[]));
 for(const b of $('card').querySelectorAll('.av'))b.onclick=()=>{av=b.dataset.a;for(const x of $('card').querySelectorAll('.av'))x.classList.toggle('sel',x===b)};
}
function results(win,st,why){
 const hs2=[...G.hist,{d:G.day+1,m:G.money,c:G.cured,r:G.rep,cd:G.curedDay}],n=hs2.length;
 const Wd=CFG.mini?300:520,Hd=CFG.mini?120:150,mn=Math.min(0,...hs2.map(h=>h.m)),mx=Math.max(1,...hs2.map(h=>h.m)),cdM=Math.max(1,...hs2.map(h=>h.cd));
 const X=i=>n<2?Wd/2:10+i*(Wd-20)/(n-1),Ym=v=>Hd-12-(v-mn)/(mx-mn)*(Hd-30),Yr=v=>Hd-12-v/100*(Hd-30);
 const bw=Math.max(3,(Wd-20)/n*.5);
 const bars=hs2.map((h,i)=>`<rect x="${X(i)-bw/2}" y="${Hd-12-h.cd/cdM*(Hd-40)}" width="${bw}" height="${h.cd/cdM*(Hd-40)}" fill="#ffd166" rx="2"/>`).join('');
 const line=(f,col)=>`<polyline fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" points="${hs2.map((h,i)=>X(i)+','+f(h)).join(' ')}"/>`;
 const best=hs2.reduce((a,b)=>b.cd>a.cd?b:a,hs2[0]);
 const svg=`<svg viewBox="0 0 ${Wd} ${Hd}" style="width:100%;max-width:${Wd}px;background:#fff;border-radius:12px">${bars}${line(h=>Ym(h.m),'#2a8a4a')}${line(h=>Yr(h.r),'#3a86ff')}<text x="10" y="14" font-size="11" fill="#2a8a4a" font-weight="700">💰 geld</text><text x="70" y="14" font-size="11" fill="#3a86ff" font-weight="700">⭐ reputasie</text><text x="150" y="14" font-size="11" fill="#c99a00" font-weight="700">▮ genees per dag</text></svg>`;
 const nx=G.li+1<LEVELS.length;
 const stats=`<p>✅ ${G.cured} genees · 😠 ${G.angry} kwaad weg · 🚑 ${G.st.trans} oorgeplaas<br>🚨 ${G.st.ems} noodgevalle gered · 🔧 ${G.st.fixed} reggemaak · 💉 ${G.st.vac} ingeënt · 💧 ${G.st.puddles} plasse${G.st.mice?' · 🐭 '+G.st.mice+' muise':''}${G.st.gifts?' · 🎁 '+G.st.gifts+' geskenke':''}${G.st.vipS?' · 🎩 VIP '+'⭐'.repeat(G.st.vipS):''}</p>`;
 const award2=best&&best.cd>0?`<p>🏅 <b>Beste dag:</b> dag ${best.d} met ${best.cd} pasiënte genees!</p>`:'';
 if(win)show(`<h1>Hospitaalheld!</h1><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div>${svg}${award2}${stats}<p>${st==3?'Byna niemand was kwaad nie. Uitstekend!':'Minder kwaad en oorgeplaaste pasiënte = meer sterre.'}</p>`,
   [nx?['Volgende vlak',()=>go(G.li+1)]:null,['Speel weer',()=>go(G.li)],['Kieslys',menu]].filter(Boolean));
 else if(why=='tyd')show(`<h1>⏰ Tyd is om!</h1>${svg}${stats}<p>Die doel moes voor dag ${G.L.days} bereik word. Probeer vinniger bou en meer personeel huur.</p>`,[['Probeer weer',()=>go(G.li)],['Kieslys',menu]]);
 else show(`<h1>Bankrot!</h1>${svg}${stats}<p>Die geld is op. Probeer minder personeel en bou eers die kamers wat jy regtig nodig het.</p>`,[['Probeer weer',()=>go(G.li)],['Kieslys',menu]]);
}
function fit(){
 const ah=innerHeight-$('hud').offsetHeight-$('bar').offsetHeight-16,aw=innerWidth-16;
 const s=Math.max(.2,Math.min(aw/(W*T),ah/(H*T))),w=Math.floor(W*T*s),h=Math.floor(H*T*s),dpr=Math.min(2,devicePixelRatio||1);
 cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);S=cv.width/(W*T);if(G)G.dirty=true;
}
addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!(tool&&tool.mv))saveGame();saveProf();}});
addEventListener('pagehide',()=>{if(!(tool&&tool.mv))saveGame();saveProf();});

/* ---------- begin ---------- */
sndIcon();newGame(0);buildBar();fit();menu();
let acc=0,last=performance.now();
function frame(now){
 const dt=Math.min(.25,(now-last)/1000);last=now;
 if(running&&!paused&&!G.over){acc+=dt*speed;while(acc>=TICK){tick(TICK);acc-=TICK;}}
 draw();hudT-=dt;if(hudT<=0){hudT=.2;hud();}
 saveT+=dt;if(saveT>6){saveT=0;if(running&&!G.over&&!(tool&&tool.mv))saveGame();}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
