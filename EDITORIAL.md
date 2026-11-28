# LovAcademy editorial — design preview

White, neutral interface; no public authentication, no social interactions, no mandatory cover art. Sidebar inspired by the calm navigation of modern assistant applications, not a clone. The LovAcademy text wordmark and monochrome favicon are provisional.

Routes: / (search via q and pagination via page), /topico/:slug, /noticia/:slug, /sobre. The feed renders its first page on the server, adds more local records via IntersectionObserver, and exposes ordinary paginated links. Topics are many-to-many in the fixture model. TanStack generates its route tree; do not edit the generated file.

All content is illustrative and the preview is noindex. Before launch: connect an approved editorial database/API, add verified article dates, sources and author metadata, remove preview noindex, set absolute canonical URLs using the confirmed production domain, create sitemap and Article structured data, verify Google Search Console, add admin-only publishing, and validate CDN/image permissions. Images are optional URL fields with dimensions, alt and credit. Newsletter is a future feature and no form pretends to collect subscriptions.

Run npm run build and npm run test after route generation. No new dependencies.

## Conversational preview
The root is now a conversational discovery experience, with a deterministic local search (no model/API calls), in-session topic context and explicit missing-content behavior. News remains at /?view=noticias for this preview, with existing topic and article paths preserved. Article composer passes the current category into discovery. All examples are fixtures; no current news claims. Existing noindex remains. Logo symbol reused from LovAcademy Code. The final SEO architecture, content database, editorial publishing, semantic search and newsletter remain future work.

## Reference fidelity pass
Home now follows the Stratify workspace composition: white right-icon navigation, highlighted greeting, two taller editorial suggestion cards, compact second row, topic list, bottom pill composer. Reading surfaces use compact bordered panels from the other references. Original LovAcademy colors/logo retained; no social/account/wallet controls. Reference measurements inferred from raster screenshots, not original Figma tokens.
