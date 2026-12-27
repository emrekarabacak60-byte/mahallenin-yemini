-- Hile koruması: savaşı sunucu oynatır, orduyu ve rakip mahalleyi kayıttan alır
alter table public.oyuncu add column katildi timestamptz not null default now();
update public.oyuncu o set katildi=u.created_at from auth.users u where u.id=o.id;
-- ordu, sav: baskın başladığı andaki iki kayıt. iddia: oyunun gördüğü sonuç (yalnız karşılaştırma için), sure_ms: sunucunun hesap süresi
alter table public.baskin add column tohum int not null default 0,add column ordu jsonb,add column sav jsonb,add column iddia text,add column sure_ms int;
-- Oyun tabloları doğrudan okumuyor; baskın satırında rakibin kaydı da durduğu için okuma kapatıldı
revoke select on public.oyuncu,public.kayit,public.baskin from authenticated;

-- Hesabın yaşına göre inanılır en yüksek karargâh (saat). En hızlı dürüst oyuncunun yaklaşık üç katı hız
create function public.en_cok_hq(yas interval) returns int language sql immutable set search_path='' as $$
  select 7+count(*)::int from unnest(array[1.1,1.4,1.7,2.2,2.8,3.5,4.3,5.8,10,13,21,31,40,50,58,66,73,80]) s where s<=extract(epoch from yas)/3600 $$;

-- Kayıttan karargâh seviyesi ve bankadaki para: telefonun ayrıca söylediği sayıya bakılmaz
create function public.seviye(d jsonb,t text) returns int language sql immutable set search_path='' as $$
  select coalesce(max((b->>'l')::numeric)::int,0) from jsonb_array_elements(case when jsonb_typeof(d->'b')='array' then d->'b' else '[]' end) b
   where b->>'t'=t and jsonb_typeof(b->'l')='number' and (b->>'l')::numeric between 0 and 25 $$;

create or replace function public.kaydet(p_durum jsonb,p_surum int,p_hq int,p_koy text,p_banka bigint,p_islenen uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();s int;b jsonb;v_ad text;v_hq int;v_banka bigint:=0;
begin
  if k is null then raise exception 'giris_gerek';end if;
  if jsonb_typeof(p_durum)<>'object' or pg_column_size(p_durum)>200000 then raise exception 'kayit_bozuk';end if;
  v_hq:=public.seviye(p_durum,'karargah');if v_hq<1 then raise exception 'kayit_bozuk';end if;
  if public.seviye(p_durum,'banka')>0 and jsonb_typeof(p_durum->'para')='number' then v_banka:=floor(least(1000000000000,greatest(0,(p_durum->>'para')::numeric)))::bigint;end if;
  -- Ad üyelikte verilir, oyuncu sonradan başkasının adına giremez
  select raw_app_meta_data->>'ad' into v_ad from auth.users where id=k;if v_ad is null then raise exception 'ad_yok';end if;
  perform 1 from public.oyuncu where id=k for update;
  if not found then insert into public.oyuncu(id,ad,hq,katildi) select k,v_ad,v_hq,created_at from auth.users where id=k on conflict do nothing;perform 1 from public.oyuncu where id=k for update;end if;
  select surum into s from public.kayit where id=k;
  if s is not null and s<>p_surum then return jsonb_build_object('ok',false,'neden','eski_surum','surum',s);end if;
  select coalesce(jsonb_agg(e),'[]') into b from jsonb_array_elements(public.bekleyen(k)) e where not((e->>'id')::uuid=any(coalesce(p_islenen,'{}')));
  if b<>'[]'::jsonb then return jsonb_build_object('ok',false,'neden','baskin_var','baskinlar',b);end if;
  update public.baskin set sav_islendi=true where savunan=k and bitti and id=any(p_islenen);
  update public.baskin set sal_islendi=true where saldiran=k and bitti and id=any(p_islenen);
  update public.oyuncu set hq=v_hq,koy=p_koy,banka=v_banka,son=now() where id=k;
  insert into public.kayit(id,durum) values(k,p_durum) on conflict(id) do update set durum=excluded.durum,surum=public.kayit.surum+1,degisti=now() returning surum into s;
  return jsonb_build_object('ok',true,'surum',s,'kupa',(select kupa from public.oyuncu where id=k));
end $$;

create or replace function public.rakip_bul(p_gec uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();ben public.oyuncu;r jsonb;d int;
begin
  if k is null then raise exception 'giris_gerek';end if;
  select * into ben from public.oyuncu where id=k;if ben.id is null then raise exception 'once_kaydet';end if;
  if ben.hq>public.en_cok_hq(now()-ben.katildi) then return null;end if;
  foreach d in array array[1,3,6] loop
    select jsonb_build_object('id',o.id,'ad',o.ad,'hq',o.hq,'kupa',o.kupa,'koy',o.koy,'banka',o.banka) into r from public.oyuncu o
     where o.id<>k and o.id is distinct from p_gec and o.koy is not null and o.hq between ben.hq-d and ben.hq+d and o.kalkan<now() and o.hq<=public.en_cok_hq(now()-o.katildi)
      and not exists(select 1 from public.baskin b where b.savunan=o.id and((not b.bitti and b.basladi>now()-interval '6 minutes')or(b.saldiran=k and b.basladi>now()-interval '12 hours')))
     order by random() limit 1;
    if r is not null then return r;end if;
  end loop;
  return null;
end $$;

create or replace function public.siralama() returns table(sira bigint,ad text,hq int,kupa int,ben boolean) language sql stable security definer set search_path='' as $$
  select row_number() over(order by o.kupa desc,o.hq desc,o.id),o.ad,o.hq,o.kupa,o.id=auth.uid() from public.oyuncu o where auth.uid() is not null and o.hq<=public.en_cok_hq(now()-o.katildi) order by 1 limit 100 $$;

-- Aşağıdakileri yalnız baskin fonksiyonu çağırır; p_kim girişi doğrulanmış oyuncudur
drop function public.baskin_basla(uuid);drop function public.baskin_bitir(uuid,int,int,boolean);
create function public.baskin_ac(p_kim uuid,p_savunan uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare o public.oyuncu;ben public.oyuncu;b public.baskin;
begin
  if p_kim=p_savunan then raise exception 'kendini_basamazsin';end if;
  perform public.baskin_supur(p_kim);perform public.baskin_supur(p_savunan);
  select * into ben from public.oyuncu where id=p_kim;if ben.id is null then raise exception 'once_kaydet';end if;
  select * into o from public.oyuncu where id=p_savunan for update;
  if o.id is null or o.koy is null then raise exception 'rakip_yok';end if;
  if o.kalkan>now() then raise exception 'rakip_korumada';end if;
  if abs(o.hq-ben.hq)>6 or ben.hq>public.en_cok_hq(now()-ben.katildi) then raise exception 'rakip_uygun_degil';end if;
  if exists(select 1 from public.baskin where saldiran=p_kim and savunan=p_savunan and basladi>now()-interval '12 hours') then raise exception 'yeni_basildi';end if;
  insert into public.baskin(saldiran,savunan,saldiran_ad,savunan_ad,banka,tohum,ordu,sav)
   select p_kim,o.id,ben.ad,o.ad,o.banka,floor(random()*2000000000)::int,
    (select jsonb_object_agg(e.key,e.value) from public.kayit y,jsonb_each(y.durum) e where y.id=p_kim and e.key in('hero','stage','guc','el','b','up','army','bag')),
    (select jsonb_object_agg(e.key,e.value) from public.kayit y,jsonb_each(y.durum) e where y.id=o.id and e.key in('hero','stage','n','wl','b','w','tr','up','army'))
   returning * into b;
  update public.oyuncu set kalkan=least(kalkan,now()) where id=p_kim;
  return jsonb_build_object('id',b.id,'tohum',b.tohum,'banka',b.banka,'ad',b.savunan_ad,'ordu',b.ordu,'sav',b.sav);
exception when unique_violation then raise exception 'rakip_mesgul';
end $$;

-- Kayıtlardan biri kurallara uymuyorsa baskın hiç olmamış sayılır. Bozuk mahalle yeniden kaydedilene kadar eşleşmez
create function public.baskin_iptal(p_id uuid,p_bozuk uuid) returns void language plpgsql security definer set search_path='' as $$
begin delete from public.baskin where id=p_id and not bitti;update public.oyuncu set koy=null where id=p_bozuk;end $$;

create function public.baskin_al(p_kim uuid,p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.baskin;
begin
  select * into b from public.baskin where id=p_id and saldiran=p_kim;
  if b.id is null then raise exception 'baskin_yok';end if;
  if b.bitti then return jsonb_build_object('para',b.alinan,'kupa',b.kupa_sal,'y',b.yildiz,'z',b.yuzde,'b',b.banka_dustu,'zaten',true);end if;
  if b.basladi<now()-interval '6 minutes' then raise exception 'sure_doldu';end if;
  return jsonb_build_object('ordu',b.ordu,'sav',b.sav,'tohum',b.tohum,'gecen',extract(epoch from now()-b.basladi));
end $$;

create function public.baskin_kapat(p_kim uuid,p_id uuid,p_yildiz int,p_yuzde int,p_banka_dustu boolean,p_iddia text,p_ms int) returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.baskin;a bigint:=0;ks int;kv int;x int;y int;
begin
  select * into b from public.baskin where id=p_id and saldiran=p_kim for update;
  if b.id is null then raise exception 'baskin_yok';end if;
  if b.bitti then return jsonb_build_object('para',b.alinan,'kupa',b.kupa_sal,'y',b.yildiz,'z',b.yuzde,'b',b.banka_dustu,'zaten',true);end if;
  perform 1 from public.oyuncu where id in(p_kim,b.savunan) order by id for update;
  select kupa into x from public.oyuncu where id=p_kim;select kupa into y from public.oyuncu where id=b.savunan;
  if p_banka_dustu and b.savunan is not null then select floor(least(banka,b.banka)*.25)::bigint into a from public.oyuncu where id=b.savunan;end if;
  if p_yildiz>0 then ks:=20+p_yildiz*4;kv:=-least(12,coalesce(y,0));else ks:=-least(12,x);kv:=8;end if;
  update public.oyuncu set kupa=kupa+ks where id=p_kim;
  update public.oyuncu set kupa=kupa+kv,banka=banka-a,kalkan=case when p_yildiz>0 or a>0 then now()+interval '8 hours' else kalkan end where id=b.savunan;
  update public.baskin set bitti=true,bitis=now(),yildiz=p_yildiz,yuzde=p_yuzde,banka_dustu=p_banka_dustu,alinan=a,kupa_sal=ks,kupa_sav=kv,iddia=left(p_iddia,40),sure_ms=p_ms,ordu=null,sav=null where id=p_id;
  return jsonb_build_object('para',a,'kupa',ks,'y',p_yildiz,'z',p_yuzde,'b',p_banka_dustu);
end $$;

revoke execute on function public.en_cok_hq(interval),public.seviye(jsonb,text),public.baskin_ac(uuid,uuid),public.baskin_iptal(uuid,uuid),public.baskin_al(uuid,uuid),public.baskin_kapat(uuid,uuid,int,int,boolean,text,int) from public,anon,authenticated;
grant execute on function public.baskin_ac(uuid,uuid),public.baskin_iptal(uuid,uuid),public.baskin_al(uuid,uuid),public.baskin_kapat(uuid,uuid,int,int,boolean,text,int) to service_role;
