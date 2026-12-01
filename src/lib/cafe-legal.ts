export type LegalSection={title:string;intro:string;sections:string[][]};
export const legalPages:Record<string,LegalSection>={
  "privacidade": {
    "title": "Política de Privacidade",
    "intro": "Entenda como o Café com IA utiliza informações pessoais para oferecer notícias, acesso à conta e newsletter.",
    "sections": [
      [
        "Quem somos",
        "O Café com IA é uma iniciativa editorial da LovAcademy. O responsável pelo tratamento deve ser identificado com razão social ou nome, contato e demais informações aplicáveis antes do lançamento definitivo. Durante a preparação da plataforma, utilize Fale Conosco para dúvidas sobre privacidade."
      ],
      [
        "Dados e finalidades",
        "A leitura pública não exige cadastro. Para criar uma conta, usamos o e-mail confirmado, o identificador técnico de autenticação e o nome de usuário. Guardamos curtidas, artigos salvos e comentários vinculados à conta. Seu nome de usuário, foto, comentários, respostas, datas e totais de curtidas podem ser vistos publicamente; o e-mail não é exibido. Comentários são analisados por regras de segurança e um modelo de classificação hospedado na Cloudflare; conteúdo retido pode ser revisado pela equipe. Ao concluir o cadastro, registramos o aceite dos Termos de Uso; a newsletter depende de autorização explícita e pode ser cancelada sem perder a conta. Registramos o e-mail, a inscrição e o histórico de entrega. No formulário de contato, recebemos nome, e-mail, assunto e mensagem."
      ],
      [
        "Acesso pelo Google",
        "Quando habilitado e escolhido pelo leitor, o Google e o Supabase Auth realizam a autenticação. O Café com IA utiliza o e-mail confirmado e solicita um nome de usuário próprio. Não utiliza nome ou foto do Google para compor um perfil público; o provedor pode manter metadados da autenticação."
      ],
      [
        "Cookies e segurança",
        "Utilizamos recursos necessários para autenticação, proteção contra abuso e preferências de interface. A contagem de leituras por identificador de navegador é opcional e depende de autorização. O tema é guardado localmente. Consulte a Política de Cookies para os controles disponíveis."
      ],
      [
        "Bases legais",
        "A gestão da conta e das funcionalidades solicitadas pode se apoiar na execução da relação contratual; medidas de segurança podem se apoiar em interesses legítimos, quando cabíveis, e obrigações legais. A newsletter exige autorização explícita, separada do aceite dos Termos de Uso na criação da conta, e pode ser cancelada a qualquer momento; a medição opcional depende de escolha específica. A avaliação final das bases legais depende do inventário do tratamento e da operação efetiva."
      ],
      [
        "Fornecedores e transferências",
        "O projeto prevê hospedagem, Supabase para dados e autenticação, Google para acesso opcional e um fornecedor SMTP para envio de e-mails. Esses serviços podem tratar dados necessários às suas funções e operar fora do Brasil. Os fornecedores efetivos, países, salvaguardas e eventuais outros recursos deverão ser confirmados antes da abertura pública."
      ],
      [
        "Retenção e proteção",
        "Os dados devem ser mantidos apenas pelo período necessário à finalidade ou às obrigações aplicáveis. A sessão tem duração de até uma hora no fluxo atual; a duração dos cookies consta na página de cookies. Os prazos de retenção do banco, backups, logs e mensagens serão definidos e publicados antes do lançamento. Acesso administrativo e medidas de proteção reduzem riscos, sem garantia absoluta de segurança."
      ],
      [
        "Seus direitos",
        "Você pode solicitar confirmação de tratamento, acesso, correção, eliminação quando cabível, informações sobre compartilhamento, portabilidade conforme regulamentação e revisão de decisões automatizadas quando aplicável. Também pode revogar consentimentos e pedir informações sobre suas consequências. Consulte Direitos de dados para exercer esses direitos."
      ],
      [
        "Crianças e adolescentes",
        "O conteúdo editorial pode ser lido publicamente. O serviço não foi concebido para coletar dados de crianças; a política de acesso por menores e as medidas necessárias deverão ser validadas antes da disponibilização de contas a esse público, considerando o melhor interesse e a legislação aplicável."
      ],
      [
        "Atualizações",
        "A versão definitiva será publicada após validação das práticas reais. Mudanças relevantes serão comunicadas de maneira adequada."
      ]
    ]
  },
  "termos": {
    "title": "Termos e Condições de Uso",
    "intro": "Regras para leitura, uso da conta e interação com o Café com IA.",
    "sections": [
      [
        "O serviço",
        "O Café com IA é um blog editorial de inteligência artificial. A leitura é gratuita e não depende de cadastro. Curtir, salvar, comentar e responder exigem acesso por conta. Comentários são públicos; a página de perfil é privada e permite alterar o @, e-mail e foto ou excluir a conta. O autor pode remover seus comentários, e a equipe pode moderar conteúdo abusivo."
      ],
      [
        "Conta e acesso",
        "Use um e-mail que você controla, preserve o acesso aos códigos de confirmação e escolha um nome de usuário que não se passe por outra pessoa, equipe ou marca. Não compartilhe códigos de verificação. Comunique suspeitas de uso indevido."
      ],
      [
        "Uso permitido",
        "Respeite a lei, os direitos de terceiros e a segurança do serviço. Não manipule métricas, contorne restrições, envie spam, abuse de formulários ou tente acessar dados ou áreas administrativas sem autorização."
      ],
      [
        "Conteúdo editorial",
        "As notícias são informativas e podem incluir conteúdo produzido com assistência de IA. Consulte as fontes e confirme detalhes relevantes antes de tomar decisões. O serviço não substitui orientação profissional. Correções e atualizações podem ser realizadas quando necessário."
      ],
      [
        "Propriedade intelectual",
        "Textos, marcas, ilustrações e materiais podem estar sujeitos a direitos do Café com IA ou de terceiros. Compartilhe os links de forma legítima e respeite as licenças aplicáveis. Esta regra não limita as exceções legais de uso de obras."
      ],
      [
        "Disponibilidade e responsabilidade",
        "O site pode passar por manutenção, mudanças ou indisponibilidade. Limitações de responsabilidade não afastam direitos e garantias previstos em lei, inclusive as normas de defesa do consumidor quando aplicáveis."
      ],
      [
        "Restrição e encerramento",
        "O acesso a funcionalidades poderá ser restringido diante de abuso, fraude ou exigência legal, de maneira proporcional. Solicitações de encerramento de conta podem ser realizadas pelo canal de direitos de dados."
      ],
      [
        "Legislação e contato",
        "Aplicam-se as normas brasileiras pertinentes, sem prejuízo dos direitos obrigatórios do usuário. Dúvidas, reclamações e solicitações podem ser encaminhadas por Fale Conosco. A identificação formal do operador e as condições definitivas serão publicadas antes do lançamento."
      ]
    ]
  },
  "cookies": {
    "title": "Política de Cookies",
    "intro": "Controle o uso de cookies e tecnologias locais no seu navegador.",
    "sections": [
      [
        "O que são",
        "Cookies são pequenos registros enviados ou armazenados pelo navegador. Recursos como armazenamento local também podem guardar preferências. Alguns são necessários, outros dependem da sua escolha."
      ],
      [
        "Essenciais",
        "cafe_session identifica a sessão de acesso por até uma hora. cafe_oauth_verifier e cafe_oauth_next são usados no login opcional com Google por até dez minutos e removidos ao finalizar o fluxo. O armazenamento local cafe-theme guarda o tema escolhido até ser apagado ou alterado. cafe_cookie_choice registra sua decisão por até 180 dias."
      ],
      [
        "Medição opcional",
        "Quando você autoriza, cafe_visitor identifica de forma pseudônima um navegador por até 30 dias, permitindo deduplicar leituras de artigos e contribuir para a classificação do feed. Sem autorização, a aplicação não registra novas leituras por esse mecanismo."
      ],
      [
        "Alteração e revogação",
        "Você pode aceitar ou recusar a medição com a mesma facilidade, sem perder acesso à leitura. Ao recusar, o sistema deixa de registrar novas leituras por esse mecanismo e solicita a remoção do identificador. A revogação não desfaz automaticamente medições anteriores; solicitações sobre dados já tratados podem ser feitas pelo canal de direitos."
      ],
      [
        "Outros serviços",
        "O inventário acima descreve os mecanismos próprios implementados. Cookies e recursos eventualmente definidos pela hospedagem, pelo Google durante a autenticação ou por serviços externos devem ser verificados no domínio definitivo. Nenhuma ferramenta publicitária adicional é habilitada por esta escolha."
      ]
    ]
  },
  "preferencias-de-privacidade": {
    "title": "Preferências de Privacidade",
    "intro": "Gerencie escolhas de cookies e comunicações em um só lugar.",
    "sections": [
      [
        "Medição de leituras",
        "Você escolhe se permite a medição opcional. A escolha não altera a possibilidade de ler, curtir ou salvar artigos."
      ],
      [
        "Newsletter",
        "A assinatura é independente das preferências de cookies. Para deixar de receber e-mails, use o link individual no e-mail e confirme o cancelamento, ou acesse Cancelar newsletter com sua conta."
      ],
      [
        "Conta e dados",
        "Para outras solicitações, incluindo correção ou exclusão, consulte Direitos de dados."
      ]
    ]
  },
  "direitos-de-dados": {
    "title": "Direitos de Dados e LGPD",
    "intro": "Saiba como exercer seus direitos em relação aos dados pessoais.",
    "sections": [
      [
        "Solicitações",
        "Você pode pedir confirmação de tratamento, acesso a dados, correção, anonimização, bloqueio ou eliminação quando cabível, informações sobre compartilhamento, portabilidade nos termos da regulamentação e revogação de consentimento. Também pode solicitar informações sobre decisões exclusivamente automatizadas que afetem seus interesses, quando aplicável."
      ],
      [
        "Como solicitar",
        "Use Fale Conosco, informe seu e-mail de cadastro e descreva o direito que deseja exercer. Não envie senhas, códigos de verificação ou documentos sensíveis pelo formulário. A equipe poderá solicitar verificação proporcional de identidade por canal seguro antes de divulgar ou excluir dados."
      ],
      [
        "Exclusão de conta",
        "Solicite o encerramento pelo canal de contato. A exclusão de dados vinculados à conta será avaliada considerando obrigações de retenção, registros de segurança e demais exceções legais. A solicitação não representa exclusão automática; haverá tratamento pela equipe."
      ],
      [
        "Resposta e reclamações",
        "Os pedidos devem ser avaliados nos prazos e condições legais aplicáveis. Você também pode apresentar petição à Autoridade Nacional de Proteção de Dados, observados os requisitos pertinentes. O canal operacional definitivo e a identificação do controlador serão confirmados antes do lançamento."
      ]
    ]
  },
  "diretrizes-de-uso": {
    "title": "Diretrizes de Uso",
    "intro": "Regras para uma experiência de leitura segura e respeitosa.",
    "sections": [
      [
        "Interações",
        "Curtidas, salvamentos, compartilhamento e contato são destinados ao uso legítimo. O serviço não dispõe de postagem pública por leitores."
      ],
      [
        "Abuso",
        "São vedados spam, fraude, personificação, manipulação artificial de engajamento, exploração de falhas, automação abusiva e tentativas de acesso não autorizado."
      ],
      [
        "Denúncias",
        "Se encontrar conteúdo impróprio, violação de direitos, erro ou atividade suspeita, envie o link e uma descrição por Fale Conosco. A equipe avaliará a solicitação conforme as regras e a legislação aplicáveis."
      ]
    ]
  },
  "propriedade-intelectual": {
    "title": "Propriedade Intelectual e Direitos Autorais",
    "intro": "Como respeitamos os materiais editoriais e os direitos de terceiros.",
    "sections": [
      [
        "Materiais e marcas",
        "A identidade do Café com IA, conteúdos originais e materiais de terceiros estão sujeitos aos direitos e licenças pertinentes. Nomes e marcas de ferramentas são usados para identificação editorial, sem presumir parceria ou endosso."
      ],
      [
        "Fontes e imagens",
        "As publicações devem indicar suas fontes. Imagens externas exigem permissão, licença ou outra hipótese legal aplicável; citar a origem por si só não garante autorização de reprodução."
      ],
      [
        "Compartilhamento",
        "Você pode compartilhar links públicos. A reprodução de conteúdo deve observar os direitos aplicáveis e as exceções previstas em lei."
      ],
      [
        "Solicitação de retirada",
        "Envie pelo contato o link, a identificação da obra, a justificativa e a forma de retorno. Não inclua informações sensíveis desnecessárias. A equipe analisará a alegação e poderá corrigir, remover ou solicitar informações adicionais."
      ]
    ]
  },
  "politica-editorial": {
    "title": "Política Editorial e Uso de IA",
    "intro": "Transparência sobre a produção das notícias do Café com IA.",
    "sections": [
      [
        "Nossa proposta",
        "Entregar doses curtas de informação sobre inteligência artificial, com foco em utilidade e fontes confiáveis."
      ],
      [
        "Autoria",
        "O perfil @lovacademy identifica publicações manuais. O perfil @cafecomia.cc identifica conteúdos produzidos por meio da automação editorial. A identificação não é garantia de revisão humana individual de todo conteúdo automático."
      ],
      [
        "Precisão e atualização",
        "O fluxo editorial deve priorizar fontes oficiais, datas e contexto. Conteúdos de IA podem conter erros; confira fontes e comunique inconsistências. Correções podem ser feitas na publicação existente, preservando o endereço quando possível."
      ],
      [
        "Classificação do feed",
        "O feed combina atualidade e engajamento, incluindo curtidas, salvamentos e leituras autorizadas. Em alta destaca publicações com interação. A prévia pode conter exemplos, não notícias de lançamentos verificadas ou métricas reais."
      ]
    ]
  },
  "seguranca": {
    "title": "Segurança e Acesso à Conta",
    "intro": "Proteja sua conta e saiba como comunicar problemas.",
    "sections": [
      [
        "Acesso",
        "O acesso utiliza códigos de verificação por e-mail ou, quando habilitado, autenticação pelo Google. Não informe códigos a terceiros."
      ],
      [
        "Proteção",
        "O projeto prevê cookies de sessão HttpOnly, controles de acesso administrativo, validação e limites de solicitações. A proteção depende da configuração e operação corretas dos serviços."
      ],
      [
        "Incidentes",
        "Se identificar uma falha ou suspeitar de acesso indevido, comunique pelo Fale Conosco, descrevendo o problema sem divulgar dados de outros usuários. Não explore a falha nem publique detalhes que possam aumentar riscos."
      ],
      [
        "Recuperação",
        "Mantenha o acesso ao e-mail confirmado. Caso precise recuperar a conta ou corrigir dados, solicite auxílio à equipe."
      ]
    ]
  },
  "politica-newsletter": {
    "title": "Política da Newsletter",
    "intro": "Informações sobre inscrição e recebimento da Dose do dia.",
    "sections": [
      [
        "Inscrição",
        "A newsletter é independente da leitura pública do site. Ao concluir a criação de uma conta com e-mail confirmado, você pode optar por receber a newsletter. Na inscrição direta, confirme o aceite dos Termos de Uso e a autorização para receber a Dose do Dia. Registramos o aceite, sua data e a versão aplicável. Inscrições migradas com autorização registrada são identificadas separadamente. Você pode cancelar a assinatura a qualquer momento, sem perder a conta. Não é necessário confirmar a newsletter por um segundo link. O serviço prevê um resumo diário por volta das 7h, horário de Brasília."
      ],
      [
        "Conteúdo e entrega",
        "O e-mail reúne pequenas doses de conteúdo editorial e links para leitura. O envio depende da configuração de SMTP, disponibilidade e preferências de assinatura. A edição do dia também é apresentada no site."
      ],
      [
        "Cancelamento",
        "Você pode cancelar a assinatura pela página Cancelar newsletter. O link individual incluído em cada edição permite confirmar o cancelamento sem login; também é possível cancelar após verificar o acesso à conta."
      ],
      [
        "Dados",
        "O e-mail, o estado de inscrição e registros técnicos de entrega são utilizados para administrar a newsletter. Veja a Política de Privacidade para mais informações."
      ]
    ]
  }
};
