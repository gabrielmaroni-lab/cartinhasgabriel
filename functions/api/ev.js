import { J, getSession } from "../_lib/core.js";
import { getDB, diaHoje, limite, txt } from "../_lib/db.js";
// Recebe eventos anônimos da loja (visita, carta aberta, carrinho, busca, pedido).
// Não guarda nome, telefone nem IP. Visitas da equipe (logada no painel) e robôs são ignoradas.
const TIPOS = new Set(["view", "card", "cart", "search", "order"]);
const ORIG = { whats: "WhatsApp", whatsapp: "WhatsApp", wa: "WhatsApp", insta: "Instagram", instagram: "Instagram", ig: "Instagram", face: "Facebook", facebook: "Facebook", fb: "Facebook", google: "Google", tiktok: "TikTok", grupo: "Grupo WhatsApp", status: "Status WhatsApp" };
function origem(o, ref, ua) {
  o = txt(o, 30).toLowerCase();
  if (o) return ORIG[o] || txt(o, 30);
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "Facebook";
  let h = ""; try { h = new URL(ref).hostname.replace(/^www\./, "") } catch (e) { }
  if (!h) return "Direto";
  if (/whatsapp|wa\.me/.test(h)) return "WhatsApp";
  if (/instagram/.test(h)) return "Instagram";
  if (/facebook|fb\.com/.test(h)) return "Facebook";
  if (/google\./.test(h)) return "Google";
  if (/tiktok/.test(h)) return "TikTok";
  if (/cartinhasgabriel|pages\.dev/.test(h)) return "Direto";
  return txt(h, 40);
}
export async function onRequestPost({ request, env }) {
  const db = await getDB(env); if (!db) return J({ ok: false });
  const ua = request.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|headless|lighthouse/i.test(ua)) return J({ ok: true });
  if (await getSession(request, env).catch(() => null)) return J({ ok: true, equipe: true });
  let b; try { b = await request.json() } catch (e) { return J({ erro: "x" }, 400) }
  const E = Array.isArray(b.e) ? b.e.slice(0, 40) : [];
  if (!E.length) return J({ ok: true });
  if (!(await limite(db, request, "ev", 800, E.length))) return J({ ok: true, limite: true });
  const vid = txt(b.v, 24).replace(/[^\w-]/g, ""), sid = txt(b.s, 24).replace(/[^\w-]/g, "");
  if (!vid || !sid) return J({ erro: "x" }, 400);
  const src = origem(b.o, b.r, ua), dev = /Mobi|Android|iPhone|iPad/i.test(ua) ? "Celular" : "Computador";
  const em = Date.now(), dia = diaHoje(em);
  const st = db.prepare("INSERT INTO ev (em, dia, vid, sid, t, card, q, n, src, dev) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)");
  const rows = E.filter(e => e && TIPOS.has(e.t)).map(e => st.bind(em, dia, vid, sid, e.t,
    e.c != null ? txt(e.c, 20) : null, e.t === "search" ? txt(e.q, 60).toLowerCase() : null,
    Number.isFinite(+e.n) ? Math.max(0, Math.min(9999, Math.round(+e.n))) : null, src, dev));
  if (rows.length) await db.batch(rows);
  return J({ ok: true });
}
