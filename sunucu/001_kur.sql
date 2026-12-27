-- Mahallenin Yemini: hesap, kayıt, gerçek rakip, baskın sonucu
-- Oyuncu tablolara doğrudan yazamaz; her değişiklik aşağıdaki fonksiyonlardan geçer.
create table public.oyuncu(
  id uuid primary key references auth.users(id) on delete cascade,
  ad text not null check(char_length(ad) between 2 and 14),
  hq int not null default 1 check(hq between 1 and 25),
  kupa int not null default 0 check(kupa>=0),
  koy text check(char_length(koy)<=20000),
  banka bigint not null default 0 check(banka between 0 and 1000000000000),
  kalkan timestamptz not null default now()+interval '1 day',
  son timestamptz not null default now());
create index oyuncu_arama on public.oyuncu(hq,kalkan);
create index oyuncu_kupa on public.oyuncu(kupa desc);
create table public.kayit(
  id uuid primary key references public.oyuncu(id) on delete cascade,
  durum jsonb not null,surum int not null default 1,degisti timestamptz not null default now());
create table public.baskin(
  id uuid primary key default gen_random_uuid(),
  saldiran uuid references public.oyuncu(id) on delete set null,
  savunan uuid references public.oyuncu(id) on delete set null,
  saldiran_ad text not null,savunan_ad text not null,
  bitti boolean not null default false,
  banka bigint not null,yildiz int not null default 0,yuzde int not null default 0,banka_dustu boolean not null default false,
  alinan bigint not null default 0,kupa_sal int not null default 0,kupa_sav int not null default 0,
  basladi timestamptz not null default now(),bitis timestamptz,
  sal_islendi boolean not null default false,sav_islendi boolean not null default false);
create unique index baskin_tek_savunan on public.baskin(savunan) where not bitti;
create unique index baskin_tek_saldiran on public.baskin(saldiran) where not bitti;
create index baskin_sal on public.baskin(saldiran,basladi desc);
create index baskin_sav on public.baskin(savunan,basladi desc);

alter table public.oyuncu enable row level security;
alter table public.kayit enable row level security;
alter table public.baskin enable row level security;
revoke all on public.oyuncu,public.kayit,public.baskin from anon,authenticated;
grant select on public.oyuncu,public.kayit,public.baskin to authenticated;
create policy kendi on public.oyuncu for select to authenticated using(id=(select auth.uid()));
create policy kendi on public.kayit for select to authenticated using(id=(select auth.uid()));
create policy kendi on public.baskin for select to authenticated using((select auth.uid()) in(saldiran,savunan));

-- Süresi dolan baskın: saldıran çıkıp gitmiş sayılır, yenilgi yazılır
create function public.baskin_supur(kim uuid) returns void language sql security definer set search_path='' as $$
  with b as(update public.baskin set bitti=true,bitis=now(),kupa_sal=-12,sal_islendi=true,sav_islendi=true
   where not bitti and basladi<now()-interval '6 minutes' and kim in(saldiran,savunan) returning saldiran)
  update public.oyuncu set kupa=greatest(0,kupa-12) where id in(select saldiran from b) $$;

-- Oyuncunun henüz kendi kaydına işlemediği baskınlar
create function public.bekleyen(kim uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',b.id,'savunma',b.savunan=kim,'rakip',case when b.savunan=kim then b.saldiran_ad else b.savunan_ad end,
   'yildiz',b.yildiz,'yuzde',b.yuzde,'banka_dustu',b.banka_dustu,'para',case when b.savunan=kim then -b.alinan else b.alinan end,
   'kupa',case when b.savunan=kim then b.kupa_sav else b.kupa_sal end,'zaman',b.bitis) order by b.bitis),'[]'::jsonb)
  from public.baskin b where b.bitti and((b.savunan=kim and not b.sav_islendi)or(b.saldiran=kim and not b.sal_islendi)) $$;

create function public.yukle() returns jsonb language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();r jsonb;
begin
  if k is null then raise exception 'giris_gerek';end if;
  perform public.baskin_supur(k);
  select jsonb_build_object('durum',y.durum,'surum',y.surum,'kupa',o.kupa,'kalkan',o.kalkan,'baskinlar',public.bekleyen(k)) into r
   from public.oyuncu o join public.kayit y using(id) where o.id=k;
  return r;
end $$;

-- Kayıt. İşlenmemiş baskın varsa kaydetmez, listeyi döner: oyun önce onları hesabına işler.
create function public.kaydet(p_durum jsonb,p_surum int,p_hq int,p_koy text,p_banka bigint,p_islenen uuid[] default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();s int;b jsonb;v_ad text;
begin
  if k is null then raise exception 'giris_gerek';end if;
  if jsonb_typeof(p_durum)<>'object' or pg_column_size(p_durum)>200000 then raise exception 'kayit_bozuk';end if;
  -- Ad üyelikte verilir, oyuncu sonradan başkasının adına giremez
  select raw_app_meta_data->>'ad' into v_ad from auth.users where id=k;if v_ad is null then raise exception 'ad_yok';end if;
  perform 1 from public.oyuncu where id=k for update;
  if not found then insert into public.oyuncu(id,ad,hq) values(k,v_ad,p_hq) on conflict do nothing;perform 1 from public.oyuncu where id=k for update;end if;
  select surum into s from public.kayit where id=k;
  if s is not null and s<>p_surum then return jsonb_build_object('ok',false,'neden','eski_surum','surum',s);end if;
  select coalesce(jsonb_agg(e),'[]') into b from jsonb_array_elements(public.bekleyen(k)) e where not((e->>'id')::uuid=any(coalesce(p_islenen,'{}')));
  if b<>'[]'::jsonb then return jsonb_build_object('ok',false,'neden','baskin_var','baskinlar',b);end if;
  update public.baskin set sav_islendi=true where savunan=k and bitti and id=any(p_islenen);
  update public.baskin set sal_islendi=true where saldiran=k and bitti and id=any(p_islenen);
  update public.oyuncu set hq=p_hq,koy=p_koy,banka=p_banka,son=now() where id=k;
  insert into public.kayit(id,durum) values(k,p_durum) on conflict(id) do update set durum=excluded.durum,surum=public.kayit.surum+1,degisti=now() returning surum into s;
  return jsonb_build_object('ok',true,'surum',s,'kupa',(select kupa from public.oyuncu where id=k));
end $$;

-- Gücüne yakın, korumasız, son 12 saatte basmadığın bir oyuncu
create function public.rakip_bul(p_gec uuid default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();h int;r jsonb;d int;
begin
  if k is null then raise exception 'giris_gerek';end if;
  select hq into h from public.oyuncu where id=k;if h is null then raise exception 'once_kaydet';end if;
  foreach d in array array[1,3,6] loop
    select jsonb_build_object('id',o.id,'ad',o.ad,'hq',o.hq,'kupa',o.kupa,'koy',o.koy,'banka',o.banka) into r from public.oyuncu o
     where o.id<>k and o.id is distinct from p_gec and o.koy is not null and o.hq between h-d and h+d and o.kalkan<now()
      and not exists(select 1 from public.baskin b where b.savunan=o.id and((not b.bitti and b.basladi>now()-interval '6 minutes')or(b.saldiran=k and b.basladi>now()-interval '12 hours')))
     order by random() limit 1;
    if r is not null then return r;end if;
  end loop;
  return null;
end $$;

create function public.baskin_basla(p_savunan uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();o public.oyuncu;ben public.oyuncu;i uuid;
begin
  if k is null then raise exception 'giris_gerek';end if;
  if k=p_savunan then raise exception 'kendini_basamazsin';end if;
  perform public.baskin_supur(k);perform public.baskin_supur(p_savunan);
  select * into ben from public.oyuncu where id=k;if ben.id is null then raise exception 'once_kaydet';end if;
  select * into o from public.oyuncu where id=p_savunan for update;
  if o.id is null or o.koy is null then raise exception 'rakip_yok';end if;
  if o.kalkan>now() then raise exception 'rakip_korumada';end if;
  if abs(o.hq-ben.hq)>6 then raise exception 'rakip_uygun_degil';end if;
  if exists(select 1 from public.baskin where saldiran=k and savunan=p_savunan and basladi>now()-interval '12 hours') then raise exception 'yeni_basildi';end if;
  insert into public.baskin(saldiran,savunan,saldiran_ad,savunan_ad,banka) values(k,o.id,ben.ad,o.ad,o.banka) returning id into i;
  update public.oyuncu set kalkan=least(kalkan,now()) where id=k;
  return jsonb_build_object('id',i,'koy',o.koy,'banka',o.banka,'ad',o.ad);
exception when unique_violation then raise exception 'rakip_mesgul';
end $$;

create function public.baskin_bitir(p_id uuid,p_yildiz int,p_yuzde int,p_banka_dustu boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare k uuid:=auth.uid();b public.baskin;a bigint:=0;ks int;kv int;x int;y int;
begin
  if k is null then raise exception 'giris_gerek';end if;
  select * into b from public.baskin where id=p_id and saldiran=k for update;
  if b.id is null then raise exception 'baskin_yok';end if;
  if b.bitti then return jsonb_build_object('para',b.alinan,'kupa',b.kupa_sal,'zaten',true);end if;
  if b.basladi<now()-interval '6 minutes' then raise exception 'sure_doldu';end if;
  if p_yildiz not between 0 and 3 or p_yuzde not between 0 and 100 or p_yildiz is null or p_yuzde is null or(p_yildiz=3 and p_yuzde<100)or(p_yildiz>0 and p_yuzde<1) then raise exception 'sonuc_bozuk';end if;
  if (p_yildiz>0 or p_banka_dustu) and b.basladi>now()-interval '8 seconds' then raise exception 'sonuc_bozuk';end if;
  perform 1 from public.oyuncu where id in(k,b.savunan) order by id for update;
  select kupa into x from public.oyuncu where id=k;select kupa into y from public.oyuncu where id=b.savunan;
  if coalesce(p_banka_dustu,false) and b.savunan is not null then select floor(least(banka,b.banka)*.25)::bigint into a from public.oyuncu where id=b.savunan;end if;
  if p_yildiz>0 then ks:=20+p_yildiz*4;kv:=-least(12,coalesce(y,0));else ks:=-least(12,x);kv:=8;end if;
  update public.oyuncu set kupa=kupa+ks where id=k;
  update public.oyuncu set kupa=kupa+kv,banka=banka-a,kalkan=case when p_yildiz>0 or a>0 then now()+interval '8 hours' else kalkan end where id=b.savunan;
  update public.baskin set bitti=true,bitis=now(),yildiz=p_yildiz,yuzde=p_yuzde,banka_dustu=coalesce(p_banka_dustu,false),alinan=a,kupa_sal=ks,kupa_sav=kv where id=p_id;
  return jsonb_build_object('para',a,'kupa',ks);
end $$;

create function public.siralama() returns table(sira bigint,ad text,hq int,kupa int,ben boolean) language sql stable security definer set search_path='' as $$
  select row_number() over(order by o.kupa desc,o.hq desc,o.id),o.ad,o.hq,o.kupa,o.id=auth.uid() from public.oyuncu o where auth.uid() is not null order by 1 limit 100 $$;

create function public.hesap_sil() returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null then raise exception 'giris_gerek';end if;delete from auth.users where id=auth.uid();end $$;

-- Üyelik denemesi sınırı: aynı adresten saatte 20. Yalnız sunucu fonksiyonu çağırır.
create table public.uyelik_deneme(iz text not null,zaman timestamptz not null default now());
create index uyelik_iz on public.uyelik_deneme(iz,zaman);
alter table public.uyelik_deneme enable row level security;
revoke all on public.uyelik_deneme from anon,authenticated;
create function public.uyelik_izni(p_iz text) returns boolean language plpgsql security definer set search_path='' as $$
declare n int;begin
  perform pg_advisory_xact_lock(hashtext(p_iz));
  delete from public.uyelik_deneme where zaman<now()-interval '1 day';
  select count(*) into n from public.uyelik_deneme where iz=p_iz and zaman>now()-interval '1 hour';
  if n>=20 then return false;end if;insert into public.uyelik_deneme(iz) values(p_iz);return true;end $$;

revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function public.yukle(),public.kaydet(jsonb,int,int,text,bigint,uuid[]),public.rakip_bul(uuid),public.baskin_basla(uuid),public.baskin_bitir(uuid,int,int,boolean),public.siralama(),public.hesap_sil() to authenticated;
grant execute on function public.uyelik_izni(text) to service_role;
