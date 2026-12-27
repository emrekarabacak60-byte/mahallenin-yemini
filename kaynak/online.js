// Sunucu bağlantısı. window.SUNUCU tanımlı değilse oyun eskisi gibi çevrimdışı çalışır.
const ON=(()=>{const C=window.SUNUCU;if(!C)return null;const YER='mahallenin-yemini-oturum';let o=null,yen=null;try{o=JSON.parse(localStorage.getItem(YER))}catch(e){}
 const eskiYaz=()=>{try{localStorage.setItem(YER+'-var','1')}catch(e){}},yaz=x=>{o=x;try{x?localStorage.setItem(YER,JSON.stringify(x)):localStorage.removeItem(YER)}catch(e){}};
 const hata=(kod,s)=>Object.assign(new Error(kod),{kod,s});
 // Sunucudaki uye fonksiyonuyla birebir aynı olmalı
 const adres=ad=>'u'+[...new TextEncoder().encode(ad.normalize('NFC').replace(/I/g,'ı').replace(/İ/g,'i').toLowerCase())].map(b=>b.toString(16).padStart(2,'0')).join('')+'@oyuncu.mahalleninyemini.invalid';
 async function ist(yol,g,jeton,son){const ac=new AbortController(),z=setTimeout(()=>ac.abort(),12000);let r,t;
  try{r=await fetch(C.url+yol,{method:'POST',headers:{apikey:C.key,Authorization:'Bearer '+(jeton||C.key),'Content-Type':'application/json'},body:JSON.stringify(g),signal:ac.signal,keepalive:!!son});t=await r.text()}catch(e){throw hata('ag')}finally{clearTimeout(z)}
  let v=null;try{v=t?JSON.parse(t):null}catch(e){}if(!r.ok)throw hata(r.status>=502?'ag':v&&(v.hata||v.error_code||v.message)||'sunucu',r.status);return v}
 const al=(v,ad)=>yaz({a:v.access_token,r:v.refresh_token,t:Date.now()+v.expires_in*1000,id:v.user.id,ad:v.user.app_metadata?.ad||ad},eskiYaz());
 // Aynı anda tek yenileme
 const yenile=()=>yen||(yen=(async()=>{try{al(await ist('/auth/v1/token?grant_type=refresh_token',{refresh_token:o.r}),o.ad)}catch(e){if(e.s>=400&&e.s<500&&e.s!=429){yaz(null);throw hata('giris')}throw e}finally{yen=null}})());
 async function rpc(f,g={},son,yol='/rest/v1/rpc/'){if(!o)throw hata('giris');if(o.t-60000<Date.now()&&!son)await yenile();try{return await ist(yol+f,g,o.a,son)}catch(e){if(e.s!=401||son)throw e;await yenile();return ist(yol+f,g,o.a)}}
 const giris=async(ad,sifre)=>{ad=ad.trim();al(await ist('/auth/v1/token?grant_type=password',{email:adres(ad),password:sifre}),ad)};
 let eski=0;try{eski=localStorage.getItem(YER+'-var')}catch(e){}
 return{rpc,fn:(f,g)=>rpc(f,g,0,'/functions/v1/'),giris,eski,get _o(){return o},get id(){return o?.id},get ad(){return o?.ad},
  uye:async(ad,sifre)=>{await ist('/functions/v1/uye',{ad:ad.trim(),sifre});await giris(ad,sifre)},
  cik:async()=>{const a=o?.a;yaz(null);if(a)try{await ist('/auth/v1/logout?scope=local',{},a)}catch(e){}},
  sil:async()=>{await rpc('hesap_sil');yaz(null)}}})();
const HATA={ag:'Sunucuya ulaşılamadı. İnternetini kontrol et.',ad:'Ad 3 ile 14 harf arası olmalı. Harf, rakam, tire ve alt çizgi kullanabilirsin.',sifre:'Şifre en az 8 karakter olmalı.',ad_dolu:'Bu ad alınmış, başka bir ad dene.',cok_deneme:'Çok fazla deneme oldu. Bir saat sonra tekrar dene.',invalid_credentials:'Ad ya da şifre yanlış.',over_request_rate_limit:'Çok hızlı denedin. Biraz bekle.',giris:'Oturumun kapandı, tekrar gir.',rakip_korumada:'Bu mahalle artık korumada, başkasını bul.',rakip_mesgul:'Bu mahalleyi şu an başkası basıyor.',yeni_basildi:'Bu mahalleyi yeni bastın.',surum_eski:'Oyun güncellendi. Sayfayı bir kere yenile.',rakip_yok:'Bu mahalle artık yok.',rakip_uygun_degil:'Bu mahalle artık seviyene uygun değil.'},hataY=e=>HATA[e.kod]||'Sunucuda bir sorun var, biraz sonra dene.';
