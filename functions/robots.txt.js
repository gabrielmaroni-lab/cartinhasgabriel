// Regras para robôs de busca. As prévias do Cloudflare (abc123.site.pages.dev) ficam fora do Google.
import { origem, ehPrevia } from "./_lib/seo.js";
export async function onRequestGet({ request }) {
  const txt = ehPrevia(request) ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nAllow: /\nAllow: /api/ci/\nDisallow: /admin.html\nDisallow: /api/\nDisallow: /novo.html\n\nSitemap: ${origem(request).url}/sitemap.xml\n`;
  return new Response(txt, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
