// Cadastro de visitantes: nome, WhatsApp e e-mail (os três obrigatórios).
// Com "cupom" ligado no painel, a pessoa ganha um cupom pessoal de uso único; sem ele, só fica cadastrada para receber ofertas.
import { J, readCfg, normTel, upsertCliente } from "../_lib/core.js";
import { getDB, limite, txt } from "../_lib/db.js";
import { novoCodigo, vencido, CAD_RE } from "../_lib/cadastro.js";
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const dataBR = d => d ? d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4) : "";
const temCupom = c => CAD_RE.test(String(c.codigo || ""));
const resposta = (c, nome, ja) => temCupom(c)
  ? { ok: true, cupom: true, ja: !!ja, nome, codigo: c.codigo, pct: c.pct, minimo: c.minimo || 0, validade: c.validade || "", validadeBR: dataBR(c.validade) }
  : { ok: true, cupom: false, ja: !!ja, nome };
// Sem cupom, a linha guarda um código interno "SC..." (nunca vale como cupom).
const codigoSem = () => "SC" + [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, "0")).join("");
function regraCupom(K) {
  const pct = Math.min(90, Math.max(1, Number(K.pct) || 5)), minimo = Math.max(0, Number(K.minimo) || 0);
  const dias = Math.max(0, Math.floor(Number(K.validadeDias) || 0));
  const validade = dias ? new Date(Date.now() - 4 * 3600e3 + dias * 864e5).toISOString().slice(0, 10) : "";
  return { pct, minimo, validade };
}
export async function onRequestPost({ request, env }) {
  const cfg = await readCfg(env), K = cfg.cadastro || {}, comCupom = !!K.cupom;
  if (!K.ativo) return J({ erro: "O cadastro não está disponível agora." }, 403);
  const db = await getDB(env); if (!db) return J({ erro: "Este recurso ainda não está disponível." }, 503);
  let b; try { b = await request.json() } catch (e) { return J({ erro: "Dados inválidos." }, 400) }
  if (b.site) return J({ ok: true, robo: true }); // campo invisível: só robô preenche
  const nome = txt(b.nome, 60), telefone = normTel(b.telefone), email = txt(b.email, 120).toLowerCase(), origem = txt(b.origem, 40);
  if (nome.length < 2) return J({ erro: "Escreva seu nome.", campo: "nome" }, 400);
  if (!telefone) return J({ erro: "Escreva seu WhatsApp com DDD.", campo: "telefone" }, 400);
  if (!EMAIL.test(email)) return J({ erro: "Escreva um e-mail válido.", campo: "email" }, 400);
  if (b.aceite !== true) return J({ erro: comCupom ? "Marque que aceita receber as ofertas para ganhar o cupom." : "Marque que aceita receber as ofertas.", campo: "aceite" }, 400);
  if (!(await limite(db, request, "cadastro", 20))) return J({ erro: "Muitos cadastros feitos daqui hoje. Tente amanhã ou fale com a loja no WhatsApp." }, 429);
  // Já cadastrado? Só responde (e mostra cupom) para quem informa o mesmo WhatsApp e o mesmo e-mail.
  const L = (await db.prepare("SELECT * FROM cadastro WHERE telefone = ?1 OR email = ?2 LIMIT 2").bind(telefone, email).all()).results || [];
  if (L.length) {
    const c = L.find(x => x.telefone === telefone && x.email === email);
    if (!c) return J({ erro: "Esse WhatsApp ou e-mail já foi cadastrado. Se precisar mudar algo, fale com a loja no WhatsApp." }, 409);
    if (temCupom(c)) {
      if (c.usado_em) return J({ erro: "Você já está cadastrado e já usou o seu cupom de boas-vindas. Obrigado!" }, 409);
      if (vencido(c)) return J({ erro: "Você já está cadastrado, mas o seu cupom venceu. Fale com a loja no WhatsApp." }, 409);
      return J(resposta(c, nome, true));
    }
    // cadastrou quando a loja não dava cupom e agora dá: entrega o cupom uma vez
    if (comCupom) {
      const r = regraCupom(K);
      for (let k = 0; k < 4; k++) {
        const codigo = novoCodigo();
        try {
          const u = await db.prepare("UPDATE cadastro SET codigo = ?2, pct = ?3, minimo = ?4, validade = ?5 WHERE id = ?1 AND codigo = ?6").bind(c.id, codigo, r.pct, r.minimo, r.validade, c.codigo).run();
          if (u.meta && u.meta.changes === 1) return J(resposta({ codigo, ...r }, nome, true));
          const x = await db.prepare("SELECT * FROM cadastro WHERE id = ?1").bind(c.id).first(); // outro clique já gerou
          if (x && temCupom(x)) return J(resposta(x, nome, true));
        } catch (e) { /* código repetido: tenta outro */ }
      }
      return J({ erro: "Não consegui gerar o cupom agora. Tente de novo." }, 500);
    }
    return J(resposta(c, nome, true));
  }
  const r = comCupom ? regraCupom(K) : { pct: 0, minimo: 0, validade: "" };
  let c = null;
  for (let k = 0; k < 4 && !c; k++) {
    const codigo = comCupom ? novoCodigo() : codigoSem();
    try {
      await db.prepare("INSERT INTO cadastro (em, nome, telefone, email, codigo, pct, minimo, validade, origem, aceite) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,1)")
        .bind(new Date().toISOString(), nome, telefone, email, codigo, r.pct, r.minimo, r.validade, origem).run();
      c = { codigo, ...r };
    } catch (e) {
      // dois envios ao mesmo tempo (clique duplo): devolve o cadastro que acabou de ser criado
      const x = await db.prepare("SELECT * FROM cadastro WHERE telefone = ?1").bind(telefone).first();
      if (x) { if (x.email !== email) return J({ erro: "Esse WhatsApp já foi cadastrado." }, 409); return J(resposta(x, nome, true)) }
    }
  }
  if (!c) return J({ erro: "Não consegui fazer o cadastro agora. Tente de novo." }, 500);
  try { await upsertCliente(env, { nome, telefone, email }) } catch (e) { }
  return J(resposta(c, nome, false));
}
