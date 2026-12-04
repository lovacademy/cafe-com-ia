# Renderizador Instagram (preparação)
Reutiliza o template do painel e gera JPEG de 1080 × 1350. A legenda usa o primeiro parágrafo literal: sem CTA, hashtags, reticências ou truncamento automático. Guias sem primeiro parágrafo estruturado e legendas acima do limite ficam para revisão. Aceita capas na biblioteca R2 e arquivos raster em caminhos de mídia permitidos de Meta, Google e OpenAI; não segue redirecionamentos.

O workflow de PR roda a fixture sem credenciais. O workflow manual consulta uma matéria pública por slug, usando a chave anon de leitura em CAFE_SUPABASE_ANON_KEY, e salva JPEG/legenda no artifact instagram-artwork. Não use service_role no renderizador. Os metadados não definem horário ou D+1. Nada é publicado nesta etapa.

## Ativação em produção (pendente)
- Autorizar o perfil profissional @cafecomia.cc num app da Meta com Instagram Login e permissões instagram_business_basic e instagram_business_content_publish (confirme o nome da permissão exibida na configuração do app). Manter o token somente em segredo no runtime; não inclua token em chats, commits ou logs. Verificar a identidade esperada com uma leitura antes de publicar.
- Conservar o ciclo de 30 minutos do Radar. Revisar a capa primeiro e renderizar a versão pública mais recente só se estiver pronta. Considerar somente artigos publicados após a ativação; não despejar o estoque histórico.
- Guardar estado durável único por post do Café com IA e conta Instagram. Reservar antes de publicar; salvar o ID do contêiner, reconciliar erros incertos antes de retentar e salvar o media ID e o permalink da Meta após confirmação. Não marcar como publicado apenas porque o JPEG ou o contêiner foi criado.
- Hospedar o JPEG de forma que o Instagram consiga buscá-lo (R2, via credencial de escopo restrito), validando dimensões, carregamento, enquadramento e correspondência com a capa e o primeiro parágrafo atuais. Deixar casos faltantes ou ambíguos na fila; nunca refazer arte no escuro ou postar duplicado.
- Rodar uma simulação de ponta a ponta sem publicar antes de ligar a publicação automática. Manter a revisão de capas independente caso a Meta falhe.
