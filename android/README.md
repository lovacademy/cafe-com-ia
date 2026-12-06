# Café com IA — Android nativo (0.1.0)
Projeto Kotlin/Jetpack Compose, sem WebView, separado do frontend web e conectado às APIs reais de https://cafecomia.cc.
## Compilação
JDK 17, Android SDK 35, Gradle 8.9. Na raiz do repositório: gradle -p android :app:assembleDebug
Saída: android/app/build/outputs/apk/debug/app-debug.apk. APK debug não é uma versão de distribuição.
## Implementado no código
Feed e filtros (Todos/Atualizações/Em Alta/Dicas), busca, temas, artigos, capas, paginação, Dose do Dia, compartilhamento, leitura de comentários, perfil e interações usando a API existente. Os fluxos autenticados requerem os endpoints móveis desta branch e a configuração OAuth abaixo.
## Ativação do Google
A branch inclui dois endpoints de PKCE, mobile-google-start e mobile-google-exchange. Antes de publicar, revisar/testar, permitir exatamente cc.cafecomia.android://auth no Supabase Auth redirect URLs e publicar o backend. Não incluir service role key ou credenciais no APK. O navegador é usado somente para autenticação e links externos.
## Pendências antes de declarar paridade
Turnstile nativo/alternativa verificada no servidor para publicar e responder comentários e contato; edição de avatar/e-mail/exclusão de conta; administração editorial completa; guias ricos e player de vídeo nativo; links Android verificados; testes de integração e dispositivo; ícone definitivo; assinatura de release e canal de atualização. Não substituir os controles de segurança por bypass.
## Evolução
Dados editoriais chegam pela API sem recompilar. Mudanças de código Android requerem nova compilação e distribuição. Manter contratos de API e testes de paridade ao modificar a versão web.
