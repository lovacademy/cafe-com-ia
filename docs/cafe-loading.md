# Carregamento unificado

Um único overlay no root público/admin: blur 12px, fundo translúcido, xícara original 44px, preenchimento 450ms e mínimo de 500ms. Mantém a página atual enquanto a próxima rota carrega; links internos conhecidos usam o histórico do router, preservando âncoras semânticas, cliques modificados, downloads e destinos externos. Em acesso direto sem conteúdo ou autenticação pendente, usa esqueleto neutro, nunca dados administrativos antes da autorização. Os componentes CafeDataLoading e pull-to-refresh registram atividade no mesmo provider. A animação não força o encerramento de uma requisição lenta. Respeita movimento reduzido e fail-open inicial.

Validação: testar feed → notícia → voltar (posição), links da sidebar, categorias, menu e guias admin, login, sair, pull-to-refresh, acesso direto, tema claro/escuro e rede lenta. Os estados locais de ação (salvar, curtir, envio) continuam com seus próprios indicadores.
