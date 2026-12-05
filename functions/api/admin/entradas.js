import { J, need, loadItems, saveItems, kvJson } from "../../_lib/core.js";
// Registro de entrada de estoque com custo (KV "entradas").
// Cada lançamento soma a quantidade ao produto (a menos que "semEstoque") e recalcula o custo médio do produto (campo cu),
// que é a média ponderada de todos os lançamentos daquele produto. O custo nunca vai para a vitrine pública.
const r2 = v => Math.round(Number(v) * 100) / 100;
function custoMedio(L, id) {
  let q = 0, t = 0;
  for (const e of L) if (String(e.id) === String(id)) { q += e.q; t += e.q * e.custo }
  return q > 0 ? r2(t / q) : null;
}
export async function onRequestGet({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  return J({ entradas: await kvJson(env, "entradas", []) });
}
export async function onRequestPost({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  let b = {}; try { b = await request.json() } catch (e) { return J({ erro: "Dados inválidos." }, 400) }
  const q = Number(b.q), custo = r2(b.custo);
  if (!Number.isInteger(q) || q < 1 || q > 100000) return J({ erro: "Quantidade inválida." }, 400);
  if (!(custo >= 0)) return J({ erro: "Custo inválido." }, 400);
  const items = await loadItems(env, request); const it = items.find(i => String(i.id) === String(b.id));
  if (!it) return J({ erro: "Produto não encontrado." }, 404);
  const L = await kvJson(env, "entradas", []);
  const data = /^\d{4}-\d{2}-\d{2}$/.test(b.data || "") ? b.data : new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
  const e = {
    eid: "E" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), em: new Date().toISOString(), data,
    id: it.id, n: it.n, num: it.num || "", l: it.l || "", v: it.v || "", q, custo, preco: it.p,
    origem: String(b.origem || "").trim().slice(0, 120), obs: String(b.obs || "").trim().slice(0, 300),
    semEstoque: !!b.semEstoque, por: s.nome || s.usuario
  };
  L.unshift(e);
  if (!e.semEstoque) it.q = (it.q || 0) + q;
  const p = b.preco === "" || b.preco == null ? null : r2(b.preco);
  if (p != null && p >= 0) { it.p = p; e.preco = p; if (it.o && it.o <= p) delete it.o }
  it.cu = custoMedio(L, it.id);
  await env.ESTOQUE.put("entradas", JSON.stringify(L.slice(0, 5000)));
  await saveItems(env, items);
  return J({ ok: true, entrada: e, item: { id: it.id, q: it.q, p: it.p, o: it.o || 0, cu: it.cu } });
}
export async function onRequestDelete({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const eid = new URL(request.url).searchParams.get("eid");
  const L = await kvJson(env, "entradas", []); const k = L.findIndex(x => x.eid === eid);
  if (k < 0) return J({ erro: "Lançamento não encontrado." }, 404);
  const [e] = L.splice(k, 1);
  const items = await loadItems(env, request); const it = items.find(i => String(i.id) === String(e.id));
  if (it) {
    if (!e.semEstoque) it.q = Math.max(0, (it.q || 0) - e.q);
    const cu = custoMedio(L, it.id); if (cu == null) delete it.cu; else it.cu = cu;
  }
  await env.ESTOQUE.put("entradas", JSON.stringify(L));
  if (it) await saveItems(env, items);
  return J({ ok: true, item: it ? { id: it.id, q: it.q, cu: it.cu ?? null } : null });
}
