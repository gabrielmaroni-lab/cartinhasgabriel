// Cadastros feitos pela loja ("Cadastre-se e ganhe X%"). Ver: equipe; liberar cupom e excluir: só administrador.
import { J, need } from "../../_lib/core.js";
import { getDB } from "../../_lib/db.js";
export async function onRequestGet({ request, env }) {
  const [s, err] = await need(request, env); if (err) return err;
  const db = await getDB(env); if (!db) return J({ cadastros: [], semBanco: true });
  const r = await db.prepare("SELECT id, em, nome, telefone, email, codigo, pct, minimo, validade, usado_em, pedido, origem FROM cadastro ORDER BY id DESC LIMIT 5000").all();
  return J({ cadastros: r.results || [] });
}
export async function onRequestPut({ request, env }) {
  const [s, err] = await need(request, env, "admin"); if (err) return err;
  const db = await getDB(env); if (!db) return J({ erro: "Banco não configurado." }, 503);
  let b; try { b = await request.json() } catch (e) { return J({ erro: "Dados inválidos." }, 400) }
  const id = Number(b.id); if (!Number.isInteger(id)) return J({ erro: "Cadastro inválido." }, 400);
  if (b.liberar === true) await db.prepare("UPDATE cadastro SET usado_em = NULL, pedido = NULL WHERE id = ?1").bind(id).run();
  if (typeof b.validade === "string") {
    if (b.validade && !/^\d{4}-\d{2}-\d{2}$/.test(b.validade)) return J({ erro: "Data inválida." }, 400);
    await db.prepare("UPDATE cadastro SET validade = ?2 WHERE id = ?1").bind(id, b.validade).run();
  }
  return J({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  const [s, err] = await need(request, env, "admin"); if (err) return err;
  const db = await getDB(env); if (!db) return J({ erro: "Banco não configurado." }, 503);
  const id = Number(new URL(request.url).searchParams.get("id")); if (!Number.isInteger(id)) return J({ erro: "Cadastro inválido." }, 400);
  await db.prepare("DELETE FROM cadastro WHERE id = ?1").bind(id).run();
  return J({ ok: true });
}
