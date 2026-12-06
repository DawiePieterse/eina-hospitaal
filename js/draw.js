/* Eina! Hospitaal – grafika */
const cv=$('cv'),ctx=cv.getContext('2d');
function fl(x,y,txt,col){G.floats.push({x,y,txt,col,t:1.6})}
function emo(e,x,y,sz,a){ctx.globalAlpha=a==null?1:a;ctx.fillStyle='#000';ctx.font=sz+'px '+EMO;ctx.fillText(e,x,y);ctx.globalAlpha=1}
function rr(x,y,w,h,r,c){c=c||ctx;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function bar(x,y,w,f,col){ctx.fillStyle='rgba(0,0,0,.3)';rr(x-1,y-1,w+2,7,3);ctx.fill();ctx.fillStyle=col;rr(x,y,w*Math.max(0,Math.min(1,f)),5,2.5);ctx.fill()}
function badge(s,x,y){
 if(!s)return;const q=s.q.length,no=(q||s.cs.length)&&!(s.st&&s.st.state=='work');if(!q&&!no)return;
 const txt=(q?'👥'+q:'')+(no?(q?' ':'')+STAFF[s.need].e+'❗':'');
 ctx.font='800 14px "Baloo 2",'+EMO;const w=ctx.measureText(txt).width+12;
 ctx.fillStyle=no?'#e8463a':'#1f4456';rr(x-w,y-10,w,20,10);ctx.fill();
 ctx.fillStyle='#fff';ctx.textAlign='right';ctx.fillText(txt,x-6,y+1);ctx.textAlign='center';
}
const FLOOR={gp:['#dcecf8','#cfe2f1','tile'],diag:['#e6e2fb','#d9d3f5','tile'],apt:['#e3f5e0','#d3ecd0','tile'],lug:['#fde8d4','#f6d9bd','tile'],kop:['#d9c3ea','#cdb3e2','carpet'],gips:['#f4f6f7','#e3e8ea','tile'],
 saal:['#e3f1fb','#d4e8f6','tile'],straal:['#d9f3f7','#c9eaf0','tile'],tand:['#fff3e0','#fde5c4','tile'],pers:['#d9a86c','#c8955a','wood'],nav:['#d5eeec','#c3e3e0','tile'],klas:['#e9c98f','#ddb878','wood']};
const nightT=()=>{const f=(G.time%(DAY*2))/(DAY*2);return f<.68?0:f<.76?(f-.68)/.08:f<.94?1:(1-f)/.06};

/* ---- statiese agtergrond ---- */
const bgc=document.createElement('canvas'),bx=bgc.getContext('2d');
function roomFloor(c,r,alpha){const f=FLOOR[r.type],X=r.x*T,Y=r.y*T;c.globalAlpha=alpha==null?1:alpha;
 for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++){const tx=X+i*T,ty=Y+j*T;
  if(f[2]=='wood'){c.fillStyle=f[0];c.fillRect(tx,ty,T,T);c.strokeStyle='rgba(90,50,20,.25)';c.lineWidth=1;for(let k=0;k<4;k++){c.beginPath();c.moveTo(tx,ty+k*12+.5);c.lineTo(tx+T,ty+k*12+.5);c.stroke();}c.beginPath();c.moveTo(tx+((j*17)%T),ty);c.lineTo(tx+((j*17)%T),ty+T);c.stroke();}
  else if(f[2]=='carpet'){c.fillStyle=f[0];c.fillRect(tx,ty,T,T);}
  else{c.fillStyle=(i+j)&1?f[1]:f[0];c.fillRect(tx,ty,T,T);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.strokeRect(tx+.5,ty+.5,T-1,T-1);}}
 if(f[2]=='carpet'){c.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<12*r.w;k++){c.beginPath();c.arc(X+((k*37)%(r.w*T)),Y+((k*53)%(r.h*T)),2,0,7);c.fill();}}
 c.globalAlpha=1;}
function shade(c,x,y,w,h,x0,y0,x1,y1){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(20,48,58,.22)');g.addColorStop(1,'rgba(20,48,58,0)');c.fillStyle=g;c.fillRect(x,y,w,h)}
function roomWalls(c,r,prog){
 const X=r.x*T,Y=r.y*T,RW=r.w*T,RH=r.h*T;prog=prog==null?1:prog;
 const sides=[[X,Y+RH,X+RW,Y+RH],[X+RW,Y,X+RW,Y+RH],[X,Y,X+RW,Y],[X,Y,X,Y+RH]];
 const di=r.d%2==0?r.dt[0]-r.x:r.dt[1]-r.y,len=r.d%2==0?r.w:r.h;
 sides.forEach((s,i)=>{const segs=i==r.d?[[0,di/len],[(di+1)/len,1]]:[[0,1]];
  for(let[a,b]of segs){b=a+(b-a)*prog;if(b<=a)continue;const ax=s[0]+(s[2]-s[0])*a,ay=s[1]+(s[3]-s[1])*a,bx2=s[0]+(s[2]-s[0])*b,by2=s[1]+(s[3]-s[1])*b;
   c.lineCap='square';c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=9;c.beginPath();c.moveTo(ax+2,ay+3);c.lineTo(bx2+2,by2+3);c.stroke();
   c.strokeStyle='#3b6b82';c.lineWidth=8;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx2,by2);c.stroke();
   c.strokeStyle='#6f9cb2';c.lineWidth=2.5;c.beginPath();c.moveTo(ax,ay-2);c.lineTo(bx2,by2-2);c.stroke();}
  if(i==r.d&&prog>=1){const ax=s[0]+(s[2]-s[0])*di/len,ay=s[1]+(s[3]-s[1])*di/len,bx2=s[0]+(s[2]-s[0])*(di+1)/len,by2=s[1]+(s[3]-s[1])*(di+1)/len;
   c.fillStyle='#24495b';for(const[px,py]of[[ax,ay],[bx2,by2]]){c.beginPath();c.arc(px,py,5.5,0,7);c.fill();}
   const ix=(r.dt[0]+.5)*T-(ax+bx2)/2,iy=(r.dt[1]+.5)*T-(ay+by2)/2,L=Math.hypot(ix,iy)||1;
   c.strokeStyle='#b08355';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+ix/L*T*.6,ay+iy/L*T*.6);c.stroke();}
 });
}
function plaque(c,r){const d=ROOMS[r.type],X=r.x*T,Y=r.y*T;c.font='700 12px "Baloo 2",sans-serif';const nm=d.n+(r.big&&!d.big?' (groot)':''),tw=c.measureText(nm).width+14,ly=r.d==2?Y+r.h*T:Y;
 c.fillStyle='rgba(255,255,255,.88)';rr(X+r.w*T/2-tw/2,ly-8,tw,16,8,c);c.fill();c.fillStyle='#24495b';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,X+r.w*T/2,ly+.5);}
function drawStatic(){
 bgc.width=cv.width;bgc.height=cv.height;const c=bx;c.setTransform(S,0,0,S,0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=tl(x,y),X=x*T,Y=y*T;
  if(t.wall){c.fillStyle='#2f5d73';c.fillRect(X,Y,T,T);continue;}
  c.fillStyle=(x+y)&1?'#eaf0f3':'#f3f7f9';c.fillRect(X,Y,T,T);c.strokeStyle='rgba(120,150,165,.18)';c.lineWidth=1;c.strokeRect(X+.5,Y+.5,T-1,T-1);}
 shade(c,T,T,(W-2)*T,16,0,T,0,T+16);shade(c,T,T,12,(H-2)*T,T,0,T+12,0);shade(c,(W-1)*T-12,T,12,(H-2)*T,(W-1)*T,0,(W-1)*T-12,0);
 c.fillStyle='#24495b';c.fillRect(T,T-14,(W-2)*T,14);
 const winter=seasonIdx()==2||xmasOn();
 for(let x=2;x<W-2;x+=3){const X=x*T+6;c.fillStyle='#1b3a48';rr(X-2,6,T*1.6+4,T-14,4,c);c.fill();
  const g=c.createLinearGradient(X,8,X+T*1.6,T-10);g.addColorStop(0,winter?'#e8f1f6':'#bfe4f2');g.addColorStop(1,winter?'#b8cdd8':'#7fb9d1');c.fillStyle=g;rr(X,8,T*1.6,T-18,3,c);c.fill();
  if(winter){c.fillStyle='#fff';rr(X,T-16,T*1.6,6,2,c);c.fill();}
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();c.moveTo(X+8,T-14);c.lineTo(X+20,10);c.stroke();c.fillStyle='#1b3a48';c.fillRect(X+T*.8-1,8,2,T-18);}
 const EXx=EX*T,EY=(H-1)*T;c.fillStyle='#8fb3c4';c.fillRect(EXx,EY,T,T);
 c.fillStyle='rgba(200,235,248,.85)';c.fillRect(EXx+2,EY+4,T/2-4,T-8);c.fillRect(EXx+T/2+2,EY+4,T/2-4,T-8);
 c.strokeStyle='#5a7f90';c.lineWidth=2;c.strokeRect(EXx+2,EY+4,T/2-4,T-8);c.strokeRect(EXx+T/2+2,EY+4,T/2-4,T-8);
 c.fillStyle='#6d8b99';rr(EXx+4,EY-T+10,T-8,T-16,5,c);c.fill();
 for(const sx of[EX-1,EX+1]){const X=sx*T+6,Y=EY+8;c.fillStyle='#fff';rr(X,Y,T-12,T-16,6,c);c.fill();c.fillStyle='#e8463a';c.fillRect(X+(T-12)/2-3,Y+5,6,T-26);c.fillRect(X+7,Y+(T-16)/2-3,T-26,6);}
 if(xmasOn())xmasStatic(c);
 for(const r of G.rooms)if(!(r.bt>0)){roomFloor(c,r);shade(c,r.x*T,r.y*T,r.w*T,12,0,r.y*T,0,r.y*T+12);shade(c,r.x*T,r.y*T,10,r.h*T,r.x*T,0,r.x*T+10,0);}
 for(const r of G.rooms)if(!(r.bt>0)){roomWalls(c,r);plaque(c,r);}
 G.dirty=false;
}

function xmasStatic(c){
 // slinger langs die boonste muur
 const y0=T-10;c.lineWidth=5;c.lineCap='round';
 for(let x=1;x<W-1;x++){const X=x*T;c.strokeStyle='#1f7a3a';c.beginPath();c.moveTo(X,y0);c.quadraticCurveTo(X+T/2,y0+16,X+T,y0);c.stroke();
  c.strokeStyle='#3fae5c';c.lineWidth=2;c.beginPath();c.moveTo(X,y0+1);c.quadraticCurveTo(X+T/2,y0+15,X+T,y0+1);c.stroke();c.lineWidth=5;
  c.fillStyle=['#e8463a','#ffd166','#3a86ff','#e8463a'][x%4];c.beginPath();c.arc(X+T/2,y0+12,4.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(X+T/2-1.5,y0+10.5,1.4,0,7);c.fill();}
 // kranse by die ingang
 for(const sx of[EX-2,EX+2])if(sx>0&&sx<W-1){const X=(sx+.5)*T,Y=(H-.5)*T;c.strokeStyle='#1f7a3a';c.lineWidth=7;c.beginPath();c.arc(X,Y,12,0,7);c.stroke();c.strokeStyle='#3fae5c';c.lineWidth=3;c.beginPath();c.arc(X,Y,12,0,7);c.stroke();
  c.fillStyle='#e8463a';for(let k=0;k<6;k++){c.beginPath();c.arc(X+Math.cos(k)*12,Y+Math.sin(k)*12,2,0,7);c.fill();}c.beginPath();c.moveTo(X,Y+12);c.lineTo(X-8,Y+18);c.lineTo(X-6,Y+10);c.lineTo(X+6,Y+10);c.lineTo(X+8,Y+18);c.closePath();c.fill();}
}
function fairy(){const tm=G.time,cols=['#ff5252','#ffd740','#69f0ae','#40c4ff','#ff80ab'];
 for(let x=1;x<W-1;x++)for(let k=0;k<3;k++){const X=x*T+k*T/3+8,Y=T-2+Math.sin((X/T)*Math.PI)*3,on=Math.sin(tm*3+x*1.7+k*2.1)>-.2;
  ctx.fillStyle=on?cols[(x+k)%5]:'rgba(80,80,80,.6)';ctx.beginPath();ctx.arc(X,Y,2.6,0,7);ctx.fill();
  if(on){ctx.fillStyle=cols[(x+k)%5]+'55';ctx.beginPath();ctx.arc(X,Y,6,0,7);ctx.fill();}}}
function gift(g){const X=(g.x+.5)*T,Y=(g.y+.5)*T+4+Math.sin(G.time*4+g.x)*2;
 const glow=ctx.createRadialGradient(X,Y,4,X,Y,26);glow.addColorStop(0,'rgba(255,215,64,.55)');glow.addColorStop(1,'rgba(255,215,64,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(X,Y,26,0,7);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(X+2,Y+12,13,4,0,0,7);ctx.fill();
 ctx.fillStyle=g.c;rr(X-12,Y-8,24,20,3);ctx.fill();ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(X-12,Y-8,24,5);
 ctx.fillStyle='#ffd166';ctx.fillRect(X-2.5,Y-8,5,20);ctx.fillRect(X-12,Y-.5,24,4);
 ctx.beginPath();ctx.ellipse(X-5,Y-11,5,3.5,-.5,0,7);ctx.ellipse(X+5,Y-11,5,3.5,.5,0,7);ctx.fill();if(g.life<8&&Math.sin(G.time*12)>0){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(X-13,Y-9,26,22);}}
function mouse(m){const X=(m.x+.5)*T,Y=(m.y+.5)*T+12,f=m.dir=='l'?-1:1,b=m.mv?Math.sin(G.time*30+m.ph)*1.2:0;
 ctx.strokeStyle='#8d6e63';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X-f*8,Y);ctx.quadraticCurveTo(X-f*16,Y-6+b,X-f*20,Y+2);ctx.stroke();
 ctx.fillStyle='#9e9e9e';ctx.beginPath();ctx.ellipse(X,Y+b*.3,10,6,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(X+f*8,Y-1,5.5,4.5,0,0,7);ctx.fill();
 ctx.fillStyle='#f8bbd0';ctx.beginPath();ctx.arc(X+f*6,Y-6,3,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(X+f*10,Y-2,1.2,0,7);ctx.fill();ctx.fillStyle='#f48fb1';ctx.beginPath();ctx.arc(X+f*13,Y-.5,1.5,0,7);ctx.fill();}
function santaHat(hr,side){ctx.fillStyle='#d62828';ctx.beginPath();ctx.moveTo(-hr*1.05,-hr*.45);ctx.quadraticCurveTo(-hr*.2,-hr*2.1,hr*(1.1+side*.2),-hr*1.5);ctx.lineTo(hr*1.05,-hr*.45);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fff';rr(-hr*1.15,-hr*.75,hr*2.3,hr*.5,hr*.25);ctx.fill();ctx.beginPath();ctx.arc(hr*(1.15+side*.2),-hr*1.45,hr*.32,0,7);ctx.fill();}
/* ---- meubels ---- */
function box(x,y,w,h,top,side,dep){dep=dep==null?6:dep;ctx.fillStyle='rgba(0,0,0,.16)';rr(x+3,y+4,w,h+dep,4);ctx.fill();ctx.fillStyle=side;rr(x,y+dep,w,h,4);ctx.fill();ctx.fillStyle=top;rr(x,y,w,h,4);ctx.fill()}
function plant(x,y,s){s=s||1;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x+2,y+11*s,10*s,4*s,0,0,7);ctx.fill();
 ctx.fillStyle='#c4683d';ctx.beginPath();ctx.moveTo(x-8*s,y);ctx.lineTo(x+8*s,y);ctx.lineTo(x+6*s,y+11*s);ctx.lineTo(x-6*s,y+11*s);ctx.fill();ctx.fillStyle='#a65530';ctx.fillRect(x-8*s,y,16*s,3*s);
 const sw=Math.sin(G.time*1.5+x)*.06;for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.42+sw;ctx.fillStyle=i%2?'#3f9c5a':'#57b86f';ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.ellipse(10*s,0,10*s,3.6*s,0,0,7);ctx.fill();ctx.restore();}}
function corners(r){const used=[r.dt,r.ss,...r.pss],cs=[[r.x,r.y],[r.x+r.w-1,r.y],[r.x,r.y+r.h-1],[r.x+r.w-1,r.y+r.h-1]].filter(c=>!used.some(u=>u[0]==c[0]&&u[1]==c[1]));
 return cs.sort((a,b)=>Math.hypot(b[0]-r.dt[0],b[1]-r.dt[1])-Math.hypot(a[0]-r.dt[0],a[1]-r.dt[1]))}
function bed(px,py,vert){const w=vert?T*.62:T*1.1,h=vert?T*1.1:T*.62;box(px-w/2,py-h/2-2,w,h,'#ffffff','#cfd8dc',6);ctx.fillStyle='#64b5f6';rr(px-w/2+3,py-h/2+(vert?h*.38:2),vert?w-6:w*.6,vert?h*.6:h-4,4);ctx.fill();ctx.fillStyle='#fff';rr(vert?px-w/2+5:px+w*.18,vert?py-h/2+4:py-h/2+5,vert?w-10:w*.25,vert?h*.25:h-10,4);ctx.fill();}
function furn(r){
 const px=(r.ps[0]+.5)*T,py=(r.ps[1]+.5)*T,sx=(r.ss[0]+.5)*T,sy=(r.ss[1]+.5)*T,mx=(px+sx)/2,my=(py+sy)/2,vert=r.ps[0]==r.ss[0],c=corners(r),tm=G.time;
 const C=i=>c[i]?[(c[i][0]+.5)*T,(c[i][1]+.5)*T]:[px,py],busy=r.svc&&busyIn(r.svc);
 const desk=(col,top)=>{const w=vert?T*1.3:T*.42,h=vert?T*.42:T*1.3;box(mx-w/2,my-h/2-3,w,h,top,col,5);};
 switch(r.type){
 case'gp':{desk('#7f5539','#a47148');ctx.fillStyle='#263238';const ox=(sx-mx)*.25,oy=(sy-my)*.25;rr(mx+ox-8,my+oy-9,16,10,2);ctx.fill();ctx.fillStyle=busy?'#7fd1ff':'#4f6b78';ctx.fillRect(mx+ox-6,my+oy-7,12,6);ctx.fillStyle='#fff';ctx.fillRect(mx-ox-6,my-oy-6,10,7);
  let[a,b]=C(0);box(a-13,b-16,26,26,'#b0bec5','#8a9ba4',8);ctx.fillStyle='#78909c';ctx.fillRect(a-8,b-6,16,2);ctx.fillRect(a-8,b+2,16,2);[a,b]=C(1);plant(a,b-4,.9);break;}
 case'diag':{ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(px+3,py+6,T*.62,T*.5,0,0,7);ctx.fill();ctx.fillStyle='#cfd8dc';ctx.beginPath();ctx.arc(px,py,T*.6,0,7);ctx.fill();ctx.fillStyle='#eef3f5';ctx.beginPath();ctx.arc(px,py,T*.4,0,7);ctx.fill();
  ctx.strokeStyle=r.broken?'#e8463a':busy?`hsl(${(tm*120)%360},80%,60%)`:'#90a4ae';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,T*.5,0,7);ctx.stroke();
  const[a,b]=C(0);box(a-15,b-14,30,22,'#546e7a','#37474f',8);ctx.fillStyle='#0d1b21';rr(a-11,b-11,22,12,2);ctx.fill();ctx.strokeStyle=r.broken?'#e8463a':'#5dff9b';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<20;i++){const yy=b-5+Math.sin(i*.9+tm*8)*(i%6==3?5:1.5);i?ctx.lineTo(a-10+i,yy):ctx.moveTo(a-10,yy);}ctx.stroke();break;}
 case'apt':{desk('#e0e0e0','#ffffff');ctx.fillStyle='#3cb371';ctx.fillRect(mx-(vert?T*.6:3),my-(vert?3:T*.6)-3,vert?T*1.2:6,vert?6:T*1.2);
  for(let k=0;k<2;k++){const[a,b]=C(k);box(a-16,b-18,32,26,'#d7ccc8','#a1887f',6);const cols=['#e8463a','#3a86ff','#ffb703','#9b5de5','#2a9d8f'];for(let i=0;i<4;i++){ctx.fillStyle=cols[(i+k*2)%5];rr(a-13+i*7,b-15,5,9,1.5);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(a-12+i*7,b-14,1.5,5);}}break;}
 case'lug':{ctx.fillStyle='#90a4ae';ctx.beginPath();ctx.ellipse(px,py+8,T*.42,T*.24,0,0,7);ctx.fill();ctx.fillStyle='#b0bec5';ctx.beginPath();ctx.ellipse(px,py+5,T*.42,T*.24,0,0,7);ctx.fill();
  const[a,b]=C(0);ctx.strokeStyle='#455a64';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+px)/2,b+20,px,py-6);ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(a+3,b+12,16,6,0,0,7);ctx.fill();ctx.fillStyle=r.broken?'#c66':'#ffb74d';rr(a-14,b-22,28,34,8);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(a,b-6,8,0,7);ctx.fill();
  const ang=busy?Math.sin(tm*10)*1.2:-.8;ctx.strokeStyle='#e8463a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a,b-6);ctx.lineTo(a+Math.cos(ang-1.57)*6,b-6+Math.sin(ang-1.57)*6);ctx.stroke();ctx.fillStyle='#37474f';ctx.fillRect(a-10,b+4,20,4);break;}
 case'kop':{ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(px,py,T*.85,T*.6,0,0,7);ctx.fill();
  box(px-T*.55,py-T*.28,T*1.1,T*.56,'#9d4edd','#7b2cbf',6);ctx.fillStyle='#c77dff';rr(px-T*.55,py-T*.28,T*.3,T*.56,6);ctx.fill();
  box(sx-12,sy-10,24,20,'#8d6e63','#6d4c41',5);
  let[a,b]=C(0);box(a-16,b-18,32,22,'#8d6e63','#5d4037',8);const bk=['#e8463a','#3a86ff','#ffb703','#2a9d8f','#6a4c93'];for(let i=0;i<5;i++){ctx.fillStyle=bk[i];ctx.fillRect(a-13+i*5.5,b-16,4,12);}
  [a,b]=C(1);ctx.fillStyle='#455a64';ctx.fillRect(a-1,b-14,2,20);ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.moveTo(a-9,b-12);ctx.lineTo(a+9,b-12);ctx.lineTo(a+5,b-22);ctx.lineTo(a-5,b-22);ctx.fill();break;}
 case'gips':{bed(px,py,vert);
  let[a,b]=C(0);ctx.fillStyle='#eceff1';rr(a-14,b-16,28,20,3);ctx.fill();ctx.fillStyle='#b3e5fc';rr(a-11,b-13,22,14,2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a,b-11);ctx.lineTo(a,b-1);ctx.moveTo(a-6,b-8);ctx.lineTo(a+6,b-8);ctx.moveTo(a-5,b-4);ctx.lineTo(a+5,b-4);ctx.stroke();
  [a,b]=C(1);ctx.fillStyle='#90a4ae';ctx.beginPath();ctx.ellipse(a,b,9,9,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(a,b,6,6,0,0,7);ctx.fill();break;}
 case'straal':{ctx.fillStyle='#b0bec5';ctx.beginPath();ctx.ellipse(px,py+8,T*.45,T*.25,0,0,7);ctx.fill();
  const[a,b]=C(0);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(a+3,b+12,15,6,0,0,7);ctx.fill();ctx.fillStyle=r.broken?'#c66':'#5c6bc0';rr(a-13,b-18,26,30,6);ctx.fill();ctx.fillStyle='#c5cae9';ctx.beginPath();ctx.arc(a,b-20,11,Math.PI,0);ctx.fill();
  ctx.fillStyle=busy?'#fff176':'#e8eaf6';ctx.beginPath();ctx.arc(a,b-22,5,0,7);ctx.fill();
  if(busy&&!r.broken){ctx.strokeStyle=`hsl(${55+Math.sin(tm*30)*10},100%,${60+Math.sin(tm*40)*15}%)`;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(a,b-22);let x0=a,y0=b-22;for(let i=1;i<=6;i++){const xx=a+(px-a)*i/6+(R()-.5)*10,yy=b-22+(py-6-(b-22))*i/6+(R()-.5)*10;ctx.lineTo(xx,yy);}ctx.stroke();}
  if(c[1]){const[a2,b2]=C(1);box(a2-12,b2-10,24,16,'#90a4ae','#607d8b',5);ctx.fillStyle='#00e676';ctx.fillRect(a2-8,b2-7,5,4);ctx.fillStyle='#ff5252';ctx.fillRect(a2+2,b2-7,5,4);}break;}
 case'tand':{ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(px+3,py+10,T*.5,T*.22,0,0,7);ctx.fill();ctx.fillStyle='#4dd0e1';rr(px-T*.42,py-T*.15,T*.84,T*.42,10);ctx.fill();ctx.fillStyle='#26c6da';rr(px-T*.42,py-T*.42,T*.3,T*.5,8);ctx.fill();ctx.fillStyle='#b0bec5';ctx.fillRect(px-3,py+T*.25,6,8);
  ctx.strokeStyle='#90a4ae';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(px+T*.4,py-T*.6,px+4,py-T*.38);ctx.stroke();ctx.fillStyle='#fff59d';ctx.beginPath();ctx.arc(px+4,py-T*.38,6,0,7);ctx.fill();
  if(c[0]){const[a,b]=C(0);box(a-12,b-10,24,16,'#eceff1','#b0bec5',4);ctx.fillStyle='#78909c';for(let i=0;i<3;i++)ctx.fillRect(a-8+i*6,b-7,2,9);}
  if(c[1]){const[a,b]=C(1);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(a-7,b-8);ctx.quadraticCurveTo(a,b-14,a+7,b-8);ctx.lineTo(a+5,b+6);ctx.lineTo(a+2,b);ctx.lineTo(a-2,b);ctx.lineTo(a-5,b+6);ctx.closePath();ctx.fill();ctx.strokeStyle='#cfd8dc';ctx.lineWidth=1;ctx.stroke();}break;}
 case'saal':{for(const s of r.pss)bed((s[0]+.5)*T,(s[1]+.5)*T,r.d%2==0);for(let k=0;k<2;k++){const[a,b]=C(k);box(a-10,b-12,20,18,'#eceff1','#b0bec5',5);ctx.fillStyle='#e8463a';ctx.fillRect(a-1.5,b-9,3,10);ctx.fillRect(a-5,b-5.5,10,3);}break;}
 case'pers':{let[a,b]=C(0);box(a-18,b-14,36,22,'#e76f51','#c44f33',6);ctx.fillStyle='#f4a261';rr(a-15,b-12,14,12,4);ctx.fill();rr(a+1,b-12,14,12,4);ctx.fill();
  box(px-14,py-9,28,18,'#8d6e63','#6d4c41',4);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px-5,py,3.5,0,7);ctx.arc(px+6,py-2,3.5,0,7);ctx.fill();
  [a,b]=C(1);box(a-12,b-18,24,26,'#455a64','#263238',6);ctx.fillStyle='#ffb703';ctx.fillRect(a-3,b-12,6,3);ctx.fillStyle='#fff';ctx.fillRect(a-4,b-3,8,7);
  ctx.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<3;i++){const k=(tm*.8+i/3)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.arc(a+Math.sin(k*6+i)*3,b-6-k*18,2+k*3,0,7);ctx.fill();}ctx.globalAlpha=1;
  if(c[2]){[a,b]=C(2);plant(a,b-4,.85);}break;}
 case'nav':{for(let k=0;k<2;k++){const[a,b]=C(k);box(a-18,b-14,36,22,'#eceff1','#b0bec5',6);const cols=['#5dff9b','#ff6b9b','#6bc8ff'];for(let i=0;i<3;i++){const fx=a-11+i*11,fy=b-4;ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.moveTo(fx-2,fy-9);ctx.lineTo(fx+2,fy-9);ctx.lineTo(fx+5,fy);ctx.lineTo(fx-5,fy);ctx.fill();ctx.fillStyle=cols[(i+k)%3];ctx.beginPath();ctx.moveTo(fx-3.5,fy-3);ctx.lineTo(fx+3.5,fy-3);ctx.lineTo(fx+5,fy);ctx.lineTo(fx-5,fy);ctx.fill();
   const q=(tm*1.3+i*.37+k*.2)%1;ctx.globalAlpha=1-q;ctx.beginPath();ctx.arc(fx,fy-10-q*12,1.6+q*1.5,0,7);ctx.fill();ctx.globalAlpha=1;}}
  if(c[2]){const[a,b]=C(2);ctx.fillStyle='#37474f';ctx.fillRect(a-3,b-14,6,16);ctx.beginPath();ctx.arc(a,b+4,7,0,7);ctx.fill();ctx.fillStyle='#90a4ae';ctx.fillRect(a-1,b-20,6,8);}break;}
 case'klas':{ctx.fillStyle='#2e4a3a';const bw=vert?T*1.4:T*.3,bh=vert?T*.3:T*1.4;rr(sx-bw/2,sy-bh/2-(vert?14:0),bw,bh,3);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(sx-8,sy-(vert?16:4));ctx.lineTo(sx+6,sy-(vert?14:2));ctx.stroke();
  for(const s of [r.ps,...c.slice(0,2)]){const a=(s[0]+.5)*T,b=(s[1]+.5)*T;box(a-12,b-6,24,14,'#c9a27e','#8d6e63',4);}break;}
 }
 if(ROOMS[r.type].m&&r.broken){const lx=r.x*T+T*.4,ly=r.y*T+T*.35;ctx.fillStyle=Math.sin(tm*12)>0?'#ff3b30':'#7a1d18';ctx.beginPath();ctx.arc(lx,ly,6,0,7);ctx.fill();ctx.fillStyle='rgba(255,59,48,.25)';ctx.beginPath();ctx.arc(lx,ly,13,0,7);ctx.fill();}
}
function drawItem(it){const X=it.x*T,Y=it.y*T,cx=X+T/2,tm=G.time;
 if(it.type=='desk'){box(X+2,Y+8,T-4,T-22,'#c9a27e','#8d6e63',10);ctx.fillStyle='#263238';rr(cx-9,Y+5,18,12,2);ctx.fill();ctx.fillStyle='#7fd1ff';ctx.fillRect(cx-7,Y+7,14,8);ctx.fillStyle='#e0b43c';ctx.beginPath();ctx.arc(cx+12,Y+20,4.5,Math.PI,0);ctx.fill();ctx.fillRect(cx+7,Y+20,10,2);}
 else if(it.type=='bench'){ctx.fillStyle='rgba(0,0,0,.15)';rr(X+5,Y+20,T-8,16,5);ctx.fill();ctx.fillStyle='#78909c';ctx.fillRect(X+6,Y+26,T-12,3);ctx.fillRect(X+8,Y+28,3,9);ctx.fillRect(X+T-11,Y+28,3,9);
  for(let i=0;i<3;i++){ctx.fillStyle='#3a86ff';rr(X+4+i*13.5,Y+14,12,13,4);ctx.fill();ctx.fillStyle='#5fa0ff';rr(X+4+i*13.5,Y+14,12,5,3);ctx.fill();}}
 else if(it.type=='plant')plant(cx,Y+T/2+2,1.1);
 else if(it.type=='drink'){box(X+7,Y+2,T-14,T-12,'#e8463a','#b5281d',8);ctx.fillStyle='#bfe9ff';rr(X+11,Y+6,T-28,T-22,3);ctx.fill();const cols=['#ffb703','#2a9d8f','#e8463a','#6a4c93'];for(let r=0;r<3;r++)for(let k=0;k<2;k++){ctx.fillStyle=cols[(r+k)%4];ctx.fillRect(X+13+k*8,Y+9+r*7,5,5);}ctx.fillStyle='#fff';ctx.fillRect(X+T-15,Y+10,4,8);ctx.fillStyle=Math.sin(tm*3)>0?'#fff59d':'#fffde7';ctx.fillRect(X+9,Y+3,T-18,2);}
 else if(it.type=='tree'){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(cx+2,Y+T-6,16,5,0,0,7);ctx.fill();ctx.fillStyle='#795548';ctx.fillRect(cx-3,Y+T-14,6,8);
  for(let k=0;k<3;k++){const w=22-k*5,yb=Y+T-12-k*10;ctx.fillStyle=k%2?'#2e7d32':'#388e3c';ctx.beginPath();ctx.moveTo(cx-w,yb);ctx.lineTo(cx+w,yb);ctx.lineTo(cx,yb-16);ctx.closePath();ctx.fill();}
  const bc=['#e8463a','#ffd166','#40c4ff','#ff80ab'];[[-10,-16],[8,-18],[-4,-26],[6,-30],[-12,-14],[0,-36]].forEach(([dx,dy],i)=>{ctx.fillStyle=Math.sin(tm*3+i)>0?bc[i%4]:'#fff59d';ctx.beginPath();ctx.arc(cx+dx,Y+T+dy,2.6,0,7);ctx.fill();});
  ctx.fillStyle='#ffd740';ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r2=i%2?3:7;ctx.lineTo(cx+Math.cos(a)*r2,Y+5+Math.sin(a)*r2);}ctx.fill();
  ctx.fillStyle='#9b5de5';rr(cx+8,Y+T-14,9,8,2);ctx.fill();ctx.fillStyle='#e8463a';rr(cx-17,Y+T-13,8,7,2);ctx.fill();}
 else if(it.type=='toilet'){ctx.fillStyle='#d6ecf5';rr(X+3,Y+3,T-6,T-6,5);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(X+3+i*10.5,Y+3);ctx.lineTo(X+3+i*10.5,Y+T-3);ctx.moveTo(X+3,Y+3+i*10.5);ctx.lineTo(X+T-3,Y+3+i*10.5);ctx.stroke();}
  ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(cx+2,Y+30,11,13,0,0,7);ctx.fill();ctx.fillStyle='#fff';rr(cx-11,Y+6,22,9,3);ctx.fill();ctx.beginPath();ctx.ellipse(cx,Y+27,10,12,0,0,7);ctx.fill();ctx.fillStyle='#b3e5fc';ctx.beginPath();ctx.ellipse(cx,Y+28,6,8,0,0,7);ctx.fill();}
}
/* ---- mense ---- */
function person(cx,cy,L,o){
 const s=L.kid?.78:1,fy=cy+15,t=G.time*13+o.ph,w=o.walk?Math.sin(t):0,role=L.role,ill=o.ill,dir=o.dir||'d',side=dir=='l'?-1:dir=='r'?1:0,back=dir=='u';
 const legH=10*s,bodyH=13*s,bodyW=15*s,top=fy-legH-bodyH;
 const pants={doc:'#34506b',nurse:'#2a9d8f',recep:'#3d405b',handy:'#e76f51',vip:'#2b2d42',santa:'#d62828'}[role]||L.pants;
 const shirt={doc:'#8ecae6',nurse:'#2a9d8f',recep:'#7b2cbf',handy:'#e76f51',vip:'#2b2d42',santa:'#d62828'}[role]||L.shirt;
 const xhat=(L.santa||(role&&role!='vip'&&role!='santa'&&xmasOn()));
 ctx.save();ctx.globalAlpha=o.alpha==null?1:o.alpha;
 if(ill&&L.ail=='dans')ctx.translate(0,-Math.abs(Math.sin(G.time*8+o.ph))*5);
 if(ill&&L.ail=='slaap')ctx.translate(Math.sin(G.time*1.5+o.ph)*2,0);
 if(ill&&L.ail=='rubber'){ctx.strokeStyle=pants;ctx.lineWidth=5*s;ctx.lineCap='round';for(const k of[-1,1]){ctx.beginPath();ctx.moveTo(cx+k*3.5*s,fy-legH);ctx.quadraticCurveTo(cx+k*3.5*s+Math.sin(t*.6+k)*8,fy-legH/2,cx+k*3.5*s,fy-1);ctx.stroke();}}
 else{ctx.fillStyle=pants;const l1=Math.max(0,w)*3,l2=Math.max(0,-w)*3;rr(cx-6*s,fy-legH,5*s,legH-l1,1.5);ctx.fill();rr(cx+1*s,fy-legH,5*s,legH-l2,1.5);ctx.fill();
  ctx.fillStyle='#2b2b2b';rr(cx-6.6*s+side*1.5,fy-2.5-l1,6.2*s,3.5,1.5);ctx.fill();rr(cx+.4*s+side*1.5,fy-2.5-l2,6.2*s,3.5,1.5);ctx.fill();}
 const arm=role=='doc'?'#f4f6f8':shirt,sw=w*1.8;
 ctx.fillStyle=arm;rr(cx-bodyW/2-4*s,top+2+sw,4.5*s,11*s,2.2);ctx.fill();rr(cx+bodyW/2-.5*s,top+2-sw,4.5*s,11*s,2.2);ctx.fill();
 ctx.fillStyle=L.skin;ctx.beginPath();ctx.arc(cx-bodyW/2-1.8*s,top+13.5*s+sw,2.4*s,0,7);ctx.fill();ctx.beginPath();ctx.arc(cx+bodyW/2+1.8*s,top+13.5*s-sw,2.4*s,0,7);ctx.fill();
 ctx.fillStyle=shirt;rr(cx-bodyW/2,top,bodyW,bodyH+1,5*s);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.15)';rr(cx-bodyW/2+2,top+1,4,bodyH-3,2);ctx.fill();
 if(role=='santa'){ctx.fillStyle='#fff';ctx.fillRect(cx-bodyW/2,top+bodyH-3,bodyW,3);ctx.fillRect(cx-1.5,top,3,bodyH);ctx.fillStyle='#222';ctx.fillRect(cx-bodyW/2,top+bodyH-6,bodyW,2.5);ctx.fillStyle='#ffd166';ctx.fillRect(cx-2,top+bodyH-6.5,4,3.5);}
 if(role=='vip'&&!back){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(cx-3,top);ctx.lineTo(cx,top+6);ctx.lineTo(cx+3,top);ctx.fill();ctx.fillStyle='#e8463a';ctx.fillRect(cx-1,top+2,2,7);ctx.fillStyle='#f5deb3';rr(cx+bodyW/2-2,top+4,8,10,1);ctx.fill();ctx.fillStyle='#888';ctx.fillRect(cx+bodyW/2,top+6,4,1);ctx.fillRect(cx+bodyW/2,top+9,4,1);}
 if(!back){
  if(role=='doc'){ctx.fillStyle='#f4f6f8';rr(cx-bodyW/2-1,top,bodyW/2-.5,bodyH+5,4);ctx.fill();rr(cx+1.5,top,bodyW/2-.5,bodyH+5,4);ctx.fill();ctx.strokeStyle='#37474f';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(cx,top+2,4.5,.3,Math.PI-.3);ctx.stroke();ctx.fillStyle='#90a4ae';ctx.beginPath();ctx.arc(cx+2,top+8.5,1.9,0,7);ctx.fill();ctx.fillStyle='#e8463a';ctx.fillRect(cx-6,top+5,3,1.5);}
  if(role=='nurse'){ctx.fillStyle='#fff';ctx.fillRect(cx-2,top+4,4,4);ctx.fillStyle='#e8463a';ctx.fillRect(cx-.7,top+4.5,1.4,3);ctx.fillRect(cx-1.5,top+5.3,3,1.4);}
  if(role=='handy'){ctx.fillStyle='#f4a261';rr(cx-4.5,top+2,9,7,2);ctx.fill();}
  if(role=='recep'){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(cx-3.5,top);ctx.lineTo(cx,top+5);ctx.lineTo(cx+3.5,top);ctx.fill();}
  if(ill&&L.ail=='spikkel'){ctx.fillStyle='#9b4dca';for(const[dx,dy]of[[-4,4],[4,7],[-1,10],[5,2]]){ctx.beginPath();ctx.arc(cx+dx*s,top+dy*s,1.5,0,7);ctx.fill();}}
 }else if(role=='doc'){ctx.fillStyle='#f4f6f8';rr(cx-bodyW/2-1,top,bodyW+2,bodyH+5,4);ctx.fill();}
 if(role=='handy'){ctx.fillStyle='#ffd166';ctx.fillRect(cx-bodyW/2,top+bodyH-4,bodyW,2.5);}
 const hb=ill&&L.ail=='ballon',hr=7.6*s*(hb?1.7+Math.sin(G.time*3+o.ph)*.06:1),hy=top-hr+2.5*s;
 ctx.save();ctx.translate(cx,hy);if(ill&&L.ail=='draai')ctx.rotate(Math.sin(G.time*5+o.ph)*.55);
 if(L.hs==1&&!role){ctx.fillStyle=L.hair;rr(-hr-1.2,-hr*.35,hr*2+2.4,hr*1.4,5);ctx.fill();}
 let skin=hb?'#f9b4c4':ill&&L.ail=='blou'?'#6fa8dc':L.skin;
 if(ill&&L.ail=='haar'){ctx.fillStyle=L.hair=='#dcdcdc'?'#bdbdbd':L.hair;const g2=1.9+Math.sin(G.time*2+o.ph)*.1;ctx.beginPath();ctx.arc(0,-hr*.5,hr*g2,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,hr*.3,hr*g2*1.05,hr*1.1,0,0,7);ctx.fill();}ctx.fillStyle=skin;ctx.beginPath();ctx.arc(0,0,hr,0,7);ctx.fill();
 if(o.green){ctx.fillStyle='rgba(120,200,90,.35)';ctx.beginPath();ctx.arc(0,0,hr,0,7);ctx.fill();}
 if(hb){ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-hr*.45,-hr*.45,hr*.22,hr*.12,-.6,0,7);ctx.fill();}
 ctx.fillStyle=L.hair;
 if(back){if(L.hs!=3||role){ctx.beginPath();ctx.arc(0,-hr*.05,hr*1.03,0,7);ctx.fill();}}
 else if(L.hs==3&&!role){ctx.beginPath();ctx.arc(-hr*.9,-1,hr*.35,0,7);ctx.arc(hr*.9,-1,hr*.35,0,7);ctx.fill();}
 else{ctx.beginPath();ctx.arc(side*hr*.12,-hr*.12,hr*1.04,Math.PI*1.02,Math.PI*1.98);ctx.fill();if(L.hs==2&&!role){ctx.beginPath();ctx.arc(-side*hr*.6,-hr*1.0,hr*.42,0,7);ctx.fill();}}
 if(role=='nurse'&&!xhat){ctx.fillStyle='#fff';rr(-hr*.75,-hr*1.28,hr*1.5,hr*.6,2);ctx.fill();ctx.fillStyle='#e8463a';ctx.fillRect(-1,-hr*1.22,2,hr*.48);ctx.fillRect(-hr*.22,-hr*1.02,hr*.44,2);}
 if(role=='handy'&&!xhat){ctx.fillStyle='#f77f00';ctx.beginPath();ctx.arc(0,-hr*.25,hr*1.02,Math.PI,0);ctx.fill();ctx.fillRect(side<0?-hr*1.3:-hr*1.1,-hr*.32,hr*2.4,hr*.28);}
 if(role=='recep'&&!back){ctx.strokeStyle='#263238';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,-1,hr*1.08,Math.PI*1.05,Math.PI*1.95);ctx.stroke();}
 if(role=='santa'&&!back){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,hr*.55,hr*1.05,hr*.85,0,0,Math.PI);ctx.fill();ctx.beginPath();ctx.ellipse(0,hr*.35,hr*.95,hr*.3,0,0,7);ctx.fill();}
 if(role=='santa'||xhat)santaHat(hr,side);
 if(role=='vip'){ctx.fillStyle='#111';ctx.fillRect(-hr*1.2,-hr*.75,hr*2.4,hr*.28);rr(-hr*.75,-hr*2.1,hr*1.5,hr*1.4,2);ctx.fill();ctx.fillStyle='#b71c1c';ctx.fillRect(-hr*.75,-hr*.95,hr*1.5,hr*.22);}
 if(ill&&L.ail=='hoender'){ctx.fillStyle='#e63946';for(let i=-1;i<=1;i++){ctx.beginPath();ctx.arc(i*hr*.32,-hr*1.05-(i?0:2),hr*.26,0,7);ctx.fill();}}
 if(!back){
  const ex=hr*.36,ey=hr*.08,ox=side*hr*.28;
  if(ill&&L.ail=='draai'){ctx.strokeStyle='#333';ctx.lineWidth=1;for(const k of[-1,1]){ctx.beginPath();for(let a=0;a<12;a+=.5){const r2=a*.18,X=ox+k*ex+Math.cos(a+G.time*8)*r2,Y=ey+Math.sin(a+G.time*8)*r2;a?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.stroke();}}
  else if(ill&&L.ail=='slaap'){ctx.strokeStyle='#333';ctx.lineWidth=1.2;for(const k of[-1,1]){ctx.beginPath();ctx.arc(ox+k*ex,ey-1,1.8,.2,Math.PI-.2);ctx.stroke();}}
  else{ctx.fillStyle='#222';ctx.beginPath();ctx.arc(ox-ex,ey,1.35*s,0,7);ctx.arc(ox+ex,ey,1.35*s,0,7);ctx.fill();}
  if(L.glasses&&!role){ctx.strokeStyle='#444';ctx.lineWidth=1;ctx.beginPath();ctx.arc(ox-ex,ey,2.8,0,7);ctx.moveTo(ox+ex+2.8,ey);ctx.arc(ox+ex,ey,2.8,0,7);ctx.stroke();}
  if(ill&&L.ail=='griep'){ctx.fillStyle='#ff6b6b';ctx.beginPath();ctx.arc(ox,ey+3,2.2,0,7);ctx.fill();}
  if(ill&&L.ail=='rooineus'){const pr=3.2+Math.sin(G.time*5+o.ph)*.6,g3=ctx.createRadialGradient(ox,ey+3,0,ox,ey+3,pr*3.5);g3.addColorStop(0,'rgba(255,60,60,.7)');g3.addColorStop(1,'rgba(255,60,60,0)');ctx.fillStyle=g3;ctx.beginPath();ctx.arc(ox,ey+3,pr*3.5,0,7);ctx.fill();ctx.fillStyle='#ff1744';ctx.beginPath();ctx.arc(ox,ey+3,pr,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(ox-1,ey+2,1,0,7);ctx.fill();}
  if(ill&&L.ail=='lekkers'){ctx.fillStyle='rgba(255,105,135,.45)';ctx.beginPath();ctx.arc(ox-ex-1.5,ey+3.5,2.4,0,7);ctx.arc(ox+ex+1.5,ey+3.5,2.4,0,7);ctx.fill();}
  ctx.strokeStyle='#5a2e1e';ctx.lineWidth=1.3;ctx.lineCap='round';ctx.beginPath();const my=hr*.45;
  if(o.mood>0)ctx.arc(ox,my-2,hr*.32,.2,Math.PI-.2);
  else if(o.mood<0||o.frown)ctx.arc(ox,my+2.5,hr*.28,Math.PI+.35,-.35);
  else if(ill&&L.ail=='hoender'){ctx.fillStyle='#ffb703';ctx.moveTo(ox-2.5,my-1);ctx.lineTo(ox+2.5,my-1);ctx.lineTo(ox+side*2,my+2.5);ctx.closePath();ctx.fill();}
  else{ctx.moveTo(ox-hr*.2,my);ctx.lineTo(ox+hr*.2,my);}
  ctx.stroke();
  if(o.mood<0){ctx.beginPath();ctx.moveTo(ox-ex-2.5,ey-3.5);ctx.lineTo(ox-ex+2,ey-2);ctx.moveTo(ox+ex+2.5,ey-3.5);ctx.lineTo(ox+ex-2,ey-2);ctx.stroke();}
 }
 ctx.restore();
 if(ill&&L.ail=='lekkers'){const lx=cx+bodyW/2+3*s,ly=top+6*s;ctx.strokeStyle='#eee';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(lx,ly+8);ctx.lineTo(lx,ly-2);ctx.stroke();const cl=['#ff4d6d','#ffd166','#06d6a0'];for(let i=0;i<3;i++){ctx.fillStyle=cl[i];ctx.beginPath();ctx.arc(lx,ly-5,5-i*1.6,0,7);ctx.fill();}}
 ctx.restore();
}
function bubble(x,y,col,e){ctx.fillStyle=col;ctx.strokeStyle='rgba(20,48,58,.3)';ctx.lineWidth=1.2;rr(x-11,y-10,22,19,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-2,y+9);ctx.lineTo(x+4,y+9);ctx.lineTo(x+5,y+14);ctx.closePath();ctx.fill();emo(e,x,y,13)}
function speech(x,y,txt){ctx.font='700 12px "Baloo 2",sans-serif';const w=Math.min(170,ctx.measureText(txt).width+14),X=Math.max(w/2+4,Math.min(W*T-w/2-4,x));
 ctx.fillStyle='rgba(255,255,255,.96)';ctx.strokeStyle='rgba(20,48,58,.35)';ctx.lineWidth=1.2;rr(X-w/2,y-12,w,22,10);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(x-4,y+10);ctx.lineTo(x+4,y+10);ctx.lineTo(x,y+16);ctx.closePath();ctx.fill();ctx.fillStyle='#14303a';ctx.fillText(txt,X,y-.5,w-8);}
function burst(x,y,n,cols,up){for(let i=0;i<n;i++){const a=R()*6.28,v=40+R()*70;G.parts.push({x:(x+.5)*T,y:(y+.5)*T-12,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(up||60),g:160,life:1+R()*.5,col:cols[i%cols.length],sz:2+R()*2.5,sq:1})}}
function smoke(x,y){G.parts.push({x,y,vx:(R()-.5)*10,vy:-22-R()*10,g:0,life:1.6,col:'rgba(90,90,90,.45)',sz:4,grow:6})}

/* ---- nag ---- */
const nc=document.createElement('canvas'),nx=nc.getContext('2d');
function nightLayer(dark){
 if(nc.width!==cv.width||nc.height!==cv.height){nc.width=cv.width;nc.height=cv.height;}
 nx.setTransform(1,0,0,1,0,0);nx.clearRect(0,0,nc.width,nc.height);nx.setTransform(S,0,0,S,0,0);
 nx.globalCompositeOperation='source-over';nx.fillStyle=`rgba(10,18,52,${.64*dark})`;nx.fillRect(0,0,W*T,H*T);
 nx.globalCompositeOperation='destination-out';
 const hole=(x,y,r)=>{const g=nx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');nx.fillStyle=g;nx.beginPath();nx.arc(x,y,r,0,7);nx.fill();};
 for(const r of G.rooms)hole((r.x+r.w/2)*T,(r.y+r.h/2)*T,Math.max(r.w,r.h)*T*.6);
 for(let y=2;y<H-1;y+=4)for(let x=2;x<W-1;x+=4)if(!tl(x,y).room)hole((x+.5)*T,(y+.5)*T,T*1.35);
 hole((EX+.5)*T,(H-1)*T,T*1.5);
 nx.globalCompositeOperation='source-over';
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(nc,0,0);ctx.setTransform(S,0,0,S,0,0);
 ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,190,90,${.05*dark})`;
 for(const r of G.rooms){ctx.beginPath();ctx.arc((r.x+r.w/2)*T,(r.y+r.h/2)*T,Math.max(r.w,r.h)*T*.45,0,7);ctx.fill();}
 ctx.globalCompositeOperation='source-over';
 for(let y=2;y<H-1;y+=4)for(let x=2;x<W-1;x+=4)if(!tl(x,y).room){ctx.fillStyle=`rgba(255,236,170,${.9*dark})`;ctx.beginPath();ctx.arc((x+.5)*T,(y+.5)*T-T*.35,3,0,7);ctx.fill();}
}

/* ---- hoof-tekenfunksie ---- */
function draw(){
 if(G.dirty||bgc.width!==cv.width)drawStatic();
 const shx=G.shake>0?(R()-.5)*10*Math.min(1,G.shake):0,shy=G.shake>0?(R()-.5)*8*Math.min(1,G.shake):0;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#16313d';if(shx)ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(bgc,shx*S,shy*S);
 ctx.setTransform(S,0,0,S,shx*S,shy*S);ctx.textAlign='center';ctx.textBaseline='middle';
 const tm=G.time;if(xmasOn())fairy();
 if(seasonIdx()==2){ctx.fillStyle='#fff';for(let x=2;x<W-2;x+=3)for(let k=0;k<5;k++){const fx=x*T+8+((k*23+tm*9)%(T*1.4)),fy=10+((k*31+tm*14)%(T-22));ctx.beginPath();ctx.arc(fx,fy,1.4,0,7);ctx.fill();}}
 for(const r of G.rooms){
  if(r.bt>0){const p=1-r.bt/1.4;roomFloor(ctx,r,p);roomWalls(ctx,r,p);
   ctx.strokeStyle='#e0a030';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(r.x*T+3,r.y*T+3,r.w*T-6,r.h*T-6);ctx.setLineDash([]);
   emo('🏗️',(r.x+r.w/2)*T,(r.y+r.h/2)*T,30,.9);continue;}
  furn(r);const X=r.x*T,Y=r.y*T;
  if(r.type=='nav'&&G.resQ.length&&r.svc.st&&r.svc.st.state=='work')bar(X+T*.5,Y+r.h*T-(r.d==0?22:14),(r.w-1)*T,G.rp/RCOST,'#3aa6c9');
  if(ROOMS[r.type].m&&!r.broken&&r.wear>=6)emo('🔧',X+T*(r.w-.45),Y+T*.55,15,.85);
 }
 for(const it of G.items)drawItem(it);
 for(const l of G.litter){const X=(l.x+.5)*T+8,Y=(l.y+.5)*T+10;if(l.e=='💧'){ctx.fillStyle='rgba(100,181,246,.7)';ctx.beginPath();ctx.ellipse(X-4,Y,13,7,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(X-8,Y-2,4,1.6,0,0,7);ctx.fill();}else emo(l.e,X,Y,16);}
 if(tool&&(tool.k=='room'||tool.k=='item')&&pend){
  if(tool.k=='room'){const r=geom(tool.t,pend.x,pend.y,doorDir,bigSel),ok=canRoom(r)&&(tool.mv||G.money>=roomCost(tool.t,bigSel));
   ctx.fillStyle=ok?'rgba(42,138,74,.3)':'rgba(232,70,58,.3)';ctx.fillRect(r.x*T,r.y*T,r.w*T,r.h*T);ctx.strokeStyle=ok?'#2a8a4a':'#e8463a';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.strokeRect(r.x*T,r.y*T,r.w*T,r.h*T);ctx.setLineDash([]);
   ctx.fillStyle=ok?'rgba(42,138,74,.6)':'rgba(232,70,58,.6)';rr(r.out[0]*T+10,r.out[1]*T+10,T-20,T-20,6);ctx.fill();emo('🚪',(r.dt[0]+.5)*T,(r.dt[1]+.5)*T,24);for(const s of r.pss)emo(ROOMS[tool.t].e,(s[0]+.5)*T,(s[1]+.5)*T,28,.7);}
  else{const ok=itemOk(tool.t,pend.x,pend.y);ctx.fillStyle=ok?'rgba(42,138,74,.35)':'rgba(232,70,58,.35)';ctx.fillRect(pend.x*T,pend.y*T,T,T);ctx.strokeStyle=ok?'#2a8a4a':'#e8463a';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.strokeRect(pend.x*T+1.5,pend.y*T+1.5,T-3,T-3);ctx.setLineDash([]);
   for(const sp of itemSpots(tool.t,pend.x,pend.y)){ctx.fillStyle=ok?'rgba(42,138,74,.25)':'rgba(232,70,58,.25)';rr(sp[0]*T+12,sp[1]*T+12,T-24,T-24,5);ctx.fill();}
   ctx.globalAlpha=.8;drawItem({type:tool.t,x:pend.x,y:pend.y});ctx.globalAlpha=1;}
 }
 for(const g of G.gifts)gift(g);for(const m of G.mice)mouse(m);
 const ag=[...G.pats.filter(p=>p.state!='emWait').map(p=>[p,1]),...G.staff.map(a=>[a,0]),...(G.vipA?[[G.vipA,2]]:[])].sort((a,b)=>a[0].y-b[0].y);
 for(const[a,isP]of ag){
  const cx=(a.x+.5)*T,cy=(a.y+.5)*T-4,sit=isP&&a.bench&&a.state=='waiting'&&Math.round(a.x)==a.bench.x&&Math.round(a.y)==a.bench.y;
  if(isP===2){ctx.fillStyle='rgba(255,209,102,.55)';ctx.beginPath();ctx.ellipse(cx,cy+19,15,6.5,0,0,7);ctx.fill();ctx.strokeStyle='#e0a800';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);
   person(cx,cy,a.look,{walk:a.mv,ph:a.ph,mood:a.santa?1:0,dir:a.state=='look'?'d':a.dir});emo(a.santa?'🎅':'📋',cx+16,cy-26,15);continue;}
  if(isP){ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(cx,cy+19,11,4.5,0,0,7);ctx.fill();}
  else{ctx.fillStyle='rgba(46,204,113,.5)';ctx.beginPath();ctx.ellipse(cx,cy+19,14,6,0,0,7);ctx.fill();ctx.strokeStyle='#1e9e57';ctx.lineWidth=2;ctx.stroke();}
  if(isP){
   if(a.em){ctx.strokeStyle=Math.sin(tm*8)>0?'#e8463a':'#ff9f95';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy+19,15,6.5,0,0,7);ctx.stroke();}
   if(a.inf>0&&!a.vac){const g=ctx.createRadialGradient(cx,cy,4,cx,cy,24);g.addColorStop(0,'rgba(120,230,90,.45)');g.addColorStop(1,'rgba(120,230,90,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,24,0,7);ctx.fill();}
   const ill=a.mood<=0;
   if(ill&&a.ail=='verdwyn'){ctx.strokeStyle='rgba(120,180,255,.5)';ctx.lineWidth=1;ctx.setLineDash([2,3]);ctx.beginPath();ctx.ellipse(cx,cy+2,12,20,0,0,7);ctx.stroke();ctx.setLineDash([]);}
   person(cx,cy-(sit?3:0),a.look,{walk:a.mv,ph:a.ph,mood:a.mood,ill,dir:sit||a.state=='inService'||a.state=='waiting'?'d':(ill&&a.ail=='spieel'?{u:'d',d:'u',l:'r',r:'l'}[a.dir]||'d':a.dir),green:!a.mood&&a.hp<35,alpha:ill&&a.ail=='verdwyn'?.28+Math.sin(tm*2+a.ph)*.08:1,frown:a.pat<35||a.hp<35});
   const hb=ill&&a.ail=='ballon'?12:0;
   if(a.inf>0&&!a.vac)emo('🦠',cx+15,cy-20-hb,12);
   if(a.state=='toToilet')bubble(cx-17,cy-26-hb,'#fff','🚻');
   else if(!a.mood&&a.state!='inService'){const lost=a.state=='lost'||a.state=='toLost';bubble(cx-17,cy-26-hb,lost?'#ffcdc8':'#fff',a.need=='desk'?'🛎️':ROOMS[a.need].e);}
   if(a.state=='inService'&&a.svc){bar(cx-14,cy-34-hb,28,1-a.t/a.svc.t,'#2a8a4a');}
   else if(!a.mood&&!a.em&&a.state!='toService'){const f=a.pat/100;bar(cx-2,cy-36-hb,26,f,f>.5?'#3cb371':f>.25?'#ffb02e':'#e8463a');}
  }else{
   person(cx,cy,a.look,{walk:a.mv,ph:a.id,mood:0,dir:a.state=='work'||a.state=='rest'||a.state=='train'?'d':a.dir,frown:a.e<30||a.hap<30});
   if(a.state=='sweep'){ctx.save();ctx.translate(cx+12,cy+6);ctx.rotate(Math.sin(tm*18)*.5);ctx.fillStyle='#8d6e63';ctx.fillRect(-1,-14,2,16);ctx.fillStyle='#ffd166';rr(-5,1,10,6,2);ctx.fill();ctx.restore();}
   if(a.state=='fixing'){ctx.save();ctx.translate(cx+12,cy-2);ctx.rotate(Math.sin(tm*16)*.7);ctx.fillStyle='#90a4ae';ctx.fillRect(-1.5,-9,3,12);ctx.beginPath();ctx.arc(0,-10,3.5,0,7);ctx.fill();ctx.restore();if(R()<.3)G.parts.push({x:cx+14,y:cy-10,vx:(R()-.5)*60,vy:-40,g:200,life:.4,col:'#ffd166',sz:1.5});}
   if(a.state=='vac')emo('💉',cx+13,cy,14);
   if(a.state=='train')emo('📖',cx+13,cy+2,13);
   if(a.pin)emo('📌',cx-14,cy-24,12);
   if(a.ask)emo('💬',cx+14,cy-26,15);
   else if(a.state=='rest'){ctx.font='800 13px "Baloo 2",sans-serif';ctx.fillStyle='#24495b';ctx.fillText('z',cx+12,cy-22-(tm*8%6));ctx.fillText('Z',cx+17,cy-30-(tm*8%6));}
   else if(a.e<30){ctx.fillStyle='#7fc8ff';ctx.beginPath();ctx.ellipse(cx+9,cy-20+(tm*20%6),1.8,2.6,0,0,7);ctx.fill();}
   if(a.e<60&&a.state!='rest')bar(cx-12,cy+23,24,a.e/100,a.e<30?'#e8463a':'#ffb02e');
  }
 }
 for(const p of G.parts){ctx.globalAlpha=Math.max(0,Math.min(1,p.life));ctx.fillStyle=p.col;if(p.sq){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.x*.1);ctx.fillRect(-p.sz,-p.sz/2,p.sz*2,p.sz);ctx.restore();}else{ctx.beginPath();ctx.arc(p.x,p.y,p.sz,0,7);ctx.fill();}}
 ctx.globalAlpha=1;

 for(const r of G.rooms){const X=r.x*T,Y=r.y*T;if(r.svc&&r.type!='nav'&&!(r.bt>0))badge(r.svc,X+r.w*T-6,r.d==2?Y+18:Y+r.h*T-18);}
 for(const it of G.items)if(it.svc)badge(it.svc,it.x*T+T+30,it.y*T+T/2);
 const g=ctx.createRadialGradient(W*T/2,H*T/2,Math.min(W,H)*T*.45,W*T/2,H*T/2,Math.max(W,H)*T*.62);g.addColorStop(0,'rgba(10,30,40,0)');g.addColorStop(1,'rgba(10,30,40,.22)');ctx.fillStyle=g;ctx.fillRect(0,0,W*T,H*T);
 for(const p of G.pats)if(p.say&&p.state!='emWait'){const hb=p.mood<=0&&p.ail=='ballon'?12:0;speech((p.x+.5)*T,(p.y+.5)*T-58-hb,p.say.txt);}
 ctx.font='800 17px "Baloo 2",sans-serif';ctx.lineWidth=4;ctx.strokeStyle='rgba(20,48,58,.8)';
 for(const f of G.floats){ctx.globalAlpha=Math.min(1,f.t);const x=(f.x+.5)*T,y=(f.y+.5)*T-24;ctx.strokeText(f.txt,x,y);ctx.fillStyle=f.col;ctx.fillText(f.txt,x,y);}
 ctx.globalAlpha=1;
}
