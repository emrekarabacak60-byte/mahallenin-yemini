// Takma ad + şifre ile üyelik. E-posta istenmez; ad, Supabase'in istediği adres biçimine çevrilir.
const U = Deno.env.get('SUPABASE_URL')!, K = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const yanit = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
const api = (yol: string, govde: unknown) => fetch(U + yol, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify(govde) });
// Oyundaki adrese() ile birebir aynı olmalı
const adres = (ad: string) => 'u' + [...new TextEncoder().encode(ad.normalize('NFC').replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase())].map((b) => b.toString(16).padStart(2, '0')).join('') + '@oyuncu.mahalleninyemini.invalid';

Deno.serve(async (r: Request) => {
  if (r.method == 'OPTIONS') return new Response('ok', { headers: H });
  if (r.method != 'POST') return yanit({ hata: 'yontem' }, 405);
  let g: { ad?: unknown; sifre?: unknown };
  try { g = await r.json(); } catch { return yanit({ hata: 'bozuk' }, 400); }
  const ad = String(g?.ad ?? '').normalize('NFC').trim(), sifre = String(g?.sifre ?? '');
  if (!/^[\p{L}\p{N}_-]{3,14}$/u.test(ad)) return yanit({ hata: 'ad' }, 400);
  if (sifre.length < 8 || new TextEncoder().encode(sifre).length > 72) return yanit({ hata: 'sifre' }, 400);
  // Adres saklanmaz, yalnız geri çevrilemeyen izi bir gün tutulur
  const ip = (r.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'yok';
  const iz = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(K.slice(-24) + ip)))].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
  const izin = await api('/rest/v1/rpc/uyelik_izni', { p_iz: iz });
  if (!izin.ok) { console.error('izin', izin.status, await izin.text()); return yanit({ hata: 'sunucu' }, 500); }
  if (await izin.json() !== true) return yanit({ hata: 'cok_deneme' }, 429);
  const c = await api('/auth/v1/admin/users', { email: adres(ad), password: sifre, email_confirm: true, app_metadata: { ad } });
  if (c.ok) return yanit({ ok: true });
  const h = await c.json().catch(() => ({}));
  if (h.error_code == 'email_exists' || c.status == 422 && /already/i.test(h.msg ?? '')) return yanit({ hata: 'ad_dolu' }, 409);
  if (h.error_code == 'weak_password') return yanit({ hata: 'sifre' }, 400);
  console.error('uye', c.status, h.error_code, h.msg);
  return yanit({ hata: 'sunucu' }, 500);
});
