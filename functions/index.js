// Página inicial: a loja continua a mesma; aqui só entram as informações que o Google e o WhatsApp leem
// (título, descrição, prévia do link, dados da loja) e um bloco "Sobre" com links para as cartas.
import { dadosSite, esc, slug, jsonLd, verificacaoGoogle, ehPrevia } from "./_lib/seo.js";
export async function onRequestGet(ctx) {
  const { request, env } = ctx;
  const res = await ctx.next();
  if (!res.ok || !(res.headers.get("content-type") || "").includes("text/html")) return res;
  let D; try { D = await dadosSite(env, request) } catch (e) { return res }
  const disp = D.items.filter(i => i.q > 0), S = D.S, onde = D.cidadeCurta ? " em " + D.cidadeCurta : "";
  const titulo = String(S.titulo || "").trim() || `${D.nome} – Cartas Pokémon${onde}`;
  const descricao = (String(S.descricao || "").trim() || `Cartas Pokémon avulsas${onde}: ${disp.length} cartas em estoque, com foto, idioma, estado e preço de cada uma. Compre pelo site ou pelo WhatsApp e receba em todo o Brasil.`).slice(0, 300);
  const texto = String(S.texto || "").trim() || `${D.nome}: cartas Pokémon avulsas${onde}. Cada carta tem foto, número, idioma e estado. Compre pelo site ou pelo WhatsApp${D.cidadeCurta ? ", retire em " + D.cidadeCurta : ""} ou receba em todo o Brasil.`;
  const L = D.cfg.logo || {}, semData = u => u && !/^data:/.test(u) ? u : "";
  const arte = (D.cfg.slides || []).find(s => s && s.ativo !== false && semData(s.img));
  const top = disp.slice().sort((a, b) => b.p - a.p)[0];
  const imagem = D.abs(semData(S.imagem) || (arte && arte.img) || semData(L.img) || (top && top.img) || "");
  const [cid, uf] = D.cidade.split(",").map(x => x.trim());
  const loja = {
    "@context": "https://schema.org", "@type": "OnlineStore", name: D.nome, url: D.origem + "/", description: descricao,
    logo: D.abs(semData(L.img)) || undefined, image: imagem || undefined, telephone: D.wa ? "+" + D.wa : undefined,
    address: cid ? { "@type": "PostalAddress", addressLocality: cid, addressRegion: uf || undefined, addressCountry: "BR" } : undefined,
    areaServed: "BR",
  };
  const site = { "@context": "https://schema.org", "@type": "WebSite", name: D.nome, url: D.origem + "/" };
  const gv = verificacaoGoogle(S.google);
  const head = [
    `<meta name="description" content="${esc(descricao)}">`,
    `<link rel="canonical" href="${esc(D.origem)}/">`,
    ehPrevia(request) ? `<meta name="robots" content="noindex">` : "",
    gv ? `<meta name="google-site-verification" content="${esc(gv)}">` : "",
    `<meta property="og:site_name" content="${esc(D.nome)}"><meta property="og:locale" content="pt_BR"><meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}"><meta property="og:url" content="${esc(D.origem)}/">`,
    imagem ? `<meta property="og:image" content="${esc(imagem)}"><meta name="twitter:card" content="summary_large_image">` : "",
    jsonLd(loja), jsonLd(site),
  ].join("");
  const grupos = [...new Set(disp.map(i => i.g).filter(Boolean))];
  const sobre = `<section class="sobre" aria-labelledby="sobreT"><h2 id="sobreT">Sobre a ${esc(D.nome)}</h2><p>${esc(texto)}</p>`
    + `<nav aria-label="Cartas por grupo"><a href="/cartas">Ver a lista de todas as cartas (${disp.length})</a>${grupos.map(g => ` · <a href="/cartas#${slug(g)}">${esc(g)}</a>`).join("")}</nav></section>`;
  const out = new HTMLRewriter()
    .on("title", { element(e) { e.setInnerContent(titulo) } })
    .on("head", { element(e) { e.append(head, { html: true }) } })
    .on("footer#rodape", { element(e) { e.before(sobre, { html: true }) } })
    .transform(res);
  const h = new Headers(out.headers);
  h.set("cache-control", "public, max-age=0, must-revalidate");
  if (ehPrevia(request)) h.set("x-robots-tag", "noindex");
  return new Response(out.body, { status: out.status, headers: h });
}
