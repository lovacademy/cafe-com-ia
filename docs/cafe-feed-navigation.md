# Feed → artigo → voltar
- Ações normais do feed usam a navegação interna TanStack; links continuam válidos sem JS e para abrir em nova aba.
- Retorno explícito usa a entrada anterior do histórico quando a origem é conhecida; gesto nativo volta pelo mesmo histórico. O estado da lista (artigos já carregados, offset e posição) pertence à entrada original, é restaurado apenas no retorno e não substitui o feed em visitas novas.
- Workers não compartilham Promises de I/O em andamento entre requisições: somente dados JSON resolvidos podem ser reutilizados. Endpoint utiliza as variáveis públicas do runtime, com fallback de build. Erros do upstream registram status, código PostgREST e etapa sem credenciais.
- Logs de erro habilitados no Wrangler; a cópia de contingência anterior continua como último recurso, não como solução do problema.
- Compartilhamento mobile: Web Share API nativa, chamada diretamente no clique; cancelamento não abre diálogo. Fallback para copiar link; desktop mantém cópia.
- Validar build, navegação a partir da primeira e segunda páginas, gesto iOS, retorno explícito, comentário com hash, busca/categoria, voltar e atualizar; testar concorrência do Worker e share no dispositivo. Não há logs históricos do incidente disponíveis nesta sessão, então a associação causal exata permanece por confirmar.
