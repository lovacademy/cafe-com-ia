<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->


## LovAcademy Notícias — reset
Development exclusively in GitHub. Never send code changes to the Lovable agent. Lovable is only for synchronization, preview and publication. Preserve git history and generated route tree. Current product: short AI editorial, Google News-inspired navigation and mobile feed; no chat, social controls or bento. Keep articles server-rendered, use real links, optional image URLs and ordinary paginated links; noindex until verified real content is published.

## Current visual refinement
Use the supplied mobile news-app references: rounded editorial cover carousel, compact left-image feed rows, circular topic shortcuts, neutral background, dark headline typography and immersive reading sheet. Use LovAcademy pink, not reference blue. No accounts, social reactions or faux timestamps; no forced carousel animation. Preserve the original short articles, topic routes and progressive pagination.

## Nimbus Liquid Glass — global design system
The user-supplied Nimbus UI Liquid Navbar ("Waterline", by guglielmogiannattasio.it) is the canonical reference. Preserve the supplied WebGL physics, ripple, icon animations, CSS fallback and attribution in src/components/ui/liquid-glass-navbar.tsx. The adapted navbar uses a pink-tinted drop rather than blue, persistent TanStack navigation, silent taps, reduced-motion and visibility support. Shared CSS in src/styles/liquid-glass.css defines the glass rim, inner highlights, pill radius, optical shadows, system font and lightweight non-WebGL control styles. Use nimbus-pill, nimbus-control, nimbus-badge, nimbus-field and nimbus-surface for future controls. All pages, including news, topics, article reader, menus, search, filters and errors, use this system. Preserve white/opaque reading surfaces and the existing editorial content and routes. No WebGL per article or badge. No Lovable agent; GitHub-only development.


## Current authoritative visual direction
Follow docs/design-system.md (v3); supersedes prior pink tint/system-font instructions. White #FFFFFF, text #080808, TwitterChirp-first with licensed asset requirement, sparse gradient text #F79EF3 / #FD2683 / #F79EF3, 4px rhythm, HeroUI and assistant-ui patterns, Nimbus glass retained.

## Café com IA — approved replacement design
The six frames on Figma page 494:1157 supersede all prior layouts. Use src/styles/cafe.css and src/components/cafe.tsx; never reintroduce dashboard, chat, bento, or carousel. GitHub-only development; Lovable only preview/publish. Use docs/cafe-architecture.md. Do not claim pixel-perfect until original assets and licensed fonts and screenshot comparisons are completed.

## Original Café com IA assets
Use the owner-supplied originals from public/cafe and the shared CafeIcon/CafeLogo/CafeTopicIcon in src/components/ui/cafe-assets.tsx. Do not redraw or replace these with generic icon libraries, alter viewBox, edit the original artwork, or introduce remote temporary URLs. Black SVGs on light theme, supplied WHITE SVGs on dark theme; branded gradient icons stay unchanged in navigation. The automatic avatar uses a white CSS rendering of the supplied cup. Only missing icons may use a temporary fallback.

## Café com IA — dark default and shared glass (current)
Default theme is black #080808, honoring explicit stored light/dark preference. Use the Cafe glass tokens in cafe.css for interactive surfaces and selected menu pills. HeroUI button variant/state/press principles and assistant-ui tooltip icon-action composition are adapted locally using native and existing Radix primitives, not importing either full library. Keep original SVGs; recent updates show three title-only links and compact desktop layout. Share uses accessible Radix dialog and confirms clipboard success only after a successful write. Keep /noticia/{slug}, /topico/{slug}; generate lowercase hyphenated descriptive slugs and preserve them after publication. Do not remove preview noindex until real content, domain, canonical and sitemap are ready.

## Reader access and fixed side columns
Keep viewport-height sticky desktop sidebars with the central document feed scrolling. Preserve mobile dock. Shared glass authentication dialog for Enter, Para depois, like and save. Confirm email via OTP before reserving a unique username; no public reader profile. Apply the reader username migration before enabling authentication. Never treat username as an admin role.

## Editorial link hover and open sidebars
Desktop sidebar outer radius is 100px on all corners, but only the inner-facing border is painted. Use shared `Text_03` from `src/components/ui/wave-text.tsx` for clickable feed and Dose do dia headlines: subtle editorial mode, inherited font, zero tracking, natural word wrapping, accessible full title and reduced motion. Keep latest-news title clamp; use the same glass hover surface and tint without per-letter animation in the compact sidebar. No underline on editorial title hover. The glass bubble is a pseudo-element, never affects layout. Framer Motion 12.43.0 pinned, dependency metadata and integrity from the Motion tagged manifests and HeroUI lockfile; run bun install --frozen-lockfile and build before final release.

## Editorial identities and initial assets
Use original inline SVG assets via cafe-inline-icons.ts and preload default avatar WebPs. Do not replace owner-supplied art. Admin Perfis editoriais writes only to the two fixed roles, with optimized WebP and verified admin. Demo content is not inserted into the production database or sent via SMTP. Dose do dia uses today's cafe_editions record in America/Sao_Paulo; demo shows a clearly marked example. Preserve noindex until production.

## Quiet editorial interaction
No filled background on post hover. Use the transparent 1px outline and scale only the inner content to .95; keep navigation glass and fixed sidebars. Headline hover uses the whole text's radial gradient (#FD2683 center, #F79EF3 edges), not individual moving letters. Search result highlight has separation from horizontal rules. Explore and trending headings visually hidden but retained for accessibility. Dose do dia displays the same edition data as the newsletter with editorial header, timestamp, numbered entries and optional categories. No invented metadata.

## Performance and access cancellation
Use critical first cover eager/high; later covers native lazy; preserve image geometry on errors and no fade. Keep desktop avatar preloads scoped, inline SVG icons, and parallel public loaders. Protected page cancellation returns to prior same-site page or safe feed fallback; ordinary modal cancellation preserves current page. Maintain neutral keyboard focus, no bubble or browser title tooltip for latest sidebar, and theme-aware Read more ink. See docs/cafe-performance.md.

## Editorial hover final color
Use #2C2C2C for the hover outline, no fill. Keep headline white in dark theme and normal dark ink in light theme, including hover/focus. Preserve subtle inner scale and spacing. Do not restore gradient text. For About cover, retain the user-provided optimized full-resolution image without lossy recompression when available.

Editorial hover: scale inner content to 0.95 (5% reduction), centered at 50% 50%; keep the outer outline stationary and symmetric, #2C2C2C, transparent fill, 28px radius and original text color. Respect reduced motion.

Mobile navigation: one fixed glass capsule at the top with the original CafeLogo at the left, existing five destination icons and more-menu at right; no separate upper header or bottom dock. Preserve desktop, safe-area spacing, drawer below dock, theme assets and keyboard focus.

Author handles use theme foreground (white on dark, dark on light), replacing #5D5D5D. All Dose do dia entries require a cover shared with the HTML email. Preserve quick-post no-cover rule on normal feed; use authorized source cover or topic PNG fallback; see docs/editorial-automation.md. Do not use SVG as newsletter cover.

Mobile navigation now follows the Threads reference: separate round menu/search buttons at left/right, centered original logo, no bottom navigation, accessible left drawer with categories and account controls. Drawer pushes the content to the right; close on outside tap/Escape, preserve reduced motion. Legal center shows full documents in native single-open accordions; direct document pages retain permalinks and section accordions, consent and unsubscribe remain functional. Preserve legal text and validation status.

Mobile: only the Threads-inspired top header and left drawer; do not render a bottom navigation dock or reserve space for one. Keep safe-area padding and cookie notice near the bottom; desktop remains unchanged.

Mobile header: transparent; only menu and search circles remain fixed during scroll. Center brand is in normal document flow and scrolls offscreen naturally; no scroll listener, fade or hide animation. Pull down from top of mobile content to refresh current route loaders, with resisted drag, spinner until completion and editorial list reset; no native double reload, no interaction with open dialogs or form controls. Keep desktop and no-bottom-dock rule. Test touch on real iOS/Android.

Mobile drawer: only the seven shared page links, no AI category section. Keep menu groups non-shrinking and compact account controls; fit regular portrait viewports without scrolling, allow overflow on unusually short screens or enlarged text rather than clipping links. Editorial posts and daily entries use 1px #2D2D2D dividers between items; like stays on the left; share and save are grouped on the right with the original 15px gap in all layouts.

Mobile only: dark theme uses the original Figma gradient vector 498:2414 at the top, and light theme retains a solid background; transparent normal-flow header and brand, independently fixed glass menu/search buttons. Original brand cup icon (44px) fills from bottom to top over a full-screen blur on initial page rendering on desktop and mobile, and on mobile pull refresh. Keep animation brief, no added dependencies, fail-open on delayed hydration, honor reduced motion. Desktop layout unchanged. Initial overlay starts with rendered HTML, not before the browser receives it.

Desktop and mobile loading: white original cup outline, white liquid at 50% opacity, 0.45s upward fill and 0.5s total minimum on initial load/pull refresh (no forced delay for reduced motion). Keep full-screen blur and the 44px icon. Header has a 1px #2D2D2D bottom divider with 0%/100%/0% opacity from left to center to right, with fully transparent outer 22% on each side, 8px extra breathing room above and below, and scrolls away naturally with the brand; only independent menu/search controls stay fixed.

Mobile gradient source: Figma LOVACADEMY node 498:2414; exact original SVG export in public/cafe/mobile-background.svg, 1080×788 intrinsic size, scaled proportionally to viewport width and anchored to document top. Dark theme only; no repeat, no runtime Figma dependency, no fixed background. Retain desktop, light theme, mobile header/divider and fixed controls. Cup remains white with 50% white liquid and 0.5s duration (0.45s fill + 0.05s full hold), shared with pull refresh.

Article detail: move the single reaction row below the article body, topic and source, before the newsletter. Mobile article heading shares the feed title token (--cf-title: 18.5px) and the feed line-height (1.26), weight and tracking. Desktop title unchanged.

Mobile newsletter: heading 'Assine a Newsletter:' on its own line, followed by 'Seu café da manhã com uma dose de IA'; submit label 'Assine'. Desktop retains inline copy and 'Assinar Newsletter'. Shared cup loader duration is 500ms (450ms fill, 50ms hold).

Daily edition items: title, summary, Ler mais link, then image, on all screen sizes (same reading order as Feed). Initial branded cup loader is shared by desktop and mobile; pull refresh remains mobile-only. Keep 500ms total (450ms fill + 50ms hold), original white cup, white liquid at 50% opacity, and 12px blur.

Mobile publication titles use a shared 18.5px token for feed, individual article and daily items. No editorial card hover outlines, glass backgrounds, or shrinking on mobile; preserve keyboard focus and #2D2D2D dividers between posts. Desktop typography and hover unchanged.

Desktop initial cup loading: explicitly blur the underlying .cafe-app by 12px while the initial overlay exists, keeping the cup sharp and preserving the mobile backdrop blur. Avoid double blur; fail open after 5 seconds if hydration fails and skip under reduced-motion preference. Normal duration remains 500ms.

Article details on desktop/mobile: author on left, relative publication age on right in one row. Use real published_at, hours below 24h (less than one hour label), days until 30 days, months until 365 days, years thereafter. Refresh label every minute; omit missing, invalid or future timestamps, including undated demo posts. Article gaps 30px desktop and 22px mobile; body paragraph gaps 24px desktop and 22px mobile. Feed spacing and desktop title size unchanged.

Navigation adds Dicas (/dicas) and Atualizações (/atualizacoes) after Em alta, desktop and mobile. Compact nine-link menu, same glass styling; no AI categories in mobile drawer. Explicit content_type tip/update independent of topic/format, required in admin and automatic API; distinct public filtered RPC with stable pagination and existing RLS. Legacy posts remain unclassified until editorial review, visible in main feed. Apply migration 003 to dedicated Supabase before production; never edit generated route tree, let Vite/TanStack regenerate it.

Dicas and Atualizações pages follow Feed/Explorar/Em alta: no visible page heading above the posts. Keep accessible visually hidden h1 and existing metadata, menu labels and active states.

Keep the name Dose do dia. Mobile drawer links use 10px top and bottom padding, auto height and responsive minimum row heights 45–58px; retain accessible scrolling on short screens. Desktop navigation unchanged.

Desktop left navigation: fit vertical inter-item spacing responsively to 2–8px and row heights to 32–48px, preserving centered navigation, typography and glass selected states. Mobile drawer remains unchanged; existing sidebar overflow protects access on short viewports.

Cost-aware production: cache only public allowlisted JSON via src/lib/cafe-public-cache.ts, never authenticated HTML/session/reactions; short TTLs and local invalidation, no global purge claim. Ten quality automatic publications/day target, no forced duplicates, one daily newsletter. Native R2 binding CAFE_MEDIA for optimized cover uploads; YouTube official click-to-load embed and glass HTML5 player for authorized own MP4. Apply dedicated migration 004 before runtime configuration. No credentials in GitHub.
