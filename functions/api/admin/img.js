import { J, need } from "../../_lib/core.js";
// Proxy de miniaturas para o painel (usado na planilha com imagens)
const PERMITIDO = /^https:\/\/(repositorio\.sbrauble\.com|assets\.tcgdex\.net)\//;
export async function onRequestGet({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const u = new URL(request.url).searchParams.get("u") || "";
  if (!PERMITIDO.test(u)) return J({ erro: "URL de imagem não permitida." }, 400);
  const r = await fetch(u, { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!r.ok) return J({ erro: "Imagem indisponível." }, 502);
  const ct = r.headers.get("content-type") || "image/jpeg";
  if (!/^image\//.test(ct)) return J({ erro: "Resposta não é imagem." }, 502);
  return new Response(r.body, { headers: { "content-type": ct, "cache-control": "private, max-age=86400" } });
}
