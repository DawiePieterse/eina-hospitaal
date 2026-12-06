/* Eina! Hospitaal – wêreld, bou, mense en die simulasie */
let W=22,H=13,EX=11,MAXP=24;
let G=null,tool=null,pend=null,drag=null,doorDir=0,bigSel=false,hover=null,speed=1,paused=false,running=false,easy=true,S=1,CAT=0;

function newGame(li){
 const L=LEVELS[li];W=L.W;H=L.H;EX=W>>1;MAXP=CFG.mini?Math.round(H*0.9):Math.round(W*H/12);
 const tiles=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)tiles.push({wall:x==0||y==0||x==W-1||(y==H-1&&x!=EX),room:null,item:null});
 G={li,L,tiles,parts:[],dirty:true,rooms:[],items:[],pats:[],staff:[],litter:[],floats:[],money:L.money,time:0,cured:0,angry:0,rep:50,spawnT:4,week:0,nid:1,over:false,secT:0,
  avail:new Set(L.start),resQ:[...L.res],rp:0,em:null,emT:L.em?L.em[0]+R()*30:1e9,usedNames:new Set(),
  st:{puddles:0,fixed:0,vac:0,ems:0,trans:0,maxLit:0,mice:0,gifts:0,vipS:0},vipLeft:L.vip||0,vipT:55+R()*40,vipA:null,qT:L.quake?110+R()*60:1e9,shake:0,mice:[],gifts:[],giftT:25,hist:[],day:0,curedDay:0,undo:[],epiLeft:L.epi||0,epi:null,
  sOff:L.winter?8:0,season:-1,ann:{},tut:!!(L.tut&&PD&&!PD.tutDone),tutI:0};
 G.season=seasonIdx();
 tool=null;pend=null;drag=null;bigSel=false;
}
const seasonIdx=()=>Math.floor((Math.floor(G.time/DAY)+G.sOff)/5)%4;
const tl=(x,y)=>(x<0||y<0||x>=W||y>=H)?null:G.tiles[y*W+x];
function walk(x,y){const t=tl(x,y);return !!t&&!t.wall&&(!t.item||!!ITEMS[t.item.type].walk)}
function step(ax,ay,bx,by){
 if(!walk(bx,by))return false;
 const ra=tl(ax,ay).room,rb=tl(bx,by).room;
 if(ra===rb)return true;
 if(ra&&!rb)return ax==ra.dt[0]&&ay==ra.dt[1]&&bx==ra.out[0]&&by==ra.out[1];
 if(rb&&!ra)return bx==rb.dt[0]&&by==rb.dt[1]&&ax==rb.out[0]&&ay==rb.out[1];
 return false;
}
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
function bfs(sx,sy,tx,ty){
 const prev=new Int16Array(W*H).fill(-1),s=sy*W+sx;if(s<0||s>=W*H)return null;prev[s]=s;const q=[s];
 for(let i=0;i<q.length;i++){
  const c=q[i],cx=c%W,cy=(c/W)|0;
  if(cx==tx&&cy==ty){const p=[];let k=c;while(k!==s){p.push([k%W,(k/W)|0]);k=prev[k];}return p.reverse();}
  for(const[dx,dy]of D4){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(prev[n]!==-1||!step(cx,cy,nx,ny))continue;prev[n]=c;q.push(n);}
 }
 return null;
}
function pathTo(a,x,y){const p=bfs(Math.round(a.x),Math.round(a.y),x,y);a.path=p||[];return !!p}
function connected(){
 const seen=new Uint8Array(W*H),s=(H-1)*W+EX;seen[s]=1;const q=[s];
 for(let i=0;i<q.length;i++){const c=q[i],cx=c%W,cy=(c/W)|0;
  for(const[dx,dy]of D4){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(seen[n]||!step(cx,cy,nx,ny))continue;seen[n]=1;q.push(n);}}
 const ok=p=>!!seen[p[1]*W+p[0]];
 for(const r of G.rooms){if(!ok(r.ss))return false;for(const p of r.pss)if(!ok(p))return false;}
 for(const it of G.items){if(it.ss&&!ok(it.ss))return false;if(it.ps&&!ok(it.ps))return false;}
 return true;
}
function freeFloor(x,y){const t=tl(x,y);return !!t&&!t.wall&&!t.room&&!t.item&&y<H-1&&!G.rooms.some(r=>r.out[0]==x&&r.out[1]==y)&&!G.items.some(i=>(i.ps&&i.ps[0]==x&&i.ps[1]==y)||(i.ss&&i.ss[0]==x&&i.ss[1]==y))}
function randNear(x,y,r){const c=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(freeFloor(x+i,y+j))c.push([x+i,y+j]);return c.length?c[R()*c.length|0]:null}
const has=t=>G.rooms.some(r=>r.type==t&&!(r.bt>0));
const hasItem=t=>G.items.some(i=>i.type==t);
const hs=r=>G.staff.some(a=>a.role==r);

/* ---------- bou ---------- */
function dims(type,big){return(ROOMS[type].big||big)?[4,3]:[3,3]}
function roomCost(type,big){return Math.round(ROOMS[type].c*(big&&!ROOMS[type].big?1.4:1))}
function geom(type,cx,cy,d,big){
 const[w,h]=dims(type,big),rw=d%2?h:w,rh=d%2?w:h,x=cx-((rw-1)>>1),y=cy-((rh-1)>>1),mx=x+((rw-1)>>1),my=y+((rh-1)>>1);
 let dt,out,ss;
 if(d==0){dt=[mx,y+rh-1];out=[mx,y+rh];ss=[mx,y];}
 else if(d==1){dt=[x+rw-1,my];out=[x+rw,my];ss=[x,my];}
 else if(d==2){dt=[mx,y];out=[mx,y-1];ss=[mx,y+rh-1];}
 else{dt=[x,my];out=[x-1,my];ss=[x+rw-1,my];}
 const fx=x+(rw-1)/2,fy=y+(rh-1)/2,c=[];
 for(let j=0;j<rh;j++)for(let i=0;i<rw;i++){const X=x+i,Y=y+j;if((X==dt[0]&&Y==dt[1])||(X==ss[0]&&Y==ss[1]))continue;c.push([X,Y,Math.hypot(X-fx,Y-fy)+((i==0||j==0||i==rw-1||j==rh-1)?.6:0)]);}
 c.sort((a,b)=>a[2]-b[2]);const pss=c.slice(0,ROOMS[type].cap||1).map(a=>[a[0],a[1]]);
 return{type,cx,cy,x,y,w:rw,h:rh,d,big:!!(ROOMS[type].big||big),dt,out,ss,ps:pss[0],pss,wear:0,broken:false,bt:0};
}
function eachTile(r,f){for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++)f(tl(r.x+i,r.y+j))}
function canRoom(r){
 for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++){const x=r.x+i,y=r.y+j;if(x<1||y<1||x>W-2||y>H-2)return false;const t=tl(x,y);if(t.wall||t.room||t.item)return false;if(G.items.some(i=>(i.ps&&i.ps[0]==x&&i.ps[1]==y)||(i.ss&&i.ss[0]==x&&i.ss[1]==y)))return false;}
 const o=tl(r.out[0],r.out[1]);return !!o&&!o.wall&&!o.room&&!(o.item&&!ITEMS[o.item.type].walk);
}
function clearLitter(test){G.litter=G.litter.filter(l=>{if(test(l)){if(l.tg){l.tg.lit=null;l.tg.state='idle';l.tg.path=[];}return false}return true})}
function addRoom(r){
 if(!canRoom(r))return false;
 eachTile(r,t=>t.room=r);G.rooms.push(r);
 if(!connected()){eachTile(r,t=>t.room=null);G.rooms.pop();return false;}
 const d=ROOMS[r.type];r.id=G.nid++;G.dirty=true;r.svc=d.s?mkSvc('room',d.s,d.t||0,r,d.cap||1):null;
 clearLitter(l=>l.x>=r.x&&l.x<r.x+r.w&&l.y>=r.y&&l.y<r.y+r.h);
 return true;
}
function placeRoom(type,cx,cy,opt){
 opt=opt||{};const d=ROOMS[type],cost=opt.free?0:roomCost(type,bigSel);
 if(!G.avail.has(type))return bad(d.n+' moet eers nagevors word');
 if(G.money<cost)return bad('Te min geld vir '+d.n+'!');
 const r=geom(type,cx,cy,doorDir,bigSel);
 if(!canRoom(r))return bad('Kan nie hier bou nie');
 if(!addRoom(r))return bad('Dit maak die gang toe!');
 G.money-=cost;if(!opt.noanim)r.bt=1.4;
 if(cost){fl(cx,cy,'-R'+fmt(cost),'#e8463a');G.undo.push({k:'room',ref:r,cost});if(G.undo.length>6)G.undo.shift();}
 sfx('build');return r;
}
function addItem(type,x,y){
 const t=tl(x,y);if(!freeFloor(x,y)||x<1||y<1||x>W-2)return null;
 const it={type,x,y,id:G.nid++};
 if(type=='desk'){it.ps=[x,y+1];it.ss=[x,y-1];}
 if(type=='drink'||type=='toilet')it.ps=[x,y+1];
 for(const s of [it.ps,it.ss])if(s){const u=tl(s[0],s[1]);if(!u||u.wall||u.room||u.item||s[1]>=H-1)return null;}
 t.item=it;G.items.push(it);
 if(!connected()){t.item=null;G.items.pop();return null;}
 if(type=='desk')it.svc=mkSvc('desk','recep',2,it,1);
 clearLitter(l=>l.x==x&&l.y==y);return it;
}
function placeItem(type,x,y){
 const d=ITEMS[type];if(G.money<d.c)return bad('Te min geld!');
 const it=addItem(type,x,y);if(!it)return bad('Kan nie hier sit nie');
 G.money-=d.c;fl(x,y,'-R'+fmt(d.c),'#e8463a');sfx('build');
 G.undo.push({k:'item',ref:it,cost:d.c});if(G.undo.length>6)G.undo.shift();return it;
}
const busyIn=s=>!!s&&s.cs.some(p=>p.state=='inService');
function removeRoom(r,refund){
 if(r.svc&&busyIn(r.svc))return bad('Daar is iemand binne!');
 for(const a of G.staff){if(a.pin===r)a.pin=null;if(a.restRoom===r||a.trainRoom===r){a.restRoom=a.trainRoom=null;a.state='idle';a.path=[];}if(a.fix===r){a.fix=null;a.state='idle';a.path=[];}}
 if(r.svc)removeSvc(r.svc);eachTile(r,u=>u.room=null);G.rooms.splice(G.rooms.indexOf(r),1);G.dirty=true;
 for(const a of G.staff)if(Math.round(a.x)>=r.x&&Math.round(a.x)<r.x+r.w&&Math.round(a.y)>=r.y&&Math.round(a.y)<r.y+r.h&&a.state!='toJob')a.path=[];
 if(refund){G.money+=refund;fl(r.cx,r.cy,'+R'+fmt(refund),'#2a8a4a');}sfx('pop');return true;
}
function removeItem(it,refund){
 if(it.svc){if(busyIn(it.svc))return bad('Wag, iemand word gehelp!');removeSvc(it.svc);}
 if(it.by){it.by.bench=null;it.by=null;}
 for(const p of G.pats)if(p.goal===it){p.goal=null;backToWait(p);}
 tl(it.x,it.y).item=null;G.items.splice(G.items.indexOf(it),1);
 if(refund){G.money+=refund;fl(it.x,it.y,'+R'+fmt(refund),'#2a8a4a');}sfx('pop');return true;
}
function demolish(x,y,px,py){
 const s=G.staff.find(a=>Math.hypot(a.x-px,a.y-py)<.6);if(s)return fire(s);
 const t=tl(x,y);if(!t)return;const back=easy?1:.5;
 if(t.room)return removeRoom(t.room,Math.round(roomCost(t.room.type,t.room.big)*back));
 if(t.item)return removeItem(t.item,Math.round(ITEMS[t.item.type].c*back));
}
function undo(){
 while(G.undo.length){const u=G.undo.pop();
  if(u.k=='room'&&G.rooms.includes(u.ref)){if(removeRoom(u.ref,u.cost))toast('↩️ '+ROOMS[u.ref.type].n+' ontdoen, geld terug');else G.undo.push(u);return;}
  if(u.k=='item'&&G.items.includes(u.ref)){if(removeItem(u.ref,u.cost))toast('↩️ '+ITEMS[u.ref.type].n+' ontdoen, geld terug');else G.undo.push(u);return;}}
 bad('Niks om te ontdoen nie');
}
function startMove(r){
 if(r.svc&&busyIn(r.svc))return bad('Wag, iemand word binne gehelp');
 const mv={type:r.type,big:r.big,d:r.d,cx:r.cx,cy:r.cy,wear:r.wear,broken:r.broken,pins:G.staff.filter(a=>a.pin===r)};
 removeRoom(r,0);tool={k:'room',t:r.type,mv};doorDir=mv.d;bigSel=mv.big;pend={x:mv.cx,y:mv.cy};
 toast('✋ Sleep die '+ROOMS[r.type].n+' na sy nuwe plek en tik ✅');placePanel();
}
function finishMove(nr){const mv=tool.mv;nr.wear=mv.wear;nr.broken=mv.broken;for(const a of mv.pins)if(G.staff.includes(a))a.pin=nr;}
function cancelMove(){
 const mv=tool&&tool.mv;if(!mv)return;doorDir=mv.d;bigSel=mv.big;
 const r=placeRoom(mv.type,mv.cx,mv.cy,{free:1,noanim:1});if(r)finishMove(r);else{G.money+=roomCost(mv.type,mv.big);toast('Kamer kon nie terug nie, geld terugbetaal');}
}

/* ---------- dienste & mense ---------- */
function mkSvc(kind,need,t,owner,cap){return{kind,need,t,owner,cap,q:[],cs:[],st:null,idle:0,dead:0,noT:0}}
function allSvc(){const a=[];for(const i of G.items)if(i.svc)a.push(i.svc);for(const r of G.rooms)if(r.svc&&r.type!='nav')a.push(r.svc);for(const r of G.rooms)if(r.type=='nav')a.push(r.svc);return a}
function freeStaff(s){if(!s.st)return;const a=s.st;a.job=null;a.state='idle';a.wT=0;a.path=[];s.st=null;s.idle=0}
function removeSvc(s){
 const ps=[...s.q,...s.cs];s.q=[];s.cs=[];freeStaff(s);s.dead=1;
 for(const p of ps){p.svc=null;if(p.state!='toExit')seek(p);}
}
const spd=a=>(.6+a.sk*.15)*(a.e<25?.5:1);
const availSt=a=>(a.state=='idle'||a.state=='train')&&(a.e>=30||!has('pers'));
function mkLook(role){const old=!role&&R()<.2,kid=!role&&!old&&R()<.22;return{skin:pick(SKIN),hair:old?'#dcdcdc':pick(HAIR),hs:old?3:R()*3|0,shirt:pick(SHIRT),pants:pick(PANTS),kid,old,role:role||null,glasses:old||R()<.12}}
const SKIN=['#f6d2b8','#eab68f','#d39a6c','#a8704a','#7d4b2c','#5b3820'];
const HAIR=['#2b1d14','#4a3020','#7a4b24','#c8923e','#e6c77f','#151515','#8b2f1f'];
const SHIRT=['#e8463a','#3a86ff','#ffb703','#8ecae6','#6a4c93','#2a9d8f','#f28482','#90be6d','#577590','#ff8fab'];
const PANTS=['#264653','#3d405b','#6c584c','#1d3557','#495057','#5e548e'];
function hire(role,x){
 G.usedNames.add(x.name);
 const a={look:x.look||mkLook(role),role,name:x.name,sk:x.sk,wage:x.wage,x:EX,y:H-1,path:[],spd:2.8,state:'idle',job:null,t:0,wT:0,e:x.e==null?100:x.e,hap:x.hap==null?100:x.hap,xp:x.xp||0,ask:0,
  e0:STAFF[role].e,id:G.nid++,lit:null,fix:null,restRoom:null,trainRoom:null,vacT:null,dir:'d'};
 G.staff.push(a);if(G.staff.length>=10)award('span');return a;
}
function fire(a){if(a.job)a.job.st=null;if(a.lit)a.lit.tg=null;if(a.fix)a.fix.fixer=null;if(a.vacT)a.vacT.vtg=null;G.staff.splice(G.staff.indexOf(a),1);G.usedNames.delete(a.name);fl(a.x,a.y,'Totsiens!','#fff');sfx('pop')}
function gainXp(a,n){
 if(a.sk>=5)return;a.xp+=n;
 if(a.xp>=4+a.sk*4){a.xp=0;a.sk++;a.wage=Math.round(a.wage*1.12/10)*10;a.hap=Math.min(100,a.hap+20);
  toast('⭐ '+a.name+' is bevorder tot '+a.sk+' sterre!');sfx('win');fl(a.x,a.y,'⭐ Bevorder!','#ffd166');if(a.sk>=5)award('bevorder');}
}
function newPat(ail){
 const p={x:EX,y:H-1,path:[],spd:ail=='rubber'||ail=='slaap'?1.5:2.2,state:'new',ail,pat:100,hp:100,svc:null,need:'desk',bench:null,t:0,ph:R()*6,id:G.nid++,mood:0,dx:0,bl:R()*40,goal:null,em:false,inf:0,vac:false,say:null,dir:'u',slot:0};
 p.look=mkLook();p.look.ail=ail;if(xmasOn()&&R()<.5)p.look.santa=1;G.pats.push(p);return p;
}
function spawn(){
 const L=G.L;let pool=L.ail;
 if(seasonIdx()==2&&L.ail.includes('griep'))pool=[...L.ail,'griep','griep'];
 const p=newPat(pick(pool));
 if(G.epi&&R()<.4&&p.ail!='griep'){p.inf=easy?60:45;G.epi.inf++;}
 const dr=G.items.filter(i=>i.type=='drink');
 if(dr.length&&R()<.45){p.goal=pick(dr);p.state='toDrink';if(!pathTo(p,p.goal.ps[0],p.goal.ps[1])){p.goal=null;seek(p);}}
 else seek(p);
}
function unbench(p){if(p.bench){p.bench.by=null;p.bench=null}}
function waitSpot(p,s){
 const acc=s.kind=='desk'?s.owner.ps:s.owner.out;
 let best=null,bd=1e9;
 for(const it of G.items)if(it.type=='bench'&&!it.by){const d=Math.abs(it.x-acc[0])+Math.abs(it.y-acc[1]);if(d<bd&&d<=8){bd=d;best=it;}}
 p.state='toWait';
 if(best&&pathTo(p,best.x,best.y)){best.by=p;p.bench=best;return;}
 const sp=randNear(acc[0],acc[1],3);if(!sp||!pathTo(p,sp[0],sp[1]))p.path=[];
}
function backToWait(p){if(p.svc){if(p.bench&&pathTo(p,p.bench.x,p.bench.y))p.state='toWait';else{unbench(p);waitSpot(p,p.svc);}}else seek(p)}
function seek(p){
 unbench(p);
 const opts=p.need=='desk'?G.items.filter(i=>i.svc&&!i.svc.dead).map(i=>i.svc):G.rooms.filter(r=>r.type==p.need&&r.svc).map(r=>r.svc);
 if(!opts.length){p.svc=null;p.state='toLost';const sp=randNear(W>>1,H>>1,4);if(!sp||!pathTo(p,sp[0],sp[1]))p.path=[];return;}
 const load=s=>s.q.length+s.cs.length+(s.owner.broken?9:0)+(s.owner.bt>0?2:0);
 opts.sort((a,b)=>load(a)-load(b));
 const s=opts[0];p.svc=s;
 if(p.em){let i=0;while(i<s.q.length&&s.q[i].em)i++;s.q.splice(i,0,p);}else s.q.push(p);
 waitSpot(p,s);
}
function dropOut(p){if(p.svc){const s=p.svc;s.q=s.q.filter(x=>x!==p);s.cs=s.cs.filter(x=>x!==p);p.svc=null;}unbench(p);p.goal=null}
function leaveAngry(p,txt){
 dropOut(p);p.state='toExit';p.mood=-1;pathTo(p,EX,H-1);
 G.rep=Math.max(0,G.rep-4);G.angry++;fl(p.x,p.y,txt||'Eina! 😠','#e8463a');sfx('angry');
}
function transfer(p){
 dropOut(p);p.state='toExit';p.mood=-1;pathTo(p,EX,H-1);G.rep=Math.max(0,G.rep-5);G.st.trans++;
 fl(p.x,p.y,'🚑 Oorgeplaas','#ff9f95');toast("🚑 'n Pasiënt met "+AIL[p.ail].n+" is te siek geword en na 'n ander hospitaal oorgeplaas.");sfx('angry');
}
function done(s,p){
 s.cs=s.cs.filter(x=>x!==p);const r=s.owner,rd=s.kind=='room'?ROOMS[r.type]:null;
 if(s.st)gainXp(s.st,1);
 if(rd&&rd.m){r.wear++;if(r.wear>=10&&!r.broken){r.broken=true;toast('💥 Die '+rd.n+' is stukkend! Die Instandhouer moet dit regmaak.');sfx('angry');announce('brk'+r.id,'Handyman to the '+EN_ROOM[r.type]+', please!',30);}}
 if(s.kind=='desk'){p.need='gp';sfx('ding');seek(p);return;}
 if(r.type=='gp'||r.type=='diag'){
  G.money+=rd.fee;fl(p.x,p.y,'+R'+rd.fee,'#2a8a4a');
  p.dx+=(r.type=='gp'?60:55)*(r.big?1.15:1);
  if(p.dx>=100){const a=AIL[p.ail];fl(p.x,p.y-.5,a.e+' '+a.n,'#fff');p.need=a.r;}
  else{p.need=has('diag')&&r.type=='gp'?'diag':'gp';fl(p.x,p.y-.5,'Hmm... nog toetse','#fff');}
  seek(p);return;
 }
 const a=AIL[p.ail];G.money+=a.fee;G.cured++;G.curedDay++;G.rep=Math.min(100,G.rep+2);
 burst(p.x,p.y,16,['#ffd166','#06d6a0','#ef476f','#118ab2','#fff']);
 fl(p.x,p.y,'+R'+a.fee,'#2a8a4a');sayP(p,pick(SAYS.happy),2.5);sfx('cure');
 if(PD){PD.stats.cured=(PD.stats.cured||0)+1;if(PD.stats.cured>=1)award('eerste');if(PD.stats.cured>=100)award('honderd');if(PD.stats.cured>=500)award('vyfhonderd');}
 if(p.em&&G.em){G.em.done++;}
 p.state='toExit';p.mood=1;pathTo(p,EX,H-1);
}
function move(a,dt,f){
 const[tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),v=a.spd*dt*(f||1);a.mv=1;
 if(Math.abs(dx)>.01||Math.abs(dy)>.01)a.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):(dy<0?'u':'d');
 if(d<=v){a.x=tx;a.y=ty;a.path.shift();}else{a.x+=dx/d*v;a.y+=dy/d*v;}
}
function sayP(p,txt,t){p.say={txt,t:t||3}}

/* ---------- noodgevalle & epidemies ---------- */
function startEm(){
 const L=G.L,built=L.ail.filter(k=>has(AIL[k].r)),pool=built.length?built:L.ail,ail=pick(pool);
 const n=3+(R()*3|0),need=Math.max(2,n-1);
 G.em={ail,n,need,done:0,t:easy?150:110};
 for(let i=0;i<n;i++){const p=newPat(ail);p.em=true;p.dx=100;p.need=AIL[ail].r;p.x=EX+(i%3-1)*.3;p.spawnD=i*.8;p.state='emWait';}
 toast('🚨 Noodgeval! '+n+' pasiënte met '+AIL[ail].n+'. Genees '+need+' betyds!');sfx('alarm');announce('em','Emergency! Emergency! Patients arriving at the entrance.',5);
}
function endEm(ok){
 const e=G.em;G.em=null;G.emT=G.L.em[0]+R()*(G.L.em[1]-G.L.em[0]);
 if(ok){const b=1000*e.n;G.money+=b;G.rep=Math.min(100,G.rep+5);G.st.ems++;toast('🎉 Noodgeval gered! Bonus R'+fmt(b));sfx('win');
  if(PD){PD.stats.ems=(PD.stats.ems||0)+1;if(PD.stats.ems>=5)award('redder');}}
 else{G.rep=Math.max(0,G.rep-8);toast('😢 Noodgeval misluk. Die pasiënte is na \'n ander hospitaal.');sfx('angry');
  for(const p of G.pats)if(p.em&&!p.mood){dropOut(p);p.state='toExit';p.mood=-1;pathTo(p,EX,H-1);}}
}
function startEpi(){
 G.epiLeft--;G.epi={t:easy?100:80,sick:0,inf:0};
 toast('🦠 Griepepidemie! Besmette pasiënte het \'n groen gloed. Verpleegsters ent hulle in 💉 voor hulle siek word.');sfx('alarm');
 announce('epi','Attention please! There is a flu epidemic. Nurses, start vaccinating!',5);
}
function infectNow(p){
 p.inf=0;if(p.vac||p.mood)return;G.epi&&G.epi.sick++;
 const was=p.ail;p.ail='griep';p.look.ail='griep';fl(p.x,p.y,'🤧 Aaa-tsjoe!','#a0e8a0');
 if(was!='griep'&&p.dx>=100){dropOut(p);p.need=AIL.griep.r;seek(p);}
}
function endEpi(){
 for(const p of G.pats)if(p.inf>0&&!p.vac)infectNow(p);
 const e=G.epi;G.epi=null;
 if(e.sick==0){G.money+=2000;G.rep=Math.min(100,G.rep+5);toast('🎉 Epidemie gestop! Niemand het siek geword nie. Bonus R2 000');sfx('win');}
 else{G.rep=Math.max(0,G.rep-Math.min(10,e.sick));toast('Die epidemie is verby. '+e.sick+' pasiënte het siek geword.');}
}

/* ---------- tik ---------- */
function tick(dt){
 G.time+=dt;
 const wk=Math.floor(G.time/(DAY*7));
 if(wk>G.week){G.week=wk;let pay=0;for(const a of G.staff)pay+=a.wage;G.money-=pay;toast('💸 Betaaldag! Lone: R'+fmt(pay));sfx('cash');}
 const day=Math.floor(G.time/DAY);
 if(day>G.day){G.hist.push({d:G.day+1,m:G.money,c:G.cured,r:G.rep,cd:G.curedDay});G.curedDay=0;G.day=day;
  const s=seasonIdx();if(s!=G.season){G.season=s;G.dirty=true;toast(SEASONS[s][0]+' Dis nou '+SEASONS[s][1]+'!');if(s==2&&G.epiLeft>0&&G.L.ail.includes('griep'))startEpi();}}
 if(G.epi){G.epi.t-=dt;if(G.epi.t<=0)endEpi();}
 if(hasItem('desk')&&G.pats.length<MAXP){G.spawnT-=dt;if(G.spawnT<=0){spawn();G.spawnT=(easy?1.15:1)*(CFG.mini?1.2:1)*(13-G.rep*.09)*(.7+R()*.6)*(seasonIdx()==2?.8:1);}}
 if(G.em){G.em.t-=dt;if(G.em.done>=G.em.need)endEm(true);else if(G.em.t<=0)endEm(false);}
 else if(G.L.em&&hasItem('desk')&&has('gp')){G.emT-=dt;if(G.emT<=0)startEm();}
 events(dt);
 for(const r of G.rooms)if(r.bt>0){r.bt-=dt;if(R()<dt*12)G.parts.push({x:(r.x+R()*r.w)*T,y:(r.y+R()*r.h)*T,vx:(R()-.5)*20,vy:-20,g:0,life:.8,col:'rgba(180,160,130,.5)',sz:3,grow:5});if(r.bt<=0){r.bt=0;G.dirty=true;sfx('ding');fl(r.cx,r.cy,'Klaar gebou! 🎉','#fff');}}
 // dienste
 for(const s of allSvc()){
  const r=s.owner,isR=s.kind=='room',nav=isR&&r.type=='nav';
  if(isR&&r.bt>0)continue;
  const want=nav?G.resQ.length>0:(s.q.length||s.cs.length),mid=busyIn(s);
  if(s.st&&s.st.pin&&s.st.pin!==r&&!mid)freeStaff(s);
  const pin=G.staff.find(a=>a.pin===r&&!a.job&&availSt(a));
  if(pin&&s.st&&s.st.pin!==r&&!mid)freeStaff(s);
  if(!s.st&&(want||pin)){
   const ss=r.ss;let best=pin||null,bd=1e9;
   if(!best)for(const a of G.staff)if(a.role==s.need&&!a.job&&!a.pin&&availSt(a)){const d=Math.abs(a.x-ss[0])+Math.abs(a.y-ss[1]);if(d<bd){bd=d;best=a;}}
   if(best&&pathTo(best,ss[0],ss[1])){best.trainRoom=null;best.job=s;best.state='toJob';s.st=best;}
  }
  let here=s.st&&s.st.state=='work';
  if(!nav&&want&&!here){s.noT+=dt;if(s.noT>7&&isR){announce('need'+r.id,EN_STAFF[s.need]+' to the '+EN_ROOM[r.type]+', please!',45);}}else s.noT=0;
  if(nav){if(here){if(want){G.rp+=dt*spd(s.st)*(easy?1.5:1)*(r.big?1.3:1);gainXp(s.st,dt*.03);if(G.rp>=RCOST){G.rp=0;const k=G.resQ.shift();G.avail.add(k);buildBar();toast('🧪 Navorsing klaar: '+ROOMS[k].e+' '+ROOMS[k].n+' kan nou gebou word!');sfx('win');if(!G.resQ.length)award('navorser');}}else if(s.st.pin!==r)freeStaff(s);}continue;}
  if(s.st&&!s.q.length&&!s.cs.length){s.idle+=dt;if(s.idle>8&&s.need!='recep'&&s.st.pin!==r)freeStaff(s);}else s.idle=0;
  here=s.st&&s.st.state=='work';
  const broken=isR&&r.broken;
  if(here&&!broken)while(s.cs.length<s.cap){
   const p=s.q.find(x=>x.state=='waiting'||x.state=='toWait'||x.state=='emWalk');if(!p)break;
   const used=s.cs.map(c=>c.slot);let slot=0;while(used.includes(slot))slot++;
   const spot=isR?r.pss[slot]:r.ps;unbench(p);if(!pathTo(p,spot[0],spot[1]))break;
   s.q.splice(s.q.indexOf(p),1);p.state='toService';p.slot=slot;s.cs.push(p);
  }
  if(here&&!broken){const f=spd(s.st)*(isR&&r.big&&!ROOMS[r.type].big?1.3:1);for(const p of [...s.cs])if(p.state=='inService'){p.t-=dt*f;if(p.t<=0)done(s,p);}}
 }
 // pasiënte
 const lit=Math.min(20,G.litter.length),toil=G.items.filter(i=>i.type=='toilet'),cold=seasonIdx()==2;
 G.st.maxLit=Math.max(G.st.maxLit,G.litter.length);
 let talking=G.pats.filter(p=>p.say).length;
 for(const p of [...G.pats]){
  p.mv=0;if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
  if(p.state=='emWait'){p.spawnD-=dt;if(p.spawnD<=0){seek(p);if(p.state=='toWait')p.state='emWalk';}continue;}
  if(p.path.length){move(p,dt);}
  else if(p.state=='toDrink'){p.state='drinking';p.t=1.2;}
  else if(p.state=='toToilet'){p.state='toileting';p.t=2;}
  else if(p.state=='toWait'||p.state=='emWalk')p.state='waiting';
  else if(p.state=='toLost')p.state='lost';
  else if(p.state=='toService'){if(p.svc&&p.svc.cs.includes(p)){p.state='inService';p.t=p.svc.t;p.dir='d';}else seek(p);}
  else if(p.state=='toExit'){if(Math.round(p.x)==EX&&Math.round(p.y)==H-1||!pathTo(p,EX,H-1)){G.pats.splice(G.pats.indexOf(p),1);continue;}}
  if(p.state=='drinking'){p.t-=dt;if(p.t<=0){G.money+=20;p.pat=Math.min(100,p.pat+15);p.bl+=40;fl(p.x,p.y,'+R20 🥤','#2a8a4a');p.goal=null;seek(p);}}
  if(p.state=='toileting'){p.t-=dt;if(p.t<=0){p.bl=0;p.goal=null;fl(p.x,p.y,'Aaah!','#fff');backToWait(p);}}
  if(p.inf>0&&!p.vac){p.inf-=dt;if(p.inf<=0)infectNow(p);}
  if(!p.mood&&!p.em&&p.state!='inService'&&p.state!='toService'){p.hp-=dt*(easy?.11:.2);if(p.hp<=0){transfer(p);continue;}}
  if(['waiting','toWait','lost','toLost','emWalk'].includes(p.state)){
   const sit=p.bench&&p.state=='waiting'&&Math.round(p.x)==p.bench.x&&Math.round(p.y)==p.bench.y;
   const plant=G.items.some(i=>(i.type=='plant'||i.type=='tree')&&Math.abs(i.x-p.x)+Math.abs(i.y-p.y)<=3);
   if(!p.em){
    p.pat-=dt*(easy?.55:1)*(sit?.6:1.15)*(plant?.75:1)*(1+lit*.05)*(cold?1.1:1)*(G.mice.some(m=>Math.hypot(m.x-p.x,m.y-p.y)<1.6)?2:1);
    if(p.pat<=0){leaveAngry(p);continue;}
   }
   p.bl+=dt*.5;
   if(p.bl>=100&&p.state=='waiting'){
    const s=p.svc,head=s&&s.q[0]===p;
    if(toil.length&&!head){const t=toil.reduce((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)<=Math.abs(b.x-p.x)+Math.abs(b.y-p.y)?a:b);if(pathTo(p,t.ps[0],t.ps[1])){p.goal=t;p.state='toToilet';continue;}}
    if(!toil.length){p.bl=0;p.pat-=15;const x=Math.round(p.x),y=Math.round(p.y);if(!tl(x,y).room&&!G.litter.some(l=>l.x==x&&l.y==y)){G.litter.push({x,y,e:'💧',tg:null});G.st.puddles++;}fl(p.x,p.y,'Oeps! 😳','#7cc4ff');}
   }
   if(p.state=='waiting'&&!p.path.length&&R()<dt*.008){const x=Math.round(p.x),y=Math.round(p.y);if(!tl(x,y).room&&!G.litter.some(l=>l.x==x&&l.y==y))G.litter.push({x,y,e:pick(JUNK),tg:null});}
   if(p.ail=='hoender'&&R()<dt*.05)fl(p.x,p.y-.5,'Kloek!','#ffc93c');
   if(p.ail=='griep'&&R()<dt*.04)fl(p.x,p.y-.5,'Aaa-tsjoe!','#c8f0c8');
   if(p.state=='lost'){p.t-=dt;if(p.t<=0){p.t=1;const ok=p.need=='desk'?hasItem('desk'):has(p.need);if(ok)seek(p);}}
   if(!p.say&&talking<3&&R()<dt*.025){talking++;
    const nearM=G.mice.some(m=>Math.hypot(m.x-p.x,m.y-p.y)<2),k=nearM?'mouse':xmasOn()&&R()<.2?'xmas':p.bl>80&&!toil.length?'toilet':p.hp<35?'sick':p.pat<35?'wait':lit>4&&R()<.5?'dirty':cold&&R()<.4?'cold':sit&&R()<.5?'bench':plant&&R()<.4?'plant':p.pat<60?'wait':null;
    if(k)sayP(p,pick(SAYS[k]));}
  }
 }
 // personeel
 const pers=G.rooms.filter(r=>r.type=='pers'&&!r.bt),klas=G.rooms.filter(r=>r.type=='klas'&&!r.bt);
 for(const a of [...G.staff]){
  a.mv=0;
  const busy=a.state=='work'&&a.job&&(busyIn(a.job)||a.job.owner.type=='nav');
  if(a.state=='rest')a.e=Math.min(100,a.e+dt*8);else if(a.state=='idle'||a.state=='train')a.e=Math.min(100,a.e+dt*.25);else a.e=Math.max(0,a.e-dt*(busy?.7:a.state=='work'?.2:.1));
  a.hap+=dt*(a.state=='rest'?.8:a.state=='idle'||a.state=='train'?.05:busy?-.06:-.02)-(a.e<25?dt*.2:0);a.hap=Math.max(0,Math.min(100,a.hap));
  if(a.hap<30&&!a.ask){a.ask=1;toast('💬 '+a.name+" is ongelukkig en wil 'n verhoging hê. Tik op hom.");}
  if(a.hap<=0){toast('😤 '+a.name+' het bedank!');fire(a);continue;}
  if(a.e<30&&pers.length&&(a.state=='idle'||a.state=='train'||(a.state=='work'&&!(a.job&&busyIn(a.job))))){
   if(a.job)freeStaff(a.job);
   const r=pers.reduce((b,c)=>Math.abs(b.x-a.x)+Math.abs(b.y-a.y)<=Math.abs(c.x-a.x)+Math.abs(c.y-a.y)?b:c);
   if(pathTo(a,r.x+(R()*r.w|0),r.y+(R()*r.h|0))){a.state='toRest';a.restRoom=r;fl(a.x,a.y,'Koffietyd ☕','#fff');}
   continue;
  }
  if(a.state=='toMouse'){const m=a.mouse;if(!m||!G.mice.includes(m)){a.mouse=null;a.state='idle';a.path=[];continue;}
   if(Math.hypot(m.x-a.x,m.y-a.y)<.9){catchMouse(m,a);a.mouse=null;a.state='idle';a.path=[];continue;}
   if(!a.path.length||R()<dt*2)pathTo(a,Math.round(m.x),Math.round(m.y));if(!a.path.length){m.tg=null;a.mouse=null;a.state='idle';continue;}}
  if(a.state=='toVac'){const p=a.vacT;if(!p||!G.pats.includes(p)||p.inf<=0||p.mood){a.vacT=null;if(p)p.vtg=null;a.state='idle';a.path=[];continue;}
   if(Math.hypot(p.x-a.x,p.y-a.y)<1.1){a.path=[];a.state='vac';a.t=1.2;continue;}
   if(!a.path.length||R()<dt*1.5)pathTo(a,Math.round(p.x),Math.round(p.y));if(!a.path.length){a.vacT=null;p.vtg=null;a.state='idle';continue;}}
  if(a.path.length){move(a,dt,a.e<25?.6:1);continue;}
  if(a.state=='toJob'){if(a.job&&!a.job.dead)a.state='work';else{a.job=null;a.state='idle';}}
  else if(a.state=='toRest')a.state='rest';
  else if(a.state=='rest'){if(a.e>=100){a.state='idle';a.restRoom=null;}}
  else if(a.state=='toTrain'){a.state='train';a.t=25;}
  else if(a.state=='train'){a.t-=dt;const teach=G.staff.some(b=>b!==a&&b.state=='train'&&b.sk>=4&&b.trainRoom===a.trainRoom);gainXp(a,dt*(teach?.25:.12));if(a.t<=0||!G.rooms.includes(a.trainRoom)){a.state='idle';a.trainRoom=null;}}
  else if(a.state=='vac'){a.t-=dt;if(a.t<=0){const p=a.vacT;if(p&&G.pats.includes(p)&&p.inf>0){p.inf=0;p.vac=true;p.vtg=null;G.money+=50;G.st.vac++;fl(p.x,p.y,'💉 Ingeënt +R50','#a0e8a0');sfx('ding');gainXp(a,1);if(PD){PD.stats.vac=(PD.stats.vac||0)+1;if(PD.stats.vac>=20)award('inenter');}}a.vacT=null;a.state='idle';}}
  else if(a.state=='toLit'){a.state='sweep';a.t=1.2;}
  else if(a.state=='toFix'){a.state='fixing';a.t=3;}
  else if(a.state=='sweep'){a.t-=dt*spd(a);if(a.t<=0){const l=a.lit;if(l&&G.litter.includes(l)){G.litter.splice(G.litter.indexOf(l),1);fl(l.x,l.y,'✨','#fff');}a.lit=null;a.state='idle';gainXp(a,.3);}}
  else if(a.state=='fixing'){a.t-=dt*spd(a);if(a.t<=0){const r=a.fix;if(r&&G.rooms.includes(r)){const was=r.broken;r.wear=0;r.broken=false;r.fixer=null;fl(r.ps[0],r.ps[1],was?'Reggemaak! 🔧':'Diens gedoen 🔧','#fff');if(was){G.st.fixed++;if(PD){PD.stats.fixed=(PD.stats.fixed||0)+1;if(PD.stats.fixed>=10)award('tegnikus');}}}a.fix=null;a.state='idle';gainXp(a,1);}}
  else if(a.state=='idle'){
   if(a.role=='handy'){
    const m=G.rooms.filter(r=>!r.fixer&&(r.broken||r.wear>=5)).sort((x,y)=>(y.broken-x.broken)||(y.wear-x.wear))[0];
    if(m&&pathTo(a,m.ss[0],m.ss[1])){m.fixer=a;a.fix=m;a.state='toFix';continue;}
    const mm=G.mice.filter(m=>!m.tg).sort((x,y)=>Math.hypot(x.x-a.x,x.y-a.y)-Math.hypot(y.x-a.x,y.y-a.y))[0];
    if(mm&&Math.hypot(mm.x-a.x,mm.y-a.y)<7){mm.tg=a;a.mouse=mm;a.state='toMouse';pathTo(a,Math.round(mm.x),Math.round(mm.y));continue;}
    let best=null,bd=1e9;for(const l of G.litter)if(!l.tg){const d=Math.abs(l.x-a.x)+Math.abs(l.y-a.y);if(d<bd){bd=d;best=l;}}
    if(best&&pathTo(a,best.x,best.y)){best.tg=a;a.lit=best;a.state='toLit';continue;}
   }
   if(a.role=='nurse'&&G.epi&&!a.pin){let best=null,bd=1e9;for(const p of G.pats)if(p.inf>0&&!p.vac&&!p.vtg&&!p.mood){const d=Math.abs(p.x-a.x)+Math.abs(p.y-a.y);if(d<bd){bd=d;best=p;}}
    if(best){best.vtg=a;a.vacT=best;a.state='toVac';pathTo(a,Math.round(best.x),Math.round(best.y));continue;}}
   if(klas.length&&a.sk<5&&a.e>=45&&R()<dt*.06){const r=pick(klas);if(pathTo(a,r.x+(R()*r.w|0),r.y+(R()*r.h|0))){a.state='toTrain';a.trainRoom=r;continue;}}
   a.wT-=dt;if(a.wT<=0){a.wT=3+R()*4;const sp=randNear(Math.round(a.x),Math.round(a.y),3);if(sp)pathTo(a,sp[0],sp[1]);}
  }
 }
 for(const q of G.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;q.life-=dt;if(q.grow)q.sz+=q.grow*dt;}G.parts=G.parts.filter(q=>q.life>0);if(G.parts.length>400)G.parts.splice(0,G.parts.length-400);
 for(const r of G.rooms)if(r.broken&&R()<dt*5)smoke((r.x+.6+R()*(r.w-1.2))*T,(r.y+.8)*T);
 for(const a of G.staff)if(a.state=='sweep'&&R()<dt*8)G.parts.push({x:(a.x+.5)*T+12,y:(a.y+.5)*T+10,vx:(R()-.5)*30,vy:-15,g:0,life:.6,col:'rgba(160,140,110,.5)',sz:2.5,grow:4});
 for(const f of G.floats){f.t-=dt;f.y-=dt*.8;}G.floats=G.floats.filter(f=>f.t>0);
 if(G.litter.length>6&&!hs('handy'))announce('mors','Please do not litter on the floor!',60);
 G.secT+=dt;if(G.secT>=1){G.secT=0;check();}
}
function check(){
 const g=G.L.g;
 if(G.money>=50000)award('ryk');
 if(G.L.days&&G.day+1>G.L.days&&!(G.cured>=g.cure&&G.rep>=g.rep&&G.money>=g.cash)){G.over=true;clearSave();sfx('angry');results(false,0,'tyd');return;}
 if(G.cured>=g.cure&&G.rep>=g.rep&&G.money>=g.cash&&!G.em){
  G.over=true;const bad=G.angry+G.st.trans,st=bad<=3?3:bad<=8?2:1,k=G.li+(easy?'m':'n');
  if(PD){PD.prog[k]=Math.max(PD.prog[k]||0,st);if(G.L.tut)PD.tutDone=true;}
  if(st==3)award('sterre');if(G.st.puddles==0)award('loodgieter');if(G.st.maxLit<=3)award('skoon');if(G.li==LEVELS.length-1)award('kampioen');if(G.L.xmas)award('kersfees');if(G.L.quake)award('aardbewing');
  clearSave();saveProf();sfx('win');results(true,st);
 }else if(G.money<-3000){G.over=true;clearSave();sfx('angry');results(false,0);}
}

/* ---------- stoor & laai ---------- */
function snapshot(){
 if(!G||G.over)return null;
 const ri=r=>G.rooms.indexOf(r);
 return{v:3,li:G.li,easy,money:G.money,time:G.time,cured:G.cured,angry:G.angry,rep:G.rep,week:G.week,avail:[...G.avail],resQ:G.resQ,rp:G.rp,emT:G.emT,
  st:G.st,hist:G.hist,day:G.day,curedDay:G.curedDay,epiLeft:G.epiLeft,sOff:G.sOff,vipLeft:G.vipLeft,vipT:G.vipT,qT:G.qT,usedNames:[...G.usedNames],nid:G.nid,tut:G.tut,
  rooms:G.rooms.map(r=>({type:r.type,cx:r.cx,cy:r.cy,d:r.d,big:r.big,wear:r.wear,broken:r.broken})),
  items:G.items.map(i=>({type:i.type,x:i.x,y:i.y})),
  staff:G.staff.map(a=>({role:a.role,name:a.name,sk:a.sk,wage:a.wage,look:a.look,e:a.e,hap:a.hap,xp:a.xp,ask:a.ask,x:a.x,y:a.y,pin:a.pin?ri(a.pin):-1})),
  pats:G.pats.filter(p=>!p.mood&&p.state!='emWait'&&!p.em).map(p=>({ail:p.ail,look:p.look,x:p.x,y:p.y,need:p.need,dx:p.dx,pat:p.pat,hp:p.hp,bl:p.bl})),
  litter:G.litter.map(l=>({x:l.x,y:l.y,e:l.e}))};
}
function saveKey(){return PROFS.cur==null?null:profKey(PROFS.cur)+'-save'}
function saveGame(){const k=saveKey(),s=snapshot();if(k&&s)store.set(k,s)}
function clearSave(){const k=saveKey();if(k)store.del(k)}
function loadSave(){const k=saveKey();return k?store.get(k,null):null}
function restore(s){
 easy=s.easy;newGame(s.li);
 Object.assign(G,{money:s.money,time:s.time,cured:s.cured,angry:s.angry,rep:s.rep,week:s.week,avail:new Set(s.avail),resQ:s.resQ,rp:s.rp,emT:s.emT,
  st:s.st,hist:s.hist,day:s.day,curedDay:s.curedDay,epiLeft:s.epiLeft,sOff:s.sOff,usedNames:new Set(s.usedNames),tut:s.tut&&G.tut});
 if(s.vipLeft!=null){G.vipLeft=s.vipLeft;G.vipT=s.vipT;G.qT=s.qT;}G.st=Object.assign({mice:0,gifts:0,vipS:0},G.st);
 G.season=seasonIdx();
 for(const q of s.rooms){const r=geom(q.type,q.cx,q.cy,q.d,q.big);if(addRoom(r)){r.wear=q.wear;r.broken=q.broken;}}
 for(const q of s.items)addItem(q.type,q.x,q.y);
 for(const q of s.staff){const a=hire(q.role,q);a.ask=q.ask;a.x=q.x;a.y=q.y;if(q.pin>=0&&G.rooms[q.pin])a.pin=G.rooms[q.pin];}
 for(const q of s.pats){const p=newPat(q.ail);Object.assign(p,{look:q.look,x:Math.round(q.x),y:Math.round(q.y),need:q.need,dx:q.dx,pat:q.pat,hp:q.hp,bl:q.bl});seek(p);}
 for(const l of s.litter)G.litter.push({x:l.x,y:l.y,e:l.e,tg:null});
 G.nid=Math.max(G.nid,s.nid||0);G.dirty=true;
}

/* ---------- uitdagings: VIP, aardbewing, muise, geskenke ---------- */
function events(dt){
 const L=G.L;
 // VIP
 if(G.vipLeft>0&&!G.vipA&&hasItem('desk')&&G.rooms.length>=2){G.vipT-=dt;if(G.vipT<=0)startVip();}
 if(G.vipA)vipStep(dt);
 // aardbewing
 if(L.quake&&hasItem('desk')){G.qT-=dt;if(G.qT<=0)quake();}
 if(G.shake>0)G.shake-=dt;
 // muise
 const rate=(L.mice||0)*.012+(G.li>=5&&G.litter.length>=4?.015:0);
 if(G.mice.length<4&&rate&&R()<dt*rate){const src=G.litter.length?pick(G.litter):{x:1+R()*(W-2)|0,y:1+R()*(H-3)|0},sp=randNear(src.x,src.y,2);
  if(sp){G.mice.push({x:sp[0],y:sp[1],path:[],spd:3.2,life:35,ph:R()*6,dir:'r',tg:null});if(!G.ann.m1){G.ann.m1=1;toast('🐭 Daar is muise! Tik op hulle om hulle te vang.');}}}
 for(const m of [...G.mice]){m.life-=dt;if(m.life<=0){if(m.tg){m.tg.mouse=null;m.tg.state='idle';}G.mice.splice(G.mice.indexOf(m),1);continue;}
  if(m.path.length)move(m,dt);else{const sp=randNear(Math.round(m.x),Math.round(m.y),4);if(sp)pathTo(m,sp[0],sp[1]);}}
 if(G.mice.length)G.rep=Math.max(0,G.rep-dt*.02*G.mice.length);
 // geskenke
 if(xmasOn()&&hasItem('desk')){G.giftT-=dt;if(G.giftT<=0){G.giftT=30+R()*35;if(G.gifts.length<2){const sp=randNear(W>>1,H>>1,Math.max(W,H)>>1);if(sp)G.gifts.push({x:sp[0],y:sp[1],life:45,c:pick(['#e8463a','#2a9d8f','#3a86ff','#9b5de5','#ffb703'])});}}}
 for(const g of [...G.gifts]){g.life-=dt;if(g.life<=0)G.gifts.splice(G.gifts.indexOf(g),1);}
}
function catchMouse(m,by){
 G.mice.splice(G.mice.indexOf(m),1);G.money+=50;G.st.mice++;fl(m.x,m.y,'🐭 Gevang! +R50','#fff');sfx('pop');burst(m.x,m.y,6,['#ffd166','#fff']);
 if(PD){PD.stats.mice=(PD.stats.mice||0)+1;if(PD.stats.mice>=20)award('muisvanger');}
}
function openGift(g){
 G.gifts.splice(G.gifts.indexOf(g),1);const r=R();let msg;
 if(r<.5){const v=300+Math.round(R()*9)*100;G.money+=v;msg='💰 R'+fmt(v)+'!';}
 else if(r<.75){G.rep=Math.min(100,G.rep+5);msg='⭐ +5 reputasie!';}
 else if(r<.9){for(const a of G.staff){a.e=100;a.hap=Math.min(100,a.hap+20);}msg='☕ Almal se energie is vol!';}
 else{G.money+=2000;msg='🎉 Groot geskenk: R2 000!';}
 fl(g.x,g.y,msg,'#ffd166');toast('🎁 Geskenk: '+msg);sfx('win');burst(g.x,g.y,20,['#e8463a','#2a9d8f','#ffd166','#fff']);
 G.st.gifts++;if(PD){PD.stats.gifts=(PD.stats.gifts||0)+1;if(PD.stats.gifts>=10)award('geskenke');}
}
function quake(){
 G.qT=140+R()*100;G.shake=3.5;
 for(const r of G.rooms)if(ROOMS[r.type].m){r.wear+=3+(R()*4|0);if(r.wear>=10&&!r.broken){r.broken=true;}}
 for(let i=0;i<3;i++){const sp=randNear(R()*W|0,R()*H|0,3);if(sp&&!G.litter.some(l=>l.x==sp[0]&&l.y==sp[1]))G.litter.push({x:sp[0],y:sp[1],e:pick(JUNK),tg:null});}
 for(const p of G.pats)if(!p.mood&&R()<.4)sayP(p,'Die grond skud!',2);
 toast('🌋 Aardbewing! Masjiene het skade gekry. Die Instandhouer moet gaan kyk.');sfx('alarm');announce('quake','Earthquake! Everybody stay calm!',5);
}
function startVip(){
 const outs=G.rooms.filter(r=>!(r.bt>0)).map(r=>r.out).sort(()=>R()-.5).slice(0,4),desk=G.items.find(i=>i.type=='desk');
 const santa=xmasOn();
 G.vipA={x:EX,y:H-1,path:[],spd:1.7,targets:[...(desk?[desk.ps]:[]),...outs],t:0,state:'walk',ph:R()*6,dir:'u',mv:0,
  look:{skin:pick(SKIN),hair:'#9e9e9e',hs:0,role:santa?'santa':'vip',kid:false},sc:{n:0,lit:0,brk:0,q:0},santa};
 toast(santa?'🎅 Kersvader besoek die hospitaal! Hou alles skoon en vinnig.':'🎩 \'n Belangrike besoeker (VIP) inspekteer die hospitaal! Hou dit skoon en hou die toue kort.');
 sfx('chime');announce('vip',santa?'Ho ho ho! Santa Claus is visiting the hospital!':'Attention please, a VIP is visiting the hospital!',5);
}
function vipStep(dt){
 const v=G.vipA;v.mv=0;
 if(v.path.length){move(v,dt);return;}
 if(v.state=='look'){v.t-=dt;if(v.t>0)return;v.state='walk';}
 if(v.state=='walk'){
  if(v.arrived){v.arrived=0;v.sc.n++;v.sc.lit+=G.litter.length;v.sc.brk+=G.rooms.filter(r=>r.broken).length;
   const qs=allSvc().map(s=>s.q.length);v.sc.q+=qs.length?Math.max(...qs):0;v.state='look';v.t=2.5;
   fl(v.x,v.y,pick(v.santa?['Ho-ho-ho!','Mooi so!','Hmm...']:['Hmm...','Interessant...','📋 Nota']),'#ffd166');return;}
  const t=v.targets.shift();if(t){if(pathTo(v,t[0],t[1]))v.arrived=1;return;}
  v.state='leave';pathTo(v,EX,H-1);return;}
 if(v.state=='leave')finishVip();
}
function finishVip(){
 const v=G.vipA,n=Math.max(1,v.sc.n);let st=3;
 if(v.sc.lit/n>4)st--;if(v.sc.lit/n>9)st--;if(v.sc.brk>0)st--;if(v.sc.q/n>5)st--;
 if(G.items.filter(i=>i.type=='plant'||i.type=='tree').length>=3)st++;if(G.rep>=70)st++;if(v.sc.lit==0)st++;
 st=Math.max(1,Math.min(5,st));const cash=(st-3)*1500;G.money+=cash;G.rep=Math.max(0,Math.min(100,G.rep+(st-3)*4));G.st.vipS=Math.max(G.st.vipS,st);
 G.vipA=null;G.vipLeft--;G.vipT=120+R()*80;
 const who=v.santa?'🎅 Kersvader':'🎩 Die VIP';
 toast(who+' gee jou hospitaal '+'⭐'.repeat(st)+(cash>0?' en R'+fmt(cash)+' bonus!':cash<0?'. Boete: R'+fmt(-cash):'.'));sfx(st>=3?'win':'angry');
 if(v.santa&&st>=3){G.giftT=0;G.gifts.length<2&&G.gifts.push({x:EX,y:H-3,life:45,c:'#e8463a'});}
 if(st>=5)award('vip');
}
