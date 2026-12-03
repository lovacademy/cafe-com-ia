# Guias editoriais

Administração → Guias. Escolha Novo guia ou um dos quatro modelos de migração do Notion. Os modelos não são publicações: exigem resumo e corpo originais. Exporte o Notion como Markdown, importe o arquivo .md, e reenvie as imagens para a biblioteca do Café com IA, substituindo links locais por HTTPS. O editor usa uma sintaxe Markdown limitada: títulos, negrito, itálico, listas, citações, links HTTPS, imagens HTTPS, separadores e blocos de código copiáveis. HTML não é interpretado.

Guias usam a mesma tabela, rota, autor manual e content_type=tip. O envelope de dois elementos em paragraphs conserva o limite de cardinalidade existente; somente o servidor cria o envelope, e somente para guias manuais. A API mantém o limite anterior para notícias. Não há migração SQL. A versão inicial não é um clone completo do Notion (não tem tabelas, colunas, anexos arbitrários ou drag-and-drop). O conteúdo é público quando publicado. Não publique credenciais ou chaves de API.

Validação antes de produção: bun install --frozen-lockfile; bun run test; bun run build; teste criar guia, editar, retirar, conferir /dicas, renderização SSR e responsividade, conferir artigos antigos e cache. Nenhuma das quatro aulas foi importada porque não foi possível ler os links do Notion.
