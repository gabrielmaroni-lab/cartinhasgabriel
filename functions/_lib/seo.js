// Google: endereço oficial do site, lista leve do estoque (fotos como arquivos) e utilidades das páginas públicas.
import { loadItems, readCfg } from "./core.js";

const VERSAO_PUB = 2; // muda quando o formato da lista leve mudar
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const brl = v => "R$ " + Number(v || 0).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const IDIOMA = { PT: "Português", EN: "Inglês", JP: "Japonês", CN: "Chinês", ES: "Espanhol", FR: "Francês", DE: "Alemão", IT: "Italiano", KR: "Coreano" };
export const ESTADO = { NM: "NM (quase perfeita)", SP: "SP (pouco jogada)", MP: "MP (jogada)", HP: "HP (muito jogada)", D: "Danificada", M: "Mint (perfeita)" };

export function slug(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/&/g, " e ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
export const slugCarta = i => (String(i.id) + "-" + slug([i.n, i.num, i.l, i.v].filter(Boolean).join(" "))).replace(/-+$/, "");
export const urlCarta = i => "/carta/" + slugCarta(i);
export const urlGrupo = g => "/cartas#" + slug(g);

// Endereço oficial (sem o prefixo das prévias do Cloudflare) e se é uma prévia, que não deve aparecer no Google
export function origem(request) {
  const u = new URL(request.url);
  const m = u.host.match(/^[0-9a-f]{8}\.(.+\.pages\.dev)$/);
  return { url: u.protocol + "//" + (m ? m[1] : u.host) };
}
export const ehPrevia = request => /^[0-9a-f]{8}\..+\.pages\.dev$/.test(new URL(request.url).host);

async function sha16(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
}
export { sha16 };
const extDe = u => ({ "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[(u.match(/^data:([^;,]+)/) || [])[1]] || "jpg");

// Lista pública do estoque sem as fotos embutidas: cada foto vira um endereço.
// Fotos que já existem como arquivo (img/c/index.json) usam o arquivo; as novas saem por /api/ci/<hash>.
export async function loadPub(env, request) {
  let fileEm = "", man = { v: 0, h: [] };
  try { const r = await env.ASSETS.fetch(new URL("/items_em.txt", request.url)); if (r.ok) fileEm = (await r.text()).trim() } catch (e) { }
  try { const r = await env.ASSETS.fetch(new URL("/img/c/index.json", request.url)); if (r.ok && (r.headers.get("content-type") || "").includes("json")) man = await r.json() } catch (e) { }
  const kvEm = env.ESTOQUE ? (await env.ESTOQUE.get("items_em")) || "" : "";
  const src = [VERSAO_PUB, kvEm, fileEm, man.v || 0, (man.h || []).length].join("|");
  if (env.ESTOQUE) { const c = await env.ESTOQUE.get("items_pub", "json"); if (c && c.src === src && Array.isArray(c.items)) return c.items }
  const items = await loadItems(env, request), tem = new Set(man.h || []), out = [];
  for (const i of items) {
    if (!i) continue;
    const { cu, img, ...r } = i;
    const u = typeof img === "string" ? img : "";
    if (u.startsWith("data:image/")) { const h = await sha16(u); r.img = tem.has(h) ? `/img/c/${h}.webp` : `/api/ci/${h}.${extDe(u)}` }
    else r.img = u;
    out.push(r);
  }
  if (env.ESTOQUE) { try { await env.ESTOQUE.put("items_pub", JSON.stringify({ src, items: out })) } catch (e) { } }
  return out;
}

// Dados que as páginas públicas usam
export async function dadosSite(env, request) {
  const cfg = await readCfg(env), items = await loadPub(env, request);
  const L = (cfg.loja && typeof cfg.loja === "object") ? cfg.loja : { nome: cfg.loja };
  const S = cfg.seo || {}, cidade = String(S.cidade || "").trim(), cidadeCurta = cidade.split(",")[0].trim();
  const nome = L.nome || "Loja";
  const o = origem(request);
  const abs = u => !u ? "" : /^https?:\/\//.test(u) ? u : /^data:/.test(u) ? "" : o.url + (u.startsWith("/") ? u : "/" + u);
  return { cfg, items, nome, wa: String(L.whatsapp || "").replace(/\D/g, ""), cidade, cidadeCurta, S, origem: o.url, abs };
}
export function verificacaoGoogle(v) {
  const s = String(v || "").trim(), m = s.match(/content=["']([^"']+)["']/);
  const c = (m ? m[1] : s).trim();
  return /^[A-Za-z0-9_\-]{10,100}$/.test(c) ? c : "";
}
export const jsonLd = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
