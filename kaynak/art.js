// Çizim katmanı: izometrik binalar, sokak karakterleri, portreler
const TW=32, TH=16;
const iso=(x,y,z=0)=>[(x-y)*TW,(x+y)*TH-z];
const shadeCache={},x6=h=>h.length==4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h;
function sh(hex,f){ // f<0 koyult, f>0 aç
  const k=hex+f; if(shadeCache[k])return shadeCache[k];
  const n=parseInt(x6(hex).slice(1),16), t=f<0?[30,18,44]:[255,238,205], a=Math.abs(f);
  const m=(v,i)=>Math.round(v+(t[i]-v)*a);
  return shadeCache[k]=`rgb(${m(n>>16,0)},${m(n>>8&255,1)},${m(n&255,2)})`;
}
function mix(a,b,t){const p=parseInt(x6(a).slice(1),16),q=parseInt(x6(b).slice(1),16);
  return '#'+[16,8,0].map(s=>Math.round((p>>s&255)+((q>>s&255)-(p>>s&255))*t).toString(16).padStart(2,'0')).join('')}
function rng(seed){let a=seed*7919+13|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function poly(c,pts,fill,stroke){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
  if(fill){c.fillStyle=fill;c.fill()} if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
let TIER=0;const tc={};const tcol=c=>TIER?tc[c+TIER]||(tc[c+TIER]=mix(c,TIER==1?'#e9e2d8':'#a9c4d2',TIER==1?.34:.5)):c;
function box(c,x,y,z,w,d,h,col,top){if(TIER&&w>.8)col=tcol(col);
  poly(c,[iso(x,y+d,z),iso(x+w,y+d,z),iso(x+w,y+d,z+h),iso(x,y+d,z+h)],sh(col,.07));
  poly(c,[iso(x+w,y+d,z),iso(x+w,y,z),iso(x+w,y,z+h),iso(x+w,y+d,z+h)],sh(col,-.34));
  poly(c,[iso(x,y,z+h),iso(x+w,y,z+h),iso(x+w,y+d,z+h),iso(x,y+d,z+h)],top||sh(col,.24));
}
const qL=(c,x,y,z,w,h,f)=>poly(c,[iso(x,y,z),iso(x+w,y,z),iso(x+w,y,z+h),iso(x,y,z+h)],f);
const qR=(c,x,y,z,d,h,f)=>poly(c,[iso(x,y,z),iso(x,y+d,z),iso(x,y+d,z+h),iso(x,y,z+h)],f);
function gable(c,x,y,z,w,d,h,col,wall){const o=.1;if(TIER==2&&w>1){box(c,x-.05,y-.05,z,w+.1,d+.1,4,'#dfe8ee');for(let i=0;i<2;i++)poly(c,[iso(x+.15+i*.8,y+.25,z+5),iso(x+.8+i*.8,y+.25,z+5),iso(x+.8+i*.8,y+d-.2,z+9),iso(x+.15+i*.8,y+d-.2,z+9)],'#2f5f8f','#9cc4dd');return}wall=TIER?tcol(wall):wall;
  poly(c,[iso(x-o,y-o,z),iso(x+w+o,y-o,z),iso(x+w+o,y+d/2,z+h),iso(x-o,y+d/2,z+h)],sh(col,-.3));
  poly(c,[iso(x+w,y,z),iso(x+w,y+d,z),iso(x+w,y+d/2,z+h)],sh(wall,-.4));
  poly(c,[iso(x-o,y+d+o,z-2),iso(x+w+o,y+d+o,z-2),iso(x+w+o,y+d/2,z+h),iso(x-o,y+d/2,z+h)],sh(col,.08));
  c.strokeStyle=sh(col,-.18);c.lineWidth=1;c.beginPath();
  for(let i=1;i<5;i++){const f=i/5,a=iso(x-o,y+d+o-(d/2+o)*f,z-2+(h+2)*f),b=iso(x+w+o,y+d+o-(d/2+o)*f,z-2+(h+2)*f);c.moveTo(...a);c.lineTo(...b)}c.stroke();
}
function wins(c,x,y,z,w,d,fl,fh,seed,o={}){ // kat kat pencere, iki yüz
  const r=rng(seed),lit=o.lit||(TIER==2?'#c8f2f4':'#ffd27a'),dark=o.dark||(TIER==2?'#35566e':'#3d3450'),nl=o.nl||2,nr=o.nr||2;
  for(let f=o.from||0;f<fl;f++){const zz=z+f*fh+fh*.32,hh=fh*.46;
    for(let i=0;i<nl;i++){const q=w/nl;qL(c,x+q*i+q*.26,y+d,zz-1.5,q*.48,hh+3,sh(o.fr||'#f2e6d2',0));qL(c,x+q*i+q*.31,y+d,zz,q*.38,hh,r()<(o.p??.6)?lit:dark)}
    for(let i=0;i<nr;i++){const q=d/nr;qR(c,x+w,y+q*i+q*.31,zz,q*.38,hh,r()<(o.p??.6)?sh(lit,-.15):sh(dark,-.2))}}
}
function sign(c,x,y,z,w,h,txt,bg='#b3202a',fg='#fff'){
  qL(c,x,y,z,w,h,'#fff');const p=iso(x,y,z+h);c.save();c.transform(1,.5,0,1,p[0],p[1]);
  c.fillStyle=bg;c.fillRect(1,1,w*TW-2,h-2);c.fillStyle=fg;let s=h*.78;c.font=`700 ${s}px "Barlow Condensed",sans-serif`;
  const m=c.measureText(txt).width;if(m>w*TW-5){s*=(w*TW-5)/m;c.font=`700 ${s}px "Barlow Condensed",sans-serif`}
  c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w*TW/2,h/2+.5);c.restore()}
function awning(c,x,y,z,w,a,b){const n=6,q=w/n;for(let i=0;i<n;i++)poly(c,[iso(x+q*i,y,z),iso(x+q*(i+1),y,z),iso(x+q*(i+1),y+.32,z-7),iso(x+q*i,y+.32,z-7)],i%2?a:b)}
function tree(c,x,y,s=1,col='#5d8a4a'){const p=iso(x,y);c.fillStyle='rgba(38,22,48,.28)';c.beginPath();c.ellipse(p[0]+7*s,p[1]+2,13*s,6*s,0,0,7);c.fill();
  c.fillStyle='#6b4a3a';c.fillRect(p[0]-2*s,p[1]-14*s,4*s,15*s);
  for(const[a,b,r,f]of[[0,-24,13,-.22],[-6,-22,9,-.05],[5,-29,9,.02],[-3,-31,8,.16]]){c.fillStyle=sh(col,f);c.beginPath();c.arc(p[0]+a*s,p[1]+b*s,r*s,0,7);c.fill()}}
function lamp(c,x,y,on){const p=iso(x,y);c.strokeStyle='#33283f';c.lineWidth=2.4;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]-40);c.quadraticCurveTo(p[0],p[1]-47,p[0]+9,p[1]-46);c.stroke();
  if(on){c.fillStyle='rgba(255,214,130,.13)';c.beginPath();c.moveTo(p[0]+9,p[1]-45);c.lineTo(p[0]-12,p[1]+4);c.lineTo(p[0]+32,p[1]+4);c.fill()}
  c.fillStyle=on?'#ffe2a0':'#776b7d';c.beginPath();c.ellipse(p[0]+10,p[1]-45,5,2.6,0,0,7);c.fill()}
function drop(c,x,y,w,d,h){const k=h/60;poly(c,[iso(x+w,y),iso(x+w+k,y+.15),iso(x+w+k,y+d+.2),iso(x+w,y+d),iso(x,y+d)],'rgba(38,22,48,.26)')}
function flag(c,x,y,z,col,t){const p=iso(x,y,z);c.strokeStyle='#efe6da';c.lineWidth=1.6;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]-26);c.stroke();
  const w=Math.sin(t*3)*2;c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]-26);c.quadraticCurveTo(p[0]+9,p[1]-30+w,p[0]+19,p[1]-25+w);c.lineTo(p[0]+19,p[1]-14+w);c.quadraticCurveTo(p[0]+9,p[1]-18+w,p[0],p[1]-14);c.fill()}

function glass(c,x,y,z,w,d,h,col,lit,seed){const T=TIER;TIER=0;box(c,x,y,z,w,d,h,col);TIER=T;const r=rng(seed),n=Math.max(2,h/9|0),k=w>1.6?5:3;
  for(let f=0;f<n;f++)for(let i=0;i<k;i++){const a=w/k,b=d/k,zz=z+3+f*(h-4)/n,hh=(h-4)/n-2.4;qL(c,x+a*i+.05,y+d,zz,a-.1,hh,r()<.45?lit:sh(col,.26));qR(c,x+w,y+b*i+.05,zz,b-.1,hh,r()<.4?sh(lit,-.2):sh(col,-.12))}
  poly(c,[iso(x+w*.12,y+d,z),iso(x+w*.3,y+d,z),iso(x+w*.62,y+d,z+h),iso(x+w*.44,y+d,z+h)],'rgba(255,255,255,.13)')}
function pad(c,x,y,z,R){const p=iso(x,y,z);c.fillStyle='#4c5561';c.beginPath();c.ellipse(p[0],p[1],R*32,R*16,0,0,7);c.fill();c.strokeStyle='#ffd23c';c.lineWidth=2;c.beginPath();c.ellipse(p[0],p[1],R*27,R*13.5,0,0,7);c.stroke();c.save();c.transform(1,.5,-1,.5,p[0],p[1]);c.fillStyle='#fff';const q=R*7;c.fillRect(-q,-q,q*.45,q*2);c.fillRect(q*.55,-q,q*.45,q*2);c.fillRect(-q,-q*.22,q*2,q*.45);c.restore()}
const sg=(c,x,y,z,w,h,a,b,d)=>sign(c,x,y,z,w,h,a,b,d);
function flower(c,x,y,R,k=['#8f1420','#c8202f','#f2606a']){for(let i=0;i<3;i++){const q=R*(1-i*.3);c.fillStyle=k[i];c.beginPath();c.moveTo(x,y+R*.5);for(let a=0;a<=12;a++){const g=Math.PI*(1.08+a/12*.84)-(i%2?.05:0),r=a%2?q*.8:q;c.lineTo(x+Math.cos(g)*r,y+R*.2+Math.sin(g)*r)}c.closePath();c.fill()}c.fillStyle='#3f7a45';c.beginPath();c.moveTo(x-R*.22,y+R*.25);c.lineTo(x+R*.22,y+R*.25);c.lineTo(x+R*.1,y+R*.75);c.lineTo(x-R*.1,y+R*.75);c.fill()}
const treeZ=(c,x,y,z,s,k)=>{c.save();c.translate(0,-z);tree(c,x,y,s,k);c.restore()};
const neon=(c,a,b,k='#5ff0dd',w=2)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
function brolly(c,x,y,z,k){const p=iso(x,y,z);c.fillStyle='#4a3a3a';c.fillRect(p[0]-.8,p[1]-13,1.6,13);c.fillStyle=k;c.beginPath();c.moveTo(p[0]-10,p[1]-11);c.quadraticCurveTo(p[0],p[1]-22,p[0]+10,p[1]-11);c.fill();c.fillStyle='#fff8ea';c.beginPath();c.moveTo(p[0]-3,p[1]-11);c.quadraticCurveTo(p[0],p[1]-23,p[0]+3,p[1]-11);c.fill()}
function rail(c,x,y,z,w,d,k){c.strokeStyle=k;c.lineWidth=1.3;c.beginPath();c.moveTo(...iso(x,y+d,z+7));c.lineTo(...iso(x+w,y+d,z+7));c.lineTo(...iso(x+w,y,z+7));for(let i=0;i<=5;i++){c.moveTo(...iso(x+w*i/5,y+d,z));c.lineTo(...iso(x+w*i/5,y+d,z+7));c.moveTo(...iso(x+w,y+d*i/5,z));c.lineTo(...iso(x+w,y+d*i/5,z+7))}c.stroke()}
function screenR(c,X,y,z,d,h,t,bg='#14202e'){qR(c,X,y-.05,z-2,d+.1,h+4,'#1e1a22');qR(c,X+.01,y,z,d,h,bg);const p=iso(X+.02,y+d/2,z+h*.45);c.save();c.translate(p[0],p[1]);c.transform(1,-.5,0,1,0,0);flower(c,0,Math.sin(t*2)*1,Math.min(d*15,h*.42));c.restore()}
// Her seviyede gözle görülür bir yenilik
const HQT=['','Tek katlı, yamalı bir ev','Yeni kat, bayrak ve taş avlu','Balkon ve çatı odası','Su deposu, çanak anten, boyalı cephe','Baştan yapıldı: taş apartman','Kırmızı tenteler ve bir kat daha','Çatıda çay terası','Dev karanfil afişi ve anten','Çatı katı ve pirinç süsler','Baştan yapıldı: cam bina','Asansör kulesi','Güneş panelleri','Neon çizgiler ve karanfil ekranı','Çatı bahçesi ve yeni kat','Baştan yapıldı: kuleli karargâh','Yeşil teras','Kulede dev ekran','Dönen radar','Kule tepesi ve direk','Baştan yapıldı: gökdelen, helikopter pisti','Neon kuşaklar','İkinci kule','Devriye dronları','Projektörler','Altın taç ve ışıktan karanfil'];
function hqModern(c,x,y,l,t){const X=x+.2,Y=y+.2,gold=l>24;
  if(l<10){const h=62+(l-5)*8,wl=['#e2cfae','#ead0a2','#e6c391','#e9d7c0','#f0e2cc'][l-5],tr=l>8?'#e0a526':'#b04a36';drop(c,X,Y,2.6,2.6,h);box(c,X,Y,0,2.6,2.6,h,wl);wins(c,X,Y,20,2.6,2.6,(h-20)/15|0,15,3,{nl:4,nr:4,p:.7,fr:'#fff'});for(let z=20;z<h-6;z+=15)qL(c,X,Y+2.62,z-1,2.6,2.2,tr);qL(c,X+.1,Y+2.61,1,2.4,15,'#9fd6d2');qL(c,X+1,Y+2.62,0,.7,14,'#2f2740');
    if(l>5){const n=8;for(let i=0;i<n;i++){const q=2.6/n;poly(c,[iso(X+2.6,Y+q*i,36),iso(X+2.6,Y+q*(i+1),36),iso(X+2.85,Y+q*(i+1),31),iso(X+2.85,Y+q*i,31)],i%2?'#d9cdb8':'#a81b28');poly(c,[iso(X+q*i,Y+2.6,36),iso(X+q*(i+1),Y+2.6,36),iso(X+q*(i+1),Y+2.85,31),iso(X+q*i,Y+2.85,31)],i%2?'#fff3df':'#c8202f')}}
    if(l>7){qR(c,X+2.63,Y+.75,44,1.1,h-50,'#1b4a86');const p=iso(X+2.64,Y+1.3,44+(h-50)*.45);c.save();c.translate(...p);c.transform(1,-.5,0,1,0,0);flower(c,0,0,14);c.restore()}
    box(c,X-.08,Y-.08,h,2.76,2.76,4,tr);
    if(l>8){box(c,X+.35,Y+.35,h+4,1.6,1.5,17,'#f6e9d0');wins(c,X+.35,Y+.35,h+3,1.6,1.5,1,17,4,{nl:3,nr:3,p:1,fr:'#e0a526'});box(c,X+.25,Y+.25,h+21,1.8,1.7,3,'#e0a526')}else box(c,X+.4,Y+.4,h+4,.9,.9,9,'#d9b48a');
    if(l>6){rail(c,X,Y,h+4,2.6,2.6,'#5a3b30');brolly(c,X+1.0,Y+2.2,h+4,'#c8202f');brolly(c,X+2.2,Y+1.5,h+4,'#1f7a78');if(l<9)brolly(c,X+2.15,Y+2.2,h+4,'#e0a526')}
    if(l>7){const a=iso(X+.7,Y+.7,h+(l>8?24:13));neon(c,a,[a[0],a[1]-34],'#efe6da',2);for(const q of[12,20,28])neon(c,[a[0]-8+q*.15,a[1]-q],[a[0]+8-q*.15,a[1]-q],'#efe6da',1.5)}
    sg(c,X+.3,Y+2.66,16,2,9,'KARARGÂH');flag(c,X+2.3,Y+.3,h+4,l>7?'#c8202f':'#1f9a92',t);return}
  if(l<15){const h=90+(l-10)*8,col=['#3f8f98','#3a87a0','#3f7fa8','#356f9c','#2f6d8e'][l-10];drop(c,X,Y,2.6,2.6,h);box(c,X-.05,Y-.05,0,2.7,2.7,14,'#efe6da');glass(c,X,Y,14,2.6,2.6,h-14,col,'#ffe3a0',5);qL(c,X+.9,Y+2.66,0,.8,12,'#2f2740');
    if(l>12){screenR(c,X+2.63,Y+.35,h*.42,1.25,34,t);for(const z of[17,h-2])for(const[a,b]of[[[0,2.62],[2.62,2.62]],[[2.62,2.62],[2.62,0]]])neon(c,iso(X+a[0],Y+a[1],z),iso(X+b[0],Y+b[1],z))}
    box(c,X-.06,Y-.06,h,2.72,2.72,4,'#efe6da');box(c,X+.3,Y+.3,h+4,1.1,1,10,'#c8d2d6');
    if(l>11)for(let i=0;i<2;i++)for(let j=0;j<2;j++)poly(c,[iso(X+1.55+i*.5,Y+.25+j*.62,h+12),iso(X+1.98+i*.5,Y+.25+j*.62,h+12),iso(X+1.98+i*.5,Y+.75+j*.62,h+5),iso(X+1.55+i*.5,Y+.75+j*.62,h+5)],'#23528a','#bfe0f0');
    if(l>13){box(c,X+.25,Y+1.5,h+4,1.55,.95,3,'#6b4a3a','#5d8a4a');treeZ(c,X+.6,Y+1.85,h+7,.62);treeZ(c,X+1.1,Y+2.1,h+7,.7,'#6d9a50');treeZ(c,X+1.55,Y+1.8,h+7,.6)}
    if(l>10){glass(c,X+2,Y+2,0,.72,.72,h+20,'#c98a3a','#fff3c4',6);box(c,X+1.96,Y+1.96,h+20,.8,.8,3,'#efe6da')}
    sg(c,X+.15,Y+2.68,h-14,1.8,11,'KARARGÂH');flag(c,X+2.35,Y+.3,h+4,'#b3202a',t);return}
  const big=l>=20,h1=big?74:84,h2=(big?100:50)+(l-(big?20:15))*9,tr=gold?'#e8b73a':'#e8edf0';drop(c,X,Y,2.6,2.6,h1+20);box(c,X-.05,Y-.05,0,2.7,2.7,12,tr);glass(c,X,Y,12,2.6,2.6,h1-12,big?'#27506e':'#31708a','#ffe9b0',7);qL(c,X+.9,Y+2.66,0,.8,11,'#241a2b');box(c,X-.05,Y-.05,h1,2.7,2.7,3,tr);
  if(big&&l>21){glass(c,X+2.02,Y+.05,h1+3,.55,.55,h2*.62,'#3a7f9c','#d8f6ff',12);box(c,X+1.98,Y,h1+3+h2*.62,.63,.63,3,tr)}
  glass(c,X+.35,Y+.35,h1+3,1.7,1.7,h2,big?'#1d3d5c':'#3c86a0','#d8f6ff',9);let H=h1+3+h2;
  if(l>16&&!big||l>20)screenR(c,X+2.07,Y+.6,h1+(big?30:12),1.2,big?46:34,t,big?'#0f1a2a':'#14202e');
  if(l>20)for(const f of[.08,.55,.98])for(const[a,b]of[[[.33,2.07],[2.07,2.07]],[[2.07,2.07],[2.07,.33]]])neon(c,iso(X+a[0],Y+a[1],h1+3+h2*f),iso(X+b[0],Y+b[1],h1+3+h2*f),gold?'#ffd86b':'#5ff0dd',2.6);
  box(c,X+.3,Y+.3,H,1.8,1.8,3,tr);
  if(l>15&&!big||big){for(const[a,b,s]of big?[[.35,2.35,.5],[1.1,2.38,.55],[2.3,2.3,.5]]:[[.3,2.35,.6],[.85,2.4,.7],[1.4,2.35,.6],[2.35,1.7,.6],[2.4,1.1,.65]])treeZ(c,X+a,Y+b,h1+3,s*1.15,'#5d9a50')}
  if(l>17&&!big||big){const p=iso(X+2.35,Y+2.35,h1+3),a=Math.cos(t*1.6);neon(c,p,[p[0],p[1]-16],'#dfe6e8',3);c.fillStyle='#dfe6e8';c.beginPath();c.ellipse(p[0],p[1]-22,Math.abs(a)*16+3,11,a*.3,0,7);c.fill();c.fillStyle='#9fb0b8';c.beginPath();c.ellipse(p[0]+a*2,p[1]-22,Math.abs(a)*10+1,7,a*.3,0,7);c.fill()}
  if(big){pad(c,X+1.2,Y+1.2,H+4,.72);for(const q of[.15,2.35])neon(c,iso(X+(q<1?0:2.6),Y+2.6,12),iso(X+(q<1?0:2.6),Y+2.6,h1),gold?'#ffd86b':'#5ff0dd')}
  else{if(l>18){glass(c,X+.65,Y+.65,H+3,1.1,1.1,24,'#4a97b0','#fff',4);H+=27;box(c,X+.6,Y+.6,H,1.2,1.2,3,tr)}const a=iso(X+1.2,Y+1.2,H+3),m=l>18?52:30;neon(c,a,[a[0],a[1]-m],'#e8edf0',2.4);c.fillStyle=Math.sin(t*4)>0?'#ff4b3e':'#7a2430';c.beginPath();c.arc(a[0],a[1]-m-1,3,0,7);c.fill()}
  if(l>23){const p=iso(X+1.2,Y+1.2,H+4);for(const o of[0,2.1]){const a=Math.sin(t*.5+o)*.75;c.fillStyle='rgba(255,243,196,.16)';c.beginPath();c.moveTo(p[0]-2,p[1]);c.lineTo(p[0]+Math.sin(a-.11)*230,p[1]-Math.cos(a-.11)*230);c.lineTo(p[0]+Math.sin(a+.11)*230,p[1]-Math.cos(a+.11)*230);c.fill()}}
  if(l>22)for(const o of[0,3.14]){const p=iso(X+1.2+Math.cos(t*.7+o)*1.9,Y+1.2+Math.sin(t*.7+o)*1.9,h1+h2*.7+Math.sin(t*2+o)*5);c.fillStyle='#1e1a22';c.fillRect(p[0]-12,p[1]-2,24,3.4);c.fillRect(p[0]-5,p[1]-3,10,8);c.fillStyle='rgba(200,230,240,.75)';c.beginPath();c.ellipse(p[0]-11,p[1]-4,8,2.4,0,0,7);c.ellipse(p[0]+11,p[1]-4,8,2.4,0,0,7);c.fill();c.fillStyle=Math.sin(t*8+o)>0?'#ff4b3e':'#5ff0dd';c.fillRect(p[0]-1,p[1]+3,2.4,2.4)}
  if(gold){const p=iso(X+1.2,Y+1.2,H+48+Math.sin(t*1.5)*3);c.globalAlpha=.3;c.fillStyle='#ffd86b';c.beginPath();c.arc(p[0],p[1],33,0,7);c.fill();c.globalAlpha=1;flower(c,p[0],p[1],25,['#b8860b','#ffcf4a','#fff0b8'])}
  sg(c,X+.3,Y+2.68,h1-15,2,12,'KARARGÂH',big?'#14202e':'#b3202a',gold?'#ffd86b':big?'#5ff0dd':'#fff')}
function gun(c,p,R,k){c.strokeStyle='#1d1524';c.lineWidth=k==2?3.4:2.6;for(const o of k==2?[-3,3]:[0]){c.beginPath();c.moveTo(p[0]+o,p[1]);c.lineTo(p[0]+o+R,p[1]-R*.9);c.stroke()}}
const ART={
 karargah(c,x,y,l,t){if(l>1){const k=l<5?'#b7a08a':l<10?'#cdbfae':l<20?'#b9c0c4':'#8795a3';poly(c,[iso(x-.12,y-.12),iso(x+3.12,y-.12),iso(x+3.12,y+3.12),iso(x-.12,y+3.12)],k,'#f6e9d0')}if(l>4)return hqModern(c,x,y,l,t);const h=[0,30,48,57,68][l],X=x+.2,Y=y+.2;drop(c,X,Y,2.6,2.6,h);box(c,X,Y,0,2.6,2.6,h,['','#a5705a','#b04a36','#b04a36','#bb5540'][l]);
  if(l>3){qL(c,X,Y+2.61,0,2.6,15,'#1f7a78');qR(c,X+2.61,Y,0,2.6,15,'#175e5d')}
  box(c,X-.1,Y-.1,h,2.8,2.8,4,l<2?'#8f8073':'#d9b48a');wins(c,X,Y,l<2?6:16,2.6,2.6,Math.max(1,(h-14)/17|0),17,3,{nl:3,nr:3,p:l<2?.3:.75});
  if(l<2){for(const a of[-1,1]){const p=iso(X+2.1,Y+2.62,15);neon(c,[p[0]-9,p[1]-4-a*5],[p[0]+9,p[1]+4+a*5],'#7a5636',3.4)}poly(c,[iso(X+.5,Y+.9,h+5),iso(X+1.9,Y+.9,h+5),iso(X+1.9,Y+2.2,h+5),iso(X+.5,Y+2.2,h+5)],'#3f6f9a','#2b4f74');for(const q of[[.7,1.1],[1.7,2]]){const p=iso(X+q[0],Y+q[1],h+6);c.fillStyle='#6b5a52';c.fillRect(p[0]-3,p[1]-3,6,4)}c.strokeStyle='rgba(30,18,44,.5)';c.lineWidth=1.3;c.beginPath();c.moveTo(...iso(X+2.61,Y+1.9,26));c.lineTo(...iso(X+2.61,Y+1.7,18));c.lineTo(...iso(X+2.61,Y+1.8,10));c.stroke()}
  qL(c,X+.8,Y+2.62,0,1,17,'#2f2740');qL(c,X+.88,Y+2.62,0,.4,15,l<2?'#6b4a3a':'#1f7a78');qL(c,X+1.32,Y+2.62,0,.4,15,l<2?'#6b4a3a':'#1f7a78');
  sign(c,X+.25,Y+2.63,18,2.1,10,'KARARGÂH',l<2?'#6b5a52':'#b3202a');
  if(l>2){box(c,X+.4,Y+.4,h+4,1.2,1.1,14,'#c9674b');box(c,X+2.6,Y+.7,32,.4,1.2,3,'#d9b48a');rail(c,X+2.6,Y+.7,35,.4,1.2,'#f6e9d0')}
  if(l>3){box(c,X+1.8,Y+1.6,h+4,.6,.6,4,'#6b4a3a');const p=iso(X+2.1,Y+1.9,h+8);c.fillStyle='#8f9aa3';c.fillRect(p[0]-10,p[1]-17,20,17);c.beginPath();c.ellipse(p[0],p[1],10,4.5,0,0,7);c.fill();c.fillStyle='#b9c4cb';c.beginPath();c.ellipse(p[0],p[1]-17,10,4.5,0,0,7);c.fill();const d=iso(X+.6,Y+2.2,h+10);c.fillStyle='#e8e2dc';c.beginPath();c.ellipse(d[0],d[1],9,6,-.6,0,7);c.fill()}
  if(l>1)flag(c,X+.3,Y+.3,h+4,'#1f9a92',t)},
 mayin(c,x,y){const p=iso(x+.5,y+.5);c.fillStyle='rgba(38,22,48,.3)';c.beginPath();c.ellipse(p[0]+2,p[1]+2,13,7,0,0,7);c.fill();c.fillStyle='#4a5561';c.beginPath();c.ellipse(p[0],p[1],12,6.4,0,0,7);c.fill();c.fillStyle='#6c7986';c.beginPath();c.ellipse(p[0],p[1]-3,12,6.4,0,0,7);c.fill();c.fillStyle='#c8202f';c.beginPath();c.ellipse(p[0],p[1]-5,4.6,2.6,0,0,7);c.fill()},
 kapan(c,x,y){const p=iso(x+.5,y+.5);c.fillStyle='rgba(38,22,48,.3)';c.beginPath();c.ellipse(p[0],p[1]+1,14,7.5,0,0,7);c.fill();c.strokeStyle='#8d99a3';c.lineWidth=3;c.beginPath();c.ellipse(p[0],p[1]-1,12,6.2,0,0,7);c.stroke();c.fillStyle='#dfe6ea';for(let i=0;i<10;i++){const a=i*.628,q=[p[0]+Math.cos(a)*12,p[1]-1+Math.sin(a)*6.2];c.beginPath();c.moveTo(q[0]-2,q[1]);c.lineTo(q[0]-Math.cos(a)*3,q[1]-7);c.lineTo(q[0]+2,q[1]);c.fill()}},
 yag(c,x,y){const p=iso(x+.5,y+.5);c.fillStyle='#1e1a22';for(const[a,b,r]of[[0,0,14],[9,3,8],[-9,-2,8],[3,-4,9]]){c.beginPath();c.ellipse(p[0]+a,p[1]+b,r,r*.5,0,0,7);c.fill()}c.fillStyle='#5a4a7a';c.beginPath();c.ellipse(p[0]-3,p[1]-1,6,2.2,-.2,0,7);c.fill();c.fillStyle='#e0a526';c.beginPath();c.ellipse(p[0]+5,p[1]+1,3,1.2,0,0,7);c.fill()},
 kiraat(c,x,y,l){const h=22+l*4;drop(c,x+.15,y+.15,1.7,1.5,h);box(c,x+.15,y+.15,0,1.7,1.5,h,'#d9a066');
  qL(c,x+.3,y+1.65,3,.55,13,'#ffd98c');qL(c,x+1.15,y+1.65,3,.55,13,'#ffd98c');qL(c,x+.88,y+1.65,0,.24,16,'#6a3b32');qR(c,x+1.85,y+.6,6,.5,11,'#e0b060');
  box(c,x+.1,y+.1,h,1.8,1.6,3,'#8d4a3a');awning(c,x+.2,y+1.65,19,1.6,'#b3202a','#fff3df');sign(c,x+.25,y+1.67,h-4>19?h-5:19,1.5,7,'KIRAATHANE','#1f7a78');cayB(c,...iso(x+.95,y+.85,h+3),1);
  for(let i=0;i<Math.min(3,l);i++){box(c,x+.3+i*.55,y+1.84,0,.22,.12,6,'#efe0c4')}},
 tamir(c,x,y,l,t){const h=24+l*3;drop(c,x+.1,y+.1,1.8,1.6,h);box(c,x+.1,y+.1,0,1.8,1.6,h,'#6f8794');qL(c,x+.25,y+1.7,0,.7,17,'#33283f');qL(c,x+1.05,y+1.7,0,.7,17,'#d8cfc4');
  for(let i=1;i<4;i++)qL(c,x+1.05,y+1.7,i*4.4,.7,.9,'#a89e98');sign(c,x+.2,y+1.72,19,1.6,8,'OTO TAMİR','#e08a1e','#2b1f33');box(c,x+.3,y+.4,h,1.4,.12,9,'#e0a526');box(c,x+.3,y+1.1,h,1.4,.12,9,'#e0a526');c.save();c.translate(...iso(0,0,h+9));ART.araba(c,x+.2,y+.35,3);c.restore();
  const p=iso(x+1.9,y+1.85);for(let i=0;i<3;i++){c.fillStyle='#2b2333';c.beginPath();c.ellipse(p[0],p[1]-i*4,7,3.6,0,0,7);c.fill();c.fillStyle='#6d6275';c.beginPath();c.ellipse(p[0],p[1]-i*4-1,3,1.5,0,0,7);c.fill()}},
 salon(c,x,y,l,t){const h=20+l*3;drop(c,x+.1,y+.1,1.8,1.7,h+12);box(c,x+.1,y+.1,0,1.8,1.7,h,'#8a3f63');box(c,x+.02,y+.02,h,1.96,1.86,4,'#1d4f8f');poly(c,[iso(x+.15,y+.15,h+4.2),iso(x+1.85,y+.15,h+4.2),iso(x+1.85,y+1.75,h+4.2),iso(x+.15,y+1.75,h+4.2)],'#f3ead8');
  qL(c,x+.25,y+1.8,3,1,11,'#ffd98c');qL(c,x+1.42,y+1.8,0,.32,15,'#2f2740');qR(c,x+1.9,y+.4,4,1,10,'#dba95a');sign(c,x+.12,y+1.82,h-8,1.75,8,'BOKS SALONU');
  const K=[[.12,.12],[1.88,.12],[1.88,1.78],[.12,1.78]],ip=(a,b)=>{for(const[z,f]of[[8,'#c8202f'],[13,'#fff'],[18,'#1b4a86']]){c.strokeStyle=f;c.lineWidth=1.5;c.beginPath();c.moveTo(...iso(x+a[0],y+a[1],h+z));c.lineTo(...iso(x+b[0],y+b[1],h+z));c.stroke()}},dir=(a,f)=>box(c,x+a[0]-.06,y+a[1]-.06,h+4,.12,.12,17,f);
  dir(K[0],'#fff');ip(K[0],K[1]);ip(K[0],K[3]);const q=Math.max(0,Math.sin((t||0)*4));man(c,...iso(x+.8,y+1.15,h+4),RINGA,(t||0),0,1,.62,q);man(c,...iso(x+1.25,y+.7,h+4),RINGB,(t||0)+1,0,-1,.62,1-q);dir(K[1],'#c8202f');dir(K[3],'#1b4a86');ip(K[1],K[2]);ip(K[3],K[2]);dir(K[2],'#fff')},
 poligon(c,x,y,l,t){poly(c,[iso(x+.05,y+.05),iso(x+1.95,y+.05),iso(x+1.95,y+1.95),iso(x+.05,y+1.95)],'#8a9a5e');for(let i=0;i<3;i++)poly(c,[iso(x+.62,y+.2+i*.6),iso(x+1.8,y+.2+i*.6),iso(x+1.8,y+.6+i*.6),iso(x+.62,y+.6+i*.6)],'#cdb27c');
  const h=17+l*2;box(c,x+.08,y+.1,0,.5,1.8,h,'#5e6b57');box(c,x+.03,y+.05,h,.72,1.9,3,l>2?'#b3202a':'#4f5a3a');qL(c,x+.12,y+1.9,3,.42,h-8,'#2f2740');
  for(let i=0;i<3;i++){for(let j=0;j<2;j++){const p=iso(x+.78,y+.3+i*.6+j*.2,2);c.fillStyle='#a88f5c';c.beginPath();c.ellipse(p[0],p[1],5.500,3.600,-.4,0,7);c.fill()}const a=iso(x+1.72,y+.4+i*.6,0);c.strokeStyle='#5b3b2a';c.lineWidth=2.2;c.beginPath();c.moveTo(a[0]-4,a[1]);c.lineTo(a[0]-3,a[1]-12);c.moveTo(a[0]+4,a[1]+1);c.lineTo(a[0]+3,a[1]-12);c.stroke();for(const[r,f]of[[10.5,'#2b2333'],[9.500,'#fff'],[7,'#c8202f'],[4.500,'#fff'],[2.200,'#c8202f']]){c.fillStyle=f;c.beginPath();c.ellipse(a[0],a[1]-19,r*.86,r,0,0,7);c.fill()}}
  man(c,...iso(x+.95,y+1.05),LOOK.silahsor,t||0,0,1,.62,Math.max(0,Math.sin((t||0)*5)));sign(c,x+.1,y+1.96,h-8,1.05,8,'POLİGON','#2f2740')},
 dernek(c,x,y,l){const h=22+l*4;drop(c,x+.15,y+.15,1.7,1.6,h);box(c,x+.15,y+.15,0,1.7,1.6,h,'#2f8f8b');for(let i=0;i<3;i++)qL(c,x+.24+i*.54,y+1.75,3,.44,h-13,['#f0b429','#e2703f','#f0b429'][i]);qL(c,x+.86,y+1.76,0,.32,15,'#14605e');wins(c,x+.15,y+.15,6,1.7,1.6,Math.max(1,h/18|0),16,9,{p:.9,nl:.001});sign(c,x+.2,y+1.78,h-8,1.6,8,'GENÇLİK DERNEĞİ','#fff','#14605e');
  box(c,x+.08,y+.08,h,1.84,1.74,3,'#14605e');poly(c,[iso(x+.2,y+.2,h+3.2),iso(x+1.8,y+.2,h+3.2),iso(x+1.8,y+1.7,h+3.2),iso(x+.2,y+1.7,h+3.2)],'#d9763f');const o=iso(x+1,y+.95,h+3.2);c.strokeStyle='#fff';c.lineWidth=1.500;c.beginPath();c.ellipse(o[0],o[1],11,5.500,0,0,7);c.moveTo(...iso(x+.2,y+.95,h+3.2));c.lineTo(...iso(x+1.8,y+.95,h+3.2));c.stroke();
  const p=iso(x+1,y+.22,h+3);c.strokeStyle='#d8dfe4';c.lineWidth=2.600;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]-20);c.stroke();c.fillStyle='#fff';c.fillRect(p[0]-11,p[1]-34,22,16);c.strokeStyle='#c8202f';c.lineWidth=1.800;c.strokeRect(p[0]-11,p[1]-34,22,16);c.strokeRect(p[0]-4,p[1]-28,8,7);c.strokeStyle='#e08a1e';c.lineWidth=2;c.beginPath();c.ellipse(p[0],p[1]-17,6,2.500,0,0,7);c.stroke();const b=iso(x+1.35,y+1.3,h+8);c.fillStyle='#e08a1e';c.beginPath();c.arc(b[0],b[1],5.500,0,7);c.fill();c.strokeStyle='#5b2d1a';c.lineWidth=1.100;c.beginPath();c.arc(b[0],b[1],5.500,0,7);c.moveTo(b[0]-5.500,b[1]);c.lineTo(b[0]+5.500,b[1]);c.moveTo(b[0],b[1]-5.500);c.lineTo(b[0],b[1]+5.500);c.stroke()},
 kogus(c,x,y,l,t){const h=25+l*3,k=['#6d7f4e','#66784c','#5c7050','#4f6a58','#4a6462'][l-1]||'#4a6462';drop(c,x+.1,y+.12,1.8,1.7,h*.8);box(c,x+.05,y+.08,0,1.9,1.84,3,'#9a8f7e');arch(c,x+.15,y+.12,1.7,1.65,3,h,k);const F=y+1.77;qL(c,x+.8,F+.01,3,.4,h*.52,'#33283f');for(const a of[.42,1.32]){qL(c,x+a,F+.01,9,.28,8,'#fff3df');qL(c,x+a+.04,F+.01,10,.2,6,'#ffd27a')}
  for(let i=0;i<l&&i<5;i++){const q=iso(x+.62+i*.19,F+.02,h*.72);c.fillStyle='#f0b429';c.beginPath();for(let j=0;j<10;j++){const a=j*.628-1.57,R=j%2?1.500:3.400;c.lineTo(q[0]+Math.cos(a)*R,q[1]+Math.sin(a)*R)}c.fill()}
  for(const[a,b,z]of[[.15,1.95,2],[.38,1.95,2],[.27,1.95,6],[1.45,1.95,2],[1.68,1.95,2],[1.56,1.95,6]]){const p=iso(x+a,y+b,z);c.fillStyle=z>3?'#c9ae78':'#b0955f';c.beginPath();c.ellipse(p[0],p[1],6.500,3.800,.35,0,7);c.fill()}flag(c,x+1.85,y+.3,h*.3,'#c8202f',t||0)},
 rehab(c,x,y,l){const h=26+l*5;drop(c,x+.1,y+.1,1.8,1.7,h);box(c,x+.1,y+.1,0,1.8,1.7,h,'#f0e6d8');wins(c,x+.1,y+.1,8,1.8,1.7,Math.max(1,(h-6)/18|0),17,2,{p:1,fr:'#1f9a92',nl:3});box(c,x+.05,y+.05,h,1.9,1.8,3,'#1f9a92');sign(c,x+.4,y+1.82,h-6,1.2,8,'UMUT EVİ','#1f7a78');
  const p=iso(x+1,y+1,h+18);c.save();c.translate(p[0],p[1]);c.scale(1.75,1.75);c.translate(-p[0],-p[1]);c.fillStyle='#fff';c.beginPath();c.arc(p[0],p[1]-1,14,0,7);c.fill();c.fillStyle='#e2473f';c.beginPath();c.moveTo(p[0],p[1]+9);c.bezierCurveTo(p[0]-15,p[1]-3,p[0]-8,p[1]-13,p[0],p[1]-5);c.bezierCurveTo(p[0]+8,p[1]-13,p[0]+15,p[1]-3,p[0],p[1]+9);c.fill();c.restore();tree(c,x+1.9,y+1.95,.5);for(let i=0;i<6;i++){const q=iso(x+.2+i*.24,y+1.93,2);c.fillStyle=i%2?'#e2473f':'#f0b429';c.beginPath();c.arc(q[0],q[1],2.300,0,7);c.fill()}},
 park(c,x,y,l){poly(c,[iso(x+.05,y+.05),iso(x+1.95,y+.05),iso(x+1.95,y+1.95),iso(x+.05,y+1.95)],'#86ad62');poly(c,[iso(x+.6,y+.7),iso(x+1.7,y+.7),iso(x+1.7,y+1.6),iso(x+.6,y+1.6)],'#e6c690');tree(c,x+.4,y+.4,.9);if(l>1)tree(c,x+1.6,y+.3,.7,'#7a9c46');
  const a=iso(x+.9,y+1.1);c.strokeStyle='#b3202a';c.lineWidth=2.4;c.beginPath();c.moveTo(a[0]-8,a[1]);c.lineTo(a[0]-8,a[1]-20);c.moveTo(a[0]-2,a[1]+2);c.lineTo(a[0]-2,a[1]-18);c.stroke();c.strokeStyle='#f0b429';c.lineWidth=5;c.beginPath();c.moveTo(a[0]-4,a[1]-18);c.quadraticCurveTo(a[0]+8,a[1]-6,a[0]+20,a[1]+4);c.stroke()},
 kule(c,x,y,l,t,en){const z=26+l*3;for(const[a,b]of[[.2,.2],[.75,.2],[.2,.75],[.75,.75]])box(c,x+a,y+b,0,.1,.1,z,en?'#4a3a44':'#7a5138');box(c,x+.1,y+.1,z,.85,.85,10,en?'#5a3040':'#a56b43');man(c,...iso(x+.5,y+.5,z+7),en?LOOK.silahli:LOOK.silahsor,0,0,1,.62);box(c,x+.1,y+.85,z,.85,.1,10,en?'#5a3040':'#a56b43');
  for(const[a,b]of[[.1,.9],[.9,.1],[.9,.9]]){const p=iso(x+a,y+b,z+8);c.fillStyle=en?'#33222e':'#5e3b2a';c.fillRect(p[0]-1,p[1]-20,2.4,20)}gable(c,x+.05,y+.05,z+29,.95,.95,9,en?'#3a2a3a':'#1f7a78','#5e3b2a')},
 mekan(c,x,y,l,t,en,o={}){const h=26+l*7,col=o.col||'#54384e';drop(c,x+.2,y+.2,2.6,2.6,h);box(c,x+.2,y+.2,0,2.6,2.6,h,col);wins(c,x+.2,y+.2,14,2.6,2.6,Math.max(1,(h-10)/18|0),18,l+20,{nl:3,nr:3,lit:'#ff9c5a',p:.7});
  qL(c,x+1.1,y+2.8,0,.8,15,'#1f1626');if(l>4){gable(c,x+.2,y+.2,h,2.6,2.6,24,o.roof||'#7c2d33',col);for(const q of[.5,2.3])box(c,x+q,y+2.8,0,.14,.14,h-3,'#efe2cd')}else box(c,x+.1,y+.1,h,2.8,2.8,4,sh2(col));
  sign(c,x+.5,y+2.96,h-9,2,9,o.sign||'MEKÂN','#2b1a2c','#ff9c5a')},
 zula(c,x,y){drop(c,x+.1,y+.1,1.2,1.2,20);box(c,x+.1,y+.1,0,1.2,1.2,19,'#6c5a4a');gable(c,x+.1,y+.1,19,1.2,1.2,8,'#4e4654','#6c5a4a');qL(c,x+.45,y+1.3,0,.45,13,'#241a2b');
  for(const[a,b]of[[1.5,.5],[1.5,.95],[1.25,1.55]]){const p=iso(x+a,y+b);c.fillStyle='#8a2f86';c.fillRect(p[0]-5,p[1]-12,10,12);c.beginPath();c.ellipse(p[0],p[1],5,2.5,0,0,7);c.fill();c.fillStyle='#c765c0';c.beginPath();c.ellipse(p[0],p[1]-12,5,2.5,0,0,7);c.fill()}},
 depo(c,x,y){drop(c,x+.1,y+.1,1.8,1.7,24);box(c,x+.1,y+.1,0,1.8,1.7,24,'#7d6c78');gable(c,x+.1,y+.1,24,1.8,1.7,10,'#5a5563','#7d6c78');qL(c,x+.6,y+1.8,0,.8,17,'#3a2e42');sign(c,x+.4,y+1.82,18,1.2,6,'DEPO','#3a2e42')},
 baraka(c,x,y){drop(c,x+.15,y+.15,1.6,1.4,20);box(c,x+.15,y+.15,0,1.6,1.4,20,'#70504a');poly(c,[iso(x+.05,y+.05,24),iso(x+1.85,y+.05,24),iso(x+1.85,y+1.7,19),iso(x+.05,y+1.7,19)],'#8c7b80');qL(c,x+.3,y+1.55,0,.4,14,'#241a2b');qL(c,x+1,y+1.55,6,.45,8,'#ff9c5a')},
 ev(c,x,y,l=1){const h=26+l*7,k=['#8b7480','#94786a','#7c7a86'][l%3];drop(c,x+.15,y+.15,1.7,1.7,h);box(c,x+.15,y+.15,0,1.7,1.7,h,k);wins(c,x+.15,y+.15,3,1.7,1.7,h/15|0,15,l+x*3|0,{p:.12,fr:'#a8979c'});
  poly(c,[iso(x+1.1,y+1.85,h-9),iso(x+1.85,y+1.85,h-14),iso(x+1.85,y+1.85,h),iso(x+1.3,y+1.85,h)],'#4d3f52')},
 enkaz(c,x,y,l=0){const p=iso(x+.5,y+.55),r=rng(l+3);c.fillStyle='rgba(38,22,48,.3)';c.beginPath();c.ellipse(p[0]+3,p[1]+2,25,11,0,0,7);c.fill();
  for(let i=0;i<9;i++){const a=x+.08+r()*.65,b=y+.05+r()*.65;box(c,a,b,0,.18+r()*.16,.16+r()*.14,4+r()*9,['#8d5a4c','#9b8f94','#77697a','#a87a5c'][i%4])}
  c.strokeStyle='#4d3f52';c.lineWidth=1.8;c.beginPath();c.moveTo(p[0]-9,p[1]-6);c.lineTo(p[0]-15,p[1]-22);c.moveTo(p[0]+5,p[1]-8);c.lineTo(p[0]+13,p[1]-20);c.stroke()},
 araba(c,x,y,l=0){const k=['#2f2740','#7a2430','#8f8792','#e0a526','#2f6f8a','#e8e2d6'][l>2?l%6:l];drop(c,x,y+.1,1.6,.7,8);box(c,x,y+.1,3,1.6,.7,8,k);box(c,x+.35,y+.16,11,.85,.58,7,sh2(k));qL(c,x+.42,y+.75,12,.7,5,'#a7c4c9');qR(c,x+1.2,y+.2,12,.46,5,'#7d9ba3');for(const a of[.3,1.25]){const p=iso(x+a,y+.8,3);c.fillStyle='#1d1524';c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill();c.fillStyle='#b9aeb8';c.beginPath();c.arc(p[0],p[1],1.6,0,7);c.fill()}},
 firin(c,x,y,l,t){const h=22+l*3;drop(c,x+.15,y+.15,1.7,1.6,h);box(c,x+.15,y+.15,0,1.7,1.6,h,'#e8c48c');qL(c,x+.3,y+1.75,4,.95,13,'#ffd98c');for(let i=0;i<4;i++){const p=iso(x+.42+i*.22,y+1.76,7);c.fillStyle='#b8692c';c.beginPath();c.ellipse(p[0],p[1],3.4,2.4,.4,0,7);c.fill()}qL(c,x+1.4,y+1.75,0,.3,15,'#6a3b32');box(c,x+.1,y+.1,h,1.8,1.7,3,'#a8653f');box(c,x+.25,y+.2,h+3,.34,.34,22,'#8d4a3a');{const p=iso(x+.42,y+.37,h+27);for(let i=0;i<3;i++){const q=((t||0)*.35+i/3)%1;c.fillStyle=`rgba(255,255,255,${.4*(1-q)})`;c.beginPath();c.arc(p[0]+q*7,p[1]-q*20,3+q*5,0,7);c.fill()}}
  {const p=iso(x+1.15,y+1,h+12);c.save();c.translate(p[0],p[1]);c.rotate(.16);c.fillStyle='#8a4a1c';c.beginPath();c.ellipse(1,2,24,9.500,0,0,7);c.fill();c.fillStyle='#d58a3c';c.beginPath();c.ellipse(0,0,24,9.500,0,0,7);c.fill();c.strokeStyle='#f4cf92';c.lineWidth=2.600;c.lineCap='round';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*8-2,-5);c.lineTo(i*8+3,3);c.stroke()}c.restore()}
  awning(c,x+.2,y+1.75,20,1.6,'#e08a1e','#fff3df');sign(c,x+.4,y+1.78,h-6>19?h-6:19,1.2,7,'FIRIN','#7a4a22')},
 avm(c,x,y,l){const h=28+l*4;drop(c,x+.1,y+.1,2.8,2.7,h);box(c,x+.1,y+.1,0,2.8,2.7,h,'#c9674b');qL(c,x+.25,y+2.8,2,1,18,'#9fd6d2');qL(c,x+1.75,y+2.8,2,1,18,'#9fd6d2');qL(c,x+1.3,y+2.8,0,.4,20,'#2f2740');qR(c,x+2.9,y+.4,4,2,16,'#5f9a98');box(c,x,y,h,3,2.9,4,'#efe2cd');for(const[a,b]of[[.75,.7],[2.2,.7],[.75,2.1],[2.2,2.1]])kubbe(c,x+a,y+b,h+4,21,['#1f7a78','#2f8f8b'][(a>1)^(b>1)]);kubbe(c,x+1.5,y+1.4,h+10,25,'#e0a526');sign(c,x+.5,y+2.84,h-9,2,10,'ÇARŞI','#1f7a78');for(let i=0;i<3;i++)awning(c,x+.2+i*.92,y+2.82,22,.8,['#b3202a','#e08a1e','#1f7a78'][i],'#fff')},
 ofis(c,x,y,l){const h=60+l*8;drop(c,x+.2,y+.2,1.6,1.6,h);glass(c,x+.2,y+.2,0,1.6,1.6,h,'#7a5a86','#ffe3a0',12);box(c,x+.15,y+.15,h,1.7,1.7,4,'#efe6da');sign(c,x+.4,y+1.84,h-12,1.2,9,'İŞ MERKEZİ','#2f2740')},
 okul(c,x,y,l,t){const h=30+l*3;drop(c,x+.1,y+.3,2.8,1.8,h);box(c,x+.1,y+.3,0,2.8,1.8,h,'#e3b04f');wins(c,x+.1,y+.3,4,2.8,1.8,2,(h-6)/2,30,{nl:5,p:.8,fr:'#fff'});qL(c,x+1.3,y+2.12,0,.4,14,'#5b2d35');gable(c,x+.1,y+.3,h,2.8,1.8,13,'#b4452f','#e3b04f');sign(c,x+.9,y+2.14,h-8,1.2,8,'OKUL','#1f7a78');box(c,x+1.15,y+1.55,0,.7,.62,h+20,'#f0c668');gable(c,x+1.12,y+1.52,h+20,.76,.68,10,'#b4452f','#f0c668');qL(c,x+1.34,y+2.18,0,.32,14,'#5b2d35');{const q=iso(x+1.5,y+2.18,h+8);c.fillStyle='#fff';c.beginPath();c.ellipse(q[0],q[1],7,7.500,0,0,7);c.fill();c.strokeStyle='#2b2333';c.lineWidth=1.500;c.stroke();c.beginPath();c.moveTo(q[0],q[1]-4.500);c.lineTo(q[0],q[1]);c.lineTo(q[0]+3.500,q[1]+1.500);c.stroke()}flag(c,x+.5,y+2.7,0,'#b3202a',t)},
 halisaha(c,x,y,l){poly(c,[iso(x+.1,y+.1),iso(x+2.9,y+.1),iso(x+2.9,y+2.9),iso(x+.1,y+2.9)],'#4f8f4a');for(let i=0;i<3;i++)poly(c,[iso(x+.1+i*.94,y+.1),iso(x+.57+i*.94,y+.1),iso(x+.57+i*.94,y+2.9),iso(x+.1+i*.94,y+2.9)],'#5a9c52');c.strokeStyle='#fff';c.lineWidth=1.5;const L=(a,b)=>{c.beginPath();c.moveTo(...iso(...a));c.lineTo(...iso(...b));c.stroke()};L([x+1.5,y+.2],[x+1.5,y+2.8]);const p=iso(x+1.5,y+1.5);c.beginPath();c.ellipse(p[0],p[1],18,9,0,0,7);c.stroke();for(const q of[.25,2.75]){L([x+q,y+1.1,0],[x+q,y+1.1,12]);L([x+q,y+1.9,0],[x+q,y+1.9,12]);L([x+q,y+1.1,12],[x+q,y+1.9,12])}c.strokeStyle='rgba(255,255,255,.4)';for(let i=0;i<=6;i++){L([x+.1+i*.467,y+2.9,0],[x+.1+i*.467,y+2.9,15]);L([x+2.9,y+.1+i*.467,0],[x+2.9,y+.1+i*.467,15])}L([x+.1,y+2.9,15],[x+2.9,y+2.9,15]);L([x+2.9,y+.1,15],[x+2.9,y+2.9,15]);lamp(c,x+.15,y+.3,1);lamp(c,x+2.85,y+.2,1);c.fillStyle='#fff';c.beginPath();c.arc(p[0]+13,p[1]+4,2.4,0,7);c.fill()},
 anit(c,x,y,l){box(c,x+.12,y+.12,0,.76,.76,6,'#d8cfc4');box(c,x+.25,y+.25,6,.5,.5,8,'#c2b6ad');box(c,x+.36,y+.36,14,.28,.28,26+l*3,'#efe6da');const p=iso(x+.5,y+.5,46+l*3);c.fillStyle='#e2473f';c.beginPath();c.moveTo(p[0],p[1]+6);c.bezierCurveTo(p[0]-10,p[1]-2,p[0]-5,p[1]-9,p[0],p[1]-3);c.bezierCurveTo(p[0]+5,p[1]-9,p[0]+10,p[1]-2,p[0],p[1]+6);c.fill()},
 caybahce(c,x,y,l){poly(c,[iso(x+.05,y+.05),iso(x+1.95,y+.05),iso(x+1.95,y+1.95),iso(x+.05,y+1.95)],'#c79f72');box(c,x+.15,y+.15,0,.9,.7,19,'#7a5138');gable(c,x+.15,y+.15,19,.9,.7,7,'#1f7a78','#7a5138');for(const[a,b,k]of[[1.45,.6,'#b3202a'],[.6,1.45,'#e08a1e'],[1.45,1.45,'#1f7a78']]){box(c,x+a-.14,y+b-.14,0,.28,.28,7,'#efe0c4');const p=iso(x+a,y+b,26);c.strokeStyle='#5b2d35';c.lineWidth=1.6;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]+20);c.stroke();c.fillStyle=k;c.beginPath();c.moveTo(p[0]-15,p[1]+6);c.quadraticCurveTo(p[0],p[1]-10,p[0]+15,p[1]+6);c.quadraticCurveTo(p[0],p[1]+11,p[0]-15,p[1]+6);c.fill()}},
 cali(c,x,y,l,t){const p=iso(x+.5,y+.5),w=Math.sin((t||0)*1.6+x)*.7;c.fillStyle='rgba(38,22,48,.28)';c.beginPath();c.ellipse(p[0]+3,p[1]+1,17,7,0,0,7);c.fill();for(const[a,b,r,f]of[[-9,-6,8,'#3f6b3a'],[9,-6,8.5,'#3a6336'],[0,-11,10.5,'#4d8044'],[-5,-13,6,'#659a52'],[6,-9,5,'#5b8f4b']]){c.fillStyle=f;c.beginPath();c.arc(p[0]+a+w*(b<-8),p[1]+b,r,0,7);c.fill()}c.fillStyle='#c8202f';for(const[a,b]of[[-8,-8],[3,-14],[10,-7],[-1,-6]]){c.beginPath();c.arc(p[0]+a,p[1]+b,1.7,0,7);c.fill()}},
 cop(c,x,y){const p=iso(x+.5,y+.5),X=p[0],Y=p[1];c.fillStyle='rgba(38,22,48,.28)';c.beginPath();c.ellipse(X+3,Y+1,19,7.5,0,0,7);c.fill();box(c,x+.1,y+.35,0,.32,.36,10,'#c79a62');for(const[a,b,r,f]of[[8,0,8.5,'#2b2730'],[-1,3,7.5,'#3a3542']]){c.fillStyle=f;c.beginPath();c.moveTo(X+a-r,Y+b);c.quadraticCurveTo(X+a-r*1.2,Y+b-r*1.3,X+a-1.500,Y+b-r*1.7);c.lineTo(X+a-3.500,Y+b-r*2.1);c.lineTo(X+a+3.500,Y+b-r*2.1);c.lineTo(X+a+1.500,Y+b-r*1.7);c.quadraticCurveTo(X+a+r*1.2,Y+b-r*1.3,X+a+r,Y+b);c.fill();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.500;c.beginPath();c.moveTo(X+a-r*.5,Y+b-r*.5);c.lineTo(X+a-r*.3,Y+b-r*1.1);c.stroke()}c.fillStyle='#c8202f';c.fillRect(X-15,Y+1,4,6);c.fillStyle='#e8e2d6';c.fillRect(X-15,Y+3,4,1.500)},
 banka(c,x,y,l,t,en){const h=24+l*5,w=en?'#6a5560':'#e6dccb',k=en?'#8d7580':'#fff6e6';drop(c,x+.08,y+.08,1.84,1.84,h+8);box(c,x+.06,y+.06,0,1.88,1.88,4,en?'#5a4a55':'#bfb4a8');box(c,x+.25,y+.25,4,1.45,1.45,h,w);qL(c,x+.72,y+1.71,4,.5,h*.62,'#2b2333');qL(c,x+.78,y+1.72,5,.17,h*.5,'#e0a526');qL(c,x+1,y+1.72,5,.17,h*.5,'#e0a526');
  for(let i=0;i<3;i++)box(c,x+1.72,y+.24+i*.6,4,.13,.13,h,k);for(let i=0;i<4;i++)box(c,x+.2+i*.47,y+1.72,4,.13,.13,h,k);box(c,x+.12,y+.12,h+4,1.76,1.76,9,k);sign(c,x+.42,y+1.9,h+4.5,1.16,8,en?'KASA':'BANKA',en?'#2b1a2c':'#1b4a86',en?'#ff9c5a':'#ffe3a0');
  if(l<3)box(c,x+.4,y+.4,h+13,1.2,1.2,5,en?'#4d2440':'#1f7a78');else{box(c,x+.35,y+.35,h+13,1.3,1.3,6,k);const p=iso(x+1,y+1,h+19);c.fillStyle=en?'#4d2440':'#1f7a78';c.beginPath();c.ellipse(p[0],p[1],25,20,0,Math.PI,0);c.ellipse(p[0],p[1],25,10,0,0,Math.PI);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.ellipse(p[0]-9,p[1]-7,5,9,.5,0,7);c.fill()}
  const p=iso(x+1,y+1,h+(l<3?32:55));c.save();c.translate(p[0],p[1]);c.fillStyle='#a8720f';c.beginPath();c.arc(1.5,1,11,0,7);c.fill();c.fillStyle='#f0b429';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.strokeStyle='#7a4f0a';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(-1.500,-6.500);c.lineTo(-1.500,6);c.quadraticCurveTo(5,6,5.500,0);c.moveTo(-5,-.5);c.lineTo(3.500,-4);c.moveTo(-5,3);c.lineTo(3.500,-.5);c.stroke();c.restore()},
 kangal(c,x,y,l,t){poly(c,[iso(x+.05,y+.05),iso(x+1.95,y+.05),iso(x+1.95,y+1.95),iso(x+.05,y+1.95)],'#b99a6a');box(c,x+.15,y+.15,0,1.2,.8,15+l,'#a5663a');gable(c,x+.15,y+.15,15+l,1.2,.8,10,'#7a3b2c','#a5663a');const p=iso(x+.75,y+.96,6);c.fillStyle='#2b1a24';c.beginPath();c.ellipse(p[0],p[1],6,8,.2,0,7);c.fill();man(c,...iso(x+1.6,y+.75),LOOK.kangal,t,0,-1,.8);if(l>4)man(c,...iso(x+.55,y+1.55),LOOK.doberman,t,0,1,.8);if(l>2)man(c,...iso(x+1.5,y+1.5),LOOK.malakli,t,0,-1,.8);c.strokeStyle='#6b4a3a';c.lineWidth=2;for(let i=0;i<=5;i++){const q=.05+i*.38;for(const[a,b]of[[x+q,y+1.95],[x+1.95,y+q]]){c.beginPath();c.moveTo(...iso(a,b));c.lineTo(...iso(a,b,9));c.stroke()}}for(const z of[4,8]){c.beginPath();c.moveTo(...iso(x+.05,y+1.95,z));c.lineTo(...iso(x+1.95,y+1.95,z));c.lineTo(...iso(x+1.95,y+.05,z));c.stroke()}},
 istih(c,x,y,l,t){const h=28+l*3;drop(c,x+.15,y+.15,1.7,1.6,h);box(c,x+.15,y+.15,0,1.7,1.6,h,'#3c4660');wins(c,x+.15,y+.15,4,1.7,1.6,1,h-12,44,{lit:'#8fe3dc',p:1,fr:'#2b3344',nl:3,nr:3});box(c,x+.1,y+.1,h,1.8,1.7,3,'#232a3a');sign(c,x+.35,y+1.78,h-8,1.3,8,'İSTİHBARAT','#232a3a','#8fe3dc');
  const m=iso(x+.45,y+.45,h+3),M=(a,b,f,w=2)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(m[0]+a[0],m[1]+a[1]);c.lineTo(m[0]+b[0],m[1]+b[1]);c.stroke()};for(let i=0;i<4;i++){const a=7-i*1.6,b=7-(i+1)*1.6,z=-i*9,f=i%2?'#fff':'#c8202f';M([-a,z],[-b,z-9],f);M([a,z],[b,z-9],f);M([-a,z],[b,z-9],f,1.200);M([a,z],[-b,z-9],f,1.200)}c.fillStyle=Math.sin((t||0)*4)>0?'#ff4b3e':'#7a2430';c.beginPath();c.arc(m[0],m[1]-38,3,0,7);c.fill();
  const p=iso(x+1.25,y+1.2,h+17);c.strokeStyle='#d8dfe4';c.lineWidth=3;c.beginPath();c.moveTo(p[0],p[1]+14);c.lineTo(p[0],p[1]);c.stroke();const w=Math.abs(Math.cos((t||0)*.6));c.fillStyle='#e8edf0';c.beginPath();c.ellipse(p[0],p[1]-4,17*w+4,13,-.5,0,7);c.fill();c.fillStyle='#9aa8b4';c.beginPath();c.ellipse(p[0]+1,p[1]-4,11*w+3,8,-.5,0,7);c.fill();c.fillStyle='#c8202f';c.beginPath();c.arc(p[0]+3,p[1]-6,2.200,0,7);c.fill()},
 garaj(c,x,y,l,t){const h=21+l*2;drop(c,x+.1,y+.1,1.8,1.4,h+8);box(c,x+.1,y+.1,0,1.8,1.4,h,'#7a5a4a');qL(c,x+.22,y+1.5,0,1.56,h-7,'#2a2030');for(let i=0;i<2;i++)qL(c,x+.22,y+1.5,h-9.5+i*2.2,1.56,1.4,'#b9aeb8');
  for(let i=0;i<3;i++){const a=x+.1+i*.6;poly(c,[iso(a,y+.1,h+13),iso(a+.6,y+.1,h),iso(a+.6,y+1.5,h),iso(a,y+1.5,h+13)],'#e08a1e');poly(c,[iso(a,y+1.5,h),iso(a+.6,y+1.5,h),iso(a,y+1.5,h+13)],'#c26a12');c.strokeStyle='#8a4a0c';c.lineWidth=1;for(let j=1;j<4;j++){c.beginPath();c.moveTo(...iso(a,y+.1+j*.35,h+13));c.lineTo(...iso(a+.6,y+.1+j*.35,h));c.stroke()}}
  sign(c,x+.35,y+1.53,h-7,1.3,7,'GARAJ','#2f2740');man(c,...iso(x+1.05,y+1.78),LOOK.pikap,t,0,1,.68);box(c,x+.05,y+1.62,0,.2,.2,10,'#c8202f')},
 pist(c,x,y,l,t){box(c,x+.1,y+.1,0,2.8,2.8,5,'#8d95a0');pad(c,x+1.5,y+1.5,5,1.25);for(const[a,b]of[[.2,.2],[2.8,.2],[.2,2.8],[2.8,2.8]]){const p=iso(x+a,y+b,8);c.fillStyle=Math.sin(t*3+a)>0?'#ff4b3e':'#7a2430';c.beginPath();c.arc(p[0],p[1],2.6,0,7);c.fill()}man(c,...iso(x+1.5,y+1.6,-34),LOOK.helikopter,0,0,1,.8);box(c,x+.15,y+2.3,5,.5,.5,14+l*2,'#e08a1e')},
 hastane(c,x,y,l){const h=38+l*5;drop(c,x+.1,y+.1,2.8,2.4,h);box(c,x+.1,y+.1,0,2.8,2.4,h,'#eef0ee');wins(c,x+.1,y+.1,14,2.8,2.4,Math.max(1,(h-14)/16|0),16,50,{nl:4,nr:3,p:.9,fr:'#3a8fa0'});qL(c,x+.9,y+2.5,0,1.2,12,'#9fd6d2');box(c,x+.05,y+.05,h,2.9,2.5,3,'#3a8fa0');sign(c,x+.6,y+2.54,h-9,1.8,9,'HASTANE','#c22f36');box(c,x+.95,y+.75,h+3,1.1,.9,6,'#dfe6e6');box(c,x+1.38,y+1.1,h+9,.26,.22,26,'#d8202f');box(c,x+1.08,y+1.1,h+18,.86,.22,9,'#d8202f');box(c,x+1.7,y+2.5,3,.85,.36,11,'#fff');qL(c,x+1.7,y+2.87,7,.85,2.400,'#d8202f');qL(c,x+2.25,y+2.87,9,.26,4,'#7fc4d0');box(c,x+1.9,y+2.62,14,.14,.14,2.500,'#2f7fd0');for(const a of[1.85,2.38])wheel(c,...iso(x+a,y+2.88,2),3.400)},
 keskink(c,x,y,l,t,en){const z=40+l*4;box(c,x+.25,y+.25,0,.5,.5,z,en?'#54384e':'#8f8792');box(c,x+.08,y+.08,z,.84,.84,8,en?'#7a2430':'#1f7a78');man(c,...iso(x+.5,y+.5,z+6),LOOK.keskin,0,0,1,.7);box(c,x+.08,y+.86,z,.84,.08,11,en?'#7a2430':'#1f7a78')},
 ucaksavar(c,x,y,l,t,en){box(c,x+.06,y+.06,0,.88,.88,9,'#9a8f86');box(c,x+.2,y+.2,9,.6,.6,9,en?'#6b2737':'#4f6b52');const p=iso(x+.5,y+.5,19);c.save();c.translate(p[0],p[1]);c.scale(Math.cos(t*.5)>0?1:-1,1);gun(c,[0,0],19+l,2);c.restore();c.fillStyle=en?'#8a3044':'#5e7f61';c.beginPath();c.arc(p[0],p[1],7,0,7);c.fill()},
 duvar(c,x,y,l,t,en,o){const n=o||{},L=(a,b,w,d)=>{if(l<5){box(c,a,b,0,w,d,13,'#9a6b40')}else if(l<10){box(c,a,b,0,w,d,16,'#a39a96')}else if(l<17){box(c,a,b,0,w,d,20,en?'#7a4a4a':'#b8684a');box(c,a,b,20,w,d,3,'#e3d6c4')}else{box(c,a,b,0,w,d,24,'#56707f');box(c,a,b,24,w,d,2.5,'#5ff0dd')}};
   if(n.b)L(x+.36,y,.28,.36);if(n.a)L(x,y+.36,.36,.28);const hh=l<5?17:l<10?20:l<17?26:30;box(c,x+.26,y+.26,0,.48,.48,hh,l<5?'#7d5230':l<10?'#8a8284':l<17?(en?'#6b3a3a':'#a0523a'):'#3f5665');if(n.r)L(x+.74,y+.36,.26,.28);if(n.f)L(x+.36,y+.74,.28,.26);
   if(l<5&&!n.r&&!n.f&&!n.a&&!n.b)L(x+.1,y+.4,.8,.2)},
 insaat(c,x,y,s){poly(c,[iso(x+.1,y+.1),iso(x+s-.1,y+.1),iso(x+s-.1,y+s-.1),iso(x+.1,y+s-.1)],'#c0a27e');box(c,x+.3,y+.3,0,s-.6,s-.6,9,'#a89aa0');c.strokeStyle='#d7a04a';c.lineWidth=2;c.beginPath();
  for(let i=0;i<=s;i++){const a=.2+i*(s-.4)/s;for(const[p,q]of[[x+a,y+s-.2],[x+s-.2,y+a]]){c.moveTo(...iso(p,q));c.lineTo(...iso(p,q,34))}}
  for(const z of[16,31]){c.moveTo(...iso(x+.2,y+s-.2,z));c.lineTo(...iso(x+s-.2,y+s-.2,z));c.lineTo(...iso(x+s-.2,y+.2,z))}c.stroke()}
};
const RINGA={j:'#d9a07a',s:'#d9a07a',p:'#c8202f',k:'#d9a07a',h:'#241a22',w:'glove',bare:1},RINGB={j:'#b9805a',s:'#b9805a',p:'#1b4a86',k:'#b9805a',h:'',w:'glove',bare:1};
// Yarım silindir çatı: koğuşun kendine has şekli
function arch(c,x,y,w,d,z,h,col){const N=10,P=i=>{const a=Math.PI*(1-i/N);return[x+w/2+Math.cos(a)*w/2,z+Math.sin(a)*h]};for(let i=0;i<N;i++){const[a,p]=P(i),[b,q]=P(i+1);poly(c,[iso(a,y,p),iso(b,y,q),iso(b,y+d,q),iso(a,y+d,p)],sh(col,.16-i*.042))}c.strokeStyle='rgba(20,20,20,.22)';c.lineWidth=1.200;for(let j=1;j<5;j++){c.beginPath();for(let i=2;i<=N;i++)c.lineTo(...(([a,p])=>iso(a,y+d*j/5,p))(P(i)));c.stroke()}poly(c,Array.from({length:N+1},(_,i)=>{const[a,p]=P(i);return iso(a,y+d,p)}),sh(col,.3));c.strokeStyle='#fff3df';c.lineWidth=2;c.beginPath();for(let i=0;i<=N;i++)c.lineTo(...(([a,p])=>iso(a,y+d,p))(P(i)));c.stroke()}
function kubbe(c,x,y,z,r,f){const p=iso(x,y,z);c.fillStyle=f;c.beginPath();c.ellipse(p[0],p[1],r,r*.8,0,Math.PI,0);c.ellipse(p[0],p[1],r,r*.42,0,0,Math.PI);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.ellipse(p[0]-r*.35,p[1]-r*.28,r*.18,r*.34,.5,0,7);c.fill();c.fillStyle='rgba(30,18,44,.18)';c.beginPath();c.ellipse(p[0]+r*.45,p[1]-r*.1,r*.5,r*.55,0,-1.500,1.700);c.fill();c.fillStyle='#e8c050';c.fillRect(p[0]-1,p[1]-r*.8-6,2,7);c.beginPath();c.arc(p[0],p[1]-r*.8-6,2.200,0,7);c.fill()}
// Dev çay bardağı
function cayB(c,X,Y,k){c.save();c.translate(X,Y);c.scale(k,k);c.fillStyle='#fff';c.beginPath();c.ellipse(0,2,20,8,0,0,7);c.fill();c.strokeStyle='#c8202f';c.lineWidth=1.600;c.beginPath();c.ellipse(0,2,16,6,0,0,7);c.stroke();const g=(f,a,b)=>{c.fillStyle=f;c.beginPath();c.moveTo(-a,-30+b);c.quadraticCurveTo(-4,-15,-8.500,-3);c.quadraticCurveTo(0,4,8.500,-3);c.quadraticCurveTo(4,-15,a,-30+b);c.fill()};g('rgba(255,255,255,.55)',11,0);g('#b5381c',9.800,5);c.fillStyle='#d9583a';c.beginPath();c.ellipse(0,-25,9.500,2.800,0,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.500;c.beginPath();c.ellipse(0,-30,11,3.200,0,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-6,-22,2.200,10);c.restore()}
function sh2(h){return mix(h,'#ffffff',.18)}

// Bina çizimi: seviye büyüdükçe malzeme ve ışık modernleşir
function drawB(c,t,x,y,l,T,en,o){const v=t=='karargah'||t=='duvar'||t=='mekan'||t=='ev'||t=='araba'?l:Math.min(5,l);TIER=en||t=='karargah'||t=='duvar'||t=='mayin'||t=='kapan'||t=='yag'?0:l<9?0:l<17?1:2;ART[t](c,x,y,v,T,en,o);TIER=0}

// Karakterler
const LOOK={
 hero:{j:'#2b2333',s:'#b3202a',p:'#3d4a63',k:'#d9a07a',h:'#241a22',beard:1,w:'fist',big:1.18,b:['atki']},
 cemal:{j:'#b3202a',s:'#fff',p:'#2b2333',k:'#c88d66',h:'',w:'glove',big:1.34,beard:1,b:['kemer','havlu']},
 elif:{j:'#f8f4ec',s:'#1f9a92',p:'#2c5b63',k:'#e6b48f',h:'#7a3a22',long:1,w:'bag',big:1.1,b:['palto','steto']},
 nazim:{j:'#a8845c',s:'#efe2cd',p:'#4a4252',k:'#d6a27e',h:'#b9b0b4',mus:1,w:'rifle',big:1.14,hat:'fotr',hc:'#6b4a30',b:['palto']},
 delikanli:{j:'#2f6fd0',s:'#fff',p:'#2f6fd0',k:'#e0ad88',h:'#1f161c',w:'fist',hat:'diken',b:['serit']},
 sapanci:{j:'#6b8f3c',s:'#6b8f3c',p:'#7a5a3a',k:'#e0ad88',h:'#6b3d2a',w:'sling',hat:'kasket',hc:'#8a5a34',b:['posu'],pc:'#c8202f'},
 boksor:{j:'#bd8059',s:'#bd8059',p:'#1b4a86',k:'#bd8059',h:'',bare:1,w:'glove',big:1.22,hat:'kask',hc:'#c8202f',b:['karin']},
 silahsor:{j:'#2a2a33',s:'#d8cfc4',p:'#4a4252',k:'#d6a27e',h:'#2b1d22',w:'gun',hat:'bere',hc:'#a81f2b',b:['fisek']},
 pompaci:{j:'#a8322a',s:'#2b2333',p:'#3a3028',k:'#c98f69',h:'#3a241a',beard:1,w:'pompa',big:1.18,hat:'kalpak',hc:'#3a2a22',b:['ekose']},
 pehlivan:{j:'#d09468',s:'#d09468',p:'#2a201a',k:'#d09468',h:'',mus:2,w:'fist',big:1.5,bare:1,fat:1,b:['kispet']},
 keskin:{j:'#5f7a3c',s:'#4f5a3a',p:'#4f5a3a',k:'#c9956e',h:'#33222a',w:'durbun',big:1.05,hat:'yaprak',hc:'#5f7a3c',b:['boya']},
 fisekci:{j:'#e2622a',s:'#ffd23c',p:'#e2622a',k:'#e8b48e',h:'#ff7a1c',w:'rocket',hat:'mohak',hc:'#e2321c',b:['roket','gozluk']},
 balyozcu:{j:'#e0e030',s:'#e2622a',p:'#4a5a78',k:'#b9805a',h:'#33222a',mus:1,w:'hammer',big:1.16,hat:'baret',hc:'#ffb81c',b:['yelek']},
 ajan:{j:'#16141f',s:'#fff',p:'#16141f',k:'#f0c8a6',h:'#16141f',glass:1,w:'gun',big:1.1,b:['kravat','kulak']},
 kangal:{kind:'dog',j:'#d9b57c',m:'#2b1d22',big:1},malakli:{kind:'dog',br:1,j:'#c39a66',m:'#2e2226',big:1.28},doberman:{kind:'dog',br:2,j:'#231d26',big:1.08},kurye:{kind:'moto',big:1.05,j:'#e2473f',p:'#33283f',k:'#d9a07a'},
 pikap:{kind:'pikap',big:1.25,j:'#1f7a78',k:'#d9a07a'},epikap:{kind:'pikap',big:1.2,j:'#5a2b45',k:'#c99470',en:1},
 helikopter:{kind:'heli',big:1.35,alt:50,j:'#1f7a78'},drone:{kind:'drone',big:.9,alt:40,j:'#4a5468'},
 maskeli:{kind:'moto',big:1.1,j:'#2a2433',p:'#191320',k:'#c99470',en:1,mask:1},
 kemal:{j:'#2f5a78',s:'#fff',p:'#33283f',k:'#c98f69',h:'#1f161c',cap:'#22384a',beard:1,w:'bat',big:1.38,en:1},
 kaptan:{j:'#f0ead8',s:'#2f5a78',p:'#2f3e58',k:'#d6a27e',h:'#d9d2d2',cap:'#fff',beard:1,w:'gun',big:1.38,en:1},
 vedat:{j:'#e6c15a',s:'#fff',p:'#efe6da',k:'#d0986f',h:'#5a3a22',glass:1,w:'gun',big:1.38,en:1},
 profesor:{j:'#f5f5f0',s:'#6a8f3c',p:'#4a5468',k:'#e4bb9c',h:'#c9c3c9',glass:1,w:'gun',big:1.32,en:1},
 sevki:{j:'#3d5a3a',s:'#c22f36',p:'#33283f',k:'#e0ad88',h:'#8a4b1f',beard:1,scar:1,w:'bat',big:1.45,en:1},
 kervan:{j:'#7a5138',s:'#e8d3a8',p:'#4a3a2c',k:'#bd8059',h:'#2b1d22',mus:1,beard:1,w:'rifle',big:1.42,en:1},
 bl0:{j:'#f8f4ec',s:'#c8202f',p:'#2b2333',k:'#e0ad88',h:'#2b1d22',mus:1,b:['kravat']},
 bl1:{j:'#5a6a8a',s:'#d8cfc4',p:'#33283f',k:'#b9805a',h:'#4d3a3a',beard:1,hat:'kasket',hc:'#6b4a30',big:1.2},
 bl2:{j:'#fff8ea',s:'#c8202f',p:'#33283f',k:'#e8b48e',h:'',mus:2,fat:1,big:1.35,b:['reflek']},
 bl3:{j:'#6b3a24',s:'#2b2333',p:'#2b2333',k:'#c98f69',h:'#b9b0b4',beard:1,hat:'bant',hc:'#e0a526',big:1.35,kisa:1},
 bl4:{j:'#1b4a86',s:'#fff',p:'#22384a',k:'#c99470',h:'#d9d2d2',beard:1,cap:'#fff',big:1.3},
 bl5:{j:'#a81f2b',s:'#1e1a22',p:'#1e1a22',k:'#bd8059',h:'',mus:2,fat:1,scar:1,big:1.5,kisa:1,b:['kemer']},
 golge:{j:'#141020',s:'#8a2f86',p:'#141020',k:'#b9a4a0',h:'#141020',hood:1,glass:1,w:'rifle',big:1.5,en:1},
 saglikci:{j:'#d8322f',s:'#fff',p:'#22303d',k:'#c98f69',h:'#2b1d22',w:'bag',hat:'hems',hc:'#fff',b:['reflek']},
 torbaci:{j:'#77697a',s:'#4d3f52',p:'#4a4252',k:'#d3a283',h:'#4d3a3a',hood:1,w:'fist',en:1},
 sopali:{j:'#6b2737',s:'#2b2333',p:'#33283f',k:'#c99470',h:'#1f161c',w:'bat',en:1,hat:'bant',hc:'#c8202f'},
 silahli:{j:'#33283f',s:'#8a2f86',p:'#241a2b',k:'#cfa07d',h:'#1f161c',w:'gun',en:1,b:['posu'],pc:'#8a2f86'},
 koruma:{j:'#1d1524',s:'#fff',p:'#1d1524',k:'#bd8059',h:'',glass:1,w:'glove',big:1.32,en:1},
 selo:{j:'#93866a',s:'#8a2f86',p:'#55606e',k:'#d8b094',h:'#6b5240',hood:1,w:'bat',big:1.1,en:1},
 ibrahim:{j:'#1d1524',s:'#f0e6d8',p:'#33283f',k:'#c08a66',h:'#1f161c',mus:1,scar:1,w:'bat',big:1.35,en:1},
 baron:{j:'#6b2737',s:'#fff',p:'#33222e',k:'#e0b494',h:'#a39aa0',mus:1,glass:1,w:'gun',big:1.38,en:1},
 sefir:{j:'#efe6da',s:'#2b2333',p:'#efe6da',k:'#e4bb9c',h:'#d9d2d2',beard:1,w:'gun',big:1.42,en:1}};
const wheel=(c,x,y,r)=>{c.fillStyle='#191320';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#b9aeb8';c.beginPath();c.arc(x,y,r*.42,0,7);c.fill()};
const KIND={
 // Üç cins: 0 Sivas kangalı, 1 Aksaray malaklısı, 2 doberman
 dog(c,L,t,w,a){const b=w?Math.sin(t*16):0,q=L.br||0,h=a*4,K=L.m||'#2b1d22',E=(x,y,rx,ry,r,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,r,0,7);c.fill()},P=(f,...p)=>{c.fillStyle=f;c.beginPath();p.forEach((z,i)=>i?z.length>2?c.quadraticCurveTo(...z):c.lineTo(...z):c.moveTo(...z));c.fill()};c.lineCap='round';c.lineJoin='round';
  for(const[x,s,far]of[[-5,-1,1],[5,1,1],[-8,1,0],[7.5,-1,0]]){const y=q==2?-10:-9;c.strokeStyle=far?sh(L.j,-.35):sh(L.j,-.1);c.lineWidth=[3.2,4.6,2.5][q];c.beginPath();c.moveTo(x,y);c.lineTo(x+b*s*4+(x<0?-.8:0),-1.2);c.stroke();if(q==2){c.strokeStyle=far?'#7a4420':'#b0662c';c.beginPath();c.moveTo(x+b*s*2.4+(x<0?-.5:0),-4.6);c.lineTo(x+b*s*4+(x<0?-.8:0),-1.2);c.stroke()}E(x+b*s*4+1,-1,q==1?3:2.2,1.3,0,q==2?'#b0662c':sh(L.j,far?-.2:.12))}
  c.strokeStyle=q==2?L.j:sh(L.j,-.08);c.lineWidth=[3.6,4,1.9][q];c.beginPath();if(q==0){c.moveTo(-10,-14);c.bezierCurveTo(-18,-18,-16,-27,-10,-25.5);c.bezierCurveTo(-6.5,-24.500,-8,-20.500,-10.5,-21.5)}else if(q==1){c.moveTo(-12,-15);c.bezierCurveTo(-19,-14,-19,-6,-15.500,-5.500)}else{c.moveTo(-10,-16);c.lineTo(-13.500,-20.500)}c.stroke();
  if(q==2){P(L.j,[-11,-17],[-3,-19.5,4,-18.5],[11,-18,10.5,-12],[8,-7.500,3,-9.500],[-3,-13,-7,-9.500],[-13,-10,-11,-17]);c.strokeStyle=L.j;c.lineWidth=5.2;c.beginPath();c.moveTo(7,-16);c.lineTo(10+h,-23);c.stroke();E(9.4,-13,1.9,3,.2,'#b0662c');
   P(L.j,[5.500+h,-25],[7+h,-32.500],[9.5+h,-26.500]);P(sh(L.j,.16),[9+h,-26],[11+h,-32.500],[12+h,-25.500]);P(L.j,[6+h,-23],[7+h,-28.5,12+h,-27],[19.5+h,-24,19+h,-21.500],[14+h,-19.500,10+h,-19.500]);P('#b0662c',[12.5+h,-22],[19+h,-22.8],[18.6+h,-20.900],[13+h,-20]);E(19+h,-22.8,1.1,1,0,'#0d0a10');E(12.4+h,-25.5,1.1,.7,0,'#b0662c');E(12.9+h,-24.300,.9,.9,0,'#f0c060');E(13+h,-24.300,.45,.5,0,'#0d0a10');
   c.strokeStyle='#c8202f';c.lineWidth=1.8;c.beginPath();c.moveTo(6+h*.5,-19);c.lineTo(11.500+h*.5,-17.500);c.stroke();if(a>.3)P('#fff',[15+h,-20.3],[16+h,-18.300],[17+h,-20.500])}
  else{const g=q?1.18:1;E(-2,-12.5*g,10.8*g,6.1*g,-.05,L.j);E(5.500,-14*g,6*g,7*g,.2,L.j);E(-1,-8.8*g,8*g,2.4*g,0,sh(L.j,q?.12:.2));if(q)P(sh(L.j,-.14),[-12,-17],[-6,-23,3,-21.500],[8,-21,9,-17],[0,-19.500,-12,-17]);
   const X=q?11:10,Y=q?-22:-20;if(q)P(sh(L.j,-.08),[5+h,-19],[12+h,-10,14+h,-16],[12+h,-21]);E(X+h,Y,q?7:5.700,q?6.700:5.400,0,L.j);
   if(q){P(K,[X+1+h,Y-2.5],[X+10+h,Y-3,X+9.500+h,Y+1.500],[X+10+h,Y+6,X+6.500+h,Y+6.200],[X+5+h,Y+4.500],[X+2+h,Y+7,X+.5+h,Y+3.500]);E(X+8.8+h,Y-.9,1.500,1.200,0,'#0d0a10');P('#d98a8a',[X+3+h,Y+4.200],[X+6+h,Y+3.200],[X+5+h,Y+5]);P(sh(L.j,-.4),[X-6+h,Y-5],[X-9.500+h,Y-1,X-6.500+h,Y+4],[X-3+h,Y+1,X-2.500+h,Y-4.500])}
   else{P(K,[X+1+h,Y-1.800],[X+8+h,Y-2,X+8+h,Y+1.200],[X+7+h,Y+4,X+2+h,Y+3.800]);E(X+7.300+h,Y-.5,1.200,1,0,'#0d0a10');P(K,[X-5+h,Y-4],[X-7.500+h,Y,X-5+h,Y+4],[X-2.500+h,Y+1,X-2+h,Y-3.500])}
   E(X+2.600+h,Y-2.300,1.300,1.200,0,q?'#f3d9a8':K);E(X+2.900+h,Y-2.300,.7,.8,0,'#0d0a10');c.strokeStyle='#c22f36';c.lineWidth=2.400;c.beginPath();c.moveTo(X-7+h*.5,Y+6);c.quadraticCurveTo(X-1+h*.5,Y+10,X+3+h*.5,Y+(q?8.500:6.500));c.stroke();c.fillStyle='#e8e2d6';for(let i=0;i<3;i++)c.fillRect(X-5.500+i*3+h*.5,Y+6.8+(i%2)*.8,1.300,1.300);if(a>.3)P('#fff',[X+4+h,Y+3],[X+5+h,Y+5.500],[X+6+h,Y+3])}},
 moto(c,L,t,w){wheel(c,-9,-5,5);wheel(c,10,-5,5);c.strokeStyle='#33283f';c.lineWidth=3;c.beginPath();c.moveTo(-9,-5);c.lineTo(0,-10);c.lineTo(8,-16);c.lineTo(10,-5);c.stroke();c.fillStyle=L.j;c.beginPath();c.roundRect(-5,-14,11,6,3);c.fill();if(!L.mask){c.fillStyle='#ffd23c';c.fillRect(-15,-24,9,10);c.fillStyle='#b3202a';c.fillRect(-15,-20,9,2.500)}c.strokeStyle=L.p;c.lineWidth=4;c.beginPath();c.moveTo(-3,-15);c.lineTo(3,-9);c.stroke();c.fillStyle=L.j;c.beginPath();c.roundRect(-6,-27,9,13,3);c.fill();c.strokeStyle=L.j;c.lineWidth=3;c.beginPath();c.moveTo(0,-24);c.lineTo(7,-18);c.stroke();c.fillStyle=L.mask?'#191320':'#fff';c.beginPath();c.arc(0,-32,6,0,7);c.fill();c.fillStyle=L.mask?'#e6b48f':'#2b2036';c.fillRect(1,-34,5.500,L.mask?2.6:3.800);if(L.mask){c.fillStyle='#c8202f';c.fillRect(-1,-30.5,7,2);c.fillStyle='#191320';c.fillRect(6,-22,11,2.6);c.fillRect(7,-20,2.4,4)}},
 pikap(c,L,t,w,a){c.fillStyle=sh(L.j,-.28);c.fillRect(-22,-15,44,9);c.fillStyle=L.j;c.beginPath();c.moveTo(-23,-18);c.lineTo(2,-18);c.lineTo(5,-27);c.lineTo(14,-27);c.lineTo(18,-18);c.lineTo(24,-16);c.lineTo(24,-9);c.lineTo(-23,-9);c.fill();c.fillStyle='#a7d3d9';c.beginPath();c.moveTo(6.500,-25);c.lineTo(13,-25);c.lineTo(16,-18.500);c.lineTo(5,-18.500);c.fill();c.fillStyle='#ffe9a8';c.fillRect(22,-15,2.600,3);wheel(c,-14,-6,6);wheel(c,14,-6,6);
  c.fillStyle=L.en?'#241a2b':'#33402f';c.beginPath();c.roundRect(-14,-31,9,14,3);c.fill();c.fillStyle=L.k;c.beginPath();c.arc(-9,-35,5.200,0,7);c.fill();c.fillStyle=L.en?'#1d1524':'#b3202a';c.beginPath();c.arc(-9,-36.500,5.400,3.100,6.300);c.fill();c.fillStyle='#191320';c.fillRect(-7,-30-a,22,3);c.fillRect(-7,-29,5,7);c.fillRect(-3,-18,3,-9);if(a>.4){c.fillStyle='#ffe07a';c.beginPath();c.moveTo(15,-29);c.lineTo(24,-32);c.lineTo(21,-28.500);c.lineTo(24,-25);c.fill()}},
 heli(c,L,t,w,a){c.strokeStyle=sh(L.j,-.2);c.lineWidth=5;c.beginPath();c.moveTo(-8,-14);c.lineTo(-30,-19);c.stroke();c.fillStyle=L.j;c.beginPath();c.moveTo(-33,-29);c.lineTo(-26,-20);c.lineTo(-32,-18);c.fill();c.beginPath();c.ellipse(2,-13,17,10.500,.05,0,7);c.fill();c.fillStyle='rgba(30,18,44,.22)';c.beginPath();c.ellipse(0,-8.500,14,5,0,0,7);c.fill();c.fillStyle='#a7d3d9';c.beginPath();c.moveTo(6,-21);c.quadraticCurveTo(19,-19,18.500,-11);c.lineTo(6,-11);c.fill();c.fillStyle='#ffd23c';c.fillRect(-9,-14,12,3);c.strokeStyle='#33283f';c.lineWidth=2;c.beginPath();c.moveTo(-11,1);c.lineTo(15,1);c.moveTo(-5,-4);c.lineTo(-6,1);c.moveTo(8,-4);c.lineTo(9,1);c.moveTo(1,-23);c.lineTo(1,-28);c.stroke();c.fillStyle='#191320';c.fillRect(4,-4,12,2.400);
  const q=Math.cos(t*38);c.fillStyle='rgba(43,32,54,.2)';c.beginPath();c.ellipse(1,-28,31,5,0,0,7);c.fill();c.strokeStyle='#2b2036';c.lineWidth=2.600;c.beginPath();c.moveTo(1-31*q,-28-2*q);c.lineTo(1+31*q,-28+2*q);c.stroke();c.beginPath();c.moveTo(-31+5*q,-24-5*Math.sin(t*38));c.lineTo(-31-5*q,-24+5*Math.sin(t*38));c.stroke()},
 drone(c,L,t){c.strokeStyle='#2b3344';c.lineWidth=2.600;c.beginPath();c.moveTo(-14,-14);c.lineTo(14,-6);c.moveTo(-14,-6);c.lineTo(14,-14);c.stroke();c.fillStyle=L.j;c.beginPath();c.ellipse(0,-10,8,5.500,0,0,7);c.fill();c.fillStyle=Math.sin(t*9)>0?'#ff4b3e':'#7a2430';c.beginPath();c.arc(4,-9,1.800,0,7);c.fill();c.fillStyle='#2b2036';c.fillRect(-2.500,-5,5,5);c.fillStyle='rgba(200,225,235,.6)';for(const[a,b]of[[-14,-16],[14,-8],[-14,-8],[14,-16]]){c.beginPath();c.ellipse(a,b,8,2.400,0,0,7);c.fill()}}
};
function man(c,x,y,L,t,walk,dir=1,sc=1,atk=0){
  if(L.kind){const s=(L.big||1)*sc,al=L.alt||0,v=L.kind=='pikap'||L.kind=='heli';c.save();c.translate(x,y);c.fillStyle='rgba(38,22,48,.3)';c.beginPath();c.ellipse(1,0,(v?21:12)*s,(v?7:4.500)*s,0,0,7);c.fill();c.translate(0,al?-al+Math.sin(t*3)*2.500:walk&&L.kind!='dog'?Math.sin(t*26)*.6:0);c.scale(dir*s,s);if(al&&walk)c.rotate(.09);KIND[L.kind](c,L,t,walk,Math.max(0,atk));c.restore();return}
  const s=(L.big||1)*sc,b=walk?Math.sin(t*11):0,bob=walk?Math.abs(Math.cos(t*11))*1.6:Math.sin(t*2.5)*.4;
  c.save();c.translate(x,y);c.scale(dir*s,s);
  c.fillStyle='rgba(38,22,48,.32)';c.beginPath();c.ellipse(1,0,8,3.6,0,0,7);c.fill();
  c.lineCap='round';c.lineWidth=4.2;c.strokeStyle=sh(L.p,-.18);c.beginPath();c.moveTo(-2.4,-9);c.lineTo(-2.6-b*3.4,-1);c.stroke();c.strokeStyle=L.p;c.beginPath();c.moveTo(2.2,-9);c.lineTo(2.6+b*3.4,-1);c.stroke();
  c.translate(0,-bob);const HB=q=>L.b&&L.b.includes(q),R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};if(HB('serit')){R(-3.8,-9,1.1,7,'#fff');R(3.3,-9,1.1,7,'#fff')}
  if(HB('roket')){R(-12,-22,5.5,13,'#4a4252');for(let i=0;i<3;i++){R(-12.5+i*2.4,-27+i%2*1.5,1.9,6,['#c8202f','#ffd23c','#2f9a92'][i])}}if(HB('atki')){c.fillStyle='#c8202f';c.beginPath();c.moveTo(-3,-20);c.quadraticCurveTo(-11,-19+Math.sin(t*5)*1.5,-14-b,-12+Math.sin(t*5)*2);c.lineTo(-10-b,-11);c.quadraticCurveTo(-7,-15,-1,-16);c.fill()}
  if(L.long){c.fillStyle=L.h;c.beginPath();c.roundRect(-7,-30,12,15,5);c.fill()}
  c.strokeStyle=sh(L.j,-.3);c.lineWidth=3.6;c.beginPath();c.moveTo(-5,-17);c.lineTo(-7+b*2,-10);c.stroke();
  if(HB('palto')){c.fillStyle=sh(L.j,-.08);c.beginPath();c.moveTo(-6.2,-11);c.lineTo(6.2,-11);c.lineTo(7,-3);c.lineTo(1.6,-3);c.lineTo(.8,-8);c.lineTo(-.4,-3);c.lineTo(-7.4,-3);c.fill();c.strokeStyle='#1e1a22';c.lineWidth=1;c.stroke()}
  const bw=L.fat?8.6:6.4;c.fillStyle=L.j;c.beginPath();c.roundRect(-bw,-20,bw*2,12.6,L.fat?5:3.6);c.fill();c.strokeStyle='#1e1a22';c.lineWidth=1.1;c.stroke();
  c.fillStyle='rgba(30,18,44,.24)';c.beginPath();c.roundRect(-6.4,-20,5,12.6,3);c.fill();
  if(L.bare){c.fillStyle=L.p;c.fillRect(-6.4,-11,12.8,4)}
  c.fillStyle=L.s;c.beginPath();c.moveTo(0,-20);c.lineTo(5,-20);c.lineTo(3,-13);c.fill();
  if(L.b){if(HB('serit')){R(-6,-19,1.6,10,'#fff');R(-6.2,-10,12.4,1.6,'#fff')}if(HB('kemer')){R(-6.4,-10.6,12.8,3.2,'#2b2333');R(.2,-11.6,6,5,'#f0b429');R(2,-10.4,2.4,2.6,'#c8202f')}if(HB('havlu'))R(-3.4,-20.4,3.2,10,'#fff');if(HB('steto')){c.strokeStyle='#2b2333';c.lineWidth=1.1;c.beginPath();c.moveTo(-1,-20);c.quadraticCurveTo(0,-13,4,-14);c.stroke();R(3.4,-14.8,2.4,2.4,'#8d99a3')}
   if(HB('karin')){c.strokeStyle='rgba(30,18,44,.45)';c.lineWidth=1;c.beginPath();c.moveTo(2,-19);c.lineTo(2,-11.500);c.moveTo(-3,-15.500);c.lineTo(5.500,-15.500);c.moveTo(-1,-13);c.lineTo(5,-13);c.stroke();R(-6.4,-11.400,12.8,2,'#fff')}if(HB('fisek')){c.strokeStyle='#8a5a2a';c.lineWidth=3;c.beginPath();c.moveTo(-4.500,-19.500);c.lineTo(5,-9.500);c.stroke();for(let i=0;i<4;i++)R(-3.6+i*2.3,-19+i*2.4,1.3,2.8,'#f0c040')}
   if(HB('ekose')){R(-6.2,-17.500,12.4,1.500,'#241a22');R(-6.2,-12.500,12.4,1.500,'#241a22');R(-3.500,-20,1.500,12,'#241a22');R(3,-20,1.500,12,'#241a22')}if(HB('kispet')){R(-8.400,-11.500,16.800,4.200,'#1a1410');R(-8.400,-12.400,16.800,1.400,'#8a6a3a');c.strokeStyle='rgba(30,18,44,.35)';c.lineWidth=1;c.beginPath();c.arc(3,-16,3,.2,2.600);c.stroke()}
   if(HB('yelek')){R(-6.2,-17,12.4,2.200,'#f4f4f4');R(-6.2,-11.500,12.4,2.200,'#f4f4f4');R(1.500,-20,1.500,12.500,'#e2622a')}if(HB('reflek')){R(-6.2,-13.500,12.4,2.200,'#ffe97a');R(1.600,-19.500,1.500,5.200,'#fff');R(-.2,-17.700,5.100,1.500,'#fff')}if(HB('kravat')){R(-.5,-20,5,8,'#fff');c.fillStyle='#c8202f';c.beginPath();c.moveTo(2,-20);c.lineTo(3.800,-13);c.lineTo(2.200,-10.500);c.lineTo(.8,-13);c.fill()}if(HB('boya')||L.hat=='yaprak')for(const[a,e,f]of[[-5,-18,'#3f5a28'],[1,-15,'#8a9a4e'],[-3,-12,'#8a9a4e'],[4,-11,'#3f5a28'],[4,-18.500,'#4a6a30']]){c.fillStyle=f;c.beginPath();c.ellipse(a,e,2.500,1.500,.5,0,7);c.fill()}}
  // baş
  c.fillStyle=L.k;c.beginPath();c.arc(.8,-25.5,6.7,0,7);c.fill();c.strokeStyle='#1e1a22';c.lineWidth=1.1;c.stroke();c.fillStyle='rgba(30,18,44,.14)';c.beginPath();c.arc(.8,-25.5,6.7,1.8,4.6);c.fill();
  if(L.h){c.fillStyle=L.h;c.beginPath();c.arc(.4,-27,6.9,3,6.1);c.quadraticCurveTo(1,-29,-5.5,-23.5);c.fill()}
  if(L.beard){c.fillStyle=L.h||'#33222a';c.beginPath();c.arc(1.4,-24,5.9,.1,2.3);c.fill()}
  if(L.hood){c.strokeStyle=sh(L.j,-.12);c.lineWidth=3;c.beginPath();c.arc(.3,-25.6,7,2.2,5.6);c.stroke()}
  if(L.cap){c.fillStyle=L.cap;c.beginPath();c.arc(.6,-27.4,6.9,3.1,6.28);c.fill();c.fillRect(4,-28.6,7,2)}
  if(L.hat){const f=L.hc,C=(x,y,r,q)=>{c.fillStyle=q||f;c.beginPath();c.arc(x,y,r,0,7);c.fill()},E=(x,y,a,b,o,q)=>{c.fillStyle=q||f;c.beginPath();c.ellipse(x,y,a,b,o,0,7);c.fill()},O=()=>{c.strokeStyle='#1e1a22';c.lineWidth=1;c.stroke()};switch(L.hat){
   case'fotr':c.fillStyle=f;c.beginPath();c.moveTo(-5,-29);c.lineTo(-4,-37);c.quadraticCurveTo(1,-35,5.500,-37.500);c.lineTo(7,-29);c.fill();O();R(-4.800,-31.500,11.600,2.200,'#1e1a22');E(1.200,-29,11,2.500,-.04);O();break;
   case'kalpak':c.fillStyle=f;c.beginPath();c.roundRect(-7,-38.500,15.500,11,5);c.fill();O();for(const[a,b]of[[-4,-35],[1,-36],[6,-34],[-1,-32],[4,-31]])C(a,b,1.700,'#5a4436');break;
   case'kask':C(.6,-26,8);O();E(3.800,-24.800,4.300,5,0,L.k);R(-6,-31,13,1.500,'#fff');break;
   case'bere':E(-1.200,-31,9.300,4,-.28);O();C(-1,-34.600,1.200);break;
   case'kasket':E(-.2,-30.500,8.600,4.200,-.08);O();E(6.800,-28.600,4.600,1.500,.12,sh(f,-.3));break;
   case'baret':c.fillStyle=f;c.beginPath();c.arc(.6,-28,8,3.140,6.280);c.fill();O();E(1.800,-28,10.500,1.900,0);O();R(-.6,-36.400,2.600,8,sh(f,-.2));break;
   case'yaprak':for(const[a,b,r,q]of[[-6,-25,3.600,'#4a6a30'],[-5,-30,4,'#5f7a3c'],[-1,-33,4.200,'#7a9448'],[4,-32.500,3.800,'#4a6a30'],[7,-29.500,2.600,'#5f7a3c'],[-7,-20,3.200,'#7a9448']])C(a,b,r,q);break;
   case'mohak':c.fillStyle=f;c.beginPath();c.moveTo(-7,-26);for(const[a,b]of[[-10,-31],[-5.500,-31],[-6,-37],[-1.500,-33.500],[.5,-39.500],[3,-33.500],[7,-37],[6.500,-30]])c.lineTo(a,b);c.closePath();c.fill();O();break;
   case'diken':c.fillStyle=L.h;c.beginPath();c.moveTo(-6.500,-25);for(const[a,b]of[[-9,-29],[-5.500,-30],[-7,-34.500],[-2,-32.500],[-1,-37],[2,-33],[6,-36],[6.500,-31],[9.500,-31],[7,-28]])c.lineTo(a,b);c.closePath();c.fill();break;
   case'hems':c.fillStyle=f;c.beginPath();c.roundRect(-5.800,-35.500,13,7,2.500);c.fill();O();R(.6,-34.600,1.700,5,'#d8322f');R(-1,-33,5,1.700,'#d8322f');E(6.500,-28.700,4.500,1.400,.1,'#d8322f');break;
   case'bant':R(-6,-30,13.400,2.600,f);R(-10,-29.500,4.500,1.500,f);break}}
  if(HB('posu')){c.fillStyle=L.pc;c.beginPath();c.moveTo(-5.500,-24);c.quadraticCurveTo(2,-22.500,7.500,-24.300);c.quadraticCurveTo(7,-19,2,-17.500);c.lineTo(-5,-19);c.fill();if(!L.en)for(let i=0;i<4;i++)R(-3+i*2.600,-22+i%2*1.700,1.200,1.200,'#fff')}if(HB('gozluk')){R(-5.500,-29.400,12.500,1.600,'#2b2333');c.fillStyle='#7fd6ea';c.strokeStyle='#2b2333';c.lineWidth=1.400;for(const a of[2,6.300]){c.beginPath();c.arc(a,-28.700,2.300,0,7);c.fill();c.stroke()}}if(HB('boya')){R(1.500,-24.300,5,1,'#33401f');R(2.500,-22.600,4,1,'#33401f')}
  c.fillStyle='#1d1524';if(L.glass)c.fillRect(1.4,-27.4,6.2,2.6);else{c.fillRect(2.2,-27,1.5,2.3);c.fillRect(5.4,-27,1.4,2.3)}
  if(L.mus==2){c.strokeStyle='#1f161c';c.lineWidth=2;c.beginPath();c.moveTo(-1,-24.500);c.quadraticCurveTo(1,-21.500,4,-23.200);c.quadraticCurveTo(7.500,-21.500,9.500,-25);c.stroke()}else if(L.mus){c.fillStyle=L.h;c.fillRect(2,-23.2,5,1.6)}
  if(L.scar){c.strokeStyle='#8c2b2b';c.lineWidth=1.1;c.beginPath();c.moveTo(1,-28);c.lineTo(3.8,-21.5);c.stroke()}
  // ön kol + silah
  const a=atk>0?atk:0,hx=8+a*5,hy=-14-a*2;if(L.kolsuz){c.restore();return}c.strokeStyle=L.j;c.lineWidth=3.8;c.beginPath();c.moveTo(4.5,-17);c.lineTo(hx,hy);c.stroke();
  c.save();c.translate(hx,hy);
  if(L.w=='bat'){c.rotate(-.9+a*1.7);c.strokeStyle='#a9743f';c.lineWidth=2.8;c.beginPath();c.moveTo(0,2);c.lineTo(0,-15);c.stroke()}
  if(L.w=='gun'){c.fillStyle='#191320';c.fillRect(0,-3,8,2.6);c.fillRect(0,-2,2.6,4.6)}
  if(L.w=='rifle'){c.fillStyle='#5e3b2a';c.fillRect(-7,-1.6,7,3.4);c.fillStyle='#191320';c.fillRect(0,-1.8,14,2.2)}
  if(L.w=='pompa'){c.fillStyle='#8a4a22';c.fillRect(-8,-2,8,4.4);c.fillStyle='#2b2730';c.fillRect(-1,-2.6,13,2);c.fillRect(-1,-.2,11,1.8);c.fillStyle='#8a4a22';c.fillRect(4,-.6,5,3)}
  if(L.w=='durbun'){c.fillStyle='#4a5a34';c.fillRect(-9,-1.6,10,3.6);c.fillStyle='#191320';c.fillRect(1,-1.6,19,1.8);c.fillRect(-2,-5.4,8,2.6);c.fillRect(0,-3,1.4,2);c.fillStyle='#7fd6ea';c.fillRect(5.4,-5.4,1.4,2.6)}
  if(L.w=='hammer'){c.rotate(-.9+a*1.9);c.strokeStyle='#8d5a34';c.lineWidth=2.6;c.beginPath();c.moveTo(0,4);c.lineTo(0,-16);c.stroke();c.fillStyle='#6d7a86';c.fillRect(-6,-21,12,7)}
  if(L.w=='rocket'){c.fillStyle='#4a5468';c.fillRect(-9,-3,19,5);c.fillStyle='#ffd23c';c.beginPath();c.moveTo(10,-4);c.lineTo(16,-.5);c.lineTo(10,3);c.fill()}
  if(L.w=='sling'){c.strokeStyle='#6b3d2a';c.lineWidth=1.8;c.beginPath();c.moveTo(0,3);c.lineTo(0,-2);c.lineTo(-2.5,-7);c.moveTo(0,-2);c.lineTo(3.5,-7);c.stroke()}
  if(L.w=='bag'){c.fillStyle='#e2473f';c.fillRect(-4,1,9,7);c.fillStyle='#fff';c.fillRect(-.3,2.2,1.7,4.6);c.fillRect(-1.8,3.6,4.7,1.7)}
  c.fillStyle=L.w=='glove'?(L.en?L.k:'#e2473f'):L.k;c.beginPath();c.arc(0,0,L.w=='glove'?3.8:2.2,0,7);c.fill();c.restore();c.restore()}

// Büst portre (SVG)
// Marka: karanfil tutan yumruk
const rays=(a,b)=>`<rect width="200" height="200" fill="${a}"/><path d="${Array.from({length:12},(_,i)=>{const p=q=>`${(100+190*Math.cos(q)).toFixed(0)} ${(118+190*Math.sin(q)).toFixed(0)}`;return`M100 118L${p(i*.5236)}L${p(i*.5236+.2618)}z`}).join('')}" fill="${b}"/>`;
function petals(cx,cy,R,n,from,to,seed){const r=rng(seed);let d='';for(let i=0;i<n;i++){const a0=from+(to-from)*i/n-.1,a1=from+(to-from)*(i+1)/n+.1;d+=`M${cx} ${cy}`;const k=3;for(let j=0;j<=k*2;j++){const a=a0+(a1-a0)*j/k/2,q=R*(j%2?.84:1)*(.95+r()*.09);d+=`L${(cx+Math.cos(a)*q).toFixed(1)} ${(cy+Math.sin(a)*q).toFixed(1)}`}d+='z'}return d}
const karanfil=(cx,cy,R,o='#1e1a22',w=R*.075)=>`<g stroke="${o}" stroke-width="${w}" stroke-linejoin="round"><path d="${petals(cx,cy+R*.45,R*1.12,5,-3.35,.21,3)}" fill="#b51a26"/><path d="${petals(cx,cy+R*.42,R*.88,4,-3.05,-.09,7)}" fill="#d9303c"/><path d="${petals(cx,cy+R*.4,R*.58,3,-2.75,-.39,11)}" fill="#f2606a"/><path d="M${cx-R*.3} ${cy+R*.36}q${R*.3} ${R*.14} ${R*.6} 0l${-R*.13} ${R*.62}h${-R*.34}z" fill="#3f7a46"/></g>`;
const amblem=(bg='#1b4a86',b2='#235899')=>`<svg viewBox="0 0 200 200" class="amb" aria-hidden="true">${bg?rays(bg,b2):''}<g stroke="#1e1a22" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M100 84v96" stroke-width="15"/><path d="M100 84v96" stroke="#3f7a46" stroke-width="7"/><path d="M100 178q-24 2-34-16 22-4 34 10z" fill="#3f7a46"/><path d="M66 166l6 40h58l8-42z" fill="#2b2333"/><path d="M58 112q0-12 12-12h62q14 0 14 14v34q0 24-26 24H86q-28 0-28-26z" fill="#e2ab80"/>${[0,1,2,3].map(i=>`<rect x="${60+i*21}" y="98" width="22" height="42" rx="10" fill="#e2ab80"/>`).join('')}<path d="M58 138q22-10 46 0 14 7 6 17-7 7-24 1-18-3-28 4z" fill="#efc09a"/></g>${karanfil(100,50,50)}</svg>`;
const logo=()=>`<div class="lg1">MAHALLENİN</div><div class="lg2" aria-label="Yemini">${[...'YEMINI'].map(h=>h=='I'?`<span class="fi">I<svg viewBox="0 0 100 110">${karanfil(50,46,40,'#1e1a22',5)}</svg></span>`:`<span>${h}</span>`).join('')}</div>`;
let pid=0;
const picC={};
function bodyS(L,B,K){let o='';const f=L.pc;
 if(L.fat)o+=`<path d="M0 200q-2-58 60-64l42 10 42-10q60 6 58 64z" fill="${L.j}" ${K}/><path d="M50 172q24 16 50 2 26 14 52-2" fill="none" stroke="#1e122c" stroke-opacity=".4" stroke-width="5"/>`;
 if(B('atki'))o+=`<path d="M58 132q44 26 88 0l8 22q-52 26-104 0z" fill="#c8202f" ${K}/><path d="M112 156l26-6 10 50h-28z" fill="#a81824" ${K}/>`;
 if(B('kemer'))o+=`<path d="M40 178h124v22H40z" fill="#2b2333"/><circle cx="102" cy="184" r="21" fill="#f0b429" ${K}/><path d="M102 170l4 10h10l-8 7 3 10-9-6-9 6 3-10-8-7h10z" fill="#c8202f"/>`;if(B('havlu'))o+=`<path d="M56 140l22-6 2 48H52zM148 140l-22-6-2 34h28z" fill="#fff" ${K}/>`;
 if(B('steto'))o+=`<path d="M74 142q2 40 26 42 26-2 28-42" fill="none" stroke="#2b2333" stroke-width="6"/><circle cx="100" cy="186" r="9" fill="#8d99a3" ${K}/>`;
 if(B('serit'))o+=`<path d="M34 160l-10 40h9l10-44zM50 150l-8 50h9l8-52zM170 160l10 40h-9l-10-44zM154 150l8 50h-9l-8-52z" fill="#fff"/><path d="M102 156v44" stroke="#fff" stroke-width="5"/>`;
 if(B('fisek'))o+=`<path d="M50 144l18-6 86 62h-34z" fill="#8a5a2a" ${K}/>${[0,1,2,3].map(i=>`<rect x="${66+i*17}" y="${146+i*13}" width="8" height="20" rx="3" fill="#f0c040" stroke="#5b3b1a" stroke-width="2" transform="rotate(-34 ${70+i*17} ${156+i*13})"/>`).join('')}`;
 if(B('ekose'))o+=`<path d="M36 156v44M60 146v54M144 146v54M168 156v44M20 172h164M16 190h172" stroke="#241a22" stroke-width="7" opacity=".8"/>`;
 if(B('yelek'))o+=`<path d="M44 148l18-6 16 58H56zM160 148l-18-6-16 58h22z" fill="#f4f4f4"/><path d="M20 180h50M134 180h50" stroke="#e2622a" stroke-width="10"/>`;
 if(B('reflek'))o+=`<path d="M18 182h168v10H16z" fill="#ffe97a"/><path d="M146 156h10v10h10v9h-10v10h-10v-10h-10v-9h10z" fill="#fff"/>`;
 if(B('kravat'))o+=`<path d="M94 154h16l-3 10 7 36H90l7-36z" fill="#c8202f" ${K}/>`;if(B('karin'))o+=`<path d="M102 160v40M60 176q22 14 42 2 20 12 42-2" fill="none" stroke="#1e122c" stroke-opacity=".4" stroke-width="5"/>`;
 if(B('boya'))o+=[[40,170,'#3f5a28'],[70,186,'#8a9a4e'],[140,180,'#3f5a28'],[164,168,'#8a9a4e'],[102,190,'#4a6a30']].map(q=>`<ellipse cx="${q[0]}" cy="${q[1]}" rx="17" ry="9" fill="${q[2]}"/>`).join('');
 if(B('roket'))o=`<g ${K}>${[[30,'#c8202f'],[50,'#ffd23c'],[164,'#2f9a92']].map(([x,q])=>`<path d="M${x-9} 150V92l9-20 9 20v58z" fill="${q}"/>`).join('')}</g><path d="M14 200q2-50 52-58l36 12 36-12q48 8 50 58z" fill="${L.j}" ${K}/><path d="M76 142l26 48 26-48-26 12z" fill="${L.s}"/>`+o;return o}
function hatS(L,B,K){const f=L.hc,h=L.h;let o='';
 if(B('posu'))o+=`<path d="M58 98q44 16 88 0l4 34q-22 34-48 40-26-6-48-40z" fill="${L.pc}" ${K}/>${L.en?'':[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${70+i%5*15}" y="${112+(i/5|0)*18+(i%2)*4}" width="7" height="7" fill="#fff"/>`).join('')}`;
 if(B('boya'))o+=`<path d="M66 100l24 8M66 112l22 6M138 100l-24 8M138 112l-22 6" stroke="#33401f" stroke-width="7"/>`;
 if(B('kulak'))o+=`<path d="M146 92q12 10 4 26t6 28" fill="none" stroke="#e8e2d6" stroke-width="4"/>`;
 switch(L.hat){
 case'fotr':o+=`<path d="M58 56q0-44 14-48 30 12 58 0 16 6 16 48z" fill="${f}" ${K}/><path d="M57 44h90v14H57z" fill="#1e1a22"/><ellipse cx="102" cy="62" rx="82" ry="13" fill="${f}" ${K}/>`;break;
 case'kalpak':o+=`<path d="M46 66q-8-58 20-60 36-8 72 0 28 2 20 60-56-16-112 0z" fill="${f}" ${K}/>${[[66,26],[92,18],[122,20],[142,34],[76,46],[104,38],[130,48],[56,48]].map(q=>`<path d="M${q[0]-7} ${q[1]}q7-9 14 0" stroke="#6a5040" stroke-width="5" fill="none"/>`).join('')}`;break;
 case'kask':o+=`<path fill-rule="evenodd" d="M46 80q-2-66 56-66t56 66v30q-4 34-34 40l-6-18q18-10 18-40V74q-34-14-68 0v18q0 30 18 40l-6 18q-30-6-34-40z" fill="${f}" ${K}/><path d="M56 48q46-16 92 0" stroke="#fff" stroke-width="8" fill="none"/>`;break;
 case'bere':o+=`<path d="M56 64q-26-6-20-30 16-26 66-24 50 4 48 44 0 8-6 10-44-14-88 0z" fill="${f}" ${K}/><path d="M56 64q44-14 90 0" stroke="#1e1a22" stroke-width="8" fill="none"/><circle cx="126" cy="42" r="8" fill="#f0c040" ${K}/>`;break;
 case'kasket':o+=`<path d="M50 60q-6-44 52-46 58 2 54 46z" fill="${f}" ${K}/><path d="M56 60q50-22 108 2-4 14-20 10-40-14-88-2z" fill="${sh(f,-.3)}" ${K}/><path d="M102 14v26M76 20l10 26M130 20l-10 26" stroke="#1e122c" stroke-opacity=".35" stroke-width="4"/>`;break;
 case'baret':o+=`<path d="M52 60q0-50 50-50t50 50z" fill="${f}" ${K}/><path d="M90 12h24v46H90z" fill="${sh(f,-.18)}"/><path d="M40 60q62-18 124 0v10q-62-14-124 0z" fill="${f}" ${K}/>`;break;
 case'yaprak':o+=`<g ${K.replace('5"','3"')}>${[[48,96,20,'#4a6a30'],[156,96,20,'#5f7a3c'],[44,66,20,'#7a9448'],[160,66,20,'#4a6a30'],[60,40,22,'#5f7a3c'],[146,40,22,'#7a9448'],[84,24,22,'#4a6a30'],[122,24,22,'#5f7a3c'],[102,38,18,'#7a9448'],[40,128,18,'#5f7a3c'],[164,128,18,'#4a6a30']].map(q=>`<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[2]*.62}" fill="${q[3]}" transform="rotate(${q[0]*7%90-45} ${q[0]} ${q[1]})"/>`).join('')}</g>`;break;
 case'mohak':o+=`<path d="M78 56L70 14l18 14 8-26 14 24 18-20-2 30 14 4-18 20q-20-10-44-4z" fill="${f}" ${K}/>`;break;
 case'diken':o+=`<path d="M56 74L40 52l20-4-8-26 24 10 6-28 20 20 22-20 4 28 26-8-10 26 20 6-18 18q-14-22-44-18-30-4-46 18z" fill="${h}" ${K}/>`;break;
 case'hems':o+=`<path d="M58 58V22q44-16 88 0v36q-44-12-88 0z" fill="#fff" ${K}/><path d="M97 20h10v10h10v10h-10v10H97V40H87V30h10z" fill="#d8322f"/><path d="M58 58q50-18 102 4-6 10-16 6-40-12-86-2z" fill="#d8322f" ${K}/>`;break;
 case'bant':o+=`<path d="M60 46q42-14 84 0v16q-42-14-84 0z" fill="${f}" ${K}/>`;break}
 if(B('gozluk'))o+=`<path d="M58 60h88" stroke="#2b2333" stroke-width="10"/><circle cx="82" cy="60" r="17" fill="#7fd6ea" ${K}/><circle cx="122" cy="60" r="17" fill="#7fd6ea" ${K}/><path d="M74 54l8-6M114 54l8-6" stroke="#fff" stroke-width="4"/>`;return o}
function bust(who,bg){const L=LOOK[who]||LOOK.torbaci;if(L.kind)return`<img class="bust" alt="" src="${picC[who]||(picC[who]=(()=>{const k=document.createElement('canvas');k.width=k.height=200;const g=k.getContext('2d');g.fillStyle=L.en?'#4d2440':'#1b4a86';g.fillRect(0,0,200,200);g.fillStyle=L.en?'#5e2f4e':'#235899';for(let i=0;i<12;i++){g.beginPath();g.moveTo(100,118);g.arc(100,118,200,i*.5236,i*.5236+.2618);g.fill()}const z={dog:L.br==1?4.7:5.6,moto:4.2,pikap:3.5,heli:2.85,drone:5}[L.kind];man(g,L.kind=='dog'?92:104,{heli:166,drone:160,dog:176}[L.kind]||172,Object.assign({},L,{alt:0,big:1}),0,0,1,z);return k.toDataURL()})())}">`;
 const i='p'+pid++,h=L.h,d='#1d1524',en=L.en,f=L.hc,B=q=>L.b&&L.b.includes(q),K='stroke="#1e1a22" stroke-width="5" stroke-linejoin="round"';
 return `<svg viewBox="0 0 200 200" class="bust" aria-hidden="true"><defs><clipPath id="${i}"><path d="M62 74q0-46 40-46t40 46v24q0 40-40 48-40-8-40-48z"/></clipPath></defs>
 ${en?rays('#4d2440','#5e2f4e'):rays('#1b4a86','#235899')}
 ${L.long?`<path d="M52 70q0-56 50-56t52 56v66q-50 26-102 0z" fill="${h}"/>`:''}
 <path d="M14 200q2-50 52-58l36 12 36-12q48 8 50 58z" fill="${L.j}" stroke="#1e1a22" stroke-width="5" stroke-linejoin="round"/><path d="M14 200q2-50 52-58l14 5-10 53z" fill="#1e122c" opacity=".25"/>
 ${L.bare?'':`<path d="M76 142l26 48 26-48-26 12z" fill="${L.s}"/>`}
 ${bodyS(L,B,K)}
 ${L.hood?`<path d="M44 150q-6-138 58-138t58 138l-26-6q14-104-32-104t-32 104z" fill="${sh(L.j,-.15)}"/>`:''}
 <path d="M84 128h36v24q-18 14-36 0z" fill="${sh(L.k,-.2)}"/>
 <ellipse cx="61" cy="88" rx="8" ry="13" fill="${sh(L.k,-.12)}" stroke="#1e1a22" stroke-width="5" stroke-linejoin="round"/><ellipse cx="143" cy="88" rx="8" ry="13" fill="${L.k}" stroke="#1e1a22" stroke-width="5" stroke-linejoin="round"/>
 <path d="M62 74q0-46 40-46t40 46v24q0 40-40 48-40-8-40-48z" fill="${L.k}"/>
 <g clip-path="url(#${i})"><path d="M50 20h34q-14 60 14 130H50z" fill="#1e122c" opacity=".17"/>
 ${L.beard?`<path d="M58 88q8 22 24 20 20-8 40 0 16 2 24-20v70H58z" fill="${h||'#33222a'}"/><path d="M88 118q14 6 28 0-14 14-28 0z" fill="#a4524a"/>`:`<path d="M88 121q14 ${en?-5:6} 28 0" stroke="#7c3a37" stroke-width="4" fill="none" stroke-linecap="round"/>`}
 ${h?`<path d="M54 80q2-62 50-60 44 0 46 60-10-26-24-32-28 12-54 4-14 8-18 28z" fill="${h}"/>`:''}</g>
 <path d="M62 74q0-46 40-46t40 46v24q0 40-40 48-40-8-40-48z" fill="none" stroke="#1e1a22" stroke-width="5" stroke-linejoin="round"/>
 ${L.mus==2?`<path d="M102 110q-16-6-26 6-14 6-20-10 0 26 26 22 14-2 20-10 6 8 20 10 26 4 26-22-6 16-20 10-10-12-26-6z" fill="#1f161c"/>`:L.mus?`<path d="M80 113q22-14 44 0-8 4-22 0-14 4-22 0z" fill="${h}" stroke="${h}" stroke-width="3"/>`:''}
 ${L.glass?`<path d="M70 76h28v10q-3 9-14 9t-14-9zM106 76h28v10q-3 9-14 9t-14-9zM98 79h8" fill="${d}" stroke="${d}" stroke-width="4"/>`:
 `<path d="M74 ${en?70:73}l24 ${en?8:3}M130 ${en?70:73}l-24 ${en?8:3}" stroke="${h||d}" stroke-width="6" stroke-linecap="round"/><ellipse cx="86" cy="87" rx="8" ry="5.5" fill="#fff"/><ellipse cx="118" cy="87" rx="8" ry="5.5" fill="#fff"/><circle cx="88" cy="87" r="4.4" fill="${d}"/><circle cx="120" cy="87" r="4.4" fill="${d}"/>`}
 <path d="M102 88l5 17-9 1" fill="none" stroke="#1e122c" stroke-opacity=".35" stroke-width="3"/>
 ${L.scar?`<path d="M128 62l-12 24 10 12-8 26" stroke="#8c2b2b" stroke-width="5" fill="none"/><path d="M118 74l12 5M116 92l12-3M116 108l11 4" stroke="#8c2b2b" stroke-width="3"/>`:''}
 ${L.cap?`<path d="M58 66q0-48 44-48t44 48q-44-14-88 0z" fill="${L.cap}"/><path d="M58 66q44-20 100-2-50-6-100 8z" fill="#1e122c" opacity=".5"/>`:''}${hatS(L,B,K)}</svg>`}
