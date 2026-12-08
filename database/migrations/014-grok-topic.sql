-- Extend the editorial topic allowlist without modifying any posts or candidates.
BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.cafe_posts
  DROP CONSTRAINT cafe_posts_topic_check,
  ADD CONSTRAINT cafe_posts_topic_check
    CHECK (topic IN ('chatgpt','claude','lovable','codex','gemini','grok','desenvolvimento','automacao','ferramentas'));

ALTER TABLE public.cafe_editorial_candidates
  DROP CONSTRAINT cafe_editorial_candidates_topic_check,
  ADD CONSTRAINT cafe_editorial_candidates_topic_check
    CHECK (topic IN ('chatgpt','claude','lovable','codex','gemini','grok','desenvolvimento','automacao','ferramentas'));

COMMIT;
