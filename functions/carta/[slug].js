// Página de cada carta: /carta/<id>-<nome> (para o Google e para compartilhar)
import { dadosSite, slugCarta, esc } from "../_lib/seo.js";
import { paginaCarta, pagina, respostaHtml } from "../_lib/paginas.js";
export async function onRequestGet({ params, env, request }) {
  const s = String(params.slug || ""), id = s.split("-")[0];
  const D = await dadosSite(env, request);
  const i = D.items.find(x => String(x.id) === id);
  if (!i) {
    const html = pagina(D, request, { titulo: "Carta não encontrada | " + D.nome, descricao: "Essa carta não está mais na loja.", caminho: "/cartas", corpo: `<h1 style="margin-top:32px">Carta não encontrada</h1><p>Ela pode ter sido vendida ou retirada da loja.</p><p><a class="bt p" href="/cartas">Ver todas as cartas</a></p>` });
    const r = respostaHtml(html, request, 404); r.headers.set("x-robots-tag", "noindex"); return r;
  }
  const certo = slugCarta(i);
  if (s !== certo) return Response.redirect(new URL("/carta/" + certo, request.url).toString(), 301);
  return respostaHtml(paginaCarta(D, request, i), request);
}
