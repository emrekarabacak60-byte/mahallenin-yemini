// Hikâye. [kim, söz]; kim boşsa anlatıcı
const WHO={hero:'',elif:'Doktor Elif',cemal:'Boksör Cemal',nazim:'Komiser Nazım',tamirci:'Rıza Usta',selo:'Sıska Selo',ibrahim:'Façalı İbrahim',baron:'Baron Haldun',sefir:'Sefir'};
LOOK.tamirci={j:'#3f5a7a',s:'#e08a1e',p:'#33283f',k:'#d0986f',h:'#8f8792',mus:1,cap:'#e08a1e',w:'fist'};
LOOK.sivil={j:'#c9674b',s:'#fff3df',p:'#4a5a78',k:'#e0b08c',h:'#4a2c26',long:1,w:'fist'};LOOK.sivil2={j:'#7d8f9c',s:'#fff',p:'#4a4252',k:'#d3a07a',h:'#cfc6c6',mus:1,w:'fist'};
const INTRO=[['','Karanfil Mahallesi. Eskiden akşam ezanına kadar çocuk sesinden durulmazdı. Şimdi köşe başlarında torbacılar bekliyor.'],
['','Kardeşim Umut\'u on dokuzunda toprağa verdik. Onu ne bıçak aldı ne kurşun. Avuç içi kadar bir poşet aldı.'],
['hero','Mezarının başında yemin ettim Umut. Bu zehir bu mahalleden çıkacak. Torbacısı, mafyası, baronu… Kim varsa karşısında beni bulacak.'],
['hero','Sana o poşeti kim verdi, biliyorum. Köşedeki Sıska Selo. Önce o.']];
const NEWS=[['cemal','Karargâh artık 25 seviye. Her beş seviyede baştan yapıyoruz, sonunda gökdelen olacak.'],['tamirci','Garaj, pist, okul, çarşı… İnşaatlar uzun sürecek ama üç usta tuttum. Acelen varsa kasada 500 elmas var.'],['nazim','Duvar çekebiliyoruz. Onlar da çekiyor. Balyozcu yetiştir, bir de helikopteri kaldır. Sefirlikten sonra yedi bölge var.']];
const PRE={1:[['','Selo\'nun verdiği adres: Façalı İbrahim\'in kahvesi. Tek başına gidiyorsun.'],['ibrahim','Demek Selo\'yu konuşturan sensin. Yürek yemişsin birader.'],['ibrahim','Ama yüreğin var, adamın yok. Bak bakalım arkama.']],
2:[['cemal','Façalı\'nın adamları metruk binada takılıyor. Çocukları da orada zehirliyorlar. Kapıyı kıralım mı?']],
3:[['','İbrahim esnaftan haraç topluyor. Para bu kahvede toplanıyor.']],
4:[['elif','Hurdalıkta zula varmış. Dün gece bir çocuk daha getirdiler acile. On altı yaşında.'],['hero','O zula bu gece yanacak.']],
5:[['ibrahim','Geçen sefer canını bağışladım. Bir daha yapmam o hatayı.'],['hero','Geçen sefer yalnızdım İbrahim.']],
6:[['hero','Baron Haldun. İbrahim\'e malı o veriyormuş. Önce sanayideki depolarını kapatacağız.']],
7:[['tamirci','Limandan her salı gece bir kamyon çıkıyor. Plakasını bile biliyorum, frenini ben yaptım.']],
8:[['nazim','Otuz yıl polistim, bu kumarhaneye bir kere giremedim. Hep yukarıdan bir telefon geldi. Bu sefer telefon yok.']],
9:[['baron','Sokak çocuğu, köşküme kadar gelmişsin. Kaç para istiyorsun?'],['hero','Kardeşimi geri ver. Yapamıyorsan paran sende kalsın.']],
10:[['','İstanbul. Baron\'un defterindeki ilk adres Galata\'da bir kulüp.'],['nazim','Buradan sonrası mahalle kavgası değil. Adımına dikkat et.']],
11:[['elif','Tersanede gemi yüklüyorlar. Yarın yola çıkarsa on şehre dağılacak.']],
12:[['sefir','Diplomatik dokunulmazlığım var. Bu kapıdan içeri devlet bile giremez.'],['hero','Ben devlet değilim. Umut\'un ağabeyiyim.']]};
const POST={0:[['hero','İyi dinle Selo. Bir daha bu mahallede görünürsen konuşmayız.'],['hero','Façalı İbrahim… Sıra sende.']],
1:[['','Kırk kişiye karşı tek yumruk. Ayakta zor duruyorsun. Biri koluna girip seni karanlık bir sokağa çekiyor.'],['cemal','Dur aslanım, dur. Yumruğun iyi ama kafan yok. Tek başına ordu mu olur?'],['cemal','Ben Cemal. Eskiden ringdeydim. Yeğenim de senin kardeşin gibi gitti. Terk edilmiş bir bina var, gel orayı karargâh yapalım.'],['hero','Tamam. Bu sefer yalnız gitmeyeceğiz.']],
2:[['cemal','İlk kapı kapandı. Bundan sonra ben de sahadayım, en öne beni koy.']],
3:[['','Kahveden çıkan para esnafa geri dağıtıldı. Kepenkler bir bir açılıyor.']],
4:[['elif','Yaralılarına ben bakarım. Bir de ricam var: bir tedavi evi açalım. Kurtulmak isteyen çok çocuk var.'],['hero','Adı hazır. Umut Evi.']],
5:[['','Façalı\'nın adamları dağıldı. İbrahim ilk defa tek başına.']],
6:[['tamirci','Yeğen, dükkânımı bunların yüzünden kapatmıştım. Sen aç dedin ya, açıyorum. Malzeme benden, inşaatlar ucuza gelir.']],
7:[['','Ambardaki her çuval denize döküldü. Karanfil\'de o gece kimse mal bulamadı.']],
8:[['nazim','Kasadan Baron\'un defteri çıktı. Otuz yıl bunu aradım. Tüfeğim ve ben artık seninleyiz.']],
9:[['','Köşkün ışıkları söndü. Haldun\'un altın yüzüğü masanın üstünde titriyor.']],
10:[['nazim','Kulübün kayıtlarında tek bir unvan geçiyor: Sefir. İsim yok.']],
11:[['','Gemi limandan çıkamadı. Artık geriye tek kapı kaldı. Üstünde yabancı bir bayrak, içinde zehrin sahibi.']],
12:[['sefir','Benim yerime bir başkası gelir. Hep gelir.'],['hero','Gelsin. Biz de buradayız.'],['','Komiser Nazım defterleri savcılığa teslim etti. Zincirin bütün halkaları içeride.'],['','Karanfil Mahallesi\'nde bir akşam. Parkta çocuklar bağrışıyor, kıraathanede çay kaşığı sesi.'],['elif','Umut Evi\'nden bugün üç kişi temiz çıktı. Biri senin adını oğluna verecekmiş.'],['hero','Duyuyor musun Umut? Mahalle yine gürültülü.'],['','O günden sonra ona herkes aynı adı taktı: İstanbul Sefiri. Yeminin bekçisi.'],['nazim','Bir şey daha var. Sefir\'in defterinin arkasında yedi sayfa. Yedi bölge, yedi isim.'],['hero','Demek Umut\'lar yalnız bizim mahallede değilmiş. Marmara\'dan başlıyoruz.']]};
// Sorgu: hamle etkileri [konuşma, inat]
const SORGU={0:{who:'selo',ask:'Malı kimden alıyorsun?',mv:{masa:[30,16],umut:[18,-6],sus:[8,-24],yaka:[36,34]},open:'Ağabey vallahi ben kimseye bir şey satmadım…',
 re:{masa:'Vurma ağabey vurma! Adamın adını söylersem beni yaşatmazlar.',umut:'Umut… O çocuğu tanıyordum. Ben istemedim öyle olsun.',sus:'Niye öyle bakıyorsun? Bir şey söylesene…',yaka:'Bırak yakamı! Bağırırım bak!'},end:'Tamam, tamam! Façalı İbrahim! Mal ondan geliyor. Kahvenin arkasında, yanında kırk adamla oturur.'},
 5:{who:'ibrahim',ask:'Senin üstünde kim var?',mv:{masa:[12,26],umut:[28,6],sus:[14,-22],yaka:[20,38]},open:'Bu yüzdeki faça konuşmadığım için atıldı. Sen kimsin?',
 re:{masa:'Kır masayı, benim masam değil.',umut:'…Benim de bir kardeşim vardı.',sus:'Sessizlikten korkmam. Ama gözünü çek üstümden.',yaka:'Elini çek! Ben yakasından tutulacak adam değilim!'},end:'Baron Haldun. Tepedeki köşkte oturur. Ben bile yüzünü iki kere gördüm.'},
 9:{who:'baron',ask:'Sana malı kim getiriyor?',mv:{masa:[8,24],umut:[14,4],sus:[26,-14],yaka:[16,36]},open:'Avukatım gelmeden tek kelime etmem.',
 re:{masa:'Kaba kuvvet. Çok sıradan.',umut:'Üzüldüm diyelim. Ne değişir?',sus:'Neden susuyorsun? Defter sizde mi? Defter sizde…',yaka:'Bu ceket senin mahallenden pahalı, çek elini.'},end:'Ben sadece dağıtıcıyım! İstanbul\'da bir sefirlik var. Mal diplomatik çantayla giriyor. Ona Sefir derler.'}};
const MOVES={masa:'Masaya vur',yaka:'Yakasına yapış',umut:'Umut\'u anlat',sus:'Sus ve bak'};

Object.assign(WHO,Object.fromEntries(Object.entries(BOSSN)));
// Bölge hikâyeleri: [giriş, patrondan önce, sonrası]
[[[['nazim','Gebze\'deki tır parkı. Mal burada yön değiştiriyor. Bir de duvar örmüşler, balyozcuları hazırla.']],[['kemal','Tersanem benim, deniz benim. Sen kimsin de iskeleme ayak basıyorsun?'],['hero','Kardeşini gömmüş biriyim. İskele umurumda değil.']],[['kemal','Ben taşıdım, yüklemedim… Ege\'den geliyor hepsi. Kaptan\'a sor.'],['elif','Bursa\'dan aradılar. Onlar da bir Umut Evi açmak istiyor.']]],
[[['','Ege\'nin koyları. Gündüz turist tekneleri, gece başka tekneler.'],['tamirci','Helikopterin pervanesini değiştirdim. Denizden değil, havadan geleceksin bu sefer.']],[['kaptan','Rüzgâr nereden eserse yelkenimi oraya açarım evlat. İyi teklif ver.'],['hero','Teklifim şu: limana kendin gir.']],[['kaptan','Otelci Vedat ödüyordu. Antalya\'daki otelin bodrumu… Oraya bak.']]],
[[['cemal','Akdeniz\'e hoş geldin. Beş yıldız, açık büfe, bodrumda zehir.']],[['vedat','Oda ayırtmış mıydınız beyefendi?'],['hero','Bodrumu gezeceğim.']],[['vedat','Ben aşçı değilim! Mal hazır geliyor. İç Anadolu\'da bir laboratuvar var, başında bir profesör.'],['elif','Otelin bodrumundan on bir genç çıktı. Hepsi hayatta.']]],
[[['nazim','Zehrin pişirildiği yer burası. Bozkırın ortasında siloların altına kurmuşlar.']],[['profesor','Ben sadece kimyagerim. Talebi ben yaratmadım.'],['elif','Ben doktorum. Senin formülünün sonuçlarını her gece ben topluyorum.']],[['','Laboratuvarın ışıkları söndü. Artık yeni mal çıkmıyor. Ama eski yollar hâlâ işliyor.']]],
[[['tamirci','Karadeniz yolu virajlı, sisli. Pikapların lastiğini değiştirdim, ağır git.']],[['sevki','Bu yayladan bugüne kadar kimse izinsiz geçmedi uşağum!'],['hero','İzin istemeye gelmedim Şevki.']],[['sevki','İyi dövüştün. Söyleyeyim: kamyonları doğudan Kervancı yolluyor.']]],
[[['','Kar diz boyu. Yolun altından başka bir yol geçiyor.'],['cemal','Kangallar burada keyiflendi. Biz donuyoruz.']],[['kervan','Dedem ipek taşırdı bu yoldan. Ben başka şey taşıyorum. Yol aynı yol.'],['hero','Bugün yol bitiyor.']],[['kervan','Bana malı veren adamı hiç görmedim. Sadece gölgesini.']]],
[[['nazim','Son sayfa. İsim yok, yalnız bir kelime: Gölge. Otuz yıldır peşinde olduğum adam.']],[['golge','Selo, İbrahim, Haldun, Sefir… Hepsini ben seçtim. Seni de seçebilirim.'],['hero','Umut\'u da sen mi seçtin?'],['golge','O kim?'],['hero','İşte bu yüzden buradayım.']],[['','Zincirin ilk halkası koptu. Yedi bölgede yedi Umut Evi açıldı.'],['nazim','Otuz yıllık dosyayı bugün kapattım. İmzayı birlikte atalım.'],['elif','Geçen ay acile hiç genç gelmedi. İlk defa.'],['hero','Umut… Sözümü tuttum kardeşim. Mahalle de, memleket de gürültülü. Rahat uyu.']]]]
.forEach(([a,b,c],r)=>{PRE[13+r*4]=a;PRE[16+r*4]=b;POST[16+r*4]=c});

// Elif'in mektupları. s: gereken bölüm, f: gönderen, r: [cevap, yakınlık, karşılığı]
const ELIF=[
 {s:5,f:'elif',b:'Pansuman',t:'Kolundaki dikişi ihmal etme, akşam bir bakayım. Umut Evi\'ndeyim, çay da var.',r:[['Çaya geliyorum',25,'İyi. Demli seviyorsan erken gel.'],['Bugün zor, sağ ol',10,'Peki. Dikişi ıslatma yeter.']]},
 {s:7,f:'',b:'İmzasız mektup',t:'Kardeşinin öldüğü gece acilde nöbetçi Elif\'ti. Sana söyledi mi?',r:[['Elif\'e sor',25,'Elif: "Doğru, bendim. Elimden geleni yaptım, yetmedi. Sana söylemekte geciktim, kusura bakma."'],['Boş ver, at gitsin',10,'Birkaç gün sonra Elif kendisi anlattı: "O gece nöbetçi bendim. Elimden geleni yaptım."']]},
 {s:10,f:'elif',b:'Mektubu yazan',t:'O mektubu Baron\'un eski muhasebecisi yazmış, aramızı açmak için. Komiser Nazım yakaladı. Bil istedim.',r:[['Zaten inanmamıştım',25,'Sevindim.'],['Yalan yok, aklım karıştı',20,'Dürüst olman daha iyi.']]},
 {s:13,f:'elif',b:'Pazar günü',t:'Ankara\'dan iş teklifi geldi, istemedim. Umut Evi burada. Pazar günü vapura binelim mi?',r:[['Simitler benden',25,'Anlaştık. Martılara da ayır.'],['Önce Marmara, sonra vapur',15,'Tamam, bekleriz. Vapur kaçmıyor.']]}
];
const NEWS7=[['nazim','Sağdaki zarf senin posta kutun. Savaş özeti, biten inşaat, hazır asker, hepsi oraya düşer.'],['cemal','Sağda solda çalı, çöp çıkıyor. Dokun temizle, altından para çıkar. Şansın varsa elmas ya da güç.']];
const NEWS6=[['tamirci','Banka kurabiliyoruz artık. Bütün para orada durur, esnafın kazancını da kendi toplar. Baskında bankayı düşürürlerse paranın dörtte biri gider.'],['cemal','Aynısı onlar için de geçerli. Rakibin bankasını yık, hesabındaki paranın dörtte biri senin.'],['cemal','Çiftliğe yeni köpekler geldi. Üçüncü seviyede Aksaray malaklısı, beşinci seviyede doberman.']];
const NEWS5=[['nazim','Baskınlar artık üç dalga geliyor. Bütün ekip sokağa dökülür, karargâh da ateş eder. Mayını, kapanı önceden döşe.'],['tamirci','Kur menüsünden Mahalle düzeni\'ni aç. Bütün binaları kaldırıp mahalleyi kâğıt üstünde baştan dizersin.'],['cemal','Baskında parmağını basılı tut, gezdir. Çocuklar parmağının izinden iner.']];
const NEWS4=[['cemal','Sokağa bak. Esnaf kepenk açtı, millet girip çıkıyor. Dükkânlara dokun, hepsiyle tanış.'],['nazim','Maskeli bir motorcu dolanıyor. Görünce üstüne dokun, ateş etmeden düşür.'],['tamirci','Kasada 1 milyar var, test modu da açık. Ustalar anında bitiriyor, bütün savaşçılar kilitsiz. Ayarlardan kapatırsın.']];
