// Mapa do site para o Google: início, todas as cartas e cada carta em estoque (com a foto)
import { dadosSite, urlCarta, esc, ehPrevia } from "./_lib/seo.js";
export async function onRequestGet({ env, request }) {
  const D = await dadosSite(env, request);
  const dia = s => { const t = Date.parse(s || ""); return t ? new Date(t).toISOString().slice(0, 10) : "" };
  const geral = dia(await (env.ESTOQUE ? env.ESTOQUE.get("items_em") : null)) || new Date().toISOString().slice(0, 10);
  const u = (loc, mod, imgs) => `<url><loc>${esc(D.origem + loc)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ""}${(imgs || []).filter(Boolean).map(im => `<image:image><image:loc>${esc(im)}</image:loc></image:image>`).join("")}</url>`;
  const cartas = D.items.filter(i => i.q > 0);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`
    + u("/", geral) + u("/cartas", geral)
    + cartas.map(i => u(urlCarta(i), dia(i.volta || i.desde) || geral, [D.abs(i.img), ...(i.fotos || []).map(f => D.abs(f))])).join("")
    + `</urlset>`;
  const h = { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" };
  if (ehPrevia(request)) h["x-robots-tag"] = "noindex";
  return new Response(xml, { headers: h });
}
