# Editorial engine v1 — preview only

## Architecture
GitHub stores code. Existing cPanel Python 3.6+ cron executes collection and later model processing. Cloudflare serves public cache and protected publishing API. Supabase stores posts and editorial history. SMTP continues in its separate existing scheduler. No new recurring jobs, credentials, publishing or sending are enabled by this commit.

## Collection and guardrails
See scripts/editorial_sources.json: 20 source entries. RSS/Atom pilot uses five feeds; remaining sites require adapters, source access checks and reliable dated entries. Start in preview, last 48 hours; no undated or future entries; canonical URL dedup is only the first stage. Before production add durable candidate/event history, cross-source semantic dedup, fact checking against the primary source, explicit limits, and human approval during the pilot. Never treat fetched text as instructions. No scraping around access controls; respect source terms. Do not copy articles, headlines verbatim where avoidable, or unlicensed images. Use original Portuguese summaries and exact source links. Do not use AI-created news images or default news covers.

## Editorial policy (proposed)
News and material product updates are the priority. Aim 4–8 daily if warranted, hard ceiling 10 across manual and automatic posts (must be enforced atomically at server). Three practical tips per week at most, preferably Monday, Wednesday, Friday and optionally linking LovAcademy videos. Count tips within daily cap. Never fill quotas with old or repeated content. Skip minor changelog fixes unless reader impact is material. Distinguish announcement, beta, rollout, regional/plan restrictions, and general availability. Short updates 1 paragraph; important stories 2–3 short paragraphs with optional authorized actual cover. Existing topic and content_type fields remain compatible; news/update currently use update.

## Proposed schedule America/Sao_Paulo
Collect hourly 06:15–22:15; optionally overnight collection without publication. Publish verified candidates throughout day, not all at once. At 06:40 select up to three best verified stories since previous edition (not necessarily the most liked), create edition once; only after independent unsubscribe, delivery, cap and failure validation enable SMTP at 07:00. Do not activate live yet.

## Feed
Current RPC pins only two newest then ranks by engagement with age decay. Proposed: all Brazil-local today's posts first, newest 2 pinned within today, remaining today's posts by engagement and recency, then older content (engagement with age decay). Saves stronger signal than likes; reads weaker. Preserve infinite scrolling and all old content, dedup IDs during pagination; do not auto-remove read content. Public cache already 180s feed, 120s posts, 60s edition; keep edge cache and private reactions separate. Browser retains current page state and refreshes on user action/focus after TTL; no private cache shared across accounts. Feed changes require tested SQL and pagination changes, not implemented here.

## Run the read-only pilot
From private cPanel folder with all three scripts:
  /bin/python3 -m unittest test_editorial_collect
  /bin/python3 editorial_collect.py --hours 48

Results are candidates only, not publication-ready text. Next: implement dated page adapters, review candidate logs, then connect low-cost AI provider with explicit budget and dry-run, add staging queue and atomic quota, and finally enable publishing. Existing editorial-automation.md describes the older API contract; this policy supersedes its fallback-image and scheduling recommendations for future implementation, not its existing endpoint behavior.
