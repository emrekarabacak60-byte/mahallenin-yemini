// sim.js dosyasından üretildi (savas.py), elle değiştirme
// Çizim bilgisi sunucuda gerekmez
const LOOK=new Proxy({},{get:()=>({})});
function rng(seed){let a=seed*7919+13|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Oyun verisi ve kuralları (ekrandan bağımsız)
const BN=22, MAXL=25;
// at: kaçıncı karargâh seviyesinde kaçıncı bina açılır. grp: listede başlık
const BLD={
 karargah:{n:'Karargâh',s:3,hp:900,c:350,t:30,at:[1],d:'Ekibin kalbi. 25 seviyesi var, yükseldikçe gökdelene dönüşür. Diğer binaların sınırını belirler.'},
 kiraat:{n:'Kıraathane',s:2,hp:300,c:150,t:12,at:[1,2,4,9],prod:['para',95,450],grp:'Kazanç',d:'Mahallenin helal kazancı. Zamanla para biriktirir.'},
 firin:{n:'Fırın',s:2,hp:300,c:350,t:18,at:[2,6,12],prod:['para',130,700],grp:'Kazanç',d:'Sıcak ekmek, düzenli para.'},
 tamir:{n:'Oto Tamirhane',s:2,hp:380,c:900,t:30,at:[3,4,10],prod:['para',210,1100],grp:'Kazanç',d:'Rıza Usta\'nın dükkânı. İyi kazandırır.'},
 avm:{n:'Çarşı',s:3,hp:700,c:4500,t:60,at:[9,15],prod:['para',480,4000],grp:'Kazanç',d:'Kapalı kepenkler yerine kocaman bir çarşı.'},
 ofis:{n:'İş Merkezi',s:2,hp:800,c:9000,t:80,at:[14,20],prod:['para',760,8000],grp:'Kazanç',d:'Mahalleliye iş, kasaya büyük para.'},
 dernek:{n:'Gençlik Derneği',s:2,hp:300,c:200,t:15,at:[1,4,12],prod:['saygi',9,60],grp:'Mahalle',d:'Gençleri sokaktan çeker. Zamanla saygı kazandırır.'},
 okul:{n:'Okul',s:3,hp:500,c:1500,t:45,at:[5],prod:['saygi',22,240],grp:'Mahalle',d:'Çocuklar köşe başında değil sınıfta. Çok saygı getirir.'},
 park:{n:'Çocuk Parkı',s:2,hp:150,c:180,t:10,at:[1,2,4,8],grp:'Mahalle',d:'Çocuk sesi geri gelsin. Umudu artırır, umut da kazancı.'},
 halisaha:{n:'Halı Saha',s:3,hp:250,c:700,t:25,at:[3],grp:'Mahalle',d:'Akşam maçları başladı. Umudu artırır.'},
 anit:{n:'Umut Anıtı',s:1,hp:400,c:2500,t:40,at:[6],grp:'Mahalle',d:'Kaybettiklerimizin adına. Umudu artırır.'},
 caybahce:{n:'Çay Bahçesi',s:2,hp:250,c:600,t:20,at:[3],grp:'Mahalle',d:'İlk 5 seviyede çantana birer yer ekler.'},
 kogus:{n:'Koğuş',s:2,hp:380,c:200,t:15,at:[1,3,5],grp:'Ekip',d:'Ekibe yer açar.'},
 salon:{n:'Boks Salonu',s:2,hp:420,c:120,t:12,at:[1],grp:'Ekip',d:'Yakın dövüşçü yetiştirir, güçlendirir ve bütün eğitimi hızlandırır.'},
 poligon:{n:'Poligon',s:2,hp:450,c:600,t:25,at:[2],grp:'Ekip',d:'Silah eğitimi verir, atıcıları güçlendirir.'},
 rehab:{n:'Umut Evi',s:2,hp:450,c:550,t:25,at:[2],grp:'Ekip',d:'Kardeşinin adını taşıyan tedavi merkezi. Sağlıkçı yetiştirir.'},
 kangal:{n:'Köpek Çiftliği',s:2,hp:420,c:900,t:30,at:[3],grp:'Ekip',d:'1. seviyede Sivas kangalı, 3. seviyede Aksaray malaklısı, 5. seviyede doberman yetiştirir.'},
 istih:{n:'İstihbarat Bürosu',s:2,hp:450,c:2200,t:40,at:[4],grp:'Ekip',d:'Ajan yetiştirir, 3. seviyede drone kaldırır.'},
 garaj:{n:'Garaj',s:2,hp:600,c:3200,t:50,at:[5],grp:'Ekip',d:'Arkasında taramalı olan pikapları hazırlar.'},
 pist:{n:'Helikopter Pisti',s:3,hp:700,c:7000,t:70,at:[6],grp:'Ekip',d:'Hava saldırısı buradan kalkar.'},
 hastane:{n:'Hastane',s:3,hp:800,c:5000,t:60,at:[8],grp:'Ekip',d:'Yaralananların bir kısmını savaştan sonra ekibe geri döndürür.'},
 kule:{n:'Gözcü Kulesi',s:1,hp:380,c:300,t:15,at:[2,2,3,4,5,9,13,17,21],dmg:13,range:5.6,cd:.9,grp:'Savunma',d:'Hem yere hem havaya atış yapar.'},
 keskink:{n:'Nişancı Kulesi',s:1,hp:340,c:1800,t:35,at:[6,10,16],dmg:62,range:8,cd:2.2,grp:'Savunma',d:'Çok uzağı görür, tek atışta ağır vurur.'},
 ucaksavar:{n:'Uçaksavar',s:1,hp:480,c:2600,t:40,at:[7,11,18],dmg:48,range:7.5,cd:.7,aa:1,grp:'Savunma',d:'Yalnız helikopter ve drone vurur.'},
 banka:{n:'Banka',s:2,hp:1900,c:450,t:20,at:[2],grp:'Kazanç',d:'Bütün para burada durur. Esnafın kazancını kendi toplar, sen yokken daha çok biriktirir. Baskında düşerse paranın %25\'i gider.'}
};
const GROUPS=['Kazanç','Mahalle','Ekip','Savunma'];
const maxC=(t,hq)=>BLD[t].at.filter(a=>a<=hq).length;
const EXP=[[20,3,3000],[24,6,20000],[28,10,90000],[32,15,400000]]; // [boy, karargâh, para]
const CLS=['Yakın dövüş','Uzaktan atıcı','Yakından atıcı','Duvar kırıcı','Kara saldırısı','Hava saldırısı','Ajan','Destek','Köpekler'];
const UNIT={
 delikanli:{n:'Delikanlı',cl:0,sp:1,c:35,t:7,hp:75,dmg:10,cd:.75,r:.7,v:2.1,k:'salon',lv:1,d:'Ucuz ve hızlı. Kalabalık olunca işe yarar.'},
 boksor:{n:'Boksör',cl:0,sp:5,c:220,t:24,hp:800,dmg:52,cd:1.5,r:.8,v:1.05,weak:1,k:'salon',lv:3,d:'Yavaş yürür, zor ölür, ağır vurur. Atıcılara ve kulelere zaafı var.'},
 kangal:{n:'Sivas Kangalı',cl:8,sp:2,c:95,t:14,hp:130,dmg:22,cd:.55,r:.7,v:3.2,jump:1,k:'kangal',lv:1,d:'Çok hızlı, duvarın üstünden atlar.'},
 pehlivan:{n:'Pehlivan',cl:0,sp:8,c:620,t:60,hp:1600,dmg:125,cd:1.4,r:.9,v:1.25,k:'salon',lv:9,d:'Yağlı güreşin başpehlivanı. Önünde kimse duramaz.'},
 sapanci:{n:'Sapancı',cl:1,sp:1,c:55,t:9,hp:45,dmg:10,cd:1,r:3.6,v:1.9,k:'salon',lv:2,pref:'kule',pm:2,d:'Doğruca kulelere gider, kulelere iki kat vurur.'},
 silahsor:{n:'Silahşor',cl:1,sp:2,c:140,t:15,hp:85,dmg:26,cd:.9,r:4.6,v:1.8,k:'poligon',lv:1,d:'Uzun menzilli ve isabetli.'},
 keskin:{n:'Keskin Nişancı',cl:1,sp:4,c:330,t:32,hp:95,dmg:98,cd:1.9,r:7,v:1.6,k:'poligon',lv:5,d:'Kulelerin menzili dışından tek tek indirir.'},
 pompaci:{n:'Pompacı',cl:2,sp:3,c:240,t:22,hp:190,dmg:42,cd:1.25,r:2.6,v:1.7,sph:1.2,k:'poligon',lv:3,d:'Kalabalığı tek atışta dağıtır.'},
 fisekci:{n:'Fişekçi',cl:2,sp:4,c:320,t:28,hp:130,dmg:46,cd:1.3,r:3.6,v:1.7,sph:1.6,k:'poligon',lv:7,d:'Havai fişekle geniş alanı yakar.'},
 balyozcu:{n:'Balyozcu',cl:3,sp:2,c:110,t:15,hp:170,dmg:15,cd:.9,r:.7,v:2.1,pref:'duvar',pm:14,k:'salon',lv:4,d:'Tek işi duvar yıkmak. Duvara 14 kat vurur.'},
 kurye:{n:'Motokurye',cl:4,sp:2,c:120,t:14,hp:120,dmg:16,cd:.6,r:.8,v:3.4,pref:'depo',pm:2.5,k:'salon',lv:5,d:'Motorla dalar, önce depoları ve kasaları patlatır.'},
 pikap:{n:'Taramalı Pikap',cl:4,sp:8,c:720,t:70,hp:720,dmg:13,cd:.16,r:4.4,v:2.3,k:'garaj',lv:1,d:'Kasasında taramalı silah var. Durmadan ateş eder.'},
 helikopter:{n:'Helikopter',cl:5,sp:12,c:1300,t:110,hp:900,dmg:62,cd:.55,r:3.2,v:2.2,sph:.8,air:1,k:'pist',lv:1,d:'Duvarı aşar, yakın dövüşçüler ona ulaşamaz. Uçaksavardan uzak tut.'},
 drone:{n:'Drone',cl:5,sp:3,c:270,t:26,hp:75,dmg:42,cd:1.3,r:1.6,v:2.6,sph:1.1,air:1,k:'istih',lv:3,d:'Ucuz hava gücü. Üstten bırakır, çabuk düşer.'},
 ajan:{n:'Ajan',cl:6,sp:4,c:360,t:36,hp:190,dmg:42,cd:.7,r:.8,v:2.6,pref:'merkez',pm:1.8,jump:1,hid:10,k:'istih',lv:1,d:'10 saniye görünmez. Duvarı aşıp doğruca ana binaya sızar.'},
 saglikci:{n:'Sağlıkçı',cl:7,sp:3,c:200,t:20,hp:110,dmg:0,heal:17,cd:.8,r:3.2,v:1.9,k:'rehab',lv:1,d:'Yaralıları ayakta tutar.'},
 malakli:{n:'Aksaray Malaklısı',cl:8,sp:5,c:330,t:32,hp:680,dmg:50,cd:.95,r:.8,v:2.2,k:'kangal',lv:3,d:'Dev cüsseli, koca çeneli. Duvarı atlayamaz ama önde durur, zor düşer.'},
 doberman:{n:'Doberman',cl:8,sp:3,c:290,t:26,hp:185,dmg:40,cd:.45,r:.7,v:3.7,jump:1,av:1,k:'kangal',lv:5,d:'En hızlısı. Duvardan atlar, önce silahlı adamların üstüne koşar.'}
};
const HERO={
 hero:{n:'Sen',hp:480,dmg:32,cd:.7,r:.8,v:2.1,d:'Yemin eden kişi. İman gücü bütün ekibi ateşler.'},
 cemal:{n:'Boksör Cemal',hp:760,dmg:34,cd:1,r:.8,v:1.7,at:3,d:'Eski şampiyon. En önde durur.'},
 elif:{n:'Doktor Elif',hp:260,dmg:0,heal:34,cd:.8,r:3.6,v:1.9,at:5,d:'Mahallenin kızı. Kimseyi yerde bırakmaz.'},
 nazim:{n:'Komiser Nazım',hp:300,dmg:74,cd:1.4,r:6,v:1.6,at:8,d:'Emekli komiser. Uzaktan tek tek indirir.'}
};
const BS=(n,hp,dmg,r,o)=>Object.assign({n,hp,dmg,cd:.9,r,v:1.6,boss:1},o);
const FOE={
 torbaci:{hp:42,dmg:6,cd:.9,r:.7,v:1.8},sopali:{hp:95,dmg:11,cd:.9,r:.8,v:1.8},silahli:{hp:75,dmg:14,cd:1.1,r:4.2,v:1.6},koruma:{hp:330,dmg:22,cd:1.1,r:.8,v:1.5},epikap:{hp:480,dmg:5,cd:.18,r:4.2,v:2},
 selo:BS('Sıska Selo',230,12,.8,{v:1.9}),ibrahim:BS('Façalı İbrahim',900,30,.9,{v:1.8}),baron:BS('Baron Haldun',1100,42,4.6),sefir:BS('Sefir',1700,52,5,{cd:.8,sph:.9}),
 kemal:BS('Körfez Kemal',1500,46,.9,{v:1.9}),kaptan:BS('Kaptan Rüzgâr',1500,50,4.6),vedat:BS('Otelci Vedat',1600,48,4.4,{sph:.9}),profesor:BS('Profesör',1400,60,5.2,{sph:1.4,cd:1.2}),sevki:BS('Fırtına Şevki',2100,58,.9,{v:2}),kervan:BS('Kervancı',1900,56,5),golge:BS('Gölge',2600,64,5.4,{sph:1})
};
const EB={mekan:{s:3,hp:900},kule:{s:1,hp:330,dmg:13,range:5.4,cd:.95},keskink:{s:1,hp:300,dmg:50,range:7.6,cd:2.3},ucaksavar:{s:1,hp:380,dmg:42,range:7,cd:.7,aa:1},depo:{s:2,hp:340},zula:{s:2,hp:260},baraka:{s:2,hp:300,spawn:9},banka:{s:2,hp:420},ev:{s:2,hp:220},araba:{s:1,hp:90}};
const BOSSN=Object.fromEntries(Object.entries(FOE).filter(e=>e[1].boss).map(([k,f])=>[k,f.n]));
// f: [torbacı, sopalı, silahlı, koruma, pikap], w: duvar halkası
const MIS=[
 {n:'Köşedeki torbacı',boss:'selo',k:0,b:{zula:1,araba:1,ev:1},f:[3,0,0,0],para:200,saygi:5,solo:1},
 {n:'Façalı\'nın pususu',boss:'ibrahim',k:0,b:{mekan:1,ev:2,araba:2},f:[2,3,0,0],para:0,saygi:0,solo:1,ambush:1},
 {n:'Metruk bina',k:0,b:{mekan:1,zula:1,ev:2,araba:1},f:[5,1,0,0],para:380,saygi:14,sign:'METRUK'},
 {n:'Haraç kahvesi',k:1,b:{mekan:1,zula:1,depo:1,kule:1,ev:1,araba:2},f:[5,3,0,0],para:520,saygi:18,sign:'KAHVE'},
 {n:'Hurdalık',k:1.8,b:{mekan:1,zula:2,depo:1,kule:1,baraka:1,araba:4},f:[4,4,1,0],para:750,saygi:24,sign:'HURDALIK'},
 {n:'İbrahim ile rövanş',boss:'ibrahim',k:2,b:{mekan:1,zula:2,depo:1,kule:2,baraka:1,ev:1},f:[4,5,2,1],para:1100,saygi:40,sign:'FAÇALI'},
 {n:'Sanayi deposu',k:4.6,b:{mekan:1,zula:2,depo:3,kule:3,baraka:1,araba:2},f:[4,6,3,1],para:1500,saygi:45,sign:'SANAYİ',col:'#4d5561'},
 {n:'Liman ambarı',k:5.4,b:{mekan:1,zula:3,depo:3,kule:4,baraka:1,araba:3},f:[2,7,5,2],para:2100,saygi:55,sign:'LİMAN',sea:1,col:'#3f5563'},
 {n:'Kumarhane',k:9,b:{mekan:1,zula:2,depo:2,kule:4,baraka:2,araba:4},f:[0,8,6,3],para:2800,saygi:65,sign:'KUMARHANE',col:'#6b2a45'},
 {n:'Baron\'un köşkü',boss:'baron',k:8.6,b:{mekan:1,zula:3,depo:2,kule:5,baraka:2,araba:2},f:[0,8,7,4],para:3900,saygi:90,sign:'KÖŞK',col:'#b08a6c',big:1},
 {n:'Galata\'daki kulüp',k:9.8,b:{mekan:1,zula:3,depo:2,kule:6,baraka:2,araba:3},f:[0,9,8,4],para:5000,saygi:100,sign:'KULÜP',col:'#3b3f74',big:1},
 {n:'Haliç tersanesi',k:14,b:{mekan:1,zula:4,depo:4,kule:7,baraka:2,araba:2},f:[0,10,10,5],para:6500,saygi:120,sign:'TERSANE',sea:1,col:'#4d5561',big:1},
 {n:'Sefirlik',boss:'sefir',k:10.4,b:{mekan:1,zula:4,depo:2,kule:8,baraka:3,araba:2},f:[0,10,11,7],para:10000,saygi:250,sign:'SEFİRLİK',sea:1,col:'#d8c6ad',big:1}
];
MIS.forEach((m,i)=>{if(i>5)m.w=i>9?2:1;if(i>2)m.b.banka=1});
// Bölgeler: [ad, alt yazı, patron, zemin, deniz, görev adları]
const REG=[
 ['Marmara','Sefir\'in boşalttığı yolları kapatma vakti','kemal','#a3978f',1,['Gebze tır parkı','Bursa halı deposu','Tekirdağ iskelesi','Körfez Kemal\'in tersanesi']],
 ['Ege','Koylardan giren mal','kaptan','#b8a585',1,['Ayvalık zeytinliği','İzmir antreposu','Bodrum marinası','Kaptan Rüzgâr\'ın teknesi']],
 ['Akdeniz','Beş yıldızlı otelin bodrumu','vedat','#c9ab80',1,['Fethiye pansiyonu','Mersin konteyner sahası','Antalya gece kulübü','Otelci Vedat\'ın oteli']],
 ['İç Anadolu','Zehrin pişirildiği yer','profesor','#bfa476',0,['Eskişehir garı','Konya silosu','Ankara siteler atölyesi','Profesör\'ün laboratuvarı']],
 ['Karadeniz','Yağmurda kaybolan kamyonlar','sevki','#8f9a80',1,['Zonguldak eski ocağı','Samsun limanı','Rize çay deposu','Fırtına Şevki\'nin yaylası']],
 ['Doğu Anadolu','Karın altındaki yol','kervan','#c3c3cc',0,['Erzurum hanı','Kars garajı','Van iskelesi','Kervancı\'nın konağı']],
 ['Güneydoğu Anadolu','Zincirin ilk halkası','golge','#c2a071',0,['Antep hanı','Mardin taş deposu','Urfa ambarı','Gölge\'nin kalesi']]];
REG.forEach(([n,,boss,col,sea,names],r)=>names.forEach((nm,j)=>{const q=r*4+j,b=j==3;MIS.push({n:nm,boss:b?boss:0,k:Math.round((14+q*2.1+q*q*.13+(b?2:0))*10)/10,big:1,w:2,reg:r+1,
 b:{mekan:1,banka:1,zula:3,depo:3,kule:Math.min(9,6+(q/6|0)),keskink:1+(q/9|0),ucaksavar:Math.min(4,1+(q/7|0)),baraka:2,araba:2},f:[0,8+(q/4|0),9+(q/3|0),5+(q/5|0),1+(q/7|0)],
 para:Math.round(12000*1.16**q/100)*100,saygi:260+q*45,sign:n.split(' ').pop().toLocaleUpperCase('tr'),col:['#5d4a5c','#3f5563','#8a5a4c','#6b2a45'][j],gcol:col,sea:sea&&j>0&&j<3||sea&&b?1:0})}));
const CH=[[0,1,'Viran mahalle','Kayıp, yemin ve ilk kavga'],[2,5,'Karargâh','Ekip kuruluyor, Façalı\'nın sonu geliyor'],[6,9,'Baron','Malın geldiği yere doğru'],[10,12,'İstanbul Sefirliği','Zincirin en tepesi sanılan yer'],...REG.map((r,i)=>[13+i*4,16+i*4,r[0],r[1]])];
const REC=i=>[1,1,1,1,2,2,3,3,4,4,4,5,5][i]||Math.round(6+(i-13)*19/27);

const newGame=(name,gercek)=>({v:1,ver:5,mail:[],ot:[],guc:0,bh:[],el:{i:0,b:0,w:0},name,para:gercek?250:1e9,saygi:gercek?10:1e5,mil:1,fast:gercek?0:1,elmas:500,ext:0,n:16,w:[],tr:[],wl:1,kupa:0,pw:0,stage:0,stars:{},b:[],ruins:[],army:{},q:[],qs:0,hero:1,quest:0,nid:1,raidAt:0,done:0,wins:0,up:{},bag:{cay:2,kola:1},pvp:{},shop:{},news:7,mute:0,last:Date.now()});
function migrate(S){S.up=S.up||{};S.bag=S.bag||{cay:2,kola:1};S.pvp=S.pvp||{};if((S.ver||0)<3){Object.assign(S,{ver:3,elmas:500,ext:0,n:16,w:[],wl:1,kupa:0,pw:0});if(S.quest>=13)S.quest+=S.quest>16?4:3}if(S.ver<4){S.ver=4;if(S.quest>=8)S.quest++}if(S.ver<5){S.ver=5;if(S.el)S.el.i=Math.round(S.el.i*4/7)}S.mail=S.mail||[];S.ot=S.ot||[];S.guc=S.guc||0;S.bh=S.bh||[];S.el=S.el||{i:0,b:0,w:0};S.shop=S.shop||{};S.tr=S.tr||[];if(!S.mil){S.mil=1;S.fast=1;S.para+=1e9;S.saygi+=1e5}FAST=S.fast?1:0;return S}
// Test modu: süre yok, savaşçı kilidi yok. Mağazaya çıkmadan kapatılacak.
let FAST=0;const gemPara=S=>nice(20*1.3**(hqL(S)-1));
const RUINS=[[2,2],[5,1],[12,2],[14,5],[2,8],[1,12],[5,14],[10,13],[14,12],[13,9]];
const cntB=(S,t)=>S.b.filter(b=>b.t==t).length;
const lvB=(S,t)=>S.b.reduce((m,b)=>b.t==t&&b.l>m?b.l:m,0);
const hqL=S=>lvB(S,'karargah');
const bedOf=l=>l<=5?l*6:30+(l-5)*2;
const cap=S=>(FAST?100:0)+10+hqL(S)*2+S.b.filter(b=>b.t=='kogus').reduce((a,b)=>a+bedOf(b.l),0);
const used=S=>Object.entries(S.army).reduce((a,[k,n])=>a+UNIT[k].sp*n,0)+S.q.reduce((a,q)=>a+UNIT[q.k].sp,0);
const nice=n=>{const p=10**Math.max(1,Math.floor(Math.log10(n))-1);return Math.round(n/p)*p};
const cost=(S,t,l)=>nice(BLD[t].c*(t=='karargah'?(l<=5?[0,0,1.6,5,13,30][l]:30*1.27**(l-5)):2.05**Math.min(4,l-1)*1.27**Math.max(0,l-5))*(S.stage>6?.88:1));
const btime=(t,l)=>FAST?1:Math.min(86400,Math.round(BLD[t].t*1.55**(l-1)));
const gemFor=sec=>Math.max(1,Math.ceil((sec/60)**.8));
const wallMax=S=>hqL(S)<2?0:10+hqL(S)*8, wallCost=S=>nice(30*1.5**(S.wl-1)), wallHp=l=>280*(1+.35*(l-1));
// Tuzaklar: rakip görmez, üstüne basınca çalışır, sonraki baskına kendiliğinden kurulur
const TRAP={mayin:{n:'Mayın',hq:2,m:[2,.6],c:120,R:1.6,dmg:110,d:'Üstüne basınca patlar, etrafındakileri de yaralar.'},
 kapan:{n:'Kapan',hq:3,m:[1,.4],c:180,R:.6,dmg:260,stun:4,d:'Tek kişiyi yakalar, 4 saniye yerinden kıpırdatmaz.'},
 yag:{n:'Yağ birikintisi',hq:4,m:[1,.4],c:150,R:2.2,dmg:0,slow:6,d:'Basanları 6 saniye ağırlaştırır, kuleler rahat vurur.'}};
const trapMax=(S,k)=>hqL(S)<TRAP[k].hq?0:Math.floor(TRAP[k].m[0]+TRAP[k].m[1]*hqL(S)),trapCost=(S,k)=>nice(TRAP[k].c*1.28**(hqL(S)-1)),trapN=(S,k)=>S.tr.filter(q=>q[0]==k).length;
const addTraps=(B,S,off)=>{const K=1+.35*(hqL(S)-1);B.tr=(S.tr||[]).map(([k,x,y])=>({k,x:x+off,y:y+off,K}))};
function trapTick(B,U){for(const q of B.tr){if(q.on)continue;const w=U.find(u=>u.team=='A'&&!u.air&&u.hp>0&&Math.abs(u.x-q.x-.5)<.6&&Math.abs(u.y-q.y-.5)<.6);if(!w)continue;q.on=1;const T=TRAP[q.k],P={x:q.x+.5,y:q.y+.5};for(const u of T.R<1?[w]:U)if(u.team=='A'&&!u.air&&u.hp>0&&dist(u,P)<=T.R){if(T.stun)u.stun=T.stun;if(T.slow)u.slow=T.slow;if(T.dmg)hurt(B,u,T.dmg*q.K,0)}
  B.fx.push({t:q.k=='mayin'?'boom':'hit',x:P.x,y:P.y,s:2,a:0});B.fx.push({t:'say',x:P.x,y:P.y,a:0,life:1.1,s:T.n});B.ev&&B.ev(q.k=='mayin'?'yik':'dus',{t:'tuzak'})}}
// Çalı ve çöp: zamanla boş yerlerde çıkar, temizleyince para, nadiren elmas ya da güç verir
const OTG=150000,OTM=8,GUC=1.15;
function otTick(S,now){S.ot=S.ot.filter(o=>!occupied(S,o[1],o[2],1));let k=0;if(!S.otT){S.otT=now;k=4}while(now-S.otT>OTG){S.otT+=OTG;if(++k>=OTM){S.otT=now;break}}
 const h=S.b.find(b=>b.t=='karargah');for(;k>0&&S.ot.length<OTM;k--)for(let q=0;q<60;q++){const x=Math.random()*S.n|0,y=Math.random()*S.n|0;if(occupied(S,x,y,1)||S.b.some(b=>{const s=BLD[b.t].s;return[1,2].some(i=>x+i>=b.x&&x+i<b.x+s&&y+i>=b.y&&y+i<b.y+s)||x+1>=b.x&&x+1<b.x+s&&y>=b.y&&y<b.y+s||y+1>=b.y&&y+1<b.y+s&&x>=b.x&&x<b.x+s})||S.ot.some(o=>Math.abs(o[1]-x)+Math.abs(o[2]-y)<3)||h&&x>=h.x+3&&x<h.x+6&&y>=h.y&&y<h.y+4)continue;S.ot.push([Math.random()<.5?'cali':'cop',x,y]);break}}
function otCut(S,o){S.ot=S.ot.filter(q=>q!=o);const r=Math.random();if(r<.07){const n=1+(Math.random()*3|0);S.elmas+=n;return['elmas',n]}if(r<.19&&S.guc<3){S.guc++;return['guc',S.guc]}const n=nice(60*1.25**(hqL(S)-1)*(.7+Math.random()*.6));S.para+=n;return['para',n]}
// Banka: hesap hareketleri ve soygun payı
const PAY=.25;function bankLog(S,n,t){const a=S.bh[0];if(a&&a[1]==t&&t=='Esnaf kazancı')a[0]+=n;else S.bh.unshift([n,t]);S.bh.length=Math.min(8,S.bh.length)}
function bankIn(S,now){let n=0;for(const b of S.b){const p=BLD[b.t].prod;if(p&&p[0]=='para'){const q=stored(S,b,now);if(q){n+=q;b.last=now}}}if(n){S.para+=n;bankLog(S,n,'Esnaf kazancı')}return n}
// Bana gelen baskın: bütün ekip sokağa dökülür, kuleler ve karargâh ateş eder
const RN1=10,RN2=1.8,RK=6.5;
function mkRaid(S){const m={n:'Savunma',def:1,k:(hqL(S)-1)*RK+Math.min(S.stage,hqL(S)*2)*.3,b:{},f:[0,0,0,0]},B=mkBattle(m,1),K=1+.3*(hqL(S)-1);B.my='B';B.all=1;B.n=S.n;B.time=120;B.b=homeB(S,0);
 for(const b of B.b){if(b.dmg){b.range+=1;b.dmg*=1.15}if(b.t=='karargah'){b.dmg=11*K;b.range=6.5;b.cd=.8}}B.startHp=B.b.reduce((a,b)=>a+b.max,0);addWalls(B,S.w,wallHp(S.wl)*1.4,S.wl);addTraps(B,S,0);homeU(B,S,0);
 const h=hqL(S),n=Math.round(RN1+h*RN2),N=S.n,L=[];for(let j=0;j<n;j++)L.push(h>5&&j%9==8?'epikap':j%5==4?'koruma':j%3==2?'silahli':'sopali');B.wq=[0,1,2].map(w=>({t:w*14,L:L.filter((_,j)=>j%3==w)}));raidWave(B);return B}
// Baskın üç dalga gelir, her dalga başka sokaktan
function raidWave(B){const q=B.wq.shift(),N=B.n,s=B.z()*4|0;q.L.forEach((k,j)=>{const e=(s+(j%2))%4,p=2+B.z()*(N-4),z=e%2?.4:N-.4;const u=foe(B,k,e<2?z:p,e<2?p:z,'A');if(j%7==1)u.pref='banka'});B.ev&&B.ev('dalga',{})}
const umut=S=>Math.min(100,Math.round(Math.min(1,S.stage/13)*45+(10-S.ruins.length)*(hqL(S)?1.6:0)+cntB(S,'park')*4+lvB(S,'rehab')*2+lvB(S,'dernek')*2+cntB(S,'halisaha')*5+cntB(S,'anit')*5+cntB(S,'okul')*5));
const prodOf=(S,b)=>{const p=BLD[b.t].prod;return p&&b.l?{r:p[0],rate:p[1]*(1+(b.l-1)*.8)*(1+umut(S)/200),cap:p[2]*(1+(b.l-1)*1.1)*(1+(b.l-1)*.15)*(p[0]=='para'?1+.2*lvB(S,'banka'):1)}:null};
const stored=(S,b,now)=>{const p=prodOf(S,b);return p&&!b.up?Math.min(p.cap,(now-b.last)/60000*p.rate)|0:0};
const occupied=(S,x,y,s,skip)=>{if(x<0||y<0||x+s>S.n||y+s>S.n)return true;
  return S.b.some(b=>b.id!=skip&&x<b.x+BLD[b.t].s&&x+s>b.x&&y<b.y+BLD[b.t].s&&y+s>b.y)||S.ruins.some(i=>{const r=RUINS[i];return r[0]>=x&&r[0]<x+s&&r[1]>=y&&r[1]<y+s})||S.w.some(w=>w[0]>=x&&w[0]<x+s&&w[1]>=y&&w[1]<y+s)||!!S.tr&&S.tr.some(w=>w[1]>=x&&w[1]<x+s&&w[2]>=y&&w[2]<y+s)};
const upL=(S,k)=>S.up?.[k]||1, UPMAX=15;
const upCost=(S,k)=>{const l=upL(S,k),u=UNIT[k];return[nice(u.c*3.2*1.5**(l-1)),4+l*l*2]};
const uCost=(S,k)=>Math.round(UNIT[k].c*(1+.3*(upL(S,k)-1))/5)*5; // geliştikçe pahalanır
const trainSp=S=>1+.12*(lvB(S,'salon')-1);
const uTime=(S,k)=>FAST?.15:UNIT[k].t*(1+.06*(upL(S,k)-1))/trainSp(S);
const uMul=(S,k)=>{const L=lvB(S,UNIT[k].k);return(1+.14*(upL(S,k)-1))*(1+.22*Math.max(0,L-UNIT[k].lv)+.05*Math.max(0,L-1))};
const hMul=S=>1+.2*(S.hero-1)*(1+.04*(S.hero-1)), HMAX=25;
const heroCost=S=>S.hero<10?15+S.hero*S.hero*9:744+(S.hero-9)*220;
const allies=S=>Object.keys(HERO).filter(h=>!HERO[h].at||S.stage>=HERO[h].at);
const builders=S=>3+(S.ext||0), EXTC=[250,500];
const healRate=S=>{const l=lvB(S,'hastane');return l?Math.min(.6,.15+.02*l):0};
function tick(S,now){const ev=[];
  for(const b of S.b)if(b.up&&now>=b.up){b.up=0;b.l++;b.last=now;ev.push(['bitti',b])}
  while(S.q.length){const d=uTime(S,S.q[0].k)*1000;if(now-S.qs<d)break;const k=S.q.shift().k;S.army[k]=(S.army[k]||0)+1;S.qs+=d;ev.push(['egitim',k])}
  if(!S.q.length)S.qs=now;S.last=now;return ev}

// Çanta: içecekler ekibe, patlayıcılar düşmana. hq: açıldığı karargâh seviyesi, R: etki alanı
const ITEM={
 cay:{n:'Çay',c:70,hq:1,R:2.6,mine:1,d:'Alandaki ekibin canını yarı yarıya doldurur.'},
 enerji:{n:'Enerji içeceği',c:100,hq:1,R:2.8,mine:1,d:'8 saniye boyunca hızlı koşar, hızlı vururlar.'},
 kola:{n:'Sarı kola',c:130,hq:2,R:2.8,mine:1,d:'8 saniye boyunca %80 daha sert vururlar.'},
 simsek:{n:'Şimşek',c:190,hq:2,R:1.3,d:'Tek noktaya iner, kuleyi çökertir.'},
 bomba:{n:'Bomba',c:230,hq:3,R:2.4,d:'Alandaki adamlara ve binalara ağır hasar verir.'},
 deprem:{n:'Deprem',c:300,hq:4,R:4.4,d:'Geniş alandaki binaları sallar, kuleleri 4 saniye susturur.'}
};
const itemCost=(S,k)=>Math.round(ITEM[k].c*(1+.3*(hqL(S)-1))/10)*10;
const bagN=S=>Object.values(S.bag||{}).reduce((a,b)=>a+b,0), bagCap=S=>3+Math.min(hqL(S),7)+Math.min(5,lvB(S,'caybahce'));
function useItem(B,k,x,y){const I=ITEM[k],me=B.my||'A',P={x,y},K=B.k;B.fx.push({t:'item',k,x,y,R:I.R,a:0,life:1.1});
  for(const u of B.u){if(u.hp<=0||dist(u,P)>I.R)continue;
    if(I.mine){if(u.team!=me)continue;if(k=='cay'){u.hp=Math.min(u.max,u.hp+u.max*.5);B.fx.push({t:'heal',x:u.x,y:u.y,a:0})}if(k=='enerji')u.fast=8;if(k=='kola')u.sert=8}
    else if(u.team!=me&&!(u.air&&k=='deprem')){hurt(B,u,k=='simsek'?300*K:k=='bomba'?190*K:u.max*.1,0);if(k=='deprem')u.stun=2}}
  if(!I.mine&&me=='A')for(const b of B.b)if(b.hp>0&&bDist(P,b)<=(k=='simsek'?.5:I.R)){hurt(B,b,k=='simsek'?620*K:k=='bomba'?420*K:b.max*.38,0);if(k=='deprem')b.stun=4}
  B.ev&&B.ev(I.mine?'icecek':k=='simsek'?'simsek':'yik',{t:k})}

// Mahalle kodu: arkadaşlar birbirinin mahallesini sunucusuz basabilsin
const KTR=Object.keys(TRAP),KT=Object.keys(BLD),KU=Object.keys(UNIT);
function villageCode(S){const o=[2,S.name,S.hero,S.stage,S.n,S.wl,S.b.filter(b=>b.l).map(b=>[KT.indexOf(b.t),b.l,b.x,b.y]),S.w.map(w=>w[0].toString(36)+w[1].toString(36)).join(''),KU.map(k=>S.army[k]||0),KU.map(k=>upL(S,k)),S.tr.map(q=>KTR.indexOf(q[0])+q[1].toString(36)+q[2].toString(36)).join(''),lvB(S,'banka')?Math.floor(S.para):0];
  return'MY2.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/=+$/,'')}
function readVillage(t){try{t=String(t).match(/MY2\.([A-Za-z0-9+/]+)/)[1];if(t.length>9000)return null;
  const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)))),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  if(o[0]!==2||!int(o[2],1,HMAX)||!int(o[3],2,MIS.length)||![16,...EXP.map(e=>e[0])].includes(o[4])||!int(o[5],1,MAXL)||!Array.isArray(o[6])||o[6].length>80||typeof o[7]!='string'||o[7].length>440)return null;
  const S=newGame(String(o[1]).slice(0,14)||'Yabancı');S.hero=o[2];S.stage=o[3];S.n=o[4];S.wl=o[5];
  for(const[t,l,x,y]of o[6]){if(!int(t,0,KT.length-1)||!int(l,1,MAXL)||!int(x,0,S.n)||!int(y,0,S.n)||occupied(S,x,y,BLD[KT[t]].s))return null;S.b.push({id:S.nid++,t:KT[t],l,x,y,up:0,last:0})}
  for(let i=0;i<o[7].length;i+=2){const x=parseInt(o[7][i],36),y=parseInt(o[7][i+1],36);if(!int(x,0,31)||!int(y,0,31)||occupied(S,x,y,1))return null;S.w.push([x,y])}
  const tz=o[10]||'';if(typeof tz!='string'||tz.length>200)return null;for(let i=0;i<tz.length;i+=3){const k=KTR[tz[i]],x=parseInt(tz[i+1],36),y=parseInt(tz[i+2],36);if(!k||!int(x,0,31)||!int(y,0,31)||occupied(S,x,y,1))return null;S.tr.push([k,x,y])}
  if(o[11]!==undefined&&!int(o[11],0,1e15))return null;S.para=Math.min(1e12,o[11]||0);const h=hqL(S);if(KTR.some(k=>trapN(S,k)>trapMax(S,k)))return null;if(cntB(S,'karargah')!=1||S.w.length>wallMax(S)||S.wl>Math.max(1,h)||S.b.some(b=>b.l>h||cntB(S,b.t)>maxC(b.t,h)))return null;
  KU.forEach((k,i)=>{const a=o[8][i]??0,u=o[9][i]??1;if(!int(a,0,300)||!int(u,1,UPMAX))throw 0;if(a)S.army[k]=a;S.up[k]=u});
  return used(S)>cap(S)?null:S}catch(e){return null}}
const homeB=(S,off)=>S.b.filter(b=>b.l).map(b=>{const d=BLD[b.t],hp=d.hp*(1+.3*(b.l-1))*1.4;return{t:b.t,x:b.x+off,y:b.y+off,s:d.s,l:b.l,hp,max:hp,dmg:(d.dmg||0)*(1+.35*(b.l-1)),range:d.range,aa:d.aa,cd:d.cd,cdT:0,loot:!!d.prod||b.t=='banka'}});
function homeU(B,S,off){const h=S.b.find(b=>b.t=='karargah');let i=0;const ps=()=>{const a=i++*.7,R=2.4+i*.04;return[yuv(h.x+off+1.5+Math.cos(a)*R),yuv(h.y+off+1.5+Math.sin(a)*R)]};
  for(const k of allies(S))deploy(B,S,k,...ps(),'B');for(const k in S.army)for(let j=0;j<S.army[k]&&i<60;j++)deploy(B,S,k,...ps(),'B')}
function addWalls(B,cells,hp,l){B.w=cells.map(([x,y])=>({t:'duvar',x,y,s:1,l,hp,max:hp}));B.wm={};for(const w of B.w)B.wm[w.x+w.y*64]=w;if(cells.length>7)B.box=[Math.min(...cells.map(c=>c[0])),Math.min(...cells.map(c=>c[1])),Math.max(...cells.map(c=>c[0])),Math.max(...cells.map(c=>c[1]))]}
const pvpPara=h=>Math.round(250+h*h*110+h**3.4*5);
function mkPvp(V,tohum){const h=hqL(V),m={n:V.name,pvp:1,k:(h-1)*1.5,b:{},f:[],para:pvpPara(h),saygi:8+h*7,col:'#54384e',gcol:'#b39a86'},B=mkBattle(m,1,tohum===undefined?{}:{z:rng(tohum)});
  B.n=V.n+8;B.b=homeB(V,4);for(const b of B.b){b.hp*=1.5*(1+h*.1);b.max=b.hp;b.dmg*=1+h*.08}B.startHp=B.b.reduce((a,b)=>a+b.max,0);addWalls(B,V.w.map(w=>[w[0]+4,w[1]+4]),wallHp(V.wl)*1.5,V.wl);addTraps(B,V,4);homeU(B,V,4);B.kasa=lvB(V,'banka')?V.para:0;return B}
// Yapay rakip üretimi
const RN=['Tophaneli','Koca Reis','Deli Cevat','Sarı Selim','Kara Murat','Usta Nuri','Bozkurtlu','Çınaraltı','Demirci','Yıldıztepe','Kaptan Ali','Gülizar Abla','Taş Mektep','Karakol','Şen Mahalle','Poyraz','Hasan Dayı','Esmer Kaya','Sahil 34','Dereboyu'];
function genVillage(hq,seed){const r=rng(seed),S=newGame(RN[r()*RN.length|0]);S.hero=Math.min(HMAX,Math.max(1,Math.round(hq*.9)));S.stage=Math.min(MIS.length,Math.max(3,Math.round(hq*1.5)));S.n=EXP.reduce((a,e)=>hq>e[1]?e[0]:a,16);S.wl=Math.max(1,hq-1);const c=S.n/2-1|0;
  const put=(t,x,y,l)=>{if(occupied(S,x,y,BLD[t].s))return 0;S.b.push({id:S.nid++,t,l,x,y,up:0,last:0});return 1};put('karargah',c,c,hq);
  if(hq>1){for(let i=-2;i<=4;i++)for(const w of[[c+i,c-2],[c+i,c+4],[c-2,c+i],[c+4,c+i]])if(S.w.length<wallMax(S)&&!occupied(S,...w,1))S.w.push(w)}
  const all=[];for(const t of KT)if(t!='karargah')for(let i=0;i<maxC(t,hq);i++)all.push([t,BLD[t].dmg?0:1+r()]);all.sort((a,b)=>a[1]-b[1]);
  for(const[t]of all)for(let q=0;q<60;q++){const a=r()*6.283,R=4.5+q*.12+r()*2,s=BLD[t].s;if(put(t,Math.round(c+1.5-s/2+Math.cos(a)*R),Math.round(c+1.5-s/2+Math.sin(a)*R),Math.max(1,hq-(r()*3|0))))break}
  for(const k of KTR)for(let i=0,q=0;i<trapMax(S,k)*.7&&q<40;q++){const a=r()*6.283,R=3.5+r()*4.5,x=Math.round(c+1+Math.cos(a)*R),y=Math.round(c+1+Math.sin(a)*R);if(!occupied(S,x,y,1)){S.tr.push([k,x,y]);i++}}
  let left=cap(S)*.45;const ok=KU.filter(k=>lvB(S,UNIT[k].k)>=UNIT[k].lv&&!UNIT[k].pref);for(let q=0;q<60&&ok.length;q++){const k=ok[r()*ok.length|0];if(UNIT[k].sp<=left){left-=UNIT[k].sp;S.army[k]=(S.army[k]||0)+1}}for(const k of KU)S.up[k]=Math.max(1,Math.min(UPMAX,hq*.5|0));S.para=nice(pvpPara(hq)*(1.6+r()*1.8));return S}

// Görevler
const QUEST=[
 ['Kıraathane kur',S=>cntB(S,'kiraat'),1,'kur','kiraat',120,2],['Boks Salonu kur',S=>lvB(S,'salon'),1,'kur','salon',150,3],
 ['5 delikanlı eğit',S=>(S.army.delikanli||0)+(S.stage>2?5:0),5,'egit',0,120,3],['3 enkaz temizle',S=>10-S.ruins.length,3,'enkaz',0,150,5],
 ['Metruk binayı bas',S=>S.stage>2?1:0,1,'harita',0,150,5],['Gençlik Derneği kur',S=>lvB(S,'dernek'),1,'kur','dernek',150,5],
 ['Koğuş kur',S=>lvB(S,'kogus'),1,'kur','kogus',150,5],['Karargâhı 2. seviyeye çıkar',S=>hqL(S),2,'bina','karargah',300,10],['Bankayı kur',S=>lvB(S,'banka'),1,'kur','banka',400,10],
 ['Poligon kur, silah eğitimini başlat',S=>lvB(S,'poligon'),1,'kur','poligon',300,10],['4 silahşor yetiştir',S=>(S.army.silahsor||0)+(S.stage>5?4:0),4,'egit',0,250,10],
 ['Façalı İbrahim\'i indir',S=>S.stage>5?1:0,1,'harita',0,300,20],['Umut Evi\'ni aç',S=>lvB(S,'rehab'),1,'kur','rehab',400,20],
 ['Karargâhı 3. seviyeye çıkar',S=>hqL(S),3,'bina','karargah',700,20],['Bütün enkazı temizle',S=>10-S.ruins.length,10,'enkaz',0,600,30],
 ['Köpek Çiftliği kur',S=>lvB(S,'kangal'),1,'kur','kangal',800,20],['20 parça çit çek',S=>S.w.length,20,'cit',0,800,20],['Mahalleyi büyüt',S=>S.n>16?1:0,1,'kur',0,1000,30],
 ['Baron\'u devir',S=>S.stage>9?1:0,1,'harita',0,1200,50],['Karargâhı 4. seviyeye çıkar',S=>hqL(S),4,'bina','karargah',2000,60],['Karargâhı 5. seviyeye çıkar',S=>hqL(S),5,'bina','karargah',3000,80],['Garaj kur',S=>lvB(S,'garaj'),1,'kur','garaj',3000,60],['Sefirliği düşür',S=>S.stage>12?1:0,1,'harita',0,5000,100],['Helikopter pisti kur',S=>lvB(S,'pist'),1,'kur','pist',8000,100],['Bir helikopter kaldır',S=>(S.army.helikopter||0)+(S.stage>20?1:0),1,'egit',0,6000,80],
 ['Marmara\'yı temizle',S=>S.stage>16?1:0,1,'harita',0,20000,200],['Karargâhı 10. seviyeye çıkar',S=>hqL(S),10,'bina','karargah',25000,250],['5 rakip mahalle bas',S=>S.pw||0,5,'rakip',0,20000,200],['Ege\'yi temizle',S=>S.stage>20?1:0,1,'harita',0,40000,300],
 ['Akdeniz\'i temizle',S=>S.stage>24?1:0,1,'harita',0,60000,400],['Karargâhı 15. seviyeye çıkar',S=>hqL(S),15,'bina','karargah',90000,500],['İç Anadolu\'yu temizle',S=>S.stage>28?1:0,1,'harita',0,120000,600],['Karadeniz\'i temizle',S=>S.stage>32?1:0,1,'harita',0,180000,700],
 ['Karargâhı 20. seviyeye çıkar',S=>hqL(S),20,'bina','karargah',250000,800],['Doğu Anadolu\'yu temizle',S=>S.stage>36?1:0,1,'harita',0,350000,900],['Güneydoğu\'yu temizle, yemini tamamla',S=>S.stage>40?1:0,1,'harita',0,600000,1500],['Karargâhı 25. seviyeye çıkar',S=>hqL(S),25,'bina','karargah',900000,2000]
];

// Savaş motoru. A saldıran, B savunan
// Sunucu aynı savaşı baştan oynatır: buradaki hiçbir şey cihaza, saate ya da Math.random'a bağlı olamaz.
const ADIM=1/30,SURUM=1,hyp=(a,b)=>Math.sqrt(a*a+b*b),yuv=v=>Math.round(v*1e6)/1e6;
function mkUnit(k,L,d,m,x,y,team,extra,z=Math.random){return Object.assign({k,L,x,y,team,hp:d.hp*m,max:d.hp*m,dmg:d.dmg*m,heal:(d.heal||0)*m,cdT:z()*.4,cd:d.cd,r:d.r,v:d.v,sph:d.sph||0,pref:d.pref||0,pm:d.pm||1,av:d.av||0,air:d.air||0,jump:d.jump||d.air||0,hid:d.hid||0,weak:d.weak||0,boss:d.boss||0,dir:team=='A'?1:-1,atk:0,walk:0,off:z()*9},extra)}
function mkBattle(m,seed,o={}){const r=rng(seed),B={t:0,time:o.time||150,b:[],u:[],fx:[],shots:[],over:0,m,k:1+(m.k||0)*.23,kasa:m.b.banka?Math.round((m.para||0)*1.6):0,oath:0,oathUsed:0,lost:{},startHp:0,ambush:m.ambush,n:BN,z:o.z||Math.random,adim:0,art:0,L:[]};
  const put=(t,x,y,l)=>{const d=EB[t];B.b.push({t,x,y,s:d.s,l,hp:d.hp*B.k*2.2,max:d.hp*B.k*2.2,dmg:(d.dmg||0)*B.k*1.25,range:d.range,aa:d.aa,loot:t=='depo'||t=='banka',cd:d.cd,cdT:0,spawn:d.spawn?3:0,spT:6})};
  const free=(x,y,s)=>B.b.every(b=>x>=b.x+b.s+.6||x+s+.6<=b.x||y>=b.y+b.s+.6||y+s+.6<=b.y);
  for(const t of['mekan','ucaksavar','keskink','kule','banka','zula','depo','baraka','ev','araba'])for(let i=0;i<(m.b[t]||0);i++){const s=EB[t].s;
    if(t=='mekan'){put(t,9.5,9.5,m.big?5:2);continue}
    for(let q=0;q<200;q++){const R=EB[t].dmg?3.6+q*.02:3+q*.03,a=r()*6.283,x=Math.round((11+Math.cos(a)*R*(1+r()*.5)-s/2)*2)/2,y=Math.round((11+Math.sin(a)*R*(1+r()*.5)-s/2)*2)/2;
      if(x>4&&y>4&&x+s<18&&y+s<18&&free(x,y,s)){put(t,x,y,1+i);break}}}
  ['torbaci','sopali','silahli','koruma','epikap'].forEach((k,i)=>{for(let j=0;j<(m.f[i]||0);j++){const a=r()*6.283,R=2.2+r()*4;foe(B,k,11+Math.cos(a)*R,11+Math.sin(a)*R)}});
  if(m.boss)foe(B,m.boss,11,m.b.mekan?13.2:11.5);
  if(m.w){const C=[],ring=(a,b)=>{for(let i=a;i<=b;i++)for(const w of[[i,a],[i,b],[a,i],[b,i]])if(!C.some(q=>q[0]==w[0]&&q[1]==w[1])&&!B.b.some(q=>w[0]+1>q.x&&w[0]<q.x+q.s&&w[1]+1>q.y&&w[1]<q.y+q.s))C.push(w)};ring(8,13);if(m.w>1)ring(4,17);addWalls(B,C,260*B.k,Math.min(MAXL,m.reg?6+m.reg*2.7|0:1+Math.round((m.k||0)*.5)))}
  B.startHp=B.b.reduce((a,b)=>a+b.max,0);return B}
function foe(B,k,x,y,team='B'){const u=mkUnit(k,LOOK[k],FOE[k],B.k,x,y,team,null,B.z);u.hx=x;u.hy=y;B.u.push(u);return u}
const elB=S=>1+(S.el?S.el.b:0)*.0025;
const defUnit=(S,k)=>HERO[k]?[HERO[k],hMul(S)*(k=='elif'?elB(S):1)]:[UNIT[k],uMul(S,k)];
function deploy(B,S,k,x,y,team='A'){const[d,m]=defUnit(S,k);const u=mkUnit(k,LOOK[k],d,m,x,y,team,{hero:!!HERO[k]},B.z);if(B.guc&&team==(B.my||'A')){u.dmg*=B.guc;u.heal*=B.guc}u.hx=x;u.hy=y;B.u.push(u);return u}
const canDrop=(B,x,y,p=0)=>!(B.box&&x>B.box[0]-.7+p&&y>B.box[1]-.7+p&&x<B.box[2]+1.7-p&&y<B.box[3]+1.7-p)&&x>.4-p&&y>.4-p&&x<B.n-.4+p&&y<B.n-.4+p&&!B.b.some(b=>b.hp>0&&x>b.x-1.6+p&&x<b.x+b.s+1.6-p&&y>b.y-1.6+p&&y<b.y+b.s+1.6-p);
const dist=(a,b)=>hyp(a.x-b.x,a.y-b.y);
const bDist=(u,b)=>{const dx=Math.max(b.x-u.x,0,u.x-b.x-b.s),dy=Math.max(b.y-u.y,0,u.y-b.y-b.s);return hyp(dx,dy)};
const isP=(b,p)=>p=='kule'?b.dmg>0:p=='depo'?b.loot:p=='banka'?b.t=='banka':p=='duvar'?b.t=='duvar':b.t=='mekan'||b.t=='karargah';
function hurt(B,t,d,src){if(t.hp<=0)return;if(t.weak&&src&&(src.range||src.r>1.5))d*=1.7;t.hp-=d;t.hit=.15;if(t.hp<=0){t.hp=0;
  if(t.k){B.fx.push({t:'down',x:t.x,y:t.y,L:t.L,dir:t.dir,a:0});if(t.team==(B.my||'A')&&!t.hero)B.lost[t.k]=(B.lost[t.k]||0)+1;B.ev&&B.ev('dus',t)}
  else if(t.t=='duvar'){B.fx.push({t:'boom',x:t.x+.5,y:t.y+.5,s:.8,a:0});B.ev&&B.ev('dus',t)}
  else{B.fx.push({t:'boom',x:t.x+t.s/2,y:t.y+t.s/2,s:t.s,a:0,zula:t.t=='zula'});B.ev&&B.ev('yik',t)}}}
function step(B,dt){if(B.over)return;B.t+=dt;
  if(B.ambush&&B.t>4&&(B.wv=(B.wv||0)-dt)<=0){B.wv=1.1;const a=B.z()*6.283,H=B.u.find(u=>u.k=='hero')||{x:11,y:11};foe(B,B.z()<.3?'silahli':'sopali',Math.max(.3,Math.min(21.7,H.x+Math.cos(a)*5)),Math.max(.3,Math.min(21.7,H.y+Math.sin(a)*5)))}if(B.oath>0)B.oath-=dt;
  if(B.wq&&B.wq.length&&(B.t>B.wq[0].t||!B.u.some(u=>u.team=='A'&&u.hp>0)))raidWave(B);
  const U=B.u.filter(u=>u.hp>0),bl=B.b.filter(b=>b.hp>0),wl=B.w?B.w.filter(w=>w.hp>0):[],UA=U.filter(u=>u.team=='A'),UB=U.filter(u=>u.team!='A'),GR=[0,1].map(h=>{const L=U.filter(u=>+!!u.air==h),X=new Float64Array(L.length),Y=new Float64Array(L.length);L.forEach((u,i)=>{X[i]=u.x;Y[i]=u.y;u.gi=i});return[X,Y,L.length]});
  for(const u of U){u.cdT-=dt;u.atk=Math.max(0,u.atk-dt*5);u.hit=Math.max(0,(u.hit||0)-dt);u.walk=0;if(u.hid>0)u.hid-=dt;if(u.fast>0){u.fast-=dt;u.cdT-=dt*.6}if(u.sert>0)u.sert-=dt;if(u.slow>0)u.slow-=dt;if(u.stun>0){u.stun-=dt;continue}
    let T=null,D=1e9,isB=0;
    if(u.heal){for(const w of U)if(w!=u&&w.team==u.team&&w.hp<w.max*.96){const q=dist(u,w)+w.hp/w.max*3;if(q<D){D=q;T=w}}
      if(!T)for(const w of U)if(w.team==u.team&&!w.heal){const q=dist(u,w);if(q<D){D=q;T=w}}if(T)D=dist(u,T)}
    else{const kl=u.pref&&u.team=='A'&&(u.pref=='duvar'?wl.length>0:bl.some(b=>isP(b,u.pref))),agg=u.team=='A'?4.2:(B.all||B.ambush||u.boss&&B.t>45||B.t>70?99:u.r>2?7:5.4);
      for(const w of u.team=='A'?UB:UA)if(w.hid<=0&&(!w.air||u.r>1.5)){const q=dist(u,w)-(u.av&&w.r>1.5?4:0);if(q<D&&q<(kl?(u.pref=='duvar'?.4:1.1):agg)){D=q;T=w}}if(u.av&&T)D=dist(u,T);
      if(!T&&u.team=='A'){for(const b of kl&&u.pref=='duvar'?wl:bl){const q=bDist(u,b)+(kl&&!isP(b,u.pref)?99:b.t=='araba'||b.t=='ev'?3:0);if(q<D){D=q;T=b;isB=1}}if(T)D=bDist(u,T);
        if(!T)for(const w of U)if(w.team!=u.team&&(!w.air||u.r>1.5)){const q=dist(u,w);if(q<D){D=q;T=w}}}}
    if(T&&D>u.r&&u.team=='A'&&!u.jump&&wl.length){const tx=isB?T.x+T.s/2:T.x,ty=isB?T.y+T.s/2:T.y,l=hyp(tx-u.x,ty-u.y)||1;for(const q of[.25,.6]){const w=B.wm[Math.floor(u.x+(tx-u.x)/l*q)+Math.floor(u.y+(ty-u.y)/l*q)*64];if(w&&w.hp>0){T=w;isB=1;D=0;break}}}
    let gx,gy;if(T){gx=isB?Math.max(T.x,Math.min(u.x,T.x+T.s)):T.x;gy=isB?Math.max(T.y,Math.min(u.y,T.y+T.s)):T.y}
    const reach=u.r+(isB?.15:.1);
    if(T&&D<=reach){const sd=(gx-gy)-(u.x-u.y);if(Math.abs(sd)>.05)u.dir=sd>0?1:-1;
      if(u.cdT<=0){const rage=u.team==(B.my||'A')&&B.oath>0?1.7:1;
        if(u.heal){if(T.hp<T.max){u.cdT=u.cd;u.atk=1;T.hp=Math.min(T.max,T.hp+u.heal*rage);B.fx.push({t:'heal',x:T.x,y:T.y,a:0})}}
        else{u.cdT=u.cd;u.atk=1;const dm=u.dmg*rage*(u.sert>0?1.8:1)*(isB&&u.pref&&isP(T,u.pref)?u.pm:1)*(.9+B.z()*.2);
          if(u.r>1.5){B.shots.push({x:u.x,y:u.y,z:u.L.alt,tz:T.L&&T.L.alt,big:u.k=='fisekci'||u.k=='drone',tx:gx,ty:gy,a:0,st:u.k=='sapanci'});B.ev&&B.ev(u.k=='sapanci'?'tas':'ates')}else B.ev&&B.ev('yumruk');
          hurt(B,T,dm,u);if(u.sph&&!isB)for(const w of U)if(w!=T&&w.team!=u.team&&!w.air==!T.air&&dist(w,T)<u.sph)hurt(B,w,dm*.6,u);
          B.fx.push({t:'hit',x:gx,y:gy,z:isB?10:16,a:0})}}}
    else{if(!T&&u.team=='B'){gx=u.hx;gy=u.hy;if(hyp(gx-u.x,gy-u.y)<.3)gx=undefined}
      if(gx!==undefined){const l=hyp(gx-u.x,gy-u.y)||1,v=u.v*dt*(u.team==(B.my||'A')&&B.oath>0?1.25:1)*(u.fast>0?1.55:1)*(u.slow>0?.35:1);u.x+=(gx-u.x)/l*v;u.y+=(gy-u.y)/l*v;u.walk=1;const sd=(gx-gy)-(u.x-u.y);if(Math.abs(sd)>.1)u.dir=sd>0?1:-1;
        if(!u.air)for(const b of bl){if(b==T)continue;const cx=b.x+b.s/2,cy=b.y+b.s/2,R=b.s*.56+.12,dx=u.x-cx,dy=u.y-cy,q=hyp(dx,dy);if(q<R){const nx=dx/(q||1),ny=dy/(q||1),side=(nx*(gy-u.y)-ny*(gx-u.x))>0?1:-1;u.x=cx+nx*R-ny*side*v*.9;u.y=cy+ny*R+nx*side*v*.9}}}}
    const[GX,GY,gn]=GR[u.air?1:0],gi=u.gi;let ux=u.x,uy=u.y;for(let i=0;i<gn;i++){const dx=ux-GX[i];if(dx>.4||dx<-.4||i==gi)continue;const dy=uy-GY[i],q=dx*dx+dy*dy;if(q<.16&&q>0){const l=Math.sqrt(q),f=(.4-l)*.25;ux+=dx/l*f;uy+=dy/l*f}}
    GX[gi]=u.x=Math.max(.2,Math.min(B.n-.2,ux));GY[gi]=u.y=Math.max(.2,Math.min(B.n-.2,uy))}
  if(B.tr)trapTick(B,U);
  for(const b of bl){b.hit=Math.max(0,(b.hit||0)-dt);
    if(b.stun>0)b.stun-=dt;else if(b.dmg){b.cdT-=dt;if(b.cdT<=0){let T,D=b.range;for(const w of UA)if(w.hp>0&&w.hid<=0&&(!b.aa||w.air)){const q=hyp(w.x-b.x-.5,w.y-b.y-.5);if(q<D){D=q;T=w}}if(T){b.cdT=b.cd;B.shots.push({x:b.x+.5,y:b.y+.5,z:42,tz:T.L.alt,tx:T.x,ty:T.y,a:0});B.ev&&B.ev('ates');hurt(B,T,b.dmg,b)}}}
    if(b.spawn&&U.some(u=>u.team=='A')){b.spT-=dt;if(b.spT<=0){b.spT=9;b.spawn--;foe(B,'sopali',b.x+1,b.y+2.3)}}}
  if(B.kor){B.fx.length=B.shots.length=0;return}
  for(const f of B.fx)f.a+=dt;B.fx=B.fx.filter(f=>f.a<(f.life?f.life:f.t=='down'?1.6:f.t=='boom'?1.3:.6));for(const s of B.shots)s.a+=dt*7;B.shots=B.shots.filter(s=>s.a<1);
}
function progress(B){const hp=B.b.reduce((a,b)=>a+(b.hp<=0?b.max:0),0),pct=Math.floor(hp/B.startHp*100+.001);
  const key=B.m.boss?!B.u.some(u=>u.boss&&u.hp>0):!B.b.some(b=>(b.t=='mekan'||b.t=='karargah')&&b.hp>0);return{pct,key,stars:(key?1:0)+(key&&pct>=50?1:0)+(key&&pct>=100?1:0)}}

// Çevrimiçi baskın. Oyun ve sunucu aşağıdaki aynı kodu çalıştırır: oyun yalnız hamleleri yollar, sonucu sunucu kendi oynatıp bulur.
// Kayıttaki ham ordudan geçerli olanı ayıklar; kurallara uymayanı saymaz
function orduAl(D){const tam=(v,a,b,y)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):y,O={hero:tam(D.hero,1,HMAX,1),stage:tam(D.stage,0,MIS.length,0),guc:tam(D.guc,0,3,0),el:{b:tam(D.el&&D.el.b,0,100,0)},b:[],up:{},army:{},bag:{},q:[]};
 const H=(Array.isArray(D.b)?D.b:[]).filter(b=>b&&BLD[b.t]&&Number.isInteger(b.l)&&b.l>0&&b.l<=MAXL).slice(0,90),hq=H.reduce((m,b)=>b.t=='karargah'&&b.l>m?b.l:m,0);if(!hq)return null;
 for(const b of H)if(b.l<=hq&&cntB(O,b.t)<maxC(b.t,hq))O.b.push({t:b.t,l:b.l});
 let yer=cap(O),n=bagCap(O);for(const k in UNIT){const u=UNIT[k];O.up[k]=tam(D.up&&D.up[k],1,UPMAX,1);const a=lvB(O,u.k)>=u.lv?Math.min(tam(D.army&&D.army[k],0,300,0),Math.floor(yer/u.sp)):0;if(a){O.army[k]=a;yer-=a*u.sp}}
 for(const k in ITEM){const a=hq>=ITEM[k].hq?Math.min(tam(D.bag&&D.bag[k],0,20,0),n):0;if(a){O.bag[k]=a;n-=a}}return O}
function pvpKur(O,V,tohum){const B=mkPvp(V,tohum);if(O.guc>0)B.guc=GUC;B.O=O;B.adim=0;B.kal={...O.army,...O.bag};for(const k of allies(O))B.kal[k]=1;return B}
// Bir hamle: ['d',kim,x,y] indir, ['i',eşya,x,y] kullan, ['o'] iman gücü. Olmazsa 0 döner
function hamle(B,t,k,x,y){if(t=='o')return iman(B);if(!Number.isFinite(x)||!Number.isFinite(y)||!Object.hasOwn(B.kal,k)||!(B.kal[k]>0))return 0;x=Math.round(x*100)/100;y=Math.round(y*100)/100;
 if(t=='i'){if(!ITEM[k]||B.t<=0)return 0;B.kal[k]--;useItem(B,k,x,y);return 1}if(t!='d'||ITEM[k]||!canDrop(B,x,y,.17))return 0;B.kal[k]--;deploy(B,B.O,k,x,y);return 1}
function iman(B){const me=B.my||'A',h=B.u.find(u=>u.k=='hero'&&u.team==me&&u.hp>0);if(!h||B.oathUsed)return 0;B.oathUsed=1;B.oath=7;for(const u of B.u)if(u.team==me&&u.hp>0)u.hp=Math.min(u.max,u.hp+u.max*.35);return h}
// Sunucunun oynattığı savaş. L: [[adım,tür,kim,x,y],...], n: savaşın bittiği adım
function oynat(O,V,tohum,L,n){const B=pvpKur(O,V,tohum);B.kor=1;n=Math.max(0,Math.min(Math.ceil(B.time/ADIM)+1,n|0));let i=0,red=0;
 for(;;){while(i<L.length&&L[i][0]<=B.adim){const e=L[i++];if(!Array.isArray(e)||!hamle(B,e[1],e[2],e[3],e[4]))red++}if(B.adim>=n)break;step(B,ADIM);B.adim++;const P=progress(B);if(P.key&&P.pct>=100)break}
 const P=progress(B);return{y:P.stars,z:P.pct,b:B.b.some(b=>b.t=='banka'&&b.hp<=0),red}}

export{ADIM,SURUM,villageCode,readVillage,orduAl,pvpKur,hamle,oynat,genVillage,cap,used};
