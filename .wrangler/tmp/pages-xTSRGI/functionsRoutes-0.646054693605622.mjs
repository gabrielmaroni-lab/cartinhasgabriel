import { onRequestDelete as __api_admin_cadastros_js_onRequestDelete } from "/home/claude/cartinhasgabriel/functions/api/admin/cadastros.js"
import { onRequestGet as __api_admin_cadastros_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/cadastros.js"
import { onRequestPut as __api_admin_cadastros_js_onRequestPut } from "/home/claude/cartinhasgabriel/functions/api/admin/cadastros.js"
import { onRequestGet as __api_admin_cfg_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/cfg.js"
import { onRequestDelete as __api_admin_clientes_js_onRequestDelete } from "/home/claude/cartinhasgabriel/functions/api/admin/clientes.js"
import { onRequestGet as __api_admin_clientes_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/clientes.js"
import { onRequestPost as __api_admin_clientes_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/clientes.js"
import { onRequestGet as __api_admin_conta_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/conta.js"
import { onRequestPost as __api_admin_conta_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/conta.js"
import { onRequestDelete as __api_admin_entradas_js_onRequestDelete } from "/home/claude/cartinhasgabriel/functions/api/admin/entradas.js"
import { onRequestGet as __api_admin_entradas_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/entradas.js"
import { onRequestPost as __api_admin_entradas_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/entradas.js"
import { onRequestPost as __api_admin_foto_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/foto.js"
import { onRequestGet as __api_admin_img_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/img.js"
import { onRequestPut as __api_admin_item_js_onRequestPut } from "/home/claude/cartinhasgabriel/functions/api/admin/item.js"
import { onRequestPost as __api_admin_login_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/login.js"
import { onRequestPost as __api_admin_logout_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/logout.js"
import { onRequestGet as __api_admin_me_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/me.js"
import { onRequestPost as __api_admin_pedido_manual_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/pedido-manual.js"
import { onRequestGet as __api_admin_pedidos_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/pedidos.js"
import { onRequestPut as __api_admin_pedidos_js_onRequestPut } from "/home/claude/cartinhasgabriel/functions/api/admin/pedidos.js"
import { onRequestDelete as __api_admin_procuras_js_onRequestDelete } from "/home/claude/cartinhasgabriel/functions/api/admin/procuras.js"
import { onRequestGet as __api_admin_procuras_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/procuras.js"
import { onRequestPut as __api_admin_procuras_js_onRequestPut } from "/home/claude/cartinhasgabriel/functions/api/admin/procuras.js"
import { onRequestPut as __api_admin_salvar_js_onRequestPut } from "/home/claude/cartinhasgabriel/functions/api/admin/salvar.js"
import { onRequestGet as __api_admin_segredos_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/segredos.js"
import { onRequestPut as __api_admin_segredos_js_onRequestPut } from "/home/claude/cartinhasgabriel/functions/api/admin/segredos.js"
import { onRequestDelete as __api_admin_usuarios_js_onRequestDelete } from "/home/claude/cartinhasgabriel/functions/api/admin/usuarios.js"
import { onRequestGet as __api_admin_usuarios_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/usuarios.js"
import { onRequestPost as __api_admin_usuarios_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/admin/usuarios.js"
import { onRequestGet as __api_admin_visitas_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/admin/visitas.js"
import { onRequestGet as __api_foto__k__js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/foto/[k].js"
import { onRequestPost as __api_cadastro_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/cadastro.js"
import { onRequestPost as __api_cupom_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/cupom.js"
import { onRequestPost as __api_ev_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/ev.js"
import { onRequestGet as __api_imgp_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/imgp.js"
import { onRequestGet as __api_loja_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/loja.js"
import { onRequestPost as __api_pedido_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/pedido.js"
import { onRequestGet as __api_pedido_status_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/api/pedido-status.js"
import { onRequestPost as __api_procura_js_onRequestPost } from "/home/claude/cartinhasgabriel/functions/api/procura.js"
import { onRequest as __api_mp_webhook_js_onRequest } from "/home/claude/cartinhasgabriel/functions/api/mp-webhook.js"
import { onRequestGet as __frete_js_onRequestGet } from "/home/claude/cartinhasgabriel/functions/frete.js"

export const routes = [
    {
      routePath: "/api/admin/cadastros",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_cadastros_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/cadastros",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_cadastros_js_onRequestGet],
    },
  {
      routePath: "/api/admin/cadastros",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_cadastros_js_onRequestPut],
    },
  {
      routePath: "/api/admin/cfg",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_cfg_js_onRequestGet],
    },
  {
      routePath: "/api/admin/clientes",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_clientes_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/clientes",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_clientes_js_onRequestGet],
    },
  {
      routePath: "/api/admin/clientes",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_clientes_js_onRequestPost],
    },
  {
      routePath: "/api/admin/conta",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_conta_js_onRequestGet],
    },
  {
      routePath: "/api/admin/conta",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_conta_js_onRequestPost],
    },
  {
      routePath: "/api/admin/entradas",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_entradas_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/entradas",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_entradas_js_onRequestGet],
    },
  {
      routePath: "/api/admin/entradas",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_entradas_js_onRequestPost],
    },
  {
      routePath: "/api/admin/foto",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_foto_js_onRequestPost],
    },
  {
      routePath: "/api/admin/img",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_img_js_onRequestGet],
    },
  {
      routePath: "/api/admin/item",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_item_js_onRequestPut],
    },
  {
      routePath: "/api/admin/login",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_login_js_onRequestPost],
    },
  {
      routePath: "/api/admin/logout",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_logout_js_onRequestPost],
    },
  {
      routePath: "/api/admin/me",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_me_js_onRequestGet],
    },
  {
      routePath: "/api/admin/pedido-manual",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_pedido_manual_js_onRequestPost],
    },
  {
      routePath: "/api/admin/pedidos",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_pedidos_js_onRequestGet],
    },
  {
      routePath: "/api/admin/pedidos",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_pedidos_js_onRequestPut],
    },
  {
      routePath: "/api/admin/procuras",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_procuras_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/procuras",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_procuras_js_onRequestGet],
    },
  {
      routePath: "/api/admin/procuras",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_procuras_js_onRequestPut],
    },
  {
      routePath: "/api/admin/salvar",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_salvar_js_onRequestPut],
    },
  {
      routePath: "/api/admin/segredos",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_segredos_js_onRequestGet],
    },
  {
      routePath: "/api/admin/segredos",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_segredos_js_onRequestPut],
    },
  {
      routePath: "/api/admin/usuarios",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_usuarios_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/usuarios",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_usuarios_js_onRequestGet],
    },
  {
      routePath: "/api/admin/usuarios",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_usuarios_js_onRequestPost],
    },
  {
      routePath: "/api/admin/visitas",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_visitas_js_onRequestGet],
    },
  {
      routePath: "/api/foto/:k",
      mountPath: "/api/foto",
      method: "GET",
      middlewares: [],
      modules: [__api_foto__k__js_onRequestGet],
    },
  {
      routePath: "/api/cadastro",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_cadastro_js_onRequestPost],
    },
  {
      routePath: "/api/cupom",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_cupom_js_onRequestPost],
    },
  {
      routePath: "/api/ev",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_ev_js_onRequestPost],
    },
  {
      routePath: "/api/imgp",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_imgp_js_onRequestGet],
    },
  {
      routePath: "/api/loja",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_loja_js_onRequestGet],
    },
  {
      routePath: "/api/pedido",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_pedido_js_onRequestPost],
    },
  {
      routePath: "/api/pedido-status",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_pedido_status_js_onRequestGet],
    },
  {
      routePath: "/api/procura",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_procura_js_onRequestPost],
    },
  {
      routePath: "/api/mp-webhook",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_mp_webhook_js_onRequest],
    },
  {
      routePath: "/frete",
      mountPath: "/",
      method: "GET",
      middlewares: [],
      modules: [__frete_js_onRequestGet],
    },
  ]