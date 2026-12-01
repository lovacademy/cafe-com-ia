import "./lib/error-capture";
import {cafeApi} from "./lib/cafe-server";
import {publicEndpoint,readPublic} from "./lib/cafe-public-cache";
import {robots,sitemap} from "./lib/cafe-seo";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url=new URL(request.url);
      const legacySlugs:Record<string,string>={"a-lovable-pode-criar-uma-conta-temporaria-para-testar-paginas-com-login-2c5452fcde":"a-lovable-pode-criar-uma-conta-temporaria-para-testar-paginas-com-login","claude-agora-pode-enviar-arquivos-diretamente-para-aplicativos-conectados-b3d517db3c":"claude-agora-pode-enviar-arquivos-diretamente-para-aplicativos-conectados","claude-ship-pode-revisar-corrigir-e-aprovar-pull-requests-do-github-d179140dd6":"claude-ship-pode-revisar-corrigir-e-aprovar-pull-requests-do-github","como-economizar-creditos-de-ia-no-figma-sem-deixar-de-usar-os-recursos-8f8032833b":"como-economizar-creditos-de-ia-no-figma-sem-deixar-de-usar-os-recursos","conheca-o-muse-agente-pessoal-da-meta-que-tambem-funciona-no-whatsapp-76df86539a":"conheca-o-muse-agente-pessoal-da-meta-que-tambem-funciona-no-whatsapp","crie-paineis-de-vendas-conectados-ao-magento-e-squarespace-na-lovable-0236eea6db":"crie-paineis-de-vendas-conectados-ao-magento-e-squarespace-na-lovable","encontre-seus-conectores-personalizados-e-servidores-mcp-em-um-so-lugar-na-lovable-62bfc8c0b0":"encontre-seus-conectores-personalizados-e-servidores-mcp-em-um-so-lugar-na-lovable","mapas-do-google-integrados-a-lovable-agora-funcionam-no-seu-dominio-personalizado-2c0759b191":"mapas-do-google-integrados-a-lovable-agora-funcionam-no-seu-dominio-personalizado","seu-site-na-lovable-agora-redireciona-automaticamente-para-o-dominio-principal-a7ff85e8b8":"seu-site-na-lovable-agora-redireciona-automaticamente-para-o-dominio-principal","use-o-codex-para-investigar-erros-que-acontecem-depois-do-deploy-4e78459bac":"use-o-codex-para-investigar-erros-que-acontecem-depois-do-deploy"};
      const legacyMatch=url.pathname.match(/^\/noticia\/([a-z0-9-]+)\/?$/);
      if(legacyMatch&&Object.prototype.hasOwnProperty.call(legacySlugs,legacyMatch[1])){
        const destination=legacySlugs[legacyMatch[1]];
        try{const posts=await readPublic<{slug:string}[]>({kind:"post",slug:destination});if(posts.some(p=>p.slug===destination)){const next=new URL(request.url);next.pathname="/noticia/"+destination;return new Response(null,{status:301,headers:{Location:next.href,"Cache-Control":"public, max-age=300"}});}}catch{/* do not redirect until destination is available */}
      }
      if(url.pathname==="/robots.txt")return robots(request);
      if(url.pathname==="/sitemap.xml"||url.pathname==="/news-sitemap.xml")return await sitemap(request);
      if(new URL(request.url).pathname==="/api/cafe/public")return await publicEndpoint(request);
      if(new URL(request.url).pathname.startsWith("/api/cafe/"))return await cafeApi(request,env);
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized=await normalizeCatastrophicSsrResponse(response);
      if(url.hostname!=="cafecomia.cc"||/^\/(?:backend|api|para-depois|cancelar-newsletter)(?:\/|$)/.test(url.pathname)||normalized.status>=400){const headers=new Headers(normalized.headers);headers.set("X-Robots-Tag","noindex, follow");return new Response(normalized.body,{status:normalized.status,statusText:normalized.statusText,headers});}
      return normalized;
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
