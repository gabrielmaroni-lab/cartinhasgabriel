// Páginas públicas geradas no servidor (para o Google): carta, todas as cartas.
import { esc, brl, IDIOMA, ESTADO, urlCarta, slug, jsonLd, verificacaoGoogle, ehPrevia } from "./seo.js";

const CSS = `*{box-sizing:border-box}body{margin:0;background:#0c0a0f radial-gradient(#1f1427 1.6px,transparent 1.7px) 0 0/18px 18px;color:#f4eef8;font:500 16px/1.55 Poppins,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:#e2b6ff}.w{max-width:1100px;margin:0 auto;padding:0 20px}
header.t{border-bottom:1px solid #34263f;background:rgba(12,10,15,.92)}header.t .w{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px}
.lg{display:flex;align-items:center;gap:10px;color:#f4eef8;text-decoration:none;font-weight:700;font-size:19px}.lg img{height:40px;width:auto;border-radius:8px}
.bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;border-radius:999px;border:1px solid #34263f;color:#f4eef8;text-decoration:none;font-weight:600}
.bt.p{background:#f4eef8;color:#111;border-color:#f4eef8}.bt.wa{background:#1faa59;border-color:#1faa59;color:#fff}
nav.bc{font-size:14px;color:#b4a6c0;margin:18px 0}nav.bc a{color:#b4a6c0}
.cp{display:grid;grid-template-columns:minmax(220px,360px) 1fr;gap:32px;align-items:start;margin:8px 0 40px}
.fs{display:grid;gap:10px}.fs img{width:100%;height:auto;border-radius:14px;background:#17121c;border:1px solid #34263f}
.fs .mini{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
h1{font:600 clamp(26px,4vw,38px)/1.15 Poppins,ui-sans-serif,system-ui,sans-serif;margin:0 0 6px}.sub{color:#b4a6c0;margin:0 0 18px}
.pr{font-size:30px;font-weight:700;color:#e2b6ff;margin:8px 0}.pr s{font-size:18px;color:#b4a6c0;margin-right:10px;font-weight:500}
.st{display:inline-block;padding:3px 12px;border-radius:99px;font-size:14px;font-weight:600;background:#1f6f43;color:#d7ffe6}.st.no{background:#5a1e2a;color:#ffd7de}
dl{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:18px 0;font-size:15px}dt{color:#b4a6c0}dd{margin:0}
.ac{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
.nota{color:#b4a6c0;font-size:14px}
h2{font:600 22px/1.2 Poppins,ui-sans-serif,system-ui,sans-serif;margin:34px 0 14px}
.gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px}
.gr a{display:block;text-decoration:none;color:#f4eef8;background:#17121c;border:1px solid #34263f;border-radius:14px;padding:10px}
.gr img{width:100%;height:auto;aspect-ratio:5/7;object-fit:cover;border-radius:8px;background:#0c0a0f}
.gr b{display:block;font-size:14px;margin-top:6px;line-height:1.3}.gr span{display:block;font-size:13px;color:#b4a6c0}.gr em{font-style:normal;color:#e2b6ff;font-weight:700}
footer.r{border-top:1px solid #34263f;margin-top:48px;padding:24px 0 40px;color:#b4a6c0;font-size:14px}footer.r a{color:#b4a6c0}
@media (max-width:720px){.cp{grid-template-columns:1fr}.fs{max-width:340px}}`;

// Moldura comum: cabeçalho com a marca, rodapé e as tags que o Google e o WhatsApp leem
export function pagina(D, request, o) {
  const L = D.cfg.logo || {}, logo = L.img && !/^data:/.test(L.img) ? L.img : "", icone = L.icone || logo;
  const og = o.imagem ? D.abs(o.imagem) : "";
  const gv = verificacaoGoogle(D.S.google);
  const head = [
    `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`,
    `<title>${esc(o.titulo)}</title>`,
    `<meta name="description" content="${esc(o.descricao)}">`,
    `<link rel="canonical" href="${esc(D.origem + o.caminho)}">`,
    ehPrevia(request) ? `<meta name="robots" content="noindex">` : "",
    gv ? `<meta name="google-site-verification" content="${esc(gv)}">` : "",
    icone && !/^data:/.test(icone) ? `<link rel="icon" href="${esc(icone)}">` : "",
    `<meta property="og:site_name" content="${esc(D.nome)}"><meta property="og:locale" content="pt_BR">`,
    `<meta property="og:type" content="${o.ogTipo || "website"}"><meta property="og:title" content="${esc(o.titulo)}"><meta property="og:description" content="${esc(o.descricao)}"><meta property="og:url" content="${esc(D.origem + o.caminho)}">`,
    og ? `<meta property="og:image" content="${esc(og)}"><meta name="twitter:card" content="summary_large_image">` : `<meta name="twitter:card" content="summary">`,
    (o.ld || []).map(jsonLd).join(""),
    `<style>${CSS}</style>`,
  ].join("");
  const wa = D.wa ? `<a class="bt wa" href="https://wa.me/${D.wa}" rel="noopener">WhatsApp</a>` : "";
  return `<!doctype html><html lang="pt-BR"><head>${head}</head><body>
<header class="t"><div class="w"><a class="lg" href="/">${logo ? `<img src="${esc(logo)}" alt="" width="40" height="40">` : ""}<span>${esc(D.nome)}</span></a><a class="bt" href="/">Ver a loja</a></div></header>
<main class="w">${o.corpo}</main>
<footer class="r"><div class="w"><p><a href="/">${esc(D.nome)}</a> · <a href="/cartas">Todas as cartas</a>${D.wa ? ` · <a href="https://wa.me/${D.wa}" rel="noopener">WhatsApp</a>` : ""}</p>${D.cidade ? `<p>${esc(D.cidade)} · envio para todo o Brasil</p>` : ""}</div></footer>
</body></html>`;
}
export function respostaHtml(html, request, status = 200) {
  const h = { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" };
  if (ehPrevia(request)) h["x-robots-tag"] = "noindex";
  return new Response(html, { status, headers: h });
}

const desc = i => [i.num, IDIOMA[i.l] || i.l, i.v, i.c].filter(Boolean).join(" · ");
const cartaoGrade = i => `<a href="${esc(urlCarta(i))}"><img src="${esc(i.img)}" alt="${esc(i.n + " " + (i.num || ""))}" loading="lazy" width="200" height="280"><b>${esc(i.n)}</b><span>${esc(desc(i))}</span><em>${brl(i.p)}</em></a>`;

export function paginaCarta(D, request, i) {
  const lingua = IDIOMA[i.l] || i.l || "", disp = i.q > 0;
  // capa oficial (miniatura da Liga/banco de cartas) primeiro; fotos tiradas depois. Capa feita da própria foto vai por último, como antes
  const tiradas = (i.fotos || []).map(f => "/" + String(f).replace(/^\//, "")), oficial = /^https?:\/\//.test(i.img || "") || !!i.imgOf;
  const fotos = (oficial ? [i.img, ...tiradas] : [...tiradas, i.img]).filter(Boolean);
  const titulo = `${i.n}${i.num ? " " + i.num : ""}${lingua ? " (" + lingua + ")" : ""} – ${brl(i.p)} | ${D.nome}`;
  const entrega = D.cidadeCurta ? ` Retirada em ${D.cidadeCurta} ou envio para todo o Brasil.` : " Envio para todo o Brasil.";
  const descricao = `${i.n}${i.num ? " " + i.num : ""}${i.g ? ", " + i.g : ""}${lingua ? ", em " + lingua.toLowerCase() : ""}${i.c ? ", estado " + i.c : ""}. ${disp ? brl(i.p) + " na " + D.nome + "." : "Esgotada no momento."}${entrega}`;
  const caminho = urlCarta(i);
  const msg = encodeURIComponent(`Olá! Tenho interesse na carta ${i.n} ${i.num || ""} (${lingua}) que vi no site: ${D.origem}${caminho}`);
  const rel = D.items.filter(x => x.q > 0 && String(x.id) !== String(i.id) && x.g === i.g).sort((a, b) => b.p - a.p).slice(0, 8);
  const ld = [{
    "@context": "https://schema.org", "@type": "Product", name: `${i.n}${i.num ? " " + i.num : ""}`,
    image: fotos.map(D.abs).filter(Boolean), description: descricao, sku: String(i.id), mpn: i.num || undefined,
    category: "Cartas colecionáveis Pokémon TCG", brand: { "@type": "Brand", name: "Pokémon TCG" },
    additionalProperty: [["Idioma", lingua], ["Coleção", i.g], ["Variante", i.v], ["Estado", i.c]].filter(p => p[1]).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    offers: { "@type": "Offer", url: D.origem + caminho, priceCurrency: "BRL", price: Number(i.p).toFixed(2), availability: disp ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", seller: { "@type": "Organization", name: D.nome } },
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: D.nome, item: D.origem + "/" },
      { "@type": "ListItem", position: 2, name: "Todas as cartas", item: D.origem + "/cartas" },
      { "@type": "ListItem", position: 3, name: i.n, item: D.origem + caminho }],
  }];
  const corpo = `<nav class="bc" aria-label="Você está em"><a href="/">${esc(D.nome)}</a> › <a href="/cartas${i.g ? "#" + slug(i.g) : ""}">${esc(i.g || "Todas as cartas")}</a> › ${esc(i.n)}</nav>
<div class="cp"><div class="fs">${fotos.length ? `<img src="${esc(fotos[0])}" alt="${esc(i.n + " " + (i.num || "") + " " + lingua)}" width="360" height="504">` : ""}${fotos.length > 1 ? `<div class="mini">${fotos.slice(1).map(f => `<img src="${esc(f)}" alt="${esc(i.n)} – outra foto" loading="lazy" width="175" height="245">`).join("")}</div>` : ""}</div>
<div><h1>${esc(i.n)}${i.num ? " " + esc(i.num) : ""}</h1><p class="sub">${esc(desc(i))}</p>
<p class="pr">${i.o && i.o > i.p ? `<s>${brl(i.o)}</s>` : ""}${brl(i.p)}</p>
<p><span class="st${disp ? "" : " no"}">${disp ? (i.q === 1 ? "Última unidade" : i.q + " em estoque") : "Esgotada"}</span></p>
<dl>${[["Número", i.num], ["Coleção", i.g], ["Idioma", lingua], ["Variante", i.v], ["Estado", ESTADO[i.c] || i.c]].filter(p => p[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
<div class="ac">${disp ? `<a class="bt p" href="/?carta=${encodeURIComponent(i.id)}">Comprar na loja</a>` : `<a class="bt p" href="/#pedir">Pedir esta carta</a>`}${D.wa ? `<a class="bt wa" href="https://wa.me/${D.wa}?text=${msg}" rel="noopener">Perguntar no WhatsApp</a>` : ""}</div>
<p class="nota">Compre pelo site ou pelo WhatsApp. ${D.cidadeCurta ? "Retirada em " + esc(D.cidadeCurta) + " ou envio" : "Envio"} para todo o Brasil.</p></div></div>
${rel.length ? `<h2>Mais cartas de ${esc(i.g)}</h2><div class="gr">${rel.map(cartaoGrade).join("")}</div>` : ""}`;
  return pagina(D, request, { titulo, descricao: descricao.slice(0, 300), caminho, imagem: i.img || fotos[0], ogTipo: "product", ld, corpo });
}

export function paginaTodas(D, request) {
  const disp = D.items.filter(i => i.q > 0);
  const ordem = (D.cfg.grupos || []).slice();
  for (const i of disp) if (i.g && !ordem.includes(i.g)) ordem.push(i.g);
  const grupos = ordem.map(g => [g, disp.filter(i => i.g === g).sort((a, b) => b.p - a.p)]).filter(([, L]) => L.length);
  const sem = disp.filter(i => !i.g);
  if (sem.length) grupos.push(["Outras", sem]);
  const titulo = `Todas as cartas Pokémon à venda | ${D.nome}`;
  const descricao = `${disp.length} cartas Pokémon à venda na ${D.nome}${D.cidadeCurta ? ", em " + D.cidadeCurta : ""}: ${grupos.slice(0, 4).map(g => g[0]).join(", ")}. Preço e foto de cada carta, envio para todo o Brasil.`;
  const corpo = `<nav class="bc" aria-label="Você está em"><a href="/">${esc(D.nome)}</a> › Todas as cartas</nav>
<h1>Todas as cartas à venda</h1><p class="sub">${disp.length} cartas em estoque${D.cidadeCurta ? " · retirada em " + esc(D.cidadeCurta) + " ou envio para todo o Brasil" : " · envio para todo o Brasil"}.</p>
<p>${grupos.map(([g, L]) => `<a href="#${slug(g)}">${esc(g)} (${L.length})</a>`).join(" · ")}</p>
${grupos.map(([g, L]) => `<section id="${slug(g)}"><h2>${esc(g)}</h2><div class="gr">${L.map(cartaoGrade).join("")}</div></section>`).join("")}`;
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: titulo, url: D.origem + "/cartas", isPartOf: { "@type": "WebSite", name: D.nome, url: D.origem + "/" } }];
  const top = disp.slice().sort((a, b) => b.p - a.p)[0];
  return pagina(D, request, { titulo, descricao, caminho: "/cartas", imagem: top && top.img, ld, corpo });
}
