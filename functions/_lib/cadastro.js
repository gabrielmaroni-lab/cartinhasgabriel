// Cupom de boas-vindas do cadastro: pessoal (ligado ao WhatsApp), de uso único e com validade.
import { normTel } from "./core.js";
import { getDB, limite } from "./db.js";
export const CAD_RE = /^BV[A-Z0-9]{6}$/;
const ALFA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sem 0/O, 1/I/L
export function novoCodigo() {
  const r = crypto.getRandomValues(new Uint8Array(6));
  return "BV" + [...r].map(x => ALFA[x % ALFA.length]).join("");
}
export const vencido = c => !!c.validade && Date.now() > Date.parse(c.validade + "T23:59:59-04:00");
const brl = v => "R$ " + Number(v).toFixed(2).replace(".", ",");
// null = não é cupom de cadastro (segue o fluxo dos cupons normais)
export async function cupomCadastro(env, request, codigo, subtotal, telefone, exigirTel) {
  const cod = String(codigo || "").trim().toUpperCase();
  if (!CAD_RE.test(cod)) return null;
  const db = await getDB(env); if (!db) return { erro: "Cupom inválido" };
  if (request && !(await limite(db, request, "cupom", 40))) return { erro: "Muitas tentativas de cupom hoje. Tente amanhã ou fale com a loja." };
  const c = await db.prepare("SELECT telefone, pct, minimo, validade, usado_em FROM cadastro WHERE codigo = ?1").bind(cod).first();
  if (!c) return { erro: "Cupom inválido" };
  if (c.usado_em) return { erro: "Este cupom já foi usado." };
  if (vencido(c)) return { erro: "Cupom vencido" };
  const tel = normTel(telefone);
  if ((tel || exigirTel) && tel !== c.telefone) return { erro: "Este cupom é pessoal: use no pedido o mesmo WhatsApp do cadastro." };
  if (c.minimo && subtotal < Number(c.minimo)) return { erro: "Cupom válido para compras a partir de " + brl(c.minimo) };
  const desconto = Math.min(subtotal, Math.round(subtotal * Number(c.pct)) / 100);
  return { desconto, codigo: cod, descricao: Number(c.pct) + "% de desconto do cadastro", pessoal: true };
}
// Marca como usado só se ainda não foi (dois pedidos ao mesmo tempo não usam o mesmo cupom)
export async function usarCupomCadastro(env, codigo, pedido) {
  const db = await getDB(env); if (!db) return false;
  const r = await db.prepare("UPDATE cadastro SET usado_em = ?2, pedido = ?3 WHERE codigo = ?1 AND usado_em IS NULL").bind(codigo, new Date().toISOString(), pedido).run();
  return !!(r && r.meta && r.meta.changes === 1);
}
// Pedido cancelado: o cupom volta a valer
export async function liberarCupomCadastro(env, codigo, pedido) {
  if (!CAD_RE.test(String(codigo || ""))) return;
  const db = await getDB(env); if (!db) return;
  await db.prepare("UPDATE cadastro SET usado_em = NULL, pedido = NULL WHERE codigo = ?1 AND pedido = ?2").bind(codigo, pedido).run();
}
