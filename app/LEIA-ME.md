# Palhoça Z — app para Android e iPhone

O app é o mesmo jogo da pasta `game/`, empacotado com o Capacitor 9. Os arquivos do jogo vão **dentro** do app (three,
rapier e as fontes também): ele abre sem internet. Só o rádio do carro (YouTube) usa a internet.

- Identificador do app: `io.github.palhocaz.jogo`. **Nunca troque**: a loja trata outro identificador como outro app.
- Versão 1.0 (versionCode 1) = jogo v35.
- Política de privacidade: https://natan130905-spec.github.io/palhoca-z-jogo/privacidade.html

## Chave de assinatura (IMPORTANTE)
- A chave fica em `app/chave/` (`palhoca-z-upload.jks` + `keystore.properties` com a senha). Essa pasta **não vai para o
  git** (`.gitignore`) e não pode ser publicada.
- Guarde os dois arquivos num lugar seguro e privado (ex.: Google Drive pessoal). Sem eles não dá para enviar atualizações
  com essa chave.
- Na Play Store, use a "Assinatura de apps do Google Play" (Play App Signing): o Google guarda a chave final do app. Se a chave
  de envio se perder, dá para pedir a troca ao suporte do Google Play.

## Montar de novo (Linux)
Precisa: Java 21, Android SDK (plataforma 37) e Node 24 (vem em `node_modules/.bin/node` com `npm i`).
```sh
cd app
npm i
node montar.mjs                                                        # copia ../game para www/ e deixa tudo local
node_modules/.bin/node node_modules/@capacitor/cli/bin/capacitor sync  # copia www/ para android/ e ios/
cd android
echo "sdk.dir=/caminho/do/android-sdk" > local.properties
./gradlew bundleRelease assembleRelease
```
Saídas:
- `android/app/build/outputs/bundle/release/app-release.aab`: este vai para a Play Store;
- `android/app/build/outputs/apk/release/app-release.apk`: este se instala direto no celular.

**A cada atualização na loja:** aumente `versionCode` (1, 2, 3…) e `versionName` em `android/app/build.gradle`.

## Play Store (Android)
1. Crie a conta de desenvolvedor em https://play.google.com/console. A taxa é única, de US$ 25.
2. Contas pessoais novas precisam de um **teste fechado com pelo menos 12 testadores por 14 dias** antes de publicar.
3. Crie o app e envie o `.aab` (Testes → Teste fechado). Aceite a Assinatura de apps do Google Play.
4. Preencha:
   - **Segurança dos dados:** "Não coleta nem compartilha dados".
   - **Política de privacidade:** o link acima.
   - **Anúncios:** "Não".
   - **Classificação:** questionário de violência (zumbis); deve ficar 16+ ou 18+.
   - **Público-alvo:** maiores de 18.
5. Na ficha da loja: ícone 512×512, imagem de destaque 1024×500 e pelo menos 2 capturas de tela.

## App Store (iPhone)
**Não dá para gerar o app do iPhone em Linux.** É preciso:
- um **Mac** com o Xcode;
- a conta **Apple Developer**, que custa US$ 99 por ano.

O projeto já está pronto em `ios/`:
```sh
cd app && npm i && node montar.mjs && npx cap sync ios   # no Mac (Node 24)
open ios/App/App.xcodeproj
```
No Xcode:
1. Escolha o seu time em *Signing & Capabilities*.
2. Mude o *Bundle Identifier* se precisar.
3. Use *Product → Archive* e depois *Distribute App → App Store Connect*.

No App Store Connect:
- **Privacidade:** "Não coleta dados".
- **Criptografia:** já está declarada no Info.plist como "sem criptografia própria" (`ITSAppUsesNonExemptEncryption = false`).

## Segurança e dados
- **Sem coleta:** o jogo não tem conta, servidor, anúncios nem análise de uso, e não coleta nenhum dado. O progresso fica só no
  aparelho (localStorage do app).
- **Android:**
  - só a permissão de internet;
  - `allowBackup=false`, para o progresso não ir para backup na nuvem;
  - tráfego sem HTTPS bloqueado;
  - depuração do WebView desligada no release.
- **Rádio:** o YouTube só é chamado quando o jogador cola um link no rádio.
- **Sobre "criptografar o jogo":** como não há dado de ninguém, não há o que vazar. O código de um jogo em JavaScript sempre
  pode ser lido por quem abrir o app; esconder o código não protege dados. Protege só contra cópia, e só um pouco.
