# Argus — Mobile App (`Argus-Mobile`)

Aplicativo mobile nativo e independente do **Argus — Acelerador Cognitivo**, construído com **React Native + Expo (SDK 54) + Expo Router + TypeScript**, conectado às APIs de produção em `https://argus-edu.vercel.app` e alinhado ao ecossistema pedagógico do Argus Web.

## Ecossistema & Módulos Inclusos

- **Identidade & Design System Dual-Theme**: Abertura em **Claro Editorial (`#F8FAFC` / `#FFFFFF`)** com alternância instantânea para **Escuro Obsidian (`#080C14` / `#131E35`)**, logotipo geométrico minimalista (`A` + íris de foco), tipografia **Plus Jakarta Sans** e paleta Royal Blue / Indigo / Cyan / Emerald.
- **Autenticação & Segurança**: Login por E-mail/Senha (com revelação de senha), Cadastro com validação LGPD / ECA Digital (`birthDate`), Google OAuth (`argus-app://auth/callback`), Modo Visitante, armazenamento seguro do Bearer Token via `expo-secure-store`, revalidação automática de assinatura via `GET /api/auth/session` e **Bloqueio por Biometria** (`expo-local-authentication`). Feedback tátil desativado por padrão e configurável no Perfil.
- **Onboarding em 5 Etapas**: Identidade/Codinome → Carreira (24 editais-alvo em Fiscal, Tribunais, Policial, Jurídica, Controle e Administrativa) → Carga Horária & Blindagem Multi-Disciplina → Estúdio de Seleção dos 7 Guardiões Cognitivos → Passaporte Cognitivo.
- **Pilar Praticar**:
  - **Simulador Tático de Questões (`/simulator`)**: Lotes por banca (Cebraspe, FGV, FCC, Vunesp, Cesgranrio), **Tesoura de Eliminação**, **Zoom de Fonte**, filtro por disciplina e **Diagnóstico Cognitivo com IA** (`/api/diagnosis`).
  - **Simulados Cronometrados (`/mock-exam`)**: Banco ao vivo no servidor + 9 recortes temáticos auditados no estilo das bancas + Sprint Tático, Folha de Respostas, *Deixar em Branco*, motor **Cebraspe (1 errada anula 1 certa)** e exportação de erros para Flashcards SM-2.
  - **Memorização SM-2 (`/flashcards`)**: Baralho offline-first alinhado ao edital em foco (`Meu Edital` vs `Todos`), rotação 3D Flip (`rotateY`) e swipe tátil (`Errei` / `Bom`).
  - **Caderno de Erros & Modo Revanche (`/mistakes`)**: Registro de pontos cegos, anotações pessoais e bateria de superação.
  - **Estúdio de Redação & Peças (`/discursive`)**: Propostas com avaliação analítica e nota 0–100 via `/api/discursive`.
- **Pilar Estudar (`/(tabs)/study` & `/summaries`)**:
  - **Edital Principal & Verticalizado**: Troca de Edital Principal, upload de PDF/TXT via `expo-document-picker` no modal `"Analisar Novo Edital com IA"` (`/api/edital`) e **Motor Algorítmico de Domínio** (`computeTopicStatus`) que calcula `Não Estudado`, `Ponto Cego`, `Instável` e `Dominado` automaticamente com base nos acertos reais.
  - **Plano Semanal de 7 Dias**: Escolha livre de metodologia (**Ciclo Meirelles**, **Pareto 80/20**, **Blocos Fixos** ou **Reta Final**) cobrindo todos os 7 dias da semana (`Seg` a `Dom`).
  - **Resumos 80/20 & Vade Mecum Tático**: Filtrados pelo edital ativo, com conversão para Flashcards e **Áudio Neural ElevenLabs** (`/api/tts`) exclusivo para planos **PRO / Elite / Admin**.
- **Inteligência & Gamificação**: **Tutor Cognitivo Argus (`/(tabs)/copilot`)**, **Engenharia Reversa de Bancas (`/psychometrics`)**, **Conquistas & Patente XP (`/achievements`)**, **Radar (`/radar`)**, **Desempenho (`/analytics`)**, **Suporte (`/support`)** e **Planos (`/upgrade`)**.

## Scripts Principais

```powershell
# Instalar dependências
npm install

# Iniciar o servidor Expo (Android, iOS, Web)
npx expo start

# Verificar tipagem TypeScript
npm run typecheck

# Rodar suíte de testes automatizados (SM-2, Topic Mastery, Ciclo 7 dias, Cebraspe, XP)
npm test

# Regerar ícones e splash PNG oficiais da marca (Windows)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\generate-brand-assets.ps1
```

## Variáveis de Ambiente

Copie `.env.example` para `.env.local` se desejar sobrescrever a URL base ou habilitar Google OAuth / Supabase direto:

```env
EXPO_PUBLIC_API_URL=https://argus-edu.vercel.app
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

> Nunca inclua chaves privadas (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, `ASAAS_API_KEY`) no app mobile.

## Build & Publicação (EAS)

Perfis configurados em `eas.json` (`development`, `preview`, `production`) com Bundle ID `br.com.argus.app` e deep link `argus-app://auth/callback`.

```powershell
eas build --platform android --profile preview
```
