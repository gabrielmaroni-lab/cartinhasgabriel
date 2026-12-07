import { J, need } from "../../_lib/core.js";
import { getDB, txt } from "../../_lib/db.js";
const ST = new Set(["novo", "procurando", "encontrei", "avisado", "descartado"]);
export async function onRequestGet({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const db = await getDB(env); if (!db) return J({ procuras: [], semBanco: true });
  const r = await db.prepare("SELECT * FROM procura ORDER BY id DESC LIMIT 1000").all();
  return J({ procuras: r.results || [] });
}
export async function onRequestPut({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const db = await getDB(env); if (!db) return J({ erro: "Banco não configurado." }, 503);
  let b; try { b = await request.json() } catch (e) { return J({ erro: "Dados inválidos." }, 400) }
  const id = Number(b.id); if (!Number.isInteger(id)) return J({ erro: "Pedido inválido." }, 400);
  if (b.status !== undefined && !ST.has(b.status)) return J({ erro: "Situação inválida." }, 400);
  await db.prepare("UPDATE procura SET status = COALESCE(?2, status), nota = COALESCE(?3, nota) WHERE id = ?1")
    .bind(id, b.status ?? null, b.nota === undefined ? null : txt(b.nota, 300)).run();
  return J({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const db = await getDB(env); if (!db) return J({ erro: "Banco não configurado." }, 503);
  const id = Number(new URL(request.url).searchParams.get("id")); if (!Number.isInteger(id)) return J({ erro: "Pedido inválido." }, 400);
  await db.prepare("DELETE FROM procura WHERE id = ?1").bind(id).run();
  return J({ ok: true });
}
