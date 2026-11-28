# LovAcademy editorial — design preview

White, neutral interface; no public authentication, no social interactions, no mandatory cover art. Sidebar inspired by the calm navigation of modern assistant applications, not a clone. The LovAcademy text wordmark and monochrome favicon are provisional.

Routes: / (search via q and pagination via page), /topico/:slug, /noticia/:slug, /sobre. The feed renders its first page on the server, adds more local records via IntersectionObserver, and exposes ordinary paginated links. Topics are many-to-many in the fixture model. TanStack generates its route tree; do not edit the generated file.

All content is illustrative and the preview is noindex. Before launch: connect an approved editorial database/API, add verified article dates, sources and author metadata, remove preview noindex, set absolute canonical URLs using the confirmed production domain, create sitemap and Article structured data, verify Google Search Console, add admin-only publishing, and validate CDN/image permissions. Images are optional URL fields with dimensions, alt and credit. Newsletter is a future feature and no form pretends to collect subscriptions.

Run npm run build and npm run test after route generation. No new dependencies.
