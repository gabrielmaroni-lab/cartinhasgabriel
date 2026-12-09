var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-iveWuy/strip-cf-connecting-ip-header.js
function stripCfConnectingIPHeader(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader.apply(null, argArray)
    ]);
  }
});

// .wrangler/tmp/pages-xTSRGI/functionsWorker-0.7048765990221058.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
function stripCfConnectingIPHeader2(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader2, "stripCfConnectingIPHeader");
__name2(stripCfConnectingIPHeader2, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader2.apply(null, argArray)
    ]);
  }
});
var enc = new TextEncoder();
var b64u = /* @__PURE__ */ __name2((b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64u");
var J = /* @__PURE__ */ __name2((o, s3 = 200, h = {}) => new Response(JSON.stringify(o), { status: s3, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } }), "J");
var rnd = /* @__PURE__ */ __name2((n = 16) => b64u(crypto.getRandomValues(new Uint8Array(n))), "rnd");
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}
__name(hmac, "hmac");
__name2(hmac, "hmac");
var eq = /* @__PURE__ */ __name2(async (a, b) => await hmac("cmp", String(a)) === await hmac("cmp", String(b)), "eq");
function cookie(req, n) {
  const c = req.headers.get("Cookie") || "";
  const m = c.match(new RegExp("(?:^|; )" + n + "=([^;]+)"));
  return m ? m[1] : null;
}
__name(cookie, "cookie");
__name2(cookie, "cookie");
async function pbkdf2(pass, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  return b64u(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 1e5 }, k, 256));
}
__name(pbkdf2, "pbkdf2");
__name2(pbkdf2, "pbkdf2");
async function kvJson(env, k, d) {
  if (!env.ESTOQUE)
    return d;
  const v = await env.ESTOQUE.get(k, "json");
  return v == null ? d : v;
}
__name(kvJson, "kvJson");
__name2(kvJson, "kvJson");
async function sessKey(env) {
  let k = await env.ESTOQUE.get("sess_key");
  if (!k) {
    k = rnd(32);
    await env.ESTOQUE.put("sess_key", k);
  }
  return k;
}
__name(sessKey, "sessKey");
__name2(sessKey, "sessKey");
var PAPEIS = { admin: "Administrador (tudo)", operador: "Operador (produtos e pedidos)" };
async function getSession(request, env) {
  if (!env.ESTOQUE)
    return null;
  const t = cookie(request, "adm");
  if (!t)
    return null;
  const [u64, exp, sig] = t.split(".");
  if (!u64 || !exp || !sig || Date.now() > +exp)
    return null;
  const key = await sessKey(env);
  if (sig !== await hmac(key, u64 + "." + exp))
    return null;
  let usuario;
  try {
    usuario = decodeURIComponent(escape(atob(u64.replace(/-/g, "+").replace(/_/g, "/"))));
  } catch (e) {
    return null;
  }
  const users = await kvJson(env, "users", []);
  const u = users.find((x) => x.usuario === usuario);
  if (u)
    return { usuario, papel: u.papel, nome: u.nome || usuario };
  const m = await getMaster(env);
  if (m && usuario === m.usuario)
    return { usuario, papel: "admin", nome: m.nome || "Administrador geral", master: true };
  if (!m && usuario === "admin" && env.ADMIN_PASSWORD)
    return { usuario, papel: "admin", nome: "Administrador geral", master: true };
  return null;
}
__name(getSession, "getSession");
__name2(getSession, "getSession");
async function envTag(env) {
  return env.ADMIN_PASSWORD ? await hmac("envtag", env.ADMIN_PASSWORD) : "";
}
__name(envTag, "envTag");
__name2(envTag, "envTag");
async function getMaster(env) {
  if (!env.ESTOQUE || !env.ADMIN_PASSWORD)
    return null;
  const m = await env.ESTOQUE.get("master", "json");
  if (!m || m.envTag !== await envTag(env))
    return null;
  return m;
}
__name(getMaster, "getMaster");
__name2(getMaster, "getMaster");
async function makeCookie(env, usuario) {
  const u64 = b64u(enc.encode(usuario));
  const exp = String(Date.now() + 7 * 864e5);
  const sig = await hmac(await sessKey(env), u64 + "." + exp);
  return `adm=${u64}.${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`;
}
__name(makeCookie, "makeCookie");
__name2(makeCookie, "makeCookie");
async function need(request, env, papel) {
  const s3 = await getSession(request, env);
  if (!s3)
    return [null, J({ erro: "Entre de novo no painel." }, 401)];
  if (papel === "admin" && s3.papel !== "admin")
    return [null, J({ erro: "S\xF3 administradores podem fazer isso." }, 403)];
  return [s3, null];
}
__name(need, "need");
__name2(need, "need");
async function loadItems(env, request) {
  let fileEm = 0, kvEm = 0, items = null;
  try {
    const r = await env.ASSETS.fetch(new URL("/items_em.txt", request.url));
    if (r.ok)
      fileEm = Date.parse((await r.text()).trim()) || 0;
  } catch (e) {
  }
  if (env.ESTOQUE) {
    kvEm = Date.parse(await env.ESTOQUE.get("items_em") || "") || 0;
    if (kvEm >= fileEm)
      items = await env.ESTOQUE.get("items", "json");
  }
  if (!items) {
    const r = await env.ASSETS.fetch(new URL("/items.json", request.url));
    items = r.ok ? await r.json() : [];
  }
  return items;
}
__name(loadItems, "loadItems");
__name2(loadItems, "loadItems");
async function saveItems(env, items) {
  const old = await env.ESTOQUE.get("items");
  if (old)
    await env.ESTOQUE.put("items_anterior", old);
  try {
    const ant = old ? JSON.parse(old) : null;
    if (Array.isArray(ant) && ant.length) {
      const by = new Map(ant.map((i) => [String(i.id), i])), agora = (/* @__PURE__ */ new Date()).toISOString();
      for (const it of items) {
        const o = by.get(String(it.id));
        if (!o) {
          if (!it.desde)
            it.desde = agora;
          it.qmax = Math.max(it.qmax || 0, it.q || 0);
          continue;
        }
        if (o.desde && !it.desde)
          it.desde = o.desde;
        if (o.volta && !it.volta)
          it.volta = o.volta;
        it.qmax = Math.max(it.qmax || 0, o.qmax || 0, o.q || 0, it.q || 0);
        if ((o.q || 0) === 0 && (it.q || 0) > 0)
          it.volta = agora;
      }
    }
  } catch (e) {
  }
  await env.ESTOQUE.put("items", JSON.stringify(items));
  await env.ESTOQUE.put("items_em", (/* @__PURE__ */ new Date()).toISOString());
}
__name(saveItems, "saveItems");
__name2(saveItems, "saveItems");
var DEF_CFG = {
  loja: { nome: "Cartas do Gabriel", whatsapp: "5592981732192", rodape: "Estado das cartas: NM (quase perfeita) e SP (pouco jogada) \xB7 pre\xE7os com base no menor an\xFAncio NM da Liga Pok\xE9mon" },
  retiradas: [
    { nome: "CNT Computadores", endereco: "Av. S\xE3o Jorge, 16, 1\xBA andar, sala 4 \xB7 S\xE3o Jorge", horario: "Seg a sex 9h\u201318h \xB7 s\xE1b 8h\u201312h", ativo: true },
    { nome: "Mimiso Arena", endereco: "Beco S\xE3o Pedro, 162 \xB7 Parque 10 de Novembro", horario: "Seg a s\xE1b 9h\u201322h", ativo: true },
    { nome: "Mercadia Game Store", endereco: "R. Rio Juta\xED, 90 \xB7 Vieiralves", horario: "Ter a sex 15h\u201322h \xB7 s\xE1b 14h\u201321h", ativo: true }
  ],
  envio: { ativo: true, provedor: "superfrete", cepOrigem: "69033120", pacote: { altura: 2, largura: 11, comprimento: 16, peso: 0.1 }, email: "", fixos: [{ nome: "Envio padr\xE3o", preco: 25, prazo: "7 a 12" }] },
  pagamentos: { whatsapp: { ativo: true }, pix: { ativo: false, chave: "", nome: "", cidade: "" }, mp: { ativo: false } },
  cupons: [],
  // Convite para o visitante se cadastrar (nome, WhatsApp, e-mail). Com "cupom" ligado, ganha um cupom pessoal de uso único.
  // Título e texto vazios = texto automático (com ou sem cupom).
  cadastro: { ativo: false, cupom: false, pct: 5, minimo: 0, validadeDias: 30, segundos: 15, titulo: "", texto: "" },
  totais: { "Pikachus 30 anos": 30 }
};
async function readCfg(env) {
  const c = await kvJson(env, "cfg", {});
  if (typeof c.loja === "string")
    c.loja = { nome: c.loja };
  const o = { ...DEF_CFG, ...c };
  for (const k of ["loja", "envio", "pagamentos"])
    o[k] = { ...DEF_CFG[k], ...c[k] || {} };
  o.envio.pacote = { ...DEF_CFG.envio.pacote, ...(c.envio || {}).pacote || {} };
  for (const k of ["whatsapp", "pix", "mp"])
    o.pagamentos[k] = { ...DEF_CFG.pagamentos[k], ...(c.pagamentos || {})[k] || {} };
  o.cadastro = { ...DEF_CFG.cadastro, ...c.cadastro || {} };
  return o;
}
__name(readCfg, "readCfg");
__name2(readCfg, "readCfg");
async function readSec(env) {
  const s3 = await kvJson(env, "sec", {});
  if (!s3.superfrete && env.SUPERFRETE_TOKEN)
    s3.superfrete = env.SUPERFRETE_TOKEN;
  return s3;
}
__name(readSec, "readSec");
__name2(readSec, "readSec");
async function cotarFrete(env, cep, valor = 0) {
  const cfg = await readCfg(env), sec = await readSec(env), e = cfg.envio, p = e.pacote;
  if (!e.ativo)
    return { erro: "Envio desativado" };
  cep = String(cep || "").replace(/\D/g, "");
  if (cep.length !== 8)
    return { erro: "CEP inv\xE1lido" };
  const origem2 = String(e.cepOrigem || "").replace(/\D/g, "");
  const gratis = Number(e.gratisAcima) || 0;
  const ok = /* @__PURE__ */ __name2((arr) => {
    let o = arr.filter((x) => x.preco > 0).sort((a, b) => a.preco - b.preco);
    if (gratis > 0 && Number(valor) >= gratis && o.length)
      o = o.map((x, k) => k === 0 ? { ...x, precoOriginal: x.preco, preco: 0, gratis: true } : x);
    return { opcoes: o };
  }, "ok");
  try {
    if (e.provedor === "fixo")
      return ok((e.fixos || []).map((f) => ({ nome: f.nome, preco: Number(f.preco), prazo: f.prazo })));
    if (e.provedor === "superfrete") {
      if (!sec.superfrete)
        return { erro: "Token da SuperFrete n\xE3o configurado" };
      const r = await fetch("https://api.superfrete.com/api/v0/calculator", {
        method: "POST",
        headers: { Authorization: "Bearer " + sec.superfrete, "Content-Type": "application/json", Accept: "application/json", "User-Agent": "LojaCartas/1.0" },
        body: JSON.stringify({ from: { postal_code: origem2 }, to: { postal_code: cep }, services: "1,2,17", options: { own_hand: false, receipt: false, insurance_value: 0, use_insurance_value: false }, package: { height: p.altura, width: p.largura, length: p.comprimento, weight: p.peso } })
      });
      const d = await r.json().catch(() => null);
      if (!Array.isArray(d))
        return { erro: "SuperFrete n\xE3o respondeu (" + r.status + ")" };
      return ok(d.filter((s3) => !s3.error && !s3.has_error && s3.price).map((s3) => ({ nome: s3.name, preco: Number(s3.price), prazo: s3.delivery_time })));
    }
    if (e.provedor === "melhorenvio") {
      if (!sec.melhorenvio)
        return { erro: "Token do Melhor Envio n\xE3o configurado" };
      const r = await fetch("https://www.melhorenvio.com.br/api/v2/me/shipment/calculate", {
        method: "POST",
        headers: { Authorization: "Bearer " + sec.melhorenvio, "Content-Type": "application/json", Accept: "application/json", "User-Agent": "LojaCartas (" + (e.email || "contato@loja.com") + ")" },
        body: JSON.stringify({ from: { postal_code: origem2 }, to: { postal_code: cep }, package: { height: p.altura, width: p.largura, length: p.comprimento, weight: p.peso }, options: { insurance_value: valor, receipt: false, own_hand: false } })
      });
      const d = await r.json().catch(() => null);
      if (!Array.isArray(d))
        return { erro: "Melhor Envio n\xE3o respondeu (" + r.status + ")" };
      return ok(d.filter((s3) => !s3.error && s3.price).map((s3) => ({ nome: (s3.company && s3.company.name ? s3.company.name + " " : "") + s3.name, preco: Number(s3.custom_price || s3.price), prazo: s3.custom_delivery_time || s3.delivery_time })));
    }
    if (e.provedor === "frenet") {
      if (!sec.frenet)
        return { erro: "Token da Frenet n\xE3o configurado" };
      const r = await fetch("https://api.frenet.com.br/shipping/quote", {
        method: "POST",
        headers: { token: sec.frenet, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ SellerCEP: origem2, RecipientCEP: cep, ShipmentInvoiceValue: valor || 1, RecipientCountry: "BR", ShippingItemArray: [{ Height: p.altura, Length: p.comprimento, Width: p.largura, Weight: p.peso, Quantity: 1 }] })
      });
      const d = await r.json().catch(() => null);
      const a = d && d.ShippingSevicesArray;
      if (!Array.isArray(a))
        return { erro: "Frenet n\xE3o respondeu (" + r.status + ")" };
      return ok(a.filter((s3) => !s3.Error && s3.ShippingPrice).map((s3) => ({ nome: (s3.Carrier ? s3.Carrier + " " : "") + s3.ServiceDescription, preco: Number(String(s3.ShippingPrice).replace(",", ".")), prazo: s3.DeliveryTime })));
    }
    return { erro: "Provedor de frete desconhecido" };
  } catch (err) {
    return { erro: "Falha ao consultar o frete" };
  }
}
__name(cotarFrete, "cotarFrete");
__name2(cotarFrete, "cotarFrete");
function crc16(s3) {
  let c = 65535;
  for (let i = 0; i < s3.length; i++) {
    c ^= s3.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++)
      c = c & 32768 ? (c << 1 ^ 4129) & 65535 : c << 1 & 65535;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
__name(crc16, "crc16");
__name2(crc16, "crc16");
var tlv = /* @__PURE__ */ __name2((id, v) => id + String(v.length).padStart(2, "0") + v, "tlv");
var ascii = /* @__PURE__ */ __name2((s3) => String(s3 || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .@+\-_]/g, "").trim(), "ascii");
function pixPayload(chave, nome, cidade, valor, txid) {
  const mai = tlv("00", "br.gov.bcb.pix") + tlv("01", String(chave).trim());
  let p = tlv("00", "01") + tlv("26", mai) + tlv("52", "0000") + tlv("53", "986") + tlv("54", valor.toFixed(2)) + tlv("58", "BR") + tlv("59", ascii(nome).slice(0, 25) || "LOJA") + tlv("60", ascii(cidade).slice(0, 15) || "BRASIL") + tlv("62", tlv("05", ascii(txid).replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***"));
  p += "6304";
  return p + crc16(p);
}
__name(pixPayload, "pixPayload");
__name2(pixPayload, "pixPayload");
async function listPedidos(env) {
  return await kvJson(env, "pedidos", []);
}
__name(listPedidos, "listPedidos");
__name2(listPedidos, "listPedidos");
async function savePedido(env, o) {
  await env.ESTOQUE.put("o:" + o.id, JSON.stringify(o));
  const idx = await listPedidos(env);
  const i = idx.findIndex((x) => x.id === o.id);
  const resumo = { id: o.id, em: o.em, nome: o.cliente.nome, telefone: normTel(o.cliente.telefone), cpf: normCpf(o.cliente.cpf || o.entrega && o.entrega.cpf), total: o.total, status: o.status, pagamento: o.pagamento, origem: o.origem || "", itens: (o.itens || []).map((l) => ({ id: l.id, q: l.q })) };
  if (i >= 0)
    idx[i] = resumo;
  else
    idx.unshift(resumo);
  await env.ESTOQUE.put("pedidos", JSON.stringify(idx.slice(0, 1e3)));
}
__name(savePedido, "savePedido");
__name2(savePedido, "savePedido");
async function getPedido(env, id) {
  return await kvJson(env, "o:" + id, null);
}
__name(getPedido, "getPedido");
__name2(getPedido, "getPedido");
async function baixarEstoque(env, request, o) {
  if (o.baixado)
    return o;
  const items = await loadItems(env, request);
  for (const l of o.itens) {
    const it = items.find((i) => String(i.id) === String(l.id));
    if (it)
      it.q = Math.max(0, it.q - l.q);
  }
  await saveItems(env, items);
  o.baixado = true;
  return o;
}
__name(baixarEstoque, "baixarEstoque");
__name2(baixarEstoque, "baixarEstoque");
async function devolverEstoque(env, request, o) {
  if (!o.baixado)
    return o;
  const items = await loadItems(env, request);
  for (const l of o.itens) {
    const it = items.find((i) => String(i.id) === String(l.id));
    if (it)
      it.q += l.q;
  }
  await saveItems(env, items);
  o.baixado = false;
  return o;
}
__name(devolverEstoque, "devolverEstoque");
__name2(devolverEstoque, "devolverEstoque");
function aplicarCupom(cfg, codigo, subtotal) {
  if (!codigo)
    return { desconto: 0 };
  const c = (cfg.cupons || []).find((x) => x.ativo !== false && String(x.codigo).toUpperCase() === String(codigo).trim().toUpperCase());
  if (!c)
    return { erro: "Cupom inv\xE1lido" };
  if (c.validade && Date.now() > Date.parse(c.validade + "T23:59:59-04:00"))
    return { erro: "Cupom vencido" };
  if (c.minimo && subtotal < Number(c.minimo))
    return { erro: "Cupom v\xE1lido para compras a partir de R$ " + Number(c.minimo).toFixed(2).replace(".", ",") };
  let d = c.tipo === "valor" ? Number(c.valor) : subtotal * Number(c.valor) / 100;
  d = Math.min(subtotal, Math.round(d * 100) / 100);
  return { desconto: d, codigo: c.codigo, descricao: c.tipo === "valor" ? "R$ " + Number(c.valor).toFixed(2).replace(".", ",") + " de desconto" : c.valor + "% de desconto" };
}
__name(aplicarCupom, "aplicarCupom");
__name2(aplicarCupom, "aplicarCupom");
async function reservas(env, horas) {
  const h = Number(horas) > 0 ? Number(horas) : 24, lim = Date.now() - h * 36e5, r = {};
  for (const p of await listPedidos(env)) {
    if (p.status !== "aguardando" || !p.itens || Date.parse(p.em) < lim)
      continue;
    for (const l of p.itens)
      r[l.id] = (r[l.id] || 0) + l.q;
  }
  return r;
}
__name(reservas, "reservas");
__name2(reservas, "reservas");
function comReservas(items, r) {
  return items.map((i) => r[i.id] ? { ...i, q: Math.max(0, i.q - r[i.id]), res: Math.min(i.q, r[i.id]) } : i);
}
__name(comReservas, "comReservas");
__name2(comReservas, "comReservas");
function normTel(v) {
  let d = String(v || "").replace(/\D/g, "");
  if ((d.length === 12 || d.length === 13) && d.startsWith("55"))
    d = d.slice(2);
  return d.length >= 10 && d.length <= 11 ? d : "";
}
__name(normTel, "normTel");
__name2(normTel, "normTel");
function normCpf(v) {
  const d = String(v || "").replace(/\D/g, "");
  return d.length === 11 ? d : "";
}
__name(normCpf, "normCpf");
__name2(normCpf, "normCpf");
var CLI_CAMPOS = ["nome", "email", "cep", "rua", "comp", "bairro", "cidade", "obs"];
async function listClientes(env) {
  return await kvJson(env, "clientes", []);
}
__name(listClientes, "listClientes");
__name2(listClientes, "listClientes");
function acharCliente(L, tel, cpf) {
  return L.find((x) => tel && x.telefone === tel || cpf && x.cpf === cpf);
}
__name(acharCliente, "acharCliente");
__name2(acharCliente, "acharCliente");
async function upsertCliente(env, d, substituir) {
  const tel = normTel(d.telefone), cpf = normCpf(d.cpf);
  if (!tel && !cpf)
    return null;
  const L = await listClientes(env);
  const agora = (/* @__PURE__ */ new Date()).toISOString();
  let c = d.id && L.find((x) => x.id === d.id) || acharCliente(L, tel, cpf);
  if (!c) {
    c = { id: tel || "cpf" + cpf, criado: agora };
    L.unshift(c);
  }
  for (const k of CLI_CAMPOS) {
    const v = d[k] == null ? "" : String(d[k]).trim().slice(0, k === "obs" ? 500 : 200);
    if (v || substituir)
      c[k] = v;
  }
  if (tel || substituir)
    c.telefone = tel;
  if (cpf || substituir)
    c.cpf = cpf;
  c.atualizado = agora;
  await env.ESTOQUE.put("clientes", JSON.stringify(L.slice(0, 5e3)));
  return c;
}
__name(upsertCliente, "upsertCliente");
__name2(upsertCliente, "upsertCliente");
async function linkMP(env, request, o, cfg) {
  const sec = await readSec(env);
  if (!sec.mercadopago)
    return null;
  const origin = new URL(request.url).origin;
  const body = {
    items: [{ title: ("Pedido " + o.id + " \xB7 " + (cfg.loja && cfg.loja.nome || "Loja")).slice(0, 250), quantity: 1, unit_price: o.total, currency_id: "BRL" }],
    external_reference: o.id,
    payer: { name: o.cliente.nome },
    back_urls: { success: origin + "/?pedido=" + o.id, failure: origin + "/?pedido=" + o.id, pending: origin + "/?pedido=" + o.id },
    auto_return: "approved",
    notification_url: origin + "/api/mp-webhook",
    statement_descriptor: String(cfg.loja && cfg.loja.nome || "LOJA").slice(0, 13)
  };
  const r = await fetch("https://api.mercadopago.com/checkout/preferences", { method: "POST", headers: { Authorization: "Bearer " + sec.mercadopago, "Content-Type": "application/json", "X-Idempotency-Key": "m" + o.id }, body: JSON.stringify(body) });
  const dj = await r.json().catch(() => ({}));
  return r.ok && dj.init_point ? { url: dj.init_point, pref: dj.id } : null;
}
__name(linkMP, "linkMP");
__name2(linkMP, "linkMP");
var pronto = false;
async function getDB(env) {
  if (!env.DB)
    return null;
  if (!pronto) {
    await env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS ev (id INTEGER PRIMARY KEY AUTOINCREMENT, em INTEGER NOT NULL, dia TEXT NOT NULL, vid TEXT, sid TEXT, t TEXT NOT NULL, card TEXT, q TEXT, n INTEGER, src TEXT, dev TEXT)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS ev_dia ON ev(dia, t)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS procura (id INTEGER PRIMARY KEY AUTOINCREMENT, em TEXT NOT NULL, nome TEXT, whats TEXT, carta TEXT NOT NULL, codigo TEXT NOT NULL, idioma TEXT, obs TEXT, status TEXT DEFAULT 'novo', nota TEXT)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS lim (k TEXT PRIMARY KEY, n INTEGER NOT NULL)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS cadastro (id INTEGER PRIMARY KEY AUTOINCREMENT, em TEXT NOT NULL, nome TEXT NOT NULL, telefone TEXT NOT NULL UNIQUE, email TEXT NOT NULL, codigo TEXT NOT NULL UNIQUE, pct REAL NOT NULL, minimo REAL DEFAULT 0, validade TEXT, usado_em TEXT, pedido TEXT, origem TEXT, aceite INTEGER DEFAULT 1)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS cadastro_email ON cadastro(email)")
    ]);
    pronto = true;
  }
  return env.DB;
}
__name(getDB, "getDB");
__name2(getDB, "getDB");
var diaHoje = /* @__PURE__ */ __name2((ms = Date.now()) => new Date(ms - 4 * 36e5).toISOString().slice(0, 10), "diaHoje");
async function limite(db, request, tipo, max, peso = 1) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + diaHoje() + "|" + tipo));
  const k = tipo + ":" + diaHoje() + ":" + [...new Uint8Array(buf)].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
  const r = await db.prepare("INSERT INTO lim (k, n) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET n = n + ?2 RETURNING n").bind(k, peso).first();
  return (r && r.n) <= max;
}
__name(limite, "limite");
__name2(limite, "limite");
var txt = /* @__PURE__ */ __name2((v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max), "txt");
async function onRequestGet({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ cadastros: [], semBanco: true });
  const r = await db.prepare("SELECT id, em, nome, telefone, email, codigo, pct, minimo, validade, usado_em, pedido, origem FROM cadastro ORDER BY id DESC LIMIT 5000").all();
  return J({ cadastros: r.results || [] });
}
__name(onRequestGet, "onRequestGet");
__name2(onRequestGet, "onRequestGet");
async function onRequestPut({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ erro: "Banco n\xE3o configurado." }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  const id = Number(b.id);
  if (!Number.isInteger(id))
    return J({ erro: "Cadastro inv\xE1lido." }, 400);
  if (b.liberar === true)
    await db.prepare("UPDATE cadastro SET usado_em = NULL, pedido = NULL WHERE id = ?1").bind(id).run();
  if (typeof b.validade === "string") {
    if (b.validade && !/^\d{4}-\d{2}-\d{2}$/.test(b.validade))
      return J({ erro: "Data inv\xE1lida." }, 400);
    await db.prepare("UPDATE cadastro SET validade = ?2 WHERE id = ?1").bind(id, b.validade).run();
  }
  return J({ ok: true });
}
__name(onRequestPut, "onRequestPut");
__name2(onRequestPut, "onRequestPut");
async function onRequestDelete({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ erro: "Banco n\xE3o configurado." }, 503);
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id))
    return J({ erro: "Cadastro inv\xE1lido." }, 400);
  await db.prepare("DELETE FROM cadastro WHERE id = ?1").bind(id).run();
  return J({ ok: true });
}
__name(onRequestDelete, "onRequestDelete");
__name2(onRequestDelete, "onRequestDelete");
async function onRequestGet2({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  return J(await readCfg(env));
}
__name(onRequestGet2, "onRequestGet2");
__name2(onRequestGet2, "onRequestGet");
var VENDA = ["pago", "preparacao", "enviado", "entregue"];
async function onRequestGet3({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const u = new URL(request.url), doc = String(u.searchParams.get("doc") || "").replace(/\D/g, ""), id = u.searchParams.get("id");
  const L = await listClientes(env), P = await listPedidos(env);
  const pedsDe = /* @__PURE__ */ __name2((c) => P.filter((p) => c.telefone && p.telefone === c.telefone || c.cpf && p.cpf === c.cpf), "pedsDe");
  const comStats = /* @__PURE__ */ __name2((c) => {
    const ps = pedsDe(c), v = ps.filter((p) => VENDA.includes(p.status));
    return { ...c, pedidos: ps.length, comprado: Math.round(v.reduce((a, p) => a + p.total, 0) * 100) / 100, ultimo: ps.length ? ps[0].em : "", aberto: ps.filter((p) => p.status === "aguardando").length };
  }, "comStats");
  if (doc || id) {
    const c = id ? L.find((x) => x.id === id) : acharCliente(L, normTel(doc), normCpf(doc));
    if (!c)
      return J({ cliente: null });
    return J({ cliente: comStats(c), historico: pedsDe(c).slice(0, 50).map((p) => ({ id: p.id, em: p.em, total: p.total, status: p.status, pagamento: p.pagamento, origem: p.origem })) });
  }
  return J({ clientes: L.map(comStats) });
}
__name(onRequestGet3, "onRequestGet3");
__name2(onRequestGet3, "onRequestGet");
async function onRequestPost({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const tel = normTel(b.telefone), cpf = normCpf(b.cpf);
  if (!tel && !cpf)
    return J({ erro: "Informe um WhatsApp com DDD ou um CPF v\xE1lido." }, 400);
  if (!String(b.nome || "").trim())
    return J({ erro: "Informe o nome." }, 400);
  const L = await listClientes(env), outro = L.find((x) => x.id !== b.id && (tel && x.telefone === tel || cpf && x.cpf === cpf));
  if (outro)
    return J({ erro: `J\xE1 existe um cadastro com esse ${outro.telefone === tel ? "telefone" : "CPF"}: ${outro.nome || outro.id}.` }, 409);
  return J({ ok: true, cliente: await upsertCliente(env, b, !!b.id) });
}
__name(onRequestPost, "onRequestPost");
__name2(onRequestPost, "onRequestPost");
async function onRequestDelete2({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  const id = new URL(request.url).searchParams.get("id");
  const L = (await listClientes(env)).filter((x) => x.id !== id);
  await env.ESTOQUE.put("clientes", JSON.stringify(L));
  return J({ ok: true });
}
__name(onRequestDelete2, "onRequestDelete2");
__name2(onRequestDelete2, "onRequestDelete");
async function onRequestGet4({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let podeTrocar = true;
  if (s3.master) {
    const raw = await env.ESTOQUE.get("master", "json");
    podeTrocar = !(raw && raw.envTag === await envTag(env));
  }
  return J({ usuario: s3.usuario, nome: s3.nome, papel: s3.papel, master: !!s3.master, podeTrocar });
}
__name(onRequestGet4, "onRequestGet4");
__name2(onRequestGet4, "onRequestGet");
async function onRequestPost2({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const atual = String(b.atual || ""), nova = String(b.nova || ""), novoUsuario = String(b.usuario || s3.usuario).trim().toLowerCase();
  if (nova.length < 8)
    return J({ erro: "A nova senha precisa ter pelo menos 8 caracteres." }, 400);
  if (!/^[a-z0-9._-]{3,30}$/.test(novoUsuario))
    return J({ erro: "Usu\xE1rio: 3 a 30 letras min\xFAsculas, n\xFAmeros, ponto ou tra\xE7o." }, 400);
  const users = await kvJson(env, "users", []);
  if (s3.master) {
    const raw = await env.ESTOQUE.get("master", "json"), tag = await envTag(env);
    if (raw && raw.envTag === tag)
      return J({ erro: "O usu\xE1rio e a senha do administrador geral j\xE1 foram trocados uma vez pelo painel. Para trocar de novo, mude a senha ADMIN_PASSWORD no Cloudflare." }, 403);
    if (!await eq(atual, env.ADMIN_PASSWORD))
      return J({ erro: "Senha atual incorreta." }, 401);
    if (users.some((x) => x.usuario === novoUsuario))
      return J({ erro: "J\xE1 existe um usu\xE1rio com esse nome." }, 400);
    const salt = rnd(16);
    await env.ESTOQUE.put("master", JSON.stringify({ usuario: novoUsuario, nome: String(b.nome || "Administrador geral").slice(0, 60), salt, hash: await pbkdf2(nova, salt), envTag: tag, em: (/* @__PURE__ */ new Date()).toISOString() }));
    return J({ ok: true, usuario: novoUsuario }, 200, { "Set-Cookie": await makeCookie(env, novoUsuario) });
  }
  const u = users.find((x) => x.usuario === s3.usuario);
  if (!u)
    return J({ erro: "Usu\xE1rio n\xE3o encontrado." }, 404);
  if (!await eq(await pbkdf2(atual, u.salt), u.hash))
    return J({ erro: "Senha atual incorreta." }, 401);
  if (novoUsuario !== u.usuario) {
    const m = await getMaster(env);
    if (users.some((x) => x.usuario === novoUsuario) || m && m.usuario === novoUsuario || novoUsuario === "admin")
      return J({ erro: "Esse nome de usu\xE1rio j\xE1 est\xE1 em uso." }, 400);
    u.usuario = novoUsuario;
  }
  u.salt = rnd(16);
  u.hash = await pbkdf2(nova, u.salt);
  await env.ESTOQUE.put("users", JSON.stringify(users));
  return J({ ok: true, usuario: u.usuario }, 200, { "Set-Cookie": await makeCookie(env, u.usuario) });
}
__name(onRequestPost2, "onRequestPost2");
__name2(onRequestPost2, "onRequestPost");
var r2 = /* @__PURE__ */ __name2((v) => Math.round(Number(v) * 100) / 100, "r2");
function custoMedio(L, id) {
  let q = 0, t = 0;
  for (const e of L)
    if (String(e.id) === String(id)) {
      q += e.q;
      t += e.q * e.custo;
    }
  return q > 0 ? r2(t / q) : null;
}
__name(custoMedio, "custoMedio");
__name2(custoMedio, "custoMedio");
async function onRequestGet5({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  return J({ entradas: await kvJson(env, "entradas", []) });
}
__name(onRequestGet5, "onRequestGet5");
__name2(onRequestGet5, "onRequestGet");
async function onRequestPost3({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e2) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  const q = Number(b.q), custo = r2(b.custo);
  if (!Number.isInteger(q) || q < 1 || q > 1e5)
    return J({ erro: "Quantidade inv\xE1lida." }, 400);
  if (!(custo >= 0))
    return J({ erro: "Custo inv\xE1lido." }, 400);
  const items = await loadItems(env, request);
  const it = items.find((i) => String(i.id) === String(b.id));
  if (!it)
    return J({ erro: "Produto n\xE3o encontrado." }, 404);
  const L = await kvJson(env, "entradas", []);
  const data = /^\d{4}-\d{2}-\d{2}$/.test(b.data || "") ? b.data : new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10);
  const e = {
    eid: "E" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    em: (/* @__PURE__ */ new Date()).toISOString(),
    data,
    id: it.id,
    n: it.n,
    num: it.num || "",
    l: it.l || "",
    v: it.v || "",
    q,
    custo,
    preco: it.p,
    origem: String(b.origem || "").trim().slice(0, 120),
    obs: String(b.obs || "").trim().slice(0, 300),
    semEstoque: !!b.semEstoque,
    por: s3.nome || s3.usuario
  };
  L.unshift(e);
  if (!e.semEstoque)
    it.q = (it.q || 0) + q;
  const p = b.preco === "" || b.preco == null ? null : r2(b.preco);
  if (p != null && p >= 0) {
    it.p = p;
    e.preco = p;
    if (it.o && it.o <= p)
      delete it.o;
  }
  it.cu = custoMedio(L, it.id);
  await env.ESTOQUE.put("entradas", JSON.stringify(L.slice(0, 5e3)));
  await saveItems(env, items);
  return J({ ok: true, entrada: e, item: { id: it.id, q: it.q, p: it.p, o: it.o || 0, cu: it.cu } });
}
__name(onRequestPost3, "onRequestPost3");
__name2(onRequestPost3, "onRequestPost");
async function onRequestDelete3({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const eid = new URL(request.url).searchParams.get("eid");
  const L = await kvJson(env, "entradas", []);
  const k = L.findIndex((x) => x.eid === eid);
  if (k < 0)
    return J({ erro: "Lan\xE7amento n\xE3o encontrado." }, 404);
  const [e] = L.splice(k, 1);
  const items = await loadItems(env, request);
  const it = items.find((i) => String(i.id) === String(e.id));
  if (it) {
    if (!e.semEstoque)
      it.q = Math.max(0, (it.q || 0) - e.q);
    const cu = custoMedio(L, it.id);
    if (cu == null)
      delete it.cu;
    else
      it.cu = cu;
  }
  await env.ESTOQUE.put("entradas", JSON.stringify(L));
  if (it)
    await saveItems(env, items);
  return J({ ok: true, item: it ? { id: it.id, q: it.q, cu: it.cu ?? null } : null });
}
__name(onRequestDelete3, "onRequestDelete3");
__name2(onRequestDelete3, "onRequestDelete");
async function onRequestPost4({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const ct = request.headers.get("content-type") || "";
  if (!/^image\/(jpeg|png|webp)$/.test(ct))
    return J({ erro: "Envie uma imagem JPG, PNG ou WEBP." }, 400);
  const buf = await request.arrayBuffer();
  if (buf.byteLength > 3e6)
    return J({ erro: "Imagem muito grande (m\xE1x. 3 MB)." }, 400);
  const k = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await env.ESTOQUE.put("f:" + k, buf, { metadata: { ct } });
  return J({ url: "/api/foto/" + k });
}
__name(onRequestPost4, "onRequestPost4");
__name2(onRequestPost4, "onRequestPost");
var PERMITIDO = /^https:\/\/(repositorio\.sbrauble\.com|assets\.tcgdex\.net)\//;
async function onRequestGet6({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const u = new URL(request.url).searchParams.get("u") || "";
  if (!PERMITIDO.test(u))
    return J({ erro: "URL de imagem n\xE3o permitida." }, 400);
  const r = await fetch(u, { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!r.ok)
    return J({ erro: "Imagem indispon\xEDvel." }, 502);
  const ct = r.headers.get("content-type") || "image/jpeg";
  if (!/^image\//.test(ct))
    return J({ erro: "Resposta n\xE3o \xE9 imagem." }, 502);
  return new Response(r.body, { headers: { "content-type": ct, "cache-control": "private, max-age=86400" } });
}
__name(onRequestGet6, "onRequestGet6");
__name2(onRequestGet6, "onRequestGet");
async function onRequestPut2({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const items = await loadItems(env, request);
  const it = items.find((i) => String(i.id) === String(b.id));
  if (!it)
    return J({ erro: "Produto n\xE3o encontrado." }, 404);
  const p = Math.round(Number(b.p) * 100) / 100, q = Number(b.q), o = b.o === "" || b.o == null ? 0 : Math.round(Number(b.o) * 100) / 100;
  if (!(p >= 0) || !Number.isInteger(q) || q < 0)
    return J({ erro: "Pre\xE7o ou quantidade inv\xE1lidos." }, 400);
  it.p = p;
  it.q = q;
  if (o > p)
    it.o = o;
  else
    delete it.o;
  await saveItems(env, items);
  return J({ ok: true, item: { id: it.id, p: it.p, o: it.o || 0, q: it.q } });
}
__name(onRequestPut2, "onRequestPut2");
__name2(onRequestPut2, "onRequestPut");
async function onRequestPost5({ request, env }) {
  if (!env.ESTOQUE)
    return J({ erro: "O banco (KV ESTOQUE) n\xE3o est\xE1 ligado ao site." }, 503);
  const ip = request.headers.get("CF-Connecting-IP") || "x", rk = "rl:" + ip;
  const n = +await env.ESTOQUE.get(rk) || 0;
  if (n >= 8)
    return J({ erro: "Muitas tentativas. Aguarde 15 minutos." }, 429);
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const usuario = String(b.usuario || "admin").trim().toLowerCase().slice(0, 40), senha = String(b.senha || "");
  const users = await kvJson(env, "users", []);
  const u = users.find((x) => x.usuario === usuario);
  const m = await getMaster(env);
  let ok = false;
  if (m && usuario === m.usuario)
    ok = await eq(await pbkdf2(senha, m.salt), m.hash);
  else if (u)
    ok = await eq(await pbkdf2(senha, u.salt), u.hash);
  else if (!m && usuario === "admin" && env.ADMIN_PASSWORD)
    ok = await eq(senha, env.ADMIN_PASSWORD);
  if (!ok) {
    await env.ESTOQUE.put(rk, String(n + 1), { expirationTtl: 900 });
    await new Promise((r) => setTimeout(r, 1e3));
    return J({ erro: "Usu\xE1rio ou senha incorretos." }, 401);
  }
  return J({ ok: true }, 200, { "Set-Cookie": await makeCookie(env, usuario) });
}
__name(onRequestPost5, "onRequestPost5");
__name2(onRequestPost5, "onRequestPost");
async function onRequestPost6() {
  return new Response('{"ok":true}', { headers: { "content-type": "application/json", "Set-Cookie": "adm=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" } });
}
__name(onRequestPost6, "onRequestPost6");
__name2(onRequestPost6, "onRequestPost");
async function onRequestGet7({ request, env }) {
  const s3 = await getSession(request, env);
  const temUsuarios = env.ESTOQUE ? (await kvJson(env, "users", [])).length > 0 : false;
  return J({ admin: !!s3, usuario: s3 && s3.usuario, nome: s3 && s3.nome, papel: s3 && s3.papel, senha: !!env.ADMIN_PASSWORD || temUsuarios, kv: !!env.ESTOQUE });
}
__name(onRequestGet7, "onRequestGet7");
__name2(onRequestGet7, "onRequestGet");
var s = /* @__PURE__ */ __name2((v, n = 200) => String(v || "").trim().slice(0, n), "s");
var PG = { pix: "Pix", dinheiro: "Dinheiro", cartao: "Cart\xE3o", link: "Link de pagamento", outro: "Outro" };
async function onRequestPost7({ request, env }) {
  const [sess, err] = await need(request, env);
  if (err)
    return err;
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  const cfg = await readCfg(env);
  const items = comReservas(await loadItems(env, request), await reservas(env, cfg.reservaHoras));
  const linhas = [];
  let subtotal = 0;
  for (const l of (Array.isArray(b.itens) ? b.itens : []).slice(0, 100)) {
    const it = items.find((i) => String(i.id) === String(l.id));
    const q = Math.floor(Number(l.q));
    if (!it || !(q > 0))
      continue;
    if (q > it.q)
      return J({ erro: `S\xF3 h\xE1 ${it.q} de ${it.n} ${it.num || ""} livre${it.res ? ` (${it.res} reservada em outro pedido)` : ""}.` }, 409);
    const p = Number(l.p) >= 0 && l.p !== "" && l.p != null ? Math.round(Number(l.p) * 100) / 100 : it.p;
    linhas.push({ id: it.id, n: it.n, num: it.num || "", l: it.l || "", v: it.v || "", c: it.c || "", q, p });
    subtotal += q * p;
  }
  if (!linhas.length)
    return J({ erro: "Adicione pelo menos um item." }, 400);
  const nome = s(b.nome, 80);
  if (!nome)
    return J({ erro: "Informe o nome do cliente." }, 400);
  const tel = normTel(b.telefone), cpf = normCpf(b.cpf);
  subtotal = Math.round(subtotal * 100) / 100;
  const desconto = Math.min(subtotal, Math.max(0, Math.round((Number(b.desconto) || 0) * 100) / 100));
  const frete = Math.max(0, Math.round((Number(b.frete) || 0) * 100) / 100);
  const total = Math.round((subtotal - desconto + frete) * 100) / 100;
  const metodo = PG[b.pagamento] ? b.pagamento : "outro";
  const status = ["aguardando", "pago", "preparacao", "enviado", "entregue"].includes(b.status) ? b.status : "aguardando";
  let entrega;
  const be = b.entrega || {};
  if (be.tipo === "envio")
    entrega = { tipo: "envio", servico: s(be.servico, 60) || "Envio", prazo: "", preco: frete, cep: s(be.cep, 9), cpf, rua: s(be.rua, 200), comp: s(be.comp, 80), bairro: s(be.bairro, 80), cidade: s(be.cidade, 80) };
  else {
    const r = Number(be.ponto) >= 0 ? (cfg.retiradas || []).filter((x) => x.ativo !== false)[Number(be.ponto)] : null;
    entrega = r ? { tipo: "retirada", ponto: r.nome, endereco: r.endereco || "" } : { tipo: "retirada", ponto: "Combinado com o cliente", endereco: "" };
  }
  const d = new Date(Date.now() - 4 * 36e5);
  const id = d.toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const agora = (/* @__PURE__ */ new Date()).toISOString();
  const o = {
    id,
    em: agora,
    origem: "manual",
    status,
    pagamento: "manual_" + metodo,
    pagamentoTxt: PG[metodo],
    cliente: { nome, telefone: s(b.telefone, 20), cpf },
    obs: s(b.obs, 500),
    itens: linhas,
    subtotal,
    desconto,
    cupom: desconto ? "manual" : "",
    frete,
    total,
    entrega,
    baixado: false,
    historico: [{ em: agora, status: "aguardando", por: sess.usuario + " (manual)" }]
  };
  if (status !== "aguardando") {
    o.historico.push({ em: agora, status, por: sess.usuario });
    await baixarEstoque(env, request, o);
  }
  const out = { loja: (cfg.loja || {}).nome || "" };
  if (status === "aguardando" && (metodo === "link" || metodo === "cartao")) {
    try {
      const m = await linkMP(env, request, o, cfg);
      if (m) {
        o.mpPref = m.pref;
        o.mpLink = m.url;
      } else
        out.avisoLink = "Mercado Pago n\xE3o configurado: o link n\xE3o foi gerado.";
    } catch (e) {
      out.avisoLink = "N\xE3o deu para gerar o link do Mercado Pago agora.";
    }
  }
  await savePedido(env, o);
  let cli = null;
  try {
    cli = await upsertCliente(env, { nome, telefone: tel, cpf, cep: entrega.cep, rua: entrega.rua, comp: entrega.comp, bairro: entrega.bairro, cidade: entrega.cidade });
  } catch (e) {
  }
  const pix = (cfg.pagamentos || {}).pix || {};
  if (metodo === "pix" && status === "aguardando" && pix.chave)
    out.pix = { copiaecola: pixPayload(pix.chave, pix.nome, pix.cidade, total, id), chave: pix.chave, nome: pix.nome || "" };
  return J({ ...o, ...out, clienteId: cli && cli.id, reservaHoras: Number(cfg.reservaHoras) > 0 ? Number(cfg.reservaHoras) : 24 });
}
__name(onRequestPost7, "onRequestPost7");
__name2(onRequestPost7, "onRequestPost");
var CAD_RE = /^BV[A-Z0-9]{6}$/;
var ALFA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function novoCodigo() {
  const r = crypto.getRandomValues(new Uint8Array(6));
  return "BV" + [...r].map((x) => ALFA[x % ALFA.length]).join("");
}
__name(novoCodigo, "novoCodigo");
__name2(novoCodigo, "novoCodigo");
var vencido = /* @__PURE__ */ __name2((c) => !!c.validade && Date.now() > Date.parse(c.validade + "T23:59:59-04:00"), "vencido");
var brl = /* @__PURE__ */ __name2((v) => "R$ " + Number(v).toFixed(2).replace(".", ","), "brl");
async function cupomCadastro(env, request, codigo, subtotal, telefone, exigirTel) {
  const cod = String(codigo || "").trim().toUpperCase();
  if (!CAD_RE.test(cod))
    return null;
  const db = await getDB(env);
  if (!db)
    return { erro: "Cupom inv\xE1lido" };
  if (request && !await limite(db, request, "cupom", 40))
    return { erro: "Muitas tentativas de cupom hoje. Tente amanh\xE3 ou fale com a loja." };
  const c = await db.prepare("SELECT telefone, pct, minimo, validade, usado_em FROM cadastro WHERE codigo = ?1").bind(cod).first();
  if (!c)
    return { erro: "Cupom inv\xE1lido" };
  if (c.usado_em)
    return { erro: "Este cupom j\xE1 foi usado." };
  if (vencido(c))
    return { erro: "Cupom vencido" };
  const tel = normTel(telefone);
  if ((tel || exigirTel) && tel !== c.telefone)
    return { erro: "Este cupom \xE9 pessoal: use no pedido o mesmo WhatsApp do cadastro." };
  if (c.minimo && subtotal < Number(c.minimo))
    return { erro: "Cupom v\xE1lido para compras a partir de " + brl(c.minimo) };
  const desconto = Math.min(subtotal, Math.round(subtotal * Number(c.pct)) / 100);
  return { desconto, codigo: cod, descricao: Number(c.pct) + "% de desconto do cadastro", pessoal: true };
}
__name(cupomCadastro, "cupomCadastro");
__name2(cupomCadastro, "cupomCadastro");
async function usarCupomCadastro(env, codigo, pedido) {
  const db = await getDB(env);
  if (!db)
    return false;
  const r = await db.prepare("UPDATE cadastro SET usado_em = ?2, pedido = ?3 WHERE codigo = ?1 AND usado_em IS NULL").bind(codigo, (/* @__PURE__ */ new Date()).toISOString(), pedido).run();
  return !!(r && r.meta && r.meta.changes === 1);
}
__name(usarCupomCadastro, "usarCupomCadastro");
__name2(usarCupomCadastro, "usarCupomCadastro");
async function liberarCupomCadastro(env, codigo, pedido) {
  if (!CAD_RE.test(String(codigo || "")))
    return;
  const db = await getDB(env);
  if (!db)
    return;
  await db.prepare("UPDATE cadastro SET usado_em = NULL, pedido = NULL WHERE codigo = ?1 AND pedido = ?2").bind(codigo, pedido).run();
}
__name(liberarCupomCadastro, "liberarCupomCadastro");
__name2(liberarCupomCadastro, "liberarCupomCadastro");
var STATUS = ["aguardando", "pago", "preparacao", "enviado", "entregue", "cancelado", "recusado", "devolvido"];
async function onRequestGet8({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const o = await getPedido(env, id);
    return o ? J(o) : J({ erro: "N\xE3o encontrado" }, 404);
  }
  return J({ pedidos: await listPedidos(env) });
}
__name(onRequestGet8, "onRequestGet8");
__name2(onRequestGet8, "onRequestGet");
async function onRequestPut3({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const o = await getPedido(env, b.id);
  if (!o)
    return J({ erro: "Pedido n\xE3o encontrado" }, 404);
  if (b.status) {
    if (!STATUS.includes(b.status))
      return J({ erro: "Status inv\xE1lido" }, 400);
    if (["pago", "preparacao", "enviado", "entregue"].includes(b.status))
      await baixarEstoque(env, request, o);
    if (["cancelado", "recusado", "devolvido"].includes(b.status)) {
      await devolverEstoque(env, request, o);
      if (o.cupomCadastro)
        try {
          await liberarCupomCadastro(env, o.cupom, o.id);
        } catch (e) {
        }
    }
    o.status = b.status;
    o.historico.push({ em: (/* @__PURE__ */ new Date()).toISOString(), status: b.status, por: s3.usuario });
  }
  let novosAdd = null;
  if (Array.isArray(b.add) && b.add.length) {
    if (!["aguardando", "pago", "preparacao"].includes(o.status))
      return J({ erro: "S\xF3 d\xE1 para adicionar itens em pedido n\xE3o pago, pago ou em prepara\xE7\xE3o." }, 400);
    const cfg = await readCfg(env), items = await loadItems(env, request), r = await reservas(env, cfg.reservaHoras);
    if (o.status === "aguardando")
      for (const l of o.itens)
        r[l.id] = Math.max(0, (r[l.id] || 0) - l.q);
    const novos = [];
    for (const l of b.add.slice(0, 50)) {
      const it = items.find((i) => String(i.id) === String(l.id)), q = Math.floor(Number(l.q));
      if (!it || !(q > 0))
        continue;
      const usado = novos.filter((a) => String(a.id) === String(it.id)).reduce((t, a) => t + a.q, 0), livre = it.q - (r[it.id] || 0) - usado;
      if (q > livre)
        return J({ erro: `S\xF3 h\xE1 ${Math.max(0, livre)} de ${it.n} ${it.num || ""} livre.` }, 409);
      const p = l.p !== "" && l.p != null && Number(l.p) >= 0 ? Math.round(Number(l.p) * 100) / 100 : it.p;
      novos.push({ id: it.id, n: it.n, num: it.num || "", l: it.l || "", v: it.v || "", c: it.c || "", q, p });
    }
    if (!novos.length)
      return J({ erro: "Nada para adicionar." }, 400);
    for (const a of novos) {
      const ex = o.itens.find((x) => String(x.id) === String(a.id) && x.p === a.p);
      if (ex)
        ex.q += a.q;
      else
        o.itens.push({ ...a });
    }
    if (o.baixado) {
      for (const a of novos) {
        const it = items.find((i) => String(i.id) === String(a.id));
        if (it)
          it.q = Math.max(0, it.q - a.q);
      }
      await saveItems(env, items);
    }
    o.subtotal = Math.round(o.itens.reduce((t, l) => t + l.q * l.p, 0) * 100) / 100;
    o.desconto = Math.min(o.subtotal, o.desconto || 0);
    o.total = Math.round((o.subtotal - o.desconto + (o.frete || 0)) * 100) / 100;
    if (o.status === "aguardando" && (o.mpPref || o.mpLink)) {
      delete o.mpPref;
      delete o.mpLink;
      o.avisoLink = "O link de pagamento antigo n\xE3o vale mais: o total mudou.";
    }
    o.historico.push({ em: (/* @__PURE__ */ new Date()).toISOString(), status: o.status, por: s3.usuario, nota: "Itens adicionados: " + novos.map((a) => a.q + "x " + a.n).join(", ") });
    novosAdd = novos;
  }
  if (b.editar && typeof b.editar === "object") {
    const e = b.editar;
    if (!["aguardando", "pago", "preparacao"].includes(o.status))
      return J({ erro: "S\xF3 d\xE1 para editar pedido n\xE3o pago, pago ou em prepara\xE7\xE3o." }, 400);
    const r22 = /* @__PURE__ */ __name2((v) => Math.round(Number(v) * 100) / 100, "r2");
    const cfg = await readCfg(env), items = await loadItems(env, request), r = await reservas(env, cfg.reservaHoras);
    if (o.status === "aguardando")
      for (const l of o.itens)
        r[l.id] = Math.max(0, (r[l.id] || 0) - l.q);
    const antes = {};
    for (const l of o.itens)
      antes[l.id] = (antes[l.id] || 0) + l.q;
    const linhas = [];
    if (Array.isArray(e.itens)) {
      for (const l of e.itens.slice(0, 150)) {
        const q = Math.floor(Number(l.q));
        if (!(q > 0))
          continue;
        const it = items.find((i) => String(i.id) === String(l.id)), velho = o.itens.find((x) => String(x.id) === String(l.id));
        if (!it && !velho)
          continue;
        const base = it || velho;
        const p = l.p !== "" && l.p != null && Number(l.p) >= 0 ? r22(l.p) : velho ? velho.p : it.p;
        const ex = linhas.find((x) => String(x.id) === String(base.id) && x.p === p);
        if (ex)
          ex.q += q;
        else
          linhas.push({ id: base.id, n: base.n, num: base.num || "", l: base.l || "", v: base.v || "", c: base.c || "", q, p });
      }
      if (!linhas.length)
        return J({ erro: "O pedido precisa ter pelo menos um item. Para desistir de tudo, cancele o pedido." }, 400);
      const depois = {};
      for (const l of linhas)
        depois[l.id] = (depois[l.id] || 0) + l.q;
      const ids = /* @__PURE__ */ new Set([...Object.keys(antes), ...Object.keys(depois)]);
      for (const id of ids) {
        const it = items.find((i) => String(i.id) === String(id));
        const a = antes[id] || 0, d = depois[id] || 0;
        if (d <= a)
          continue;
        if (!it)
          return J({ erro: "Um dos produtos n\xE3o existe mais no estoque." }, 409);
        const livre = o.baixado ? it.q - (r[it.id] || 0) : it.q - (r[it.id] || 0) - a;
        if (d - a > livre)
          return J({ erro: `S\xF3 h\xE1 ${Math.max(0, livre)} de ${it.n} ${it.num || ""} livre para acrescentar.` }, 409);
      }
      if (o.baixado) {
        let mudou = false;
        for (const id of ids) {
          const it = items.find((i) => String(i.id) === String(id));
          const dif = (depois[id] || 0) - (antes[id] || 0);
          if (it && dif) {
            it.q = Math.max(0, it.q - dif);
            mudou = true;
          }
        }
        if (mudou)
          await saveItems(env, items);
      }
    }
    const nm = /* @__PURE__ */ __name2((id) => {
      const l = o.itens.find((x) => String(x.id) === String(id)) || linhas.find((x) => String(x.id) === String(id));
      return l ? (l.n + " " + (l.num || "")).trim() : id;
    }, "nm");
    const mud = [];
    if (linhas.length) {
      const depois = {};
      for (const l of linhas)
        depois[l.id] = (depois[l.id] || 0) + l.q;
      for (const id of /* @__PURE__ */ new Set([...Object.keys(antes), ...Object.keys(depois)])) {
        const a = antes[id] || 0, d = depois[id] || 0;
        if (a !== d)
          mud.push(d === 0 ? "removeu " + nm(id) : a === 0 ? "adicionou " + d + "x " + nm(id) : nm(id) + " " + a + "\u2192" + d);
      }
      for (const l of linhas) {
        const v = o.itens.find((x) => String(x.id) === String(l.id));
        if (v && v.p !== l.p && !o.itens.some((x) => String(x.id) === String(l.id) && x.p === l.p))
          mud.push(nm(l.id) + " R$ " + v.p.toFixed(2) + "\u2192" + l.p.toFixed(2));
      }
      o.itens = linhas;
    }
    o.subtotal = r22(o.itens.reduce((t, l) => t + l.q * l.p, 0));
    if (e.desconto != null && e.desconto !== "") {
      const dv = Math.max(0, r22(e.desconto));
      if (dv !== (o.desconto || 0))
        mud.push("desconto R$ " + dv.toFixed(2));
      o.desconto = dv;
      if (dv && !o.cupom)
        o.cupom = "manual";
      if (!dv)
        o.cupom = "";
    }
    o.desconto = Math.min(o.subtotal, o.desconto || 0);
    if (e.frete != null && e.frete !== "") {
      const fv = Math.max(0, r22(e.frete));
      if (fv !== (o.frete || 0))
        mud.push("frete R$ " + fv.toFixed(2));
      o.frete = fv;
      if (o.entrega)
        o.entrega.preco = fv;
    }
    o.total = r22(o.subtotal - o.desconto + (o.frete || 0));
    if (e.sinal != null && e.sinal !== "") {
      const sv = Math.min(o.total, Math.max(0, r22(e.sinal)));
      if (sv !== (o.sinal || 0))
        mud.push("sinal R$ " + sv.toFixed(2));
      o.sinal = sv;
    }
    if (e.cliente && typeof e.cliente === "object") {
      const c = o.cliente || {};
      const nome = String(e.cliente.nome || "").trim().slice(0, 80);
      if (nome && nome !== c.nome) {
        mud.push("cliente " + nome);
        c.nome = nome;
      }
      if (e.cliente.telefone != null && String(e.cliente.telefone) !== String(c.telefone || "")) {
        c.telefone = String(e.cliente.telefone).slice(0, 20);
        mud.push("telefone");
      }
      if (e.cliente.cpf != null) {
        const cpf = normCpf(e.cliente.cpf);
        if (cpf !== (c.cpf || "")) {
          c.cpf = cpf;
          mud.push("CPF");
        }
      }
      o.cliente = c;
    }
    if (e.entrega && typeof e.entrega === "object") {
      const be = e.entrega, s4 = /* @__PURE__ */ __name2((v, n = 200) => String(v || "").trim().slice(0, n), "s");
      let ent;
      if (be.tipo === "envio")
        ent = { tipo: "envio", servico: s4(be.servico, 60) || o.entrega && o.entrega.servico || "Envio", prazo: s4(be.prazo, 20) || o.entrega && o.entrega.prazo || "", preco: o.frete || 0, cep: s4(be.cep, 9), cpf: o.cliente && o.cliente.cpf || "", rua: s4(be.rua), comp: s4(be.comp, 80), bairro: s4(be.bairro, 80), cidade: s4(be.cidade, 80) };
      else {
        const rt = Number(be.ponto) >= 0 ? (cfg.retiradas || []).filter((x) => x.ativo !== false)[Number(be.ponto)] : null;
        ent = rt ? { tipo: "retirada", ponto: rt.nome, endereco: rt.endereco || "" } : { tipo: "retirada", ponto: "Combinado com o cliente", endereco: "" };
      }
      const chave = /* @__PURE__ */ __name2((x) => x ? (x.tipo === "envio" ? ["envio", x.cep, x.rua, x.comp, x.bairro, x.cidade] : ["retirada", x.ponto]).map((v) => String(v || "").trim()).join("|") : "", "chave");
      if (chave(ent) !== chave(o.entrega)) {
        mud.push(ent.tipo === "envio" ? "entrega por envio" : "retirada: " + ent.ponto);
        o.entrega = ent;
      }
    }
    if (typeof e.obs === "string")
      o.obs = e.obs.slice(0, 500);
    if (mud.length) {
      if (o.status === "aguardando" && (o.mpPref || o.mpLink)) {
        delete o.mpPref;
        delete o.mpLink;
        o.avisoLink = "O link de pagamento antigo n\xE3o vale mais: o pedido mudou.";
      }
      o.historico.push({ em: (/* @__PURE__ */ new Date()).toISOString(), status: o.status, por: s3.usuario, nota: "Editado: " + mud.join("; ") });
    }
    try {
      await upsertCliente(env, { nome: o.cliente.nome, telefone: normTel(o.cliente.telefone), cpf: o.cliente.cpf });
    } catch (er) {
    }
  }
  if (typeof b.rastreio === "string")
    o.rastreio = b.rastreio.slice(0, 60);
  if (typeof b.nota === "string")
    o.nota = b.nota.slice(0, 1e3);
  await savePedido(env, o);
  return J(novosAdd ? { ...o, adicionados: novosAdd } : o);
}
__name(onRequestPut3, "onRequestPut3");
__name2(onRequestPut3, "onRequestPut");
var ST = /* @__PURE__ */ new Set(["novo", "procurando", "encontrei", "avisado", "descartado"]);
async function onRequestGet9({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ procuras: [], semBanco: true });
  const r = await db.prepare("SELECT * FROM procura ORDER BY id DESC LIMIT 1000").all();
  return J({ procuras: r.results || [] });
}
__name(onRequestGet9, "onRequestGet9");
__name2(onRequestGet9, "onRequestGet");
async function onRequestPut4({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ erro: "Banco n\xE3o configurado." }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  const id = Number(b.id);
  if (!Number.isInteger(id))
    return J({ erro: "Pedido inv\xE1lido." }, 400);
  if (b.status !== void 0 && !ST.has(b.status))
    return J({ erro: "Situa\xE7\xE3o inv\xE1lida." }, 400);
  await db.prepare("UPDATE procura SET status = COALESCE(?2, status), nota = COALESCE(?3, nota) WHERE id = ?1").bind(id, b.status ?? null, b.nota === void 0 ? null : txt(b.nota, 300)).run();
  return J({ ok: true });
}
__name(onRequestPut4, "onRequestPut4");
__name2(onRequestPut4, "onRequestPut");
async function onRequestDelete4({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ erro: "Banco n\xE3o configurado." }, 503);
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id))
    return J({ erro: "Pedido inv\xE1lido." }, 400);
  await db.prepare("DELETE FROM procura WHERE id = ?1").bind(id).run();
  return J({ ok: true });
}
__name(onRequestDelete4, "onRequestDelete4");
__name2(onRequestDelete4, "onRequestDelete");
async function onRequestPut5({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  if (b.items !== void 0) {
    if (!Array.isArray(b.items))
      return J({ erro: "Lista de cartas inv\xE1lida." }, 400);
    for (const i of b.items)
      if (typeof i.n !== "string" || !i.n.trim() || typeof i.p !== "number" || !(i.p >= 0) || !Number.isInteger(i.q) || i.q < 0)
        return J({ erro: "Carta com nome, pre\xE7o ou quantidade inv\xE1lidos: " + (i.n || i.id) }, 400);
    await saveItems(env, b.items);
  }
  if (b.cfg !== void 0) {
    if (s3.papel !== "admin")
      return J({ erro: "S\xF3 administradores mudam as configura\xE7\xF5es." }, 403);
    if (typeof b.cfg !== "object" || Array.isArray(b.cfg))
      return J({ erro: "Configura\xE7\xE3o inv\xE1lida." }, 400);
    await env.ESTOQUE.put("cfg", JSON.stringify(b.cfg));
  }
  return J({ ok: true, em: (/* @__PURE__ */ new Date()).toISOString() });
}
__name(onRequestPut5, "onRequestPut5");
__name2(onRequestPut5, "onRequestPut");
var CAMPOS = ["superfrete", "melhorenvio", "frenet", "mercadopago"];
var mask = /* @__PURE__ */ __name2((v) => v ? "\u2022\u2022\u2022\u2022 " + String(v).slice(-4) : "", "mask");
async function onRequestGet10({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  const sec = await kvJson(env, "sec", {});
  const o = {};
  for (const c of CAMPOS)
    o[c] = mask(sec[c] || (c === "superfrete" ? env.SUPERFRETE_TOKEN : ""));
  return J(o);
}
__name(onRequestGet10, "onRequestGet10");
__name2(onRequestGet10, "onRequestGet");
async function onRequestPut6({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const sec = await kvJson(env, "sec", {});
  for (const c of CAMPOS) {
    if (b[c] === null)
      delete sec[c];
    else if (typeof b[c] === "string" && b[c].trim())
      sec[c] = b[c].trim().slice(0, 500);
  }
  await env.ESTOQUE.put("sec", JSON.stringify(sec));
  return J({ ok: true });
}
__name(onRequestPut6, "onRequestPut6");
__name2(onRequestPut6, "onRequestPut");
var pub = /* @__PURE__ */ __name2((u) => ({ usuario: u.usuario, nome: u.nome, papel: u.papel, criado: u.criado }), "pub");
async function onRequestGet11({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  return J({ usuarios: (await kvJson(env, "users", [])).map(pub), papeis: PAPEIS });
}
__name(onRequestGet11, "onRequestGet11");
__name2(onRequestGet11, "onRequestGet");
async function onRequestPost8({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const usuario = String(b.usuario || "").trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario))
    return J({ erro: "Usu\xE1rio: 3 a 30 letras min\xFAsculas, n\xFAmeros, ponto, tra\xE7o." }, 400);
  if (!PAPEIS[b.papel])
    return J({ erro: "Escolha o tipo de acesso." }, 400);
  const mm = await getMaster(env);
  if (usuario === "admin" || mm && mm.usuario === usuario)
    return J({ erro: "Esse nome \xE9 do administrador geral." }, 400);
  const users = await kvJson(env, "users", []);
  let u = users.find((x) => x.usuario === usuario);
  if (!u && String(b.senha || "").length < 8)
    return J({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
  if (!u) {
    u = { usuario, criado: (/* @__PURE__ */ new Date()).toISOString() };
    users.push(u);
  }
  u.nome = String(b.nome || usuario).slice(0, 60);
  u.papel = b.papel;
  if (b.senha) {
    if (String(b.senha).length < 8)
      return J({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
    u.salt = rnd(16);
    u.hash = await pbkdf2(String(b.senha), u.salt);
  }
  if (!users.some((x) => x.papel === "admin") && !env.ADMIN_PASSWORD)
    return J({ erro: "Precisa existir pelo menos um administrador." }, 400);
  await env.ESTOQUE.put("users", JSON.stringify(users));
  return J({ ok: true, usuarios: users.map(pub) });
}
__name(onRequestPost8, "onRequestPost8");
__name2(onRequestPost8, "onRequestPost");
async function onRequestDelete5({ request, env }) {
  const [s3, err] = await need(request, env, "admin");
  if (err)
    return err;
  const usuario = new URL(request.url).searchParams.get("u");
  if (usuario === s3.usuario)
    return J({ erro: "Voc\xEA n\xE3o pode apagar o pr\xF3prio usu\xE1rio." }, 400);
  let users = await kvJson(env, "users", []);
  users = users.filter((x) => x.usuario !== usuario);
  if (!users.some((x) => x.papel === "admin") && !env.ADMIN_PASSWORD)
    return J({ erro: "Precisa existir pelo menos um administrador." }, 400);
  await env.ESTOQUE.put("users", JSON.stringify(users));
  return J({ ok: true, usuarios: users.map(pub) });
}
__name(onRequestDelete5, "onRequestDelete5");
__name2(onRequestDelete5, "onRequestDelete");
async function onRequestGet12({ request, env }) {
  const [s3, err] = await need(request, env);
  if (err)
    return err;
  const db = await getDB(env);
  if (!db)
    return J({ semBanco: true });
  const dias = Math.max(1, Math.min(180, Number(new URL(request.url).searchParams.get("dias")) || 7));
  const de = diaHoje(Date.now() - (dias - 1) * 864e5);
  await db.batch([db.prepare("DELETE FROM ev WHERE dia < ?1").bind(diaHoje(Date.now() - 180 * 864e5)), db.prepare("DELETE FROM lim WHERE substr(k, instr(k, ':') + 1, 10) < ?1").bind(diaHoje(Date.now() - 3 * 864e5))]);
  const q = /* @__PURE__ */ __name2((sql, ...a) => db.prepare(sql).bind(de, ...a), "q");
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
__name(onRequestGet12, "onRequestGet12");
__name2(onRequestGet12, "onRequestGet");
async function onRequestGet13({ params, env }) {
  if (!env.ESTOQUE || !/^[a-z0-9]{6,30}$/.test(params.k))
    return new Response("n\xE3o encontrada", { status: 404 });
  const r = await env.ESTOQUE.getWithMetadata("f:" + params.k, "arrayBuffer");
  if (!r || !r.value)
    return new Response("n\xE3o encontrada", { status: 404 });
  return new Response(r.value, { headers: { "content-type": r.metadata && r.metadata.ct || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
}
__name(onRequestGet13, "onRequestGet13");
__name2(onRequestGet13, "onRequestGet");
var EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
var dataBR = /* @__PURE__ */ __name2((d) => d ? d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4) : "", "dataBR");
var temCupom = /* @__PURE__ */ __name2((c) => CAD_RE.test(String(c.codigo || "")), "temCupom");
var resposta = /* @__PURE__ */ __name2((c, nome, ja) => temCupom(c) ? { ok: true, cupom: true, ja: !!ja, nome, codigo: c.codigo, pct: c.pct, minimo: c.minimo || 0, validade: c.validade || "", validadeBR: dataBR(c.validade) } : { ok: true, cupom: false, ja: !!ja, nome }, "resposta");
var codigoSem = /* @__PURE__ */ __name2(() => "SC" + [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join(""), "codigoSem");
function regraCupom(K) {
  const pct = Math.min(90, Math.max(1, Number(K.pct) || 5)), minimo = Math.max(0, Number(K.minimo) || 0);
  const dias = Math.max(0, Math.floor(Number(K.validadeDias) || 0));
  const validade = dias ? new Date(Date.now() - 4 * 36e5 + dias * 864e5).toISOString().slice(0, 10) : "";
  return { pct, minimo, validade };
}
__name(regraCupom, "regraCupom");
__name2(regraCupom, "regraCupom");
async function onRequestPost9({ request, env }) {
  const cfg = await readCfg(env), K = cfg.cadastro || {}, comCupom = !!K.cupom;
  if (!K.ativo)
    return J({ erro: "O cadastro n\xE3o est\xE1 dispon\xEDvel agora." }, 403);
  const db = await getDB(env);
  if (!db)
    return J({ erro: "Este recurso ainda n\xE3o est\xE1 dispon\xEDvel." }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  if (b.site)
    return J({ ok: true, robo: true });
  const nome = txt(b.nome, 60), telefone = normTel(b.telefone), email = txt(b.email, 120).toLowerCase(), origem2 = txt(b.origem, 40);
  if (nome.length < 2)
    return J({ erro: "Escreva seu nome.", campo: "nome" }, 400);
  if (!telefone)
    return J({ erro: "Escreva seu WhatsApp com DDD.", campo: "telefone" }, 400);
  if (!EMAIL.test(email))
    return J({ erro: "Escreva um e-mail v\xE1lido.", campo: "email" }, 400);
  if (b.aceite !== true)
    return J({ erro: comCupom ? "Marque que aceita receber as ofertas para ganhar o cupom." : "Marque que aceita receber as ofertas.", campo: "aceite" }, 400);
  if (!await limite(db, request, "cadastro", 20))
    return J({ erro: "Muitos cadastros feitos daqui hoje. Tente amanh\xE3 ou fale com a loja no WhatsApp." }, 429);
  const L = (await db.prepare("SELECT * FROM cadastro WHERE telefone = ?1 OR email = ?2 LIMIT 2").bind(telefone, email).all()).results || [];
  if (L.length) {
    const c2 = L.find((x) => x.telefone === telefone && x.email === email);
    if (!c2)
      return J({ erro: "Esse WhatsApp ou e-mail j\xE1 foi cadastrado. Se precisar mudar algo, fale com a loja no WhatsApp." }, 409);
    if (temCupom(c2)) {
      if (c2.usado_em)
        return J({ erro: "Voc\xEA j\xE1 est\xE1 cadastrado e j\xE1 usou o seu cupom de boas-vindas. Obrigado!" }, 409);
      if (vencido(c2))
        return J({ erro: "Voc\xEA j\xE1 est\xE1 cadastrado, mas o seu cupom venceu. Fale com a loja no WhatsApp." }, 409);
      return J(resposta(c2, nome, true));
    }
    if (comCupom) {
      const r3 = regraCupom(K);
      for (let k = 0; k < 4; k++) {
        const codigo = novoCodigo();
        try {
          const u = await db.prepare("UPDATE cadastro SET codigo = ?2, pct = ?3, minimo = ?4, validade = ?5 WHERE id = ?1 AND codigo = ?6").bind(c2.id, codigo, r3.pct, r3.minimo, r3.validade, c2.codigo).run();
          if (u.meta && u.meta.changes === 1)
            return J(resposta({ codigo, ...r3 }, nome, true));
          const x = await db.prepare("SELECT * FROM cadastro WHERE id = ?1").bind(c2.id).first();
          if (x && temCupom(x))
            return J(resposta(x, nome, true));
        } catch (e) {
        }
      }
      return J({ erro: "N\xE3o consegui gerar o cupom agora. Tente de novo." }, 500);
    }
    return J(resposta(c2, nome, true));
  }
  const r = comCupom ? regraCupom(K) : { pct: 0, minimo: 0, validade: "" };
  let c = null;
  for (let k = 0; k < 4 && !c; k++) {
    const codigo = comCupom ? novoCodigo() : codigoSem();
    try {
      await db.prepare("INSERT INTO cadastro (em, nome, telefone, email, codigo, pct, minimo, validade, origem, aceite) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,1)").bind((/* @__PURE__ */ new Date()).toISOString(), nome, telefone, email, codigo, r.pct, r.minimo, r.validade, origem2).run();
      c = { codigo, ...r };
    } catch (e) {
      const x = await db.prepare("SELECT * FROM cadastro WHERE telefone = ?1").bind(telefone).first();
      if (x) {
        if (x.email !== email)
          return J({ erro: "Esse WhatsApp j\xE1 foi cadastrado." }, 409);
        return J(resposta(x, nome, true));
      }
    }
  }
  if (!c)
    return J({ erro: "N\xE3o consegui fazer o cadastro agora. Tente de novo." }, 500);
  try {
    await upsertCliente(env, { nome, telefone, email });
  } catch (e) {
  }
  return J(resposta(c, nome, false));
}
__name(onRequestPost9, "onRequestPost9");
__name2(onRequestPost9, "onRequestPost");
async function onRequestPost10({ request, env }) {
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const codigo = String(b.codigo || "").slice(0, 40), subtotal = Number(b.subtotal) || 0;
  let r = aplicarCupom(await readCfg(env), codigo, subtotal);
  if (r.erro === "Cupom inv\xE1lido")
    r = await cupomCadastro(env, request, codigo, subtotal, b.telefone, false) || r;
  return J(r, r.erro ? 400 : 200);
}
__name(onRequestPost10, "onRequestPost10");
__name2(onRequestPost10, "onRequestPost");
var TIPOS = /* @__PURE__ */ new Set(["view", "card", "cart", "search", "order"]);
var ORIG = { whats: "WhatsApp", whatsapp: "WhatsApp", wa: "WhatsApp", insta: "Instagram", instagram: "Instagram", ig: "Instagram", face: "Facebook", facebook: "Facebook", fb: "Facebook", google: "Google", tiktok: "TikTok", grupo: "Grupo WhatsApp", status: "Status WhatsApp" };
function origem(o, ref, ua) {
  o = txt(o, 30).toLowerCase();
  if (o)
    return ORIG[o] || txt(o, 30);
  if (/Instagram/i.test(ua))
    return "Instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua))
    return "Facebook";
  let h = "";
  try {
    h = new URL(ref).hostname.replace(/^www\./, "");
  } catch (e) {
  }
  if (!h)
    return "Direto";
  if (/whatsapp|wa\.me/.test(h))
    return "WhatsApp";
  if (/instagram/.test(h))
    return "Instagram";
  if (/facebook|fb\.com/.test(h))
    return "Facebook";
  if (/google\./.test(h))
    return "Google";
  if (/tiktok/.test(h))
    return "TikTok";
  if (/cartinhasgabriel|pages\.dev/.test(h))
    return "Direto";
  return txt(h, 40);
}
__name(origem, "origem");
__name2(origem, "origem");
async function onRequestPost11({ request, env }) {
  const db = await getDB(env);
  if (!db)
    return J({ ok: false });
  const ua = request.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|headless|lighthouse/i.test(ua))
    return J({ ok: true });
  if (await getSession(request, env).catch(() => null))
    return J({ ok: true, equipe: true });
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "x" }, 400);
  }
  const E = Array.isArray(b.e) ? b.e.slice(0, 40) : [];
  if (!E.length)
    return J({ ok: true });
  if (!await limite(db, request, "ev", 800, E.length))
    return J({ ok: true, limite: true });
  const vid = txt(b.v, 24).replace(/[^\w-]/g, ""), sid = txt(b.s, 24).replace(/[^\w-]/g, "");
  if (!vid || !sid)
    return J({ erro: "x" }, 400);
  const src = origem(b.o, b.r, ua), dev = /Mobi|Android|iPhone|iPad/i.test(ua) ? "Celular" : "Computador";
  const em = Date.now(), dia = diaHoje(em);
  const st = db.prepare("INSERT INTO ev (em, dia, vid, sid, t, card, q, n, src, dev) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)");
  const rows = E.filter((e) => e && TIPOS.has(e.t)).map((e) => st.bind(
    em,
    dia,
    vid,
    sid,
    e.t,
    e.c != null ? txt(e.c, 20) : null,
    e.t === "search" ? txt(e.q, 60).toLowerCase() : null,
    Number.isFinite(+e.n) ? Math.max(0, Math.min(9999, Math.round(+e.n))) : null,
    src,
    dev
  ));
  if (rows.length)
    await db.batch(rows);
  return J({ ok: true });
}
__name(onRequestPost11, "onRequestPost11");
__name2(onRequestPost11, "onRequestPost");
var PERMITIDO2 = /^https:\/\/(repositorio\.sbrauble\.com|assets\.tcgdex\.net)\//;
async function onRequestGet14({ request }) {
  const u = new URL(request.url).searchParams.get("u") || "";
  if (!PERMITIDO2.test(u))
    return new Response("URL de imagem n\xE3o permitida.", { status: 400 });
  const r = await fetch(u, { cf: { cacheTtl: 604800, cacheEverything: true } });
  const ct = r.headers.get("content-type") || "";
  if (!r.ok || !/^image\//.test(ct))
    return new Response("Imagem indispon\xEDvel.", { status: 502 });
  return new Response(r.body, { headers: { "content-type": ct, "cache-control": "public, max-age=604800", "access-control-allow-origin": "*" } });
}
__name(onRequestGet14, "onRequestGet14");
__name2(onRequestGet14, "onRequestGet");
async function onRequestGet15({ env, request }) {
  const cfg = await readCfg(env);
  let items = await loadItems(env, request);
  const todos = new URL(request.url).searchParams.get("todos") === "1" && await getSession(request, env);
  if (env.ESTOQUE && !todos)
    items = comReservas(items, await reservas(env, cfg.reservaHoras));
  if (!todos)
    items = items.map((i) => {
      if (i.cu === void 0)
        return i;
      const { cu, ...r } = i;
      return r;
    });
  const pub2 = { ...cfg };
  delete pub2.cupons;
  const K = cfg.cadastro || {};
  pub2.cadastro = K.ativo ? { ativo: true, cupom: !!K.cupom, pct: K.pct, minimo: K.minimo, validadeDias: K.validadeDias, segundos: K.segundos, titulo: K.titulo, texto: K.texto } : { ativo: false };
  pub2.temCupom = (cfg.cupons || []).some((c) => c.ativo !== false) || !!(K.ativo && K.cupom);
  return J({ items, cfg: pub2, kv: !!env.ESTOQUE });
}
__name(onRequestGet15, "onRequestGet15");
__name2(onRequestGet15, "onRequestGet");
var s2 = /* @__PURE__ */ __name2((v, n = 200) => String(v || "").trim().slice(0, n), "s");
var brl2 = /* @__PURE__ */ __name2((v) => "R$ " + v.toFixed(2).replace(".", ","), "brl");
async function onRequestPost12({ request, env }) {
  if (!env.ESTOQUE)
    return J({ erro: "Loja sem banco configurado." }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Pedido inv\xE1lido." }, 400);
  }
  const cfg = await readCfg(env), items = comReservas(await loadItems(env, request), await reservas(env, cfg.reservaHoras));
  const linhas = [];
  let subtotal = 0;
  for (const l of (Array.isArray(b.itens) ? b.itens : []).slice(0, 100)) {
    const it = items.find((i) => String(i.id) === String(l.id));
    const q = Math.floor(Number(l.q));
    if (!it || !(q > 0))
      continue;
    if (q > it.q)
      return J({ erro: `S\xF3 temos ${it.q} de ${it.n} ${it.num || ""}. Ajuste o carrinho.` }, 409);
    linhas.push({ id: it.id, n: it.n, num: it.num, l: it.l, v: it.v || "", c: it.c, q, p: it.p });
    subtotal += q * it.p;
  }
  if (!linhas.length)
    return J({ erro: "Seu carrinho est\xE1 vazio." }, 400);
  subtotal = Math.round(subtotal * 100) / 100;
  const nome = s2(b.nome, 80);
  if (!nome)
    return J({ erro: "Informe seu nome." }, 400);
  const ent = b.entrega || {};
  let entrega, frete = 0;
  if (ent.tipo === "envio") {
    const cep = s2(ent.cep, 9).replace(/\D/g, "");
    const cot = await cotarFrete(env, cep, subtotal);
    const op = (cot.opcoes || []).find((o2) => o2.nome === ent.servico);
    if (!op)
      return J({ erro: "Calcule o frete de novo e escolha uma op\xE7\xE3o." }, 400);
    frete = op.preco;
    entrega = { tipo: "envio", servico: op.nome, prazo: op.prazo, preco: op.preco, cep, cpf: s2(ent.cpf, 14), rua: s2(ent.rua), comp: s2(ent.comp), bairro: s2(ent.bairro, 80), cidade: s2(ent.cidade, 80) };
    if (entrega.cpf.replace(/\D/g, "").length !== 11 || !entrega.rua || !entrega.bairro || !entrega.cidade)
      return J({ erro: "Preencha CPF e endere\xE7o completos." }, 400);
  } else {
    const r = (cfg.retiradas || []).filter((x) => x.ativo !== false)[Number(ent.ponto)];
    if (!r)
      return J({ erro: "Escolha onde retirar." }, 400);
    entrega = { tipo: "retirada", ponto: r.nome, endereco: r.endereco };
  }
  let cp = aplicarCupom(cfg, s2(b.cupom, 40), subtotal);
  if (cp.erro === "Cupom inv\xE1lido")
    cp = await cupomCadastro(env, request, s2(b.cupom, 40), subtotal, b.telefone, true) || cp;
  if (cp.erro)
    return J({ erro: cp.erro }, 400);
  const total = Math.round((subtotal - cp.desconto + frete) * 100) / 100;
  const pg = cfg.pagamentos, metodo = b.pagamento;
  if (!pg[metodo] || !pg[metodo].ativo)
    return J({ erro: "Forma de pagamento indispon\xEDvel." }, 400);
  const d = new Date(Date.now() - 4 * 36e5);
  const id = d.toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const o = { id, em: (/* @__PURE__ */ new Date()).toISOString(), status: "aguardando", pagamento: metodo, cliente: { nome, telefone: s2(b.telefone, 20) }, obs: s2(b.obs, 500), itens: linhas, subtotal, desconto: cp.desconto, cupom: cp.codigo || "", frete, total, entrega, baixado: false, historico: [{ em: (/* @__PURE__ */ new Date()).toISOString(), status: "aguardando" }] };
  const resumo = linhas.map((l) => `\u2022 ${l.q}x ${l.n} ${l.num} ${l.l}${l.v ? " " + l.v : ""} (${l.c}) \u2014 ${brl2(l.q * l.p)}`).join("\n");
  const rec = entrega.tipo === "envio" ? `Envio: ${entrega.servico} (${brl2(frete)})
${entrega.rua}${entrega.comp ? ", " + entrega.comp : ""} \u2013 ${entrega.bairro} \u2013 ${entrega.cidade}
CEP ${entrega.cep} \xB7 CPF ${entrega.cpf}` : `Retirada: ${entrega.ponto}`;
  const pgTxt = { whatsapp: "Pix pelo WhatsApp", pix: "Pix (QR Code no site)", mp: "Mercado Pago" }[metodo];
  const msg = `Ol\xE1! Pedido ${id}

${resumo}

${cp.desconto ? `Cupom ${cp.codigo}: -${brl2(cp.desconto)}
` : ""}Total: ${brl2(total)}
Pagamento: ${pgTxt}
Nome: ${nome}
${rec}${o.obs ? "\nObs.: " + o.obs : ""}`;
  const out = { id, total, subtotal, desconto: cp.desconto, frete, whatsapp: "https://wa.me/" + String(cfg.loja.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(msg) };
  if (metodo === "pix") {
    if (!pg.pix.chave)
      return J({ erro: "Pix n\xE3o configurado." }, 400);
    out.pix = { copiaecola: pixPayload(pg.pix.chave, pg.pix.nome, pg.pix.cidade, total, id), chave: pg.pix.chave, nome: pg.pix.nome };
  }
  if (metodo === "mp") {
    const sec = await readSec(env);
    if (!sec.mercadopago)
      return J({ erro: "Mercado Pago n\xE3o configurado." }, 400);
    const origin = new URL(request.url).origin;
    const its = linhas.map((l) => ({ title: `${l.n} ${l.num} ${l.l}`.slice(0, 250), quantity: l.q, unit_price: l.p, currency_id: "BRL" }));
    if (frete)
      its.push({ title: "Frete " + entrega.servico, quantity: 1, unit_price: frete, currency_id: "BRL" });
    const body = { items: its, external_reference: id, payer: { name: nome }, back_urls: { success: origin + "/?pedido=" + id, failure: origin + "/?pedido=" + id, pending: origin + "/?pedido=" + id }, auto_return: "approved", notification_url: origin + "/api/mp-webhook", statement_descriptor: String(cfg.loja.nome).slice(0, 13) };
    if (cp.desconto)
      body.items = [{ title: "Pedido " + id + " (" + linhas.reduce((a, l) => a + l.q, 0) + " itens, cupom " + cp.codigo + ")", quantity: 1, unit_price: total, currency_id: "BRL" }];
    const r = await fetch("https://api.mercadopago.com/checkout/preferences", { method: "POST", headers: { Authorization: "Bearer " + sec.mercadopago, "Content-Type": "application/json", "X-Idempotency-Key": id }, body: JSON.stringify(body) });
    const dj = await r.json().catch(() => ({}));
    if (!r.ok || !dj.init_point)
      return J({ erro: "Mercado Pago recusou o pedido. Tente outra forma de pagamento." }, 502);
    out.mp = dj.init_point;
    o.mpPref = dj.id;
  }
  if (cp.pessoal) {
    if (!await usarCupomCadastro(env, cp.codigo, id))
      return J({ erro: "Este cupom acabou de ser usado em outro pedido." }, 409);
    o.cupomCadastro = true;
  }
  await savePedido(env, o);
  try {
    const E = o.entrega || {};
    await upsertCliente(env, { nome, telefone: o.cliente.telefone, cpf: E.cpf, cep: E.cep, rua: E.rua, comp: E.comp, bairro: E.bairro, cidade: E.cidade });
  } catch (e) {
  }
  return J(out);
}
__name(onRequestPost12, "onRequestPost12");
__name2(onRequestPost12, "onRequestPost");
async function onRequestGet16({ request, env }) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[0-9]{6}-[A-Z0-9]{4}$/.test(id))
    return J({ erro: "Pedido inv\xE1lido" }, 400);
  const o = await getPedido(env, id);
  if (!o)
    return J({ erro: "Pedido n\xE3o encontrado" }, 404);
  return J({ id: o.id, status: o.status, total: o.total });
}
__name(onRequestGet16, "onRequestGet16");
__name2(onRequestGet16, "onRequestGet");
var IDIOMAS = /* @__PURE__ */ new Set(["", "PT", "EN", "JP", "CN", "Qualquer"]);
async function onRequestPost13({ request, env }) {
  const db = await getDB(env);
  if (!db)
    return J({ erro: "Este recurso ainda n\xE3o est\xE1 dispon\xEDvel." }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return J({ erro: "Dados inv\xE1lidos." }, 400);
  }
  if (b.site)
    return J({ ok: true });
  const carta = txt(b.carta, 80), codigo = txt(b.codigo, 24).toUpperCase(), nome = txt(b.nome, 60), whats = normTel(b.whats);
  const idioma = IDIOMAS.has(b.idioma) ? b.idioma : "", obs = txt(b.obs, 300);
  if (carta.length < 2)
    return J({ erro: "Escreva o nome da carta." }, 400);
  if (!/^[A-Z0-9][A-Z0-9 \/.\-]{0,23}$/.test(codigo))
    return J({ erro: "Escreva o c\xF3digo da carta (o n\xFAmero que fica embaixo, ex.: 025/165)." }, 400);
  if (nome.length < 2)
    return J({ erro: "Escreva seu nome." }, 400);
  if (!whats)
    return J({ erro: "Escreva seu WhatsApp com DDD." }, 400);
  if (!await limite(db, request, "procura", 8))
    return J({ erro: "Voc\xEA j\xE1 mandou v\xE1rios pedidos hoje. Tente de novo amanh\xE3 ou fale no WhatsApp." }, 429);
  await db.prepare("INSERT INTO procura (em, nome, whats, carta, codigo, idioma, obs, status) VALUES (?1,?2,?3,?4,?5,?6,?7,'novo')").bind((/* @__PURE__ */ new Date()).toISOString(), nome, whats, carta, codigo, idioma, obs).run();
  return J({ ok: true });
}
__name(onRequestPost13, "onRequestPost13");
__name2(onRequestPost13, "onRequestPost");
async function onRequest({ request, env }) {
  const u = new URL(request.url);
  let b = {};
  try {
    b = await request.json();
  } catch (e) {
  }
  const tipo = u.searchParams.get("type") || u.searchParams.get("topic") || b.type || b.topic;
  const pid = u.searchParams.get("data.id") || u.searchParams.get("id") || b.data && b.data.id;
  if (tipo !== "payment" || !pid || !/^\d+$/.test(String(pid)))
    return J({ ok: true });
  const sec = await readSec(env);
  if (!sec.mercadopago)
    return J({ ok: true });
  const r = await fetch("https://api.mercadopago.com/v1/payments/" + pid, { headers: { Authorization: "Bearer " + sec.mercadopago } });
  if (!r.ok)
    return J({ ok: true });
  const p = await r.json();
  const o = await getPedido(env, p.external_reference);
  if (!o)
    return J({ ok: true });
  if (Math.abs(Number(p.transaction_amount) - o.total) > 0.05) {
    o.alerta = "Valor pago diferente do total";
    await savePedido(env, o);
    return J({ ok: true });
  }
  const map = { approved: "pago", rejected: "recusado", cancelled: "cancelado", refunded: "devolvido", in_process: "aguardando", pending: "aguardando" };
  const st = map[p.status] || o.status;
  if (st !== o.status) {
    o.status = st;
    o.mpPagamento = String(pid);
    o.historico.push({ em: (/* @__PURE__ */ new Date()).toISOString(), status: st, por: "Mercado Pago" });
    if (st === "pago")
      await baixarEstoque(env, request, o);
    if (["cancelado", "devolvido", "recusado"].includes(st))
      await devolverEstoque(env, request, o);
    await savePedido(env, o);
  }
  return J({ ok: true });
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
async function onRequestGet17({ request, env }) {
  const u = new URL(request.url);
  const r = await cotarFrete(env, u.searchParams.get("cep"), Number(u.searchParams.get("valor")) || 0);
  return J(r, r.erro ? 400 : 200);
}
__name(onRequestGet17, "onRequestGet17");
__name2(onRequestGet17, "onRequestGet");
var routes = [
  {
    routePath: "/api/admin/cadastros",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete]
  },
  {
    routePath: "/api/admin/cadastros",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/admin/cadastros",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut]
  },
  {
    routePath: "/api/admin/cfg",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/admin/clientes",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete2]
  },
  {
    routePath: "/api/admin/clientes",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/admin/clientes",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/admin/conta",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/admin/conta",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/admin/entradas",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete3]
  },
  {
    routePath: "/api/admin/entradas",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet5]
  },
  {
    routePath: "/api/admin/entradas",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/admin/foto",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/admin/img",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet6]
  },
  {
    routePath: "/api/admin/item",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut2]
  },
  {
    routePath: "/api/admin/login",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  },
  {
    routePath: "/api/admin/logout",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost6]
  },
  {
    routePath: "/api/admin/me",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet7]
  },
  {
    routePath: "/api/admin/pedido-manual",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost7]
  },
  {
    routePath: "/api/admin/pedidos",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet8]
  },
  {
    routePath: "/api/admin/pedidos",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut3]
  },
  {
    routePath: "/api/admin/procuras",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete4]
  },
  {
    routePath: "/api/admin/procuras",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet9]
  },
  {
    routePath: "/api/admin/procuras",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut4]
  },
  {
    routePath: "/api/admin/salvar",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut5]
  },
  {
    routePath: "/api/admin/segredos",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet10]
  },
  {
    routePath: "/api/admin/segredos",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut6]
  },
  {
    routePath: "/api/admin/usuarios",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete5]
  },
  {
    routePath: "/api/admin/usuarios",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet11]
  },
  {
    routePath: "/api/admin/usuarios",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost8]
  },
  {
    routePath: "/api/admin/visitas",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet12]
  },
  {
    routePath: "/api/foto/:k",
    mountPath: "/api/foto",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet13]
  },
  {
    routePath: "/api/cadastro",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost9]
  },
  {
    routePath: "/api/cupom",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost10]
  },
  {
    routePath: "/api/ev",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost11]
  },
  {
    routePath: "/api/imgp",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet14]
  },
  {
    routePath: "/api/loja",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet15]
  },
  {
    routePath: "/api/pedido",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost12]
  },
  {
    routePath: "/api/pedido-status",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet16]
  },
  {
    routePath: "/api/procura",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost13]
  },
  {
    routePath: "/api/mp-webhook",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/frete",
    mountPath: "/",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet17]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult) {
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: mountMatchResult.path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: () => {
            isFailOpen = true;
          }
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = /* @__PURE__ */ __name(class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
}, "__Facade_ScheduledController__");
__name2(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-iveWuy/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-iveWuy/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__2, "__Facade_ScheduledController__");
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.7048765990221058.js.map
