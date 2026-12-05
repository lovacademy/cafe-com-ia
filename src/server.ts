import "./lib/error-capture";
import {resolveWorkerEnv} from "./lib/cafe-worker-env";
import {cafeApi} from "./lib/cafe-server";
import {publicEndpoint,readPublic} from "./lib/cafe-public-cache";
import {legacySlugs} from "./lib/cafe-slugs";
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
      
      const legacyMatch=url.pathname.match(/^\/noticia\/([a-z0-9-]+)\/?$/);
      if(legacyMatch&&Object.prototype.hasOwnProperty.call(legacySlugs,legacyMatch[1])){
        const destination=legacySlugs[legacyMatch[1]];
        try{const posts=await readPublic<{slug:string}[]>({kind:"post",slug:destination});if(posts.some(p=>p.slug===destination)){const next=new URL(request.url);next.pathname="/noticia/"+destination;return new Response(null,{status:301,headers:{Location:next.href,"Cache-Control":"public, max-age=300"}});}}catch{/* do not redirect until destination is available */}
      }
      if(url.pathname==="/robots.txt")return robots(request);
      if(url.pathname==="/sitemap.xml"||url.pathname==="/news-sitemap.xml")return await sitemap(request,await resolveWorkerEnv(request,env));
      if(url.pathname.startsWith("/api/cafe/")){
        const bindings=await resolveWorkerEnv(request,env);
        if(url.pathname==="/api/cafe/public")return await publicEndpoint(request,bindings);
        return await cafeApi(request,bindings);
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const original=await normalizeCatastrophicSsrResponse(response);
      const freshHeaders=new Headers(original.headers);freshHeaders.set("Cache-Control","no-store, max-age=0");freshHeaders.set("CDN-Cache-Control","no-store");freshHeaders.set("Cloudflare-CDN-Cache-Control","no-store");const normalized=new Response(original.body,{status:original.status,statusText:original.statusText,headers:freshHeaders});
      if(url.hostname!=="cafecomia.cc"||/^\/(?:backend|api|para-depois|perfil|cancelar-newsletter)(?:\/|$)/.test(url.pathname)||normalized.status>=400){const headers=new Headers(normalized.headers);headers.set("X-Robots-Tag","noindex, follow");return new Response(normalized.body,{status:normalized.status,statusText:normalized.statusText,headers});}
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
