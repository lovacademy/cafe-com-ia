
# LovAcademy Pulse — fase inicial

O nome Pulse é provisório. A interface mantém a leitura em feed, mas utiliza linguagem visual editorial própria: cards, cabeçalho horizontal, filtros, temas e identidade LovAcademy. Cores de referência: #FD2683 e #F79EF3, extraídas de lovacademy/blog-lovacademy e lovacademy/extens-o-lovacademy-code. O símbolo utilizado é o SVG da landing da extensão; validar se é o símbolo desejado para o Pulse. A fonte ABC Camera Plain só é usada caso instalada localmente; fallback Inter Tight/Inter/system. Não foram incluídas fontes proprietárias.

## Funcionalidades desta fase
- Feed público com conteúdo demonstrativo em src/lib/pulse.ts; sem login necessário.
- Publicação por URL individual, expansão de texto, busca, filtros, tópicos e cópia/compartilhamento.
- Imagem opcional por publicação.
- Cadastro fechado; modal informativo, sem coleta de dados e sem autenticação fictícia.
- Layout adaptável a desktop e celular.
- Metadados SSR nas publicações, mantendo TanStack Start e a configuração original do Lovable.

## Próxima fase
Conectar backend ao projeto existente através do Lovable (AGENTS.md). Criar profiles com nome, arroba única, papéis separados e autorização server-side; posts com slug, título opcional, corpo, mídia, status, data e autor; tags e associação post/tag. Habilitar leitura pública somente de posts publicados. Desabilitar autoinscrição no provedor de autenticação e conceder permissão de escrita apenas ao administrador autorizado. Nunca confiar no papel enviado pelo cliente. Criar editor autenticado, upload de mídia com políticas de storage, e API autenticada para futura integração editorial. Não usar chaves privilegiadas no cliente.

Antes de produção, substituir conteúdo demonstrativo, validar logo e fonte, testar build e rotas, configurar domínio, sitemap, metadados canônicos e imagens de compartilhamento automáticas. A configuração original usa Nitro/Cloudflare; validar o artefato de build e o tipo de implantação Cloudflare adequado em vez de presumir SPA estática.
