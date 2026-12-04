/* Eina! Hospitaal – data en instellings (gedeel deur iPad en iPhone) */
const CFG=Object.assign({mini:false,key:'eina3',title:'Eina! Hospitaal'},window.EINA_CFG||{});
const T=48,TICK=0.05,DAY=15,RCOST=60;
const $=id=>document.getElementById(id);
const R=()=>Math.random();
const pick=a=>a[R()*a.length|0];
const EMO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')}

const ROOMS={
 gp:{n:'Spreekkamer',sn:'Spreek',e:'🩺',c:2500,s:'doc',t:4,col:'#d6ecff',fee:50},
 diag:{n:'Diagnosekamer',sn:'Diagnose',e:'🔬',c:3000,s:'doc',t:4,col:'#e6e1ff',fee:80,m:1},
 apt:{n:'Apteek',sn:'Apteek',e:'💊',c:2000,s:'nurse',t:3,col:'#e2f6d5'},
 lug:{n:'Lugkamer',sn:'Lug',e:'💨',c:4000,s:'doc',t:5,col:'#ffe9d2',m:1},
 kop:{n:'Kopkamer',sn:'Kop',e:'🛋️',c:3500,s:'doc',t:6,col:'#f1ddff'},
 gips:{n:'Gipskamer',sn:'Gips',e:'🩼',c:3500,s:'nurse',t:5,col:'#eceff1'},
 saal:{n:'Saal',sn:'Saal',e:'🛏️',c:5000,s:'nurse',t:9,col:'#e3f1fb',big:1,cap:2},
 pers:{n:'Personeelkamer',sn:'Personeel',e:'☕',c:1500,s:null,col:'#fff0c4'},
 nav:{n:'Navorsing',sn:'Navorsing',e:'🧪',c:4000,s:'doc',col:'#d3f3f0'},
 klas:{n:'Klaskamer',sn:'Klas',e:'🎓',c:3000,s:null,col:'#fdf0d5'}
};
const AIL={
 spikkel:{n:'Spikkelkoors',e:'🟣',r:'apt',fee:300,say:'Ek is vol pers kolle!'},
 verdwyn:{n:'Verdwynsiekte',e:'👻',r:'apt',fee:400,say:'Kan jy my nog sien?'},
 griep:{n:'Snotgriep',e:'🤧',r:'apt',fee:250,say:'Aaa-tsjoe! Ek is so verkoue!'},
 ballon:{n:'Ballonkop',e:'🎈',r:'lug',fee:500,say:"My kop voel so lig soos 'n ballon!"},
 hoender:{n:'Hoenderhoes',e:'🐔',r:'kop',fee:450,say:'Kloek-kloek! Ekskuus tog!'},
 draai:{n:'Draaikop',e:'💫',r:'kop',fee:450,say:'Alles draai en draai!'},
 slaap:{n:'Slaapsiekte',e:'😴',r:'saal',fee:700,say:'Ek kan nie my oë oophou nie... zzz'},
 rubber:{n:'Rubberbene',e:'🦵',r:'gips',fee:550,say:'My bene is soos jellie!'}
};
const STAFF={
 doc:{n:'Dokter',e:'🧑‍⚕️',p:700,names:['Dr. Botha','Dr. Nel','Dr. Mokoena','Dr. Pillay','Dr. Smit','Dr. Dlamini','Dr. van Wyk','Dr. Jacobs','Dr. Naidoo','Dr. Fourie','Dr. Khumalo','Dr. le Roux']},
 nurse:{n:'Verpleegster',e:'👩‍⚕️',p:500,names:['Suster Thandi','Suster Elsa','Suster Ayesha','Suster Marie','Suster Lindiwe','Suster Riana','Suster Nomsa','Suster Anel']},
 recep:{n:'Ontvangsdame',e:'💁‍♀️',p:350,names:['Tannie Sarie','Zanele','Monique','Tannie Bets','Precious','Chantel']},
 handy:{n:'Instandhouer',e:'🧑‍🔧',p:350,names:['Oom Piet','Sipho','Johan','Bongani','Kobus','Thabo']}
};
const ITEMS={
 desk:{n:'Ontvangs',e:'🛎️',c:500},
 bench:{n:'Bank',e:'🪑',c:100,walk:1},
 plant:{n:'Plant',e:'🪴',c:80},
 drink:{n:'Koeldrank',e:'🥤',c:600},
 toilet:{n:'Toilet',e:'🚽',c:300}
};
const EN_ROOM={gp:'Consulting Room',diag:'Diagnosis Room',apt:'Pharmacy',lug:'Air Room',kop:'Head Room',gips:'Plaster Room',saal:'Ward',pers:'Staff Room',nav:'Research Room',klas:'Classroom'};
const EN_STAFF={doc:'Doctor',nurse:'Nurse',recep:'Receptionist',handy:'Handyman'};
const JUNK=['🥫','📰','🍌','🧃'];
const SEASONS=[['☀️','Somer'],['🍂','Herfs'],['❄️','Winter'],['🌸','Lente']];

/* Vlakke. sz = kaartgrootte op die iPad, mh = hoogte op die iPhone (breedte altyd 9) */
const LV=[
 {n:'Eerste Dag',sz:[14,10],mh:12,ail:['spikkel','verdwyn'],start:['gp','apt','pers'],res:[],money:14000,em:null,g:[6,45,0],tut:1},
 {n:'Klein Kliniek',sz:[16,11],mh:13,ail:['spikkel','verdwyn','ballon'],start:['gp','apt','lug','pers','nav'],res:['diag'],money:16000,em:[170,260],g:[10,50,0]},
 {n:'Ballonfees',sz:[18,11],mh:13,ail:['spikkel','ballon','verdwyn','hoender'],start:['gp','diag','apt','lug','pers','nav'],res:['kop'],money:18000,em:[150,240],g:[14,50,12000]},
 {n:'Stadshospitaal',sz:[18,12],mh:14,ail:['spikkel','ballon','verdwyn','hoender','draai'],start:['gp','diag','apt','lug','kop','pers','nav'],res:['klas'],money:20000,em:[140,220],g:[18,55,15000]},
 {n:'Wintergriep',sz:[20,12],mh:14,ail:['spikkel','verdwyn','griep','hoender','draai'],start:['gp','diag','apt','kop','pers','nav','klas'],res:[],money:20000,em:[150,240],g:[20,55,15000],winter:1,epi:1},
 {n:'Slaperige Stad',sz:[20,12],mh:14,ail:['spikkel','verdwyn','hoender','draai','slaap'],start:['gp','diag','apt','kop','pers','nav','klas'],res:['saal'],money:22000,em:[140,230],g:[22,55,18000]},
 {n:'Rubberbene',sz:[20,13],mh:15,ail:['spikkel','ballon','slaap','rubber','draai'],start:['gp','diag','apt','pers','nav','klas','saal'],res:['gips','lug','kop'],money:24000,em:[130,220],g:[24,58,20000]},
 {n:'Noodgevalle',sz:[20,13],mh:15,ail:['spikkel','verdwyn','ballon','hoender','rubber'],start:['gp','diag','apt','lug','kop','gips','pers','nav','klas'],res:[],money:24000,em:[80,130],g:[26,58,20000]},
 {n:'Epidemie',sz:[22,13],mh:15,ail:['spikkel','griep','ballon','draai','slaap'],start:['gp','diag','apt','lug','kop','pers','nav','klas'],res:['saal'],money:26000,em:[140,220],g:[30,60,22000],winter:1,epi:2},
 {n:'Bergdorp',sz:[14,11],mh:12,ail:['spikkel','verdwyn','hoender','griep'],start:['gp','apt','kop','pers'],res:['diag','nav'],money:12000,em:[160,250],g:[18,60,14000]},
 {n:'Megahospitaal',sz:[22,13],mh:15,ail:Object.keys(AIL),start:['gp','diag','apt','pers','nav','klas'],res:['lug','kop','gips','saal'],money:30000,em:[110,180],g:[40,62,30000],epi:1},
 {n:'Kampioen',sz:[22,13],mh:15,ail:Object.keys(AIL),start:['gp','diag','apt','lug','kop','gips','saal','pers','nav','klas'],res:[],money:28000,em:[70,120],g:[50,70,40000],winter:1,epi:2}
];
const LEVELS=LV.map(L=>{const k=CFG.mini?.7:1;return Object.assign({},L,{
 W:CFG.mini?9:L.sz[0],H:CFG.mini?L.mh:L.sz[1],
 g:{cure:Math.max(4,Math.round(L.g[0]*k)),rep:L.g[1],cash:Math.round(L.g[2]*k/1000)*1000}})});

const TROPH={
 eerste:['🩹','Eerste pasiënt genees'],honderd:['💯','100 pasiënte genees'],vyfhonderd:['🏥','500 pasiënte genees'],
 sterre:['⭐','3 sterre op \'n vlak'],loodgieter:['🚽','Vlak gewen sonder een plas'],skoon:['✨','Vlak gewen met \'n skoon vloer'],
 tegnikus:['🔧','10 masjiene reggemaak'],redder:['🚑','5 noodgevalle gered'],inenter:['💉','20 pasiënte ingeënt'],
 navorser:['🧪','Al die navorsing in \'n vlak klaar'],span:['👥','10 personeel tegelyk'],ryk:['💰','R50 000 in die bank'],
 bevorder:['🎓','\'n Werker tot 5 sterre bevorder'],kampioen:['🏆','Al 12 vlakke gewen']
};
const SAYS={
 wait:['Ek wag al vir ewig!','Hoe lank nog?','Is die dokter met vakansie?','Ag nee, nog \'n tou!'],
 bench:['Hierdie bank is lekker!','Ahh, lekker sit.','Mooi sitplek!'],
 dirty:['Sies, dis vuil hier!','Wie mors so?','Iemand moet hier vee!'],
 toilet:['Waar is die toilet?!','Ek moet nóú gaan!','Toilet asseblief!'],
 plant:['Mooi plante!','Dis gesellig hier.'],
 cold:['Brrr, koud!','My tone vries!'],
 sick:['Ek voel glad nie lekker nie...','Help my asseblief!'],
 happy:['Ek voel soos \'n nuwe mens!','Baie dankie, dokter!','Wonderlik!']
};
const AVATARS=['🦁','🐘','🦒','🦓','🐧','🦊','🐢','🦄','🐬','🐝'];

/* ---------- berging ---------- */
const store={
 get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}
};
let PROFS=store.get(CFG.key+'-profiles',{list:[],cur:null});
let SET=store.get('eina-settings',{music:true,voice:true,sound:true});
let PD=null; // huidige speler se data
function profKey(id){return CFG.key+'-p'+id}
function loadProf(){const id=PROFS.cur;PD=id==null?null:store.get(profKey(id),null);if(PD)PD=Object.assign({prog:{},stats:{},troph:{},tutDone:false},PD);}
function saveProf(){if(PROFS.cur!=null&&PD)store.set(profKey(PROFS.cur),PD)}
function saveProfs(){store.set(CFG.key+'-profiles',PROFS)}
function curProf(){return PROFS.list.find(p=>p.id===PROFS.cur)}
loadProf();
