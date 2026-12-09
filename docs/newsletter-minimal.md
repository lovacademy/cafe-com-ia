# Dose do Dia — atualização minimalista
Fonte: runner privado aprovado em 01/12/2026. Preservar dose-banner.jpg já instalado no cPanel, imagens CID 1200x675 e corpo completo das notícias. Instalar send_daily.py e edition_images.py juntos no diretório privado ~/.cafecomia; requer Python 3.10+ e Pillow. Não instalar no public_html.
- O botão Ouvir Dose Do Dia utiliza exclusivamente o ID da edição do YouTube do dia anterior com state=scheduled. Sem ID, o teste omite o botão e produção não dispara até que exista.
- SMTP: mantenha as credenciais privadas atualizadas. WeSender host dash.alfredysmtp.com, porta 587, STARTTLS, usuário cafecomia, remetente newsletter@cafecomia.cc autorizado. Não registrar senha no GitHub.
- Excluir leads importados sem nova confirmação de conta. Mantidos os dois controles de ativação e deduplicação. Limite diário padrão 20 durante recuperação de reputação. Aumentar somente após análise.
- Teste individual: python send_daily.py --test guilhermeodsgn@gmail.com --date 2026-12-08. Não altera assinantes ou entregas de produção.
- Não há envio de convites neste runner.
