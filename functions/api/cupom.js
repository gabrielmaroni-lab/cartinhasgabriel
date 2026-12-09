import { J, readCfg, aplicarCupom } from "../_lib/core.js";
import { cupomCadastro } from "../_lib/cadastro.js";
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json() } catch (e) { }
  const codigo = String(b.codigo || "").slice(0, 40), subtotal = Number(b.subtotal) || 0;
  let r = aplicarCupom(await readCfg(env), codigo, subtotal);
  if (r.erro === "Cupom inválido") r = (await cupomCadastro(env, request, codigo, subtotal, b.telefone, false)) || r;
  return J(r, r.erro ? 400 : 200);
}
