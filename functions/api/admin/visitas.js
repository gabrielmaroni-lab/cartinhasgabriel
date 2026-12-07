import { J, need } from "../../_lib/core.js";
import { getDB, diaHoje } from "../../_lib/db.js";
// Resumo das visitas para o painel. Tudo agregado; nada identifica quem visitou.
export async function onRequestGet({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const db = await getDB(env); if (!db) return J({ semBanco: true });
  const dias = Math.max(1, Math.min(180, Number(new URL(request.url).searchParams.get("dias")) || 7));
  const de = diaHoje(Date.now() - (dias - 1) * 86400e3);
  // limpeza: guarda 180 dias de eventos e 3 dias de controle de limite
  await db.batch([db.prepare("DELETE FROM ev WHERE dia < ?1").bind(diaHoje(Date.now() - 180 * 86400e3)), db.prepare("DELETE FROM lim WHERE substr(k, instr(k, ':') + 1, 10) < ?1").bind(diaHoje(Date.now() - 3 * 86400e3))]);
  const q = (sql, ...a) => db.prepare(sql).bind(de, ...a);
  const [tot, porDia, origens, aparelhos, cartas, buscas, funil] = await db.batch([
    q("SELECT COUNT(DISTINCT vid) visitantes, COUNT(DISTINCT sid) visitas, SUM(t='view') paginas FROM ev WHERE dia >= ?1"),
    q("SELECT dia, COUNT(DISTINCT vid) visitantes, COUNT(DISTINCT sid) visitas, SUM(t='card') cartas, SUM(t='order') pedidos FROM ev WHERE dia >= ?1 GROUP BY dia ORDER BY dia"),
    q("SELECT src, COUNT(DISTINCT sid) visitas, COUNT(DISTINCT CASE WHEN t='order' THEN sid END) compraram FROM ev WHERE dia >= ?1 GROUP BY src ORDER BY visitas DESC LIMIT 15"),
    q("SELECT dev, COUNT(DISTINCT vid) visitantes FROM ev WHERE dia >= ?1 GROUP BY dev"),
    q("SELECT card, SUM(t='card') vistas, COUNT(DISTINCT CASE WHEN t='card' THEN vid END) pessoas, SUM(t='cart') carrinho, SUM(t='order') pedidos FROM ev WHERE dia >= ?1 AND card IS NOT NULL GROUP BY card ORDER BY vistas DESC, carrinho DESC LIMIT 60"),
    q("SELECT q, COUNT(*) vezes, MIN(n) menor FROM ev WHERE dia >= ?1 AND t='search' AND q <> '' GROUP BY q ORDER BY vezes DESC LIMIT 60"),
    q("SELECT COUNT(DISTINCT vid) entraram, COUNT(DISTINCT CASE WHEN t='card' THEN vid END) abriram, COUNT(DISTINCT CASE WHEN t='cart' THEN vid END) carrinho, COUNT(DISTINCT CASE WHEN t='order' THEN vid END) compraram FROM ev WHERE dia >= ?1")
  ]);
  return J({ dias, de, ate: diaHoje(), total: tot.results[0], porDia: porDia.results, origens: origens.results, aparelhos: aparelhos.results, cartas: cartas.results, buscas: buscas.results, funil: funil.results[0] });
}
