// Baskın: başlat ve bitir. Sonucu oyun söylemez; sunucu hamleleri aynı motorda yeniden oynatır.
// SAVAS satırı yayında belirli bir sürüme sabitlenir
import * as M from './savas.js';
const U = Deno.env.get('SUPABASE_URL')!, K = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const yanit = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
class Hata extends Error { kod: string; s: number; constructor(kod: string, s = 400) { super(kod); this.kod = kod; this.s = s; } }
async function rpc(f: string, g: unknown) {
  const r = await fetch(U + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify(g) });
  const t = await r.text(), v = t ? JSON.parse(t) : null;
  if (r.ok) return v;
  if (v?.code == 'P0001') throw new Hata(v.message);
  console.error(f, r.status, t.slice(0, 300)); throw new Hata('sunucu', 500);
}
// deno-lint-ignore no-explicit-any
const koyAl = (sav: any) => { try { const koy = M.villageCode({ ...sav, name: 'x', para: 0 }); return M.readVillage(koy) ? koy : null; } catch { return null; } };
const UID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

Deno.serve(async (r: Request) => {
  if (r.method == 'OPTIONS') return new Response('ok', { headers: H });
  try {
    if (r.method != 'POST') throw new Hata('yontem', 405);
    const kim = await fetch(U + '/auth/v1/user', { headers: { apikey: K, Authorization: r.headers.get('authorization') ?? '' } });
    if (!kim.ok) { await kim.body?.cancel(); throw new Hata('giris', 401); }
    const id = (await kim.json()).id, t = await r.text();
    if (t.length > 60000) throw new Hata('bozuk');
    // deno-lint-ignore no-explicit-any
    let g: any; try { g = JSON.parse(t); } catch { throw new Hata('bozuk'); }
    if (g?.v !== M.SURUM && g?.is != 'bitir') throw new Hata('surum_eski');
    if (g.is == 'basla') {
      if (!UID.test(g.savunan)) throw new Hata('rakip_yok');
      const b = await rpc('baskin_ac', { p_kim: id, p_savunan: g.savunan });
      const koy = koyAl(b.sav), ordu = koy && M.orduAl(b.ordu);
      if (!koy || !ordu) { await rpc('baskin_iptal', { p_id: b.id, p_bozuk: koy ? id : g.savunan }); throw new Hata(koy ? 'rakip_uygun_degil' : 'rakip_yok'); }
      return yanit({ id: b.id, tohum: b.tohum, banka: b.banka, ad: b.ad, koy, ordu });
    }
    if (g.is == 'bitir') {
      if (!UID.test(g.id)) throw new Hata('baskin_yok');
      const b = await rpc('baskin_al', { p_kim: id, p_id: g.id });
      if (b.zaten) return yanit(b);
      // Hamleler sırada olmalı; savaş gerçekte geçen süreden (en çok 2x hız) uzun olamaz
      let son = 0; const L = [];
      for (const e of Array.isArray(g.k) ? g.k.slice(0, 1200) : []) { if (!Array.isArray(e) || !Number.isInteger(e[0]) || e[0] < son) break; son = e[0]; L.push(e); }
      const n = Math.min(Number.isInteger(g.n) ? g.n : 0, Math.floor((b.gecen + 2) * 2 / M.ADIM)), t0 = performance.now();
      const s = g.v === M.SURUM ? M.oynat(M.orduAl(b.ordu), M.readVillage(koyAl(b.sav)), b.tohum, L, n) : { y: 0, z: 0, b: false, red: 0 }, ms = Math.round(performance.now() - t0);
      const iddia = `${Number(g.y) | 0}/${Number(g.z) | 0}/${g.b ? 1 : 0}`;
      if (iddia != `${s.y}/${s.z}/${s.b ? 1 : 0}`) console.warn('fark', g.id, 'oyun', iddia, 'sunucu', `${s.y}/${s.z}/${s.b ? 1 : 0}`, 'red', s.red);
      return yanit(await rpc('baskin_kapat', { p_kim: id, p_id: g.id, p_yildiz: s.y, p_yuzde: s.z, p_banka_dustu: s.b, p_iddia: iddia, p_ms: ms }));
    }
    throw new Hata('bozuk');
  } catch (e) {
    if (e instanceof Hata) return yanit({ hata: e.kod }, e.s);
    console.error(e); return yanit({ hata: 'sunucu' }, 500);
  }
});
