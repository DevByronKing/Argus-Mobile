# Checklist de Publicação nas Lojas — Argus Mobile (Google Play & Apple App Store)

Este guia registra os pontos obrigatórios antes de submeter o **Argus** para revisão oficial nas lojas **Google Play Store** e **Apple App Store**.

---

## 1. Pagamentos e Assinaturas Dentro do App (Crítico — Aprovação das Lojas)
- **Por que não manter apenas o link externo nas lojas:** tanto a **Apple (App Store Review Guidelines 3.1.1)** quanto o **Google (Google Play Payments Policy)** exigem que assinaturas digitais consumidas dentro do aplicativo utilizem o sistema de compra nativo da loja (**StoreKit / In-App Purchase** no iOS e **Google Play Billing** no Android). Redirecionar o aluno para checkout Web externo pode gerar reprovação na revisão oficial.
- **Implementação recomendada:**
  1. Integrar **RevenueCat (`react-native-purchases`)** diretamente na aba de Planos ([app/upgrade.tsx](./app/upgrade.tsx)), substituindo `WebBrowser.openBrowserAsync` por compra nativa no iOS/Android.
  2. Configurar os mesmos planos (`lancamento`, `pro`, `elite`, `black`) no **App Store Connect**, **Google Play Console** e **RevenueCat Offerings**.
  3. Configurar o **Webhook da RevenueCat** apontando para uma rota no backend `Argus` Web (ex.: `POST /api/webhooks/revenuecat`) atualizando `subscription_tier` e `subscription_status` na tabela `public.profiles` do Supabase — mantendo o acesso sincronizado entre Web e Mobile.
  4. Manter botão **"Restaurar Compras"** visível na tela de planos (exigência obrigatória da Apple).

---

## 2. Build Nativo & Notificações Push Remotas
- Substituir o uso do **Expo Go** por um **EAS Build** (`eas build --platform android --profile production` e `--platform ios --profile production`).
- Habilitar **Push Notifications remotas** (FCM no Android via `google-services.json` e APNs no iOS via Apple Developer), já que o SDK 53+ do Expo Go não suporta push remoto.
- Testar **Biometria** (`Face ID` / `Impressão Digital`), upload de documentos e deep links (`argus-app://auth/callback`) diretamente no build de preview/produção.

---

## 3. Compliance & Dados (LGPD / Lojas)
- Garantir fluxo funcional de **Exclusão de Conta** dentro do próprio app (requisito obrigatório da Apple App Store e Google Play).
- Publicar URLs públicas de **Política de Privacidade** e **Termos de Uso** atualizadas para o domínio oficial do **Argus**.
- Revisar metadados de loja (`app.json`), screenshots atualizadas com a **Logo #10** e descrição sem menções a marcas não autorizadas.
