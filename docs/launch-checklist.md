# Café com IA — checklist de lançamento

Atualizado em 29/11/2026. Manter este documento como checklist operacional; marcar concluído somente após verificação.

## Infraestrutura
- [x] GitHub e deploy automático no Cloudflare Workers
- [x] Domínio cafecomia.cc conectado
- [x] DNS de e-mail da HospedaInfo e envio manual ao Gmail
- [x] Foto do remetente exibida no teste do Gmail
- [x] R2 criado, domínio cadastrado, binding e variável de mídia configurados
- [x] Variáveis Runtime e Build do Supabase cadastradas; build 385d57a1 Ready
- [ ] Validar conexão real com Supabase, RLS e permissões
- [ ] Validar recebimento de e-mail, SPF/DKIM/DMARC, upload R2 e cache
- [ ] Validar redirecionamento www, HTTPS e rotas

## Conteúdo, contas e newsletter
- [ ] Limpar todos os conteúdos demonstrativos, sem apagar dados reais
- [ ] Criar CRON e inteligência editorial; verificar fontes, duplicatas e publicação
- [ ] Configurar criação de conta com Google
- [ ] Configurar criação de conta com e-mail e verificação (SMTP e OTP recebidos no Gmail; etapa de escolha de usuário alcançada; concluir cadastro e testar login)
- [ ] Configurar login
- [ ] Configurar cadastro e cancelamento da newsletter
- [ ] Configurar estrutura de envio dos e-mails diários
- [ ] Configurar template do e-mail diário
- [ ] Enviar e-mails diários de teste antes de ativar a automação

## Design e contato
- [ ] Validar campos de autenticação com raio, altura e foco uniformes após deploy
- [ ] Aplicar templates editoriais de cadastro e login com logo branco PNG e testar entrega
- [ ] Validar alinhamento esquerdo dos ícones do menu com o logo no desktop
- [ ] Validar título Últimas Atualizações em uma linha no desktop após deploy
- [ ] Substituir capa Sobre Nós pelo arquivo original em resolução integral, sem recompressão; original PNG enviado; validar qualidade em produção
- [ ] Validar espaçamento reduzido do formulário Fale Conosco após deploy
- [ ] Configurar Cloudflare Turnstile no formulário; integração e chaves cadastradas pelo operador; falta teste real
- [x] Implementar fila de entrega do formulário no Supabase e rotina SMTP no código
- [ ] Configurar SMTP privado e destinatários TO/CC informados pelo responsável; executar cron e teste real de entrega/Reply-To
- [ ] Validar entrega/armazenamento das mensagens de contato, feedback e erros
- [ ] Revisar URLs canônicas, responsividade e SEO antes do lançamento
