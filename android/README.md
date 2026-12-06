# Café com IA Android — v0.3.0
A interface principal passa a ser a PWA de produção em uma Trusted Web Activity, sem duplicar os componentes React/CSS. O código Compose anterior permanece no repositório, mas não é o launcher.
O tema, ícones, fundo, navegação, comentários e atualizações são servidos pelo próprio site. A autenticação Google ocorre no navegador compatível, não em uma WebView de login.
## Verificação
Para remover a barra do navegador, publique o assetlinks.json correspondente ao certificado do APK em https://cafecomia.cc/.well-known/assetlinks.json. O workflow fornece o JSON e a impressão digital do certificado. Sem verificação, o navegador poderá exibir uma Custom Tab com barra de endereço. APK de teste é assinado com chave debug; para distribuição, configure uma chave privada estável via segredos de CI, sem publicar a chave. Se a assinatura diferir da instalação anterior, será necessário desinstalar a versão anterior antes de instalar a nova.
