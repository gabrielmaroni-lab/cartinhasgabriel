// /cartas: todas as cartas à venda, por grupo, com link para a página de cada uma
import { dadosSite } from "./_lib/seo.js";
import { paginaTodas, respostaHtml } from "./_lib/paginas.js";
export async function onRequestGet({ env, request }) {
  return respostaHtml(paginaTodas(await dadosSite(env, request), request), request);
}
