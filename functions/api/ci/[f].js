// Fotos novas (ainda sem arquivo próprio): saem daqui uma vez e ficam guardadas por endereço fixo.
import { loadItems } from "../../_lib/core.js";
import { loadPub, sha16 } from "../../_lib/seo.js";
const TIPO = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
const CACHE = { "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" };
export async function onRequestGet({ params, env, request }) {
  const m = String(params.f || "").match(/^([0-9a-f]{16})\.(jpg|png|webp|gif)$/);
  if (!m || !env.ESTOQUE) return new Response("não encontrada", { status: 404 });
  const [, h, ext] = m, chave = "ci:" + h;
  const r = await env.ESTOQUE.getWithMetadata(chave, { type: "arrayBuffer", cacheTtl: 86400 });
  if (r && r.value) return new Response(r.value, { headers: { "content-type": (r.metadata && r.metadata.ct) || TIPO[ext], ...CACHE } });
  // só procura no estoque se essa foto está mesmo na loja (evita trabalho com endereços inventados)
  const pub = await loadPub(env, request);
  const alvo = pub.find(i => typeof i.img === "string" && i.img.startsWith("/api/ci/" + h + "."));
  if (!alvo) return new Response("não encontrada", { status: 404 });
  const it = (await loadItems(env, request)).find(i => String(i.id) === String(alvo.id));
  const u = it && typeof it.img === "string" ? it.img : "";
  if (!u.startsWith("data:image/") || await sha16(u) !== h) return new Response("não encontrada", { status: 404 });
  const ct = (u.match(/^data:([^;,]+)/) || [])[1] || TIPO[ext];
  const bin = Uint8Array.from(atob(u.slice(u.indexOf(",") + 1)), c => c.charCodeAt(0));
  try { await env.ESTOQUE.put(chave, bin, { metadata: { ct } }) } catch (e) { }
  return new Response(bin, { headers: { "content-type": ct, ...CACHE } });
}
