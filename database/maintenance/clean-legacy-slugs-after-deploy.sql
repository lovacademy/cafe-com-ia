-- Apply ONLY after production deployment and verifying both URLs and HTTP 301.
BEGIN;
SELECT pg_advisory_xact_lock(91827364);
CREATE TEMP TABLE cafe_slug_map(old_slug text primary key,new_slug text unique) ON COMMIT DROP;
INSERT INTO cafe_slug_map VALUES ('a-lovable-pode-criar-uma-conta-temporaria-para-testar-paginas-com-login-2c5452fcde','a-lovable-pode-criar-uma-conta-temporaria-para-testar-paginas-com-login'),
('claude-agora-pode-enviar-arquivos-diretamente-para-aplicativos-conectados-b3d517db3c','claude-agora-pode-enviar-arquivos-diretamente-para-aplicativos-conectados'),
('claude-ship-pode-revisar-corrigir-e-aprovar-pull-requests-do-github-d179140dd6','claude-ship-pode-revisar-corrigir-e-aprovar-pull-requests-do-github'),
('como-economizar-creditos-de-ia-no-figma-sem-deixar-de-usar-os-recursos-8f8032833b','como-economizar-creditos-de-ia-no-figma-sem-deixar-de-usar-os-recursos'),
('conheca-o-muse-agente-pessoal-da-meta-que-tambem-funciona-no-whatsapp-76df86539a','conheca-o-muse-agente-pessoal-da-meta-que-tambem-funciona-no-whatsapp'),
('crie-paineis-de-vendas-conectados-ao-magento-e-squarespace-na-lovable-0236eea6db','crie-paineis-de-vendas-conectados-ao-magento-e-squarespace-na-lovable'),
('encontre-seus-conectores-personalizados-e-servidores-mcp-em-um-so-lugar-na-lovable-62bfc8c0b0','encontre-seus-conectores-personalizados-e-servidores-mcp-em-um-so-lugar-na-lovable'),
('mapas-do-google-integrados-a-lovable-agora-funcionam-no-seu-dominio-personalizado-2c0759b191','mapas-do-google-integrados-a-lovable-agora-funcionam-no-seu-dominio-personalizado'),
('seu-site-na-lovable-agora-redireciona-automaticamente-para-o-dominio-principal-a7ff85e8b8','seu-site-na-lovable-agora-redireciona-automaticamente-para-o-dominio-principal'),
('use-o-codex-para-investigar-erros-que-acontecem-depois-do-deploy-4e78459bac','use-o-codex-para-investigar-erros-que-acontecem-depois-do-deploy');
DO $$ BEGIN IF EXISTS(SELECT 1 FROM public.cafe_posts p JOIN cafe_slug_map m ON p.slug=m.new_slug) THEN RAISE EXCEPTION 'New slug already exists'; END IF; END $$;
UPDATE public.cafe_posts p SET slug=m.new_slug FROM cafe_slug_map m WHERE p.slug=m.old_slug AND p.status='published';
UPDATE public.cafe_editions e SET items=(SELECT jsonb_agg(CASE WHEN m.new_slug IS NOT NULL THEN jsonb_set(i.item,'{slug}',to_jsonb(m.new_slug)) ELSE i.item END ORDER BY i.ord) FROM jsonb_array_elements(e.items) WITH ORDINALITY i(item,ord) LEFT JOIN cafe_slug_map m ON m.old_slug=i.item->>'slug') WHERE EXISTS(SELECT 1 FROM jsonb_array_elements(e.items) j JOIN cafe_slug_map m ON m.old_slug=j->>'slug');
COMMIT;
