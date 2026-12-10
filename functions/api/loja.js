import { J, loadItems, readCfg, reservas, comReservas, getSession } from "../_lib/core.js";
import { loadPub } from "../_lib/seo.js";
export async function onRequestGet({ env, request }) {
  const cfg = await readCfg(env);
  // O painel (?todos=1, logado) recebe o estoque cheio; a vitrine desconta as cartas reservadas em pedidos aguardando pagamento.
  const todos = new URL(request.url).searchParams.get("todos") === "1" && await getSession(request, env);
  // vitrine: lista leve, com as fotos como endereços (carrega muito mais rápido); painel: lista completa para editar
  let items = todos ? await loadItems(env, request) : await loadPub(env, request);
  if (env.ESTOQUE && !todos) items = comReservas(items, await reservas(env, cfg.reservaHoras));
  // custo (cu) é só para o painel: nunca vai para a vitrine pública
  if (!todos) items = items.map(i => { if (i.cu === undefined) return i; const { cu, ...r } = i; return r });
  const pub = { ...cfg }; delete pub.cupons;
  const K = cfg.cadastro || {};
  pub.cadastro = K.ativo ? { ativo: true, cupom: !!K.cupom, pct: K.pct, minimo: K.minimo, validadeDias: K.validadeDias, segundos: K.segundos, titulo: K.titulo, texto: K.texto } : { ativo: false };
  pub.temCupom = (cfg.cupons || []).some(c => c.ativo !== false) || !!(K.ativo && K.cupom);
  return J({ items, cfg: pub, kv: !!env.ESTOQUE });
}
