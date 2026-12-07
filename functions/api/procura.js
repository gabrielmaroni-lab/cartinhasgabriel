import { J, normTel } from "../_lib/core.js";
import { getDB, limite, txt } from "../_lib/db.js";
// "Procuro uma carta": o cliente informa nome da carta, código (número embaixo da carta) e contato.
const IDIOMAS = new Set(["", "PT", "EN", "JP", "CN", "Qualquer"]);
export async function onRequestPost({ request, env }) {
  const db = await getDB(env); if (!db) return J({ erro: "Este recurso ainda não está disponível." }, 503);
  let b; try { b = await request.json() } catch (e) { return J({ erro: "Dados inválidos." }, 400) }
  if (b.site) return J({ ok: true }); // campo invisível: só robô preenche
  const carta = txt(b.carta, 80), codigo = txt(b.codigo, 24).toUpperCase(), nome = txt(b.nome, 60), whats = normTel(b.whats);
  const idioma = IDIOMAS.has(b.idioma) ? b.idioma : "", obs = txt(b.obs, 300);
  if (carta.length < 2) return J({ erro: "Escreva o nome da carta." }, 400);
  if (!/^[A-Z0-9][A-Z0-9 \/.\-]{0,23}$/.test(codigo)) return J({ erro: "Escreva o código da carta (o número que fica embaixo, ex.: 025/165)." }, 400);
  if (nome.length < 2) return J({ erro: "Escreva seu nome." }, 400);
  if (!whats) return J({ erro: "Escreva seu WhatsApp com DDD." }, 400);
  if (!(await limite(db, request, "procura", 8))) return J({ erro: "Você já mandou vários pedidos hoje. Tente de novo amanhã ou fale no WhatsApp." }, 429);
  await db.prepare("INSERT INTO procura (em, nome, whats, carta, codigo, idioma, obs, status) VALUES (?1,?2,?3,?4,?5,?6,?7,'novo')")
    .bind(new Date().toISOString(), nome, whats, carta, codigo, idioma, obs).run();
  return J({ ok: true });
}
