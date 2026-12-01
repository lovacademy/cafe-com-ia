# Comentários — implantação e verificação
- Migration 009: aplicar somente no Supabase dedicado antes de publicar o código.
- Leitura pública por API do servidor; escrita exige sessão confirmada, username, origem válida e Turnstile action comment, hostname cafecomia.cc. Não expor service role.
- Feed: uma requisição agrupada até 40 artigos, cinco comentários principais por artigo, ordenados por curtidas e recência; carrossel pausa fora da viewport, ao focar, ao passar o mouse, e respeita movimento reduzido. Sem comentários artificiais.
- Artigo: 20 comentários por página, respostas sob demanda, até quatro níveis, 1000 caracteres com campo compacto e incentivo a textos curtos. Curtidas otimistas e idempotentes. Remoção pelo próprio autor ou administrador, sem apagar respostas de terceiros.
- Antes de publicar: executar bun install --frozen-lockfile, bun run build, testes e smoke test em produção/preview; validar visitante, login, Turnstile, reply, like/unlike, concorrência, remoção, navegação de volta e mobile. Validar que o widget Cloudflare permite a action comment no domínio. Atualizar política de privacidade/diretrizes para explicitar exibição pública de username e texto.
