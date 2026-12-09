import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import cafeCss from "../styles/cafe.css?url";
import tokensCss from "../styles/design-tokens.css?url";
import { GlassTooltipProvider } from "@/components/ui/glass-controls";
import { CafeProvider } from "@/components/cafe";
import { CookieNotice } from "@/components/ui/cafe-cookie-notice";
import { CafeLoadingProvider } from "@/components/ui/cafe-loading";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A página que você procura não existe ou foi movida.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            search={{page:1,q:""}}
            className="nimbus-pill inline-flex items-center justify-center px-4 py-2 text-sm font-medium"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error }: ErrorComponentProps) {
  console.error(error);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    const message=error instanceof Error?error.message:String(error);
    if(!/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(message))return;
    try{const key="cafe-chunk-recovery:"+location.pathname;const last=Number(sessionStorage.getItem(key)||0);if(Date.now()-last<120000)return;sessionStorage.setItem(key,String(Date.now()));location.reload();}catch{/* no automatic retry without a loop guard */}
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Não foi possível carregar a página
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tente recarregar a página ou voltar ao início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              window.location.reload();
            }}
            className="nimbus-pill inline-flex items-center justify-center px-4 py-2 text-sm font-medium"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="nimbus-pill inline-flex items-center justify-center px-4 py-2 text-sm font-medium"
          >
            Voltar ao início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0B0B0B" },
      { name: "p:domain_verify", content: "85bf4477d0aaa5396c8dd48a1ef78e6f" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Café com IA" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { title: "Café com IA | Sua Dose Diária de IA" },
      { name: "description", content: "Sua dose diária de inteligência artificial: notícias rápidas, atualizações e novidades sobre ChatGPT, Claude, Lovable, Codex, Gemini e outras IAs." },
      { name: "author", content: "Café com IA" },
      { name: "robots", content: "noindex, follow" },
      { property: "og:title", content: "Café com IA | Sua Dose Diária de IA" },
      { property: "og:description", content: "Sua dose diária de inteligência artificial: notícias rápidas, atualizações e novidades sobre ChatGPT, Claude, Lovable, Codex, Gemini e outras IAs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: tokensCss },
      { rel: "stylesheet", href: cafeCss },
      { rel: "icon", href: "/cafe/favicon.svg", type: "image/svg+xml", sizes: "any" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/cafe/pwa-icon-180.png", sizes: "180x180" },
      { rel: "preload", href: "/cafe/avatar-manual.webp", as: "image", media: "(min-width: 1001px)" },
      { rel: "preload", href: "/cafe/avatar-automatic.webp", as: "image", media: "(min-width: 1001px)" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-theme="dark" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: `try{var t=localStorage.getItem("cafe-theme")==="light"?"light":"dark";document.documentElement.dataset.theme=t;document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}`}} />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1238784505282508" crossOrigin="anonymous" />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <GlassTooltipProvider><CafeLoadingProvider><CafeProvider><Outlet /><CookieNotice /></CafeProvider></CafeLoadingProvider></GlassTooltipProvider>
    </QueryClientProvider>
  );
}
