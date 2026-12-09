// Banco D1 (binding DB): estatísticas anônimas de visitas e pedidos de "Procuro uma carta".
// Fica separado do KV de estoque/pedidos para não gastar o limite diário de gravações do KV.
let pronto = false;
export async function getDB(env) {
  if (!env.DB) return null;
  if (!pronto) {
    await env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS ev (id INTEGER PRIMARY KEY AUTOINCREMENT, em INTEGER NOT NULL, dia TEXT NOT NULL, vid TEXT, sid TEXT, t TEXT NOT NULL, card TEXT, q TEXT, n INTEGER, src TEXT, dev TEXT)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS ev_dia ON ev(dia, t)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS procura (id INTEGER PRIMARY KEY AUTOINCREMENT, em TEXT NOT NULL, nome TEXT, whats TEXT, carta TEXT NOT NULL, codigo TEXT NOT NULL, idioma TEXT, obs TEXT, status TEXT DEFAULT 'novo', nota TEXT)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS lim (k TEXT PRIMARY KEY, n INTEGER NOT NULL)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS cadastro (id INTEGER PRIMARY KEY AUTOINCREMENT, em TEXT NOT NULL, nome TEXT NOT NULL, telefone TEXT NOT NULL UNIQUE, email TEXT NOT NULL, codigo TEXT NOT NULL UNIQUE, pct REAL NOT NULL, minimo REAL DEFAULT 0, validade TEXT, usado_em TEXT, pedido TEXT, origem TEXT, aceite INTEGER DEFAULT 1)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS cadastro_email ON cadastro(email)")
    ]);
    pronto = true;
  }
  return env.DB;
}
// Dia no fuso de Manaus (UTC-4)
export const diaHoje = (ms = Date.now()) => new Date(ms - 4 * 3600e3).toISOString().slice(0, 10);
// Limite por IP e por dia. O IP não é guardado: só um resumo (hash) que muda todo dia.
export async function limite(db, request, tipo, max, peso = 1) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + diaHoje() + "|" + tipo));
  const k = tipo + ":" + diaHoje() + ":" + [...new Uint8Array(buf)].slice(0, 10).map(b => b.toString(16).padStart(2, "0")).join("");
  const r = await db.prepare("INSERT INTO lim (k, n) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET n = n + ?2 RETURNING n").bind(k, peso).first();
  return (r && r.n) <= max;
}
export const txt = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
