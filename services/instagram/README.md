# Renderizador Instagram (piloto)
Reutiliza instagramHtml do site, Chromium headless, JPEG 1080x1350 e legenda com primeiro parágrafo, reticências, CTA e hashtags. Workflow de PR roda fixture sem credenciais. Depois de merge, workflow_dispatch com slug consulta Supabase usando chave anon de leitura (configurar secret CAFE_SUPABASE_ANON_KEY; nunca service_role). Capa deve estar no R2 /covers/. Baixe artifact instagram-artwork. Fonte do template usa fallback Arial/Helvetica se fonte licenciada não instalada; comparar com arte aprovada antes de ativar. Enquadramento 50% por padrão; integração com posição/arte editadas e revisão do painel é futura. Metadados registram D+1; não agendam nem publicam. Próxima fase: OAuth Instagram, fila idempotente, render final atualizado, upload JPEG R2, container Meta e confirmação de publicação. Não confiar no horário do runner como exato. Nenhuma credencial Meta nesta fase.

### Slide de continuação do carrossel

No GitHub: **Actions → Instagram — renderizar JPEG → Run workflow**.
Informe o `post_slug` publicado e selecione `modelo = carrossel`. O título e o texto
do slide podem ser informados (opcionais); caso contrário, são usados o título
e trechos da matéria. Sem imagem, a lâmina é só título e texto: o espaço
central cinza não aparece (regra de 07/12/2026). Para mostrar o espaço cinza,
desmarque `carrossel_ocultar_capa`. A capa da matéria é usada somente no `modelo = capa`.

- **Template:** `services/instagram/templates/carrossel.html`, com Inter e a marca aprovada.
- **Dimensões:** 1080 × 1350 px (4:5).
- **Download:** artefato `instagram-artwork`, com `carrossel.jpg`, legenda e metadados.
- **Capa:** `modelo = capa` mantém o fluxo padrão e o nome `post.jpg`.

Isso só gera arquivos, não publica no Instagram.
