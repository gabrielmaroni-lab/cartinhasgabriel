// Proxy público de miniaturas (Liga Pokémon e TCGdex) para gerar as imagens do catálogo e o PDF do pedido
const PERMITIDO = /^https:\/\/(repositorio\.sbrauble\.com|assets\.tcgdex\.net)\//;
export async function onRequestGet({ request }) {
  const u = new URL(request.url).searchParams.get("u") || "";
  if (!PERMITIDO.test(u)) return new Response("URL de imagem não permitida.", { status: 400 });
  const r = await fetch(u, { cf: { cacheTtl: 604800, cacheEverything: true } });
  const ct = r.headers.get("content-type") || "";
  if (!r.ok || !/^image\//.test(ct)) return new Response("Imagem indisponível.", { status: 502 });
  return new Response(r.body, { headers: { "content-type": ct, "cache-control": "public, max-age=604800", "access-control-allow-origin": "*" } });
}
