import { J, need, listPedidos, getPedido, savePedido, baixarEstoque, devolverEstoque, loadItems, saveItems, readCfg, reservas, normTel, normCpf, upsertCliente } from "../../_lib/core.js";
import { liberarCupomCadastro } from "../../_lib/cadastro.js";
const STATUS = ["aguardando", "pago", "preparacao", "enviado", "entregue", "cancelado", "recusado", "devolvido"];
export async function onRequestGet({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const id = new URL(request.url).searchParams.get("id");
  if (id) { const o = await getPedido(env, id); return o ? J(o) : J({ erro: "Não encontrado" }, 404) }
  return J({ pedidos: await listPedidos(env) });
}
export async function onRequestPut({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  let b = {}; try { b = await request.json() } catch (e) { }
  const o = await getPedido(env, b.id); if (!o) return J({ erro: "Pedido não encontrado" }, 404);
  if (b.status) {
    if (!STATUS.includes(b.status)) return J({ erro: "Status inválido" }, 400);
    if (["pago", "preparacao", "enviado", "entregue"].includes(b.status)) await baixarEstoque(env, request, o);
    if (["cancelado", "recusado", "devolvido"].includes(b.status)) { await devolverEstoque(env, request, o); if (o.cupomCadastro) try { await liberarCupomCadastro(env, o.cupom, o.id) } catch (e) { } }
    o.status = b.status; o.historico.push({ em: new Date().toISOString(), status: b.status, por: s.usuario });
  }
  let novosAdd = null;
  if (Array.isArray(b.add) && b.add.length) {
    if (!["aguardando", "pago", "preparacao"].includes(o.status)) return J({ erro: "Só dá para adicionar itens em pedido não pago, pago ou em preparação." }, 400);
    const cfg = await readCfg(env), items = await loadItems(env, request), r = await reservas(env, cfg.reservaHoras);
    if (o.status === "aguardando") for (const l of o.itens) r[l.id] = Math.max(0, (r[l.id] || 0) - l.q);
    const novos = [];
    for (const l of b.add.slice(0, 50)) {
      const it = items.find(i => String(i.id) === String(l.id)), q = Math.floor(Number(l.q));
      if (!it || !(q > 0)) continue;
      const usado = novos.filter(a => String(a.id) === String(it.id)).reduce((t, a) => t + a.q, 0), livre = it.q - (r[it.id] || 0) - usado;
      if (q > livre) return J({ erro: `Só há ${Math.max(0, livre)} de ${it.n} ${it.num || ""} livre.` }, 409);
      const p = l.p !== "" && l.p != null && Number(l.p) >= 0 ? Math.round(Number(l.p) * 100) / 100 : it.p;
      novos.push({ id: it.id, n: it.n, num: it.num || "", l: it.l || "", v: it.v || "", c: it.c || "", q, p });
    }
    if (!novos.length) return J({ erro: "Nada para adicionar." }, 400);
    for (const a of novos) { const ex = o.itens.find(x => String(x.id) === String(a.id) && x.p === a.p); if (ex) ex.q += a.q; else o.itens.push({ ...a }) }
    if (o.baixado) { for (const a of novos) { const it = items.find(i => String(i.id) === String(a.id)); if (it) it.q = Math.max(0, it.q - a.q) } await saveItems(env, items) }
    o.subtotal = Math.round(o.itens.reduce((t, l) => t + l.q * l.p, 0) * 100) / 100;
    o.desconto = Math.min(o.subtotal, o.desconto || 0);
    o.total = Math.round((o.subtotal - o.desconto + (o.frete || 0)) * 100) / 100;
    if (o.status === "aguardando" && (o.mpPref || o.mpLink)) { delete o.mpPref; delete o.mpLink; o.avisoLink = "O link de pagamento antigo não vale mais: o total mudou." }
    o.historico.push({ em: new Date().toISOString(), status: o.status, por: s.usuario, nota: "Itens adicionados: " + novos.map(a => a.q + "x " + a.n).join(", ") });
    novosAdd = novos;
  }

  // ---------- Edição completa do pedido (itens, quantidades, preços, desconto, frete, sinal, cliente, entrega) ----------
  if (b.editar && typeof b.editar === "object") {
    const e = b.editar;
    if (!["aguardando", "pago", "preparacao"].includes(o.status)) return J({ erro: "Só dá para editar pedido não pago, pago ou em preparação." }, 400);
    const r2 = (v) => Math.round(Number(v) * 100) / 100;
    const cfg = await readCfg(env), items = await loadItems(env, request), r = await reservas(env, cfg.reservaHoras);
    if (o.status === "aguardando") for (const l of o.itens) r[l.id] = Math.max(0, (r[l.id] || 0) - l.q); // tira a reserva do próprio pedido
    const antes = {}; for (const l of o.itens) antes[l.id] = (antes[l.id] || 0) + l.q;
    const linhas = [];
    if (Array.isArray(e.itens)) {
      for (const l of e.itens.slice(0, 150)) {
        const q = Math.floor(Number(l.q)); if (!(q > 0)) continue;
        const it = items.find(i => String(i.id) === String(l.id)), velho = o.itens.find(x => String(x.id) === String(l.id));
        if (!it && !velho) continue;
        const base = it || velho;
        const p = l.p !== "" && l.p != null && Number(l.p) >= 0 ? r2(l.p) : (velho ? velho.p : it.p);
        const ex = linhas.find(x => String(x.id) === String(base.id) && x.p === p);
        if (ex) ex.q += q; else linhas.push({ id: base.id, n: base.n, num: base.num || "", l: base.l || "", v: base.v || "", c: base.c || "", q, p });
      }
      if (!linhas.length) return J({ erro: "O pedido precisa ter pelo menos um item. Para desistir de tudo, cancele o pedido." }, 400);
      const depois = {}; for (const l of linhas) depois[l.id] = (depois[l.id] || 0) + l.q;
      const ids = new Set([...Object.keys(antes), ...Object.keys(depois)]);
      for (const id of ids) {
        const it = items.find(i => String(i.id) === String(id)); const a = antes[id] || 0, d = depois[id] || 0;
        if (d <= a) continue; // diminuir ou manter sempre pode
        if (!it) return J({ erro: "Um dos produtos não existe mais no estoque." }, 409);
        const livre = o.baixado ? it.q - (r[it.id] || 0) : it.q - (r[it.id] || 0) - a;
        if (d - a > livre) return J({ erro: `Só há ${Math.max(0, livre)} de ${it.n} ${it.num || ""} livre para acrescentar.` }, 409);
      }
      if (o.baixado) { // estoque já baixado: aplica só a diferença
        let mudou = false;
        for (const id of ids) { const it = items.find(i => String(i.id) === String(id)); const dif = (depois[id] || 0) - (antes[id] || 0); if (it && dif) { it.q = Math.max(0, it.q - dif); mudou = true } }
        if (mudou) await saveItems(env, items);
      }
    }
    // resumo do que mudou, para o histórico
    const nm = id => { const l = o.itens.find(x => String(x.id) === String(id)) || linhas.find(x => String(x.id) === String(id)); return l ? (l.n + " " + (l.num || "")).trim() : id };
    const mud = [];
    if (linhas.length) {
      const depois = {}; for (const l of linhas) depois[l.id] = (depois[l.id] || 0) + l.q;
      for (const id of new Set([...Object.keys(antes), ...Object.keys(depois)])) { const a = antes[id] || 0, d = depois[id] || 0; if (a !== d) mud.push(d === 0 ? "removeu " + nm(id) : a === 0 ? "adicionou " + d + "x " + nm(id) : nm(id) + " " + a + "→" + d) }
      for (const l of linhas) { const v = o.itens.find(x => String(x.id) === String(l.id)); if (v && v.p !== l.p && !o.itens.some(x => String(x.id) === String(l.id) && x.p === l.p)) mud.push(nm(l.id) + " R$ " + v.p.toFixed(2) + "→" + l.p.toFixed(2)) }
      o.itens = linhas;
    }
    o.subtotal = r2(o.itens.reduce((t, l) => t + l.q * l.p, 0));
    if (e.desconto != null && e.desconto !== "") { const dv = Math.max(0, r2(e.desconto)); if (dv !== (o.desconto || 0)) mud.push("desconto R$ " + dv.toFixed(2)); o.desconto = dv; if (dv && !o.cupom) o.cupom = "manual"; if (!dv) o.cupom = "" }
    o.desconto = Math.min(o.subtotal, o.desconto || 0);
    if (e.frete != null && e.frete !== "") { const fv = Math.max(0, r2(e.frete)); if (fv !== (o.frete || 0)) mud.push("frete R$ " + fv.toFixed(2)); o.frete = fv; if (o.entrega) o.entrega.preco = fv }
    o.total = r2(o.subtotal - o.desconto + (o.frete || 0));
    if (e.sinal != null && e.sinal !== "") { const sv = Math.min(o.total, Math.max(0, r2(e.sinal))); if (sv !== (o.sinal || 0)) mud.push("sinal R$ " + sv.toFixed(2)); o.sinal = sv }
    if (e.cliente && typeof e.cliente === "object") {
      const c = o.cliente || {}; const nome = String(e.cliente.nome || "").trim().slice(0, 80);
      if (nome && nome !== c.nome) { mud.push("cliente " + nome); c.nome = nome }
      if (e.cliente.telefone != null && String(e.cliente.telefone) !== String(c.telefone || "")) { c.telefone = String(e.cliente.telefone).slice(0, 20); mud.push("telefone") }
      if (e.cliente.cpf != null) { const cpf = normCpf(e.cliente.cpf); if (cpf !== (c.cpf || "")) { c.cpf = cpf; mud.push("CPF") } }
      o.cliente = c;
    }
    if (e.entrega && typeof e.entrega === "object") {
      const be = e.entrega, s = (v, n = 200) => String(v || "").trim().slice(0, n); let ent;
      if (be.tipo === "envio") ent = { tipo: "envio", servico: s(be.servico, 60) || (o.entrega && o.entrega.servico) || "Envio", prazo: s(be.prazo, 20) || (o.entrega && o.entrega.prazo) || "", preco: o.frete || 0, cep: s(be.cep, 9), cpf: (o.cliente && o.cliente.cpf) || "", rua: s(be.rua), comp: s(be.comp, 80), bairro: s(be.bairro, 80), cidade: s(be.cidade, 80) };
      else { const rt = Number(be.ponto) >= 0 ? (cfg.retiradas || []).filter(x => x.ativo !== false)[Number(be.ponto)] : null; ent = rt ? { tipo: "retirada", ponto: rt.nome, endereco: rt.endereco || "" } : { tipo: "retirada", ponto: "Combinado com o cliente", endereco: "" } }
      const chave = x => x ? (x.tipo === "envio" ? ["envio", x.cep, x.rua, x.comp, x.bairro, x.cidade] : ["retirada", x.ponto]).map(v => String(v || "").trim()).join("|") : "";
      if (chave(ent) !== chave(o.entrega)) { mud.push(ent.tipo === "envio" ? "entrega por envio" : "retirada: " + ent.ponto); o.entrega = ent }
    }
    if (typeof e.obs === "string") o.obs = e.obs.slice(0, 500);
    if (mud.length) {
      if (o.status === "aguardando" && (o.mpPref || o.mpLink)) { delete o.mpPref; delete o.mpLink; o.avisoLink = "O link de pagamento antigo não vale mais: o pedido mudou." }
      o.historico.push({ em: new Date().toISOString(), status: o.status, por: s.usuario, nota: "Editado: " + mud.join("; ") });
    }
    try { await upsertCliente(env, { nome: o.cliente.nome, telefone: normTel(o.cliente.telefone), cpf: o.cliente.cpf }) } catch (er) { }
  }
  if (typeof b.rastreio === "string") o.rastreio = b.rastreio.slice(0, 60);
  if (typeof b.nota === "string") o.nota = b.nota.slice(0, 1000);
  await savePedido(env, o);
  return J(novosAdd ? { ...o, adicionados: novosAdd } : o);
}
