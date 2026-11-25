# Argus AI — Mobile App (`Argus-Mobile`)

Aplicativo mobile nativo e independente do **Argus AI** construído com **React Native + Expo (SDK 58) + Expo Router + TypeScript**, conectado às APIs de produção em `https://argus-edu.vercel.app` e 100% alinhado ao Design System e ecossistema pedagógico do Argus Web.

## Ecossistema & Módulos Inclusos

- **Design System Dual-Theme (Paridade Argus Web)**: Abertura em **Claro Editorial (`#F8FAFC` / `#FFFFFF`)** com alternância instantânea para **Escuro Obsidian (`#080C14` / `#131E35`)**, tipografia **Plus Jakarta Sans**, paleta Royal Blue / Indigo / Cyan / Pedagogical Emerald, **Dark Islands** no Passaporte Cognitivo e **Floating Dock Navigation**.
- **Autenticação & Segurança**: Login por E-mail/Senha, Cadastro com validação LGPD / ECA Digital (`birthDate`), Google OAuth (`argus-app://auth/callback`), Modo Visitante, armazenamento seguro do Bearer Token via `expo-secure-store` (Keychain/Keystore), revalidação automática de assinatura via `GET /api/auth/session` ao retornar ao primeiro plano e **Bloqueio por Biometria** (`expo-local-authentication`).
- **Onboarding em 5 Etapas**: Identidade/Codinome sanitizado → Carreira e Concurso-Alvo → Calibragem de Horas e Disciplina Crítica → Escolha dos 7 Animais Guardiões → Resumo do Passaporte Cognitivo.
- **Pilar Praticar**:
  - **Simulador Tático de Questões (`/simulator`)**: Lotes por banca (Cebraspe, FGV, FCC, Vunesp, Cesgranrio), **Tesoura de Eliminação** de alternativas, **Zoom de Fonte**, **Leitura em Áudio** (`expo-speech`), filtro de disciplinas e **Diagnóstico Cognitivo com IA** (`/api/diagnosis`).
  - **Provas Oficiais & Simulado Cronometrado (`/mock-exam`)**: Cadernos oficiais comentados + gerador de Sprint Tático, cronômetro regressivo, Folha Oficial de Respostas, botão *Deixar em Branco*, motor oficial **Cebraspe (1 errada anula 1 certa)** e Múltipla Escolha Ponderada, ranking simulado e exportação em lote de erros para o SM-2.
  - **Memorização SM-2 (`/flashcards`)**: Baralho offline-first com animação 3D Flip (`rotateY`), gestos de swipe (`PanResponder`) com carimbos visuais e feedback tátil (`expo-haptics`).
  - **Caderno de Erros & Modo Revanche (`/mistakes`)**: Registro automático de pontos cegos, anotações pessoais e bateria de superação.
  - **Estúdio de Redação & Peças (`/discursive`)**: Propostas oficiais por banca com avaliação analítica por quesitos, linha a linha e nota 0–100 via `/api/discursive`.
- **Pilar Estudar (`/(tabs)/study` & `/summaries`)**:
  - **Edital Verticalizado** com parser por IA (`/api/edital`) e ciclo de domínio por tópico.
  - **Plano Diário (Ciclo Meirelles)** calibrado para a carga horária e ponto fraco do aluno.
  - **Resumos Direto ao Ponto 80/20** com estudo em áudio (`expo-speech`), mnemônicos, alertas de banca, conversão em Flashcard e síntese personalizada com IA.
  - **Vade Mecum Tático & Caça-Pegadinhas** com busca instantânea, notas de armadilhas e leitura em áudio.
- **Inteligência, Psicometria & Gamificação**:
  - **Mentor IA / Copiloto (`/(tabs)/copilot`)**: Chat contextualizado com o Passaporte Cognitivo e Edital em Foco (`/api/copilot`).
  - **Engenharia Reversa de Bancas (`/psychometrics`)**: Raio-X psicométrico de Cebraspe, FGV, FCC e Vunesp + catálogo dos 8 arquétipos clássicos de distratores.
  - **Conquistas & Patente XP (`/achievements`)**: Sistema de progressão de nível e medalhas (`Bronze`, `Prata`, `Ouro`, `Diamante`) calculadas em tempo real.
  - **Radar de Concursos (`/radar`)**, **Desempenho (`/analytics`)**, **Suporte (`/support`)**, **Checkout Externo Seguro (`/upgrade`)** e **Sincronização Cloud/Offline** (`@supabase/supabase-js`).

## Scripts Principais

```powershell
# Instalar dependências
npm install

# Iniciar o servidor Expo (Android, iOS, Web)
npx expo start

# Verificar tipagem TypeScript
npm run typecheck

# Rodar suíte de testes automatizados (SM-2, Cebraspe Scoring, Meirelles, XP, Gestos)
npm test

# Regerar ícones e splash PNG oficiais da marca (Windows)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\generate-brand-assets.ps1
```

## Variáveis de Ambiente

Copie `.env.example` para `.env.local` se desejar sobrescrever a URL base ou habilitar sincronização direta Supabase:

```env
EXPO_PUBLIC_API_URL=https://argus-edu.vercel.app
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

> Nunca inclua chaves privadas (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `ASAAS_API_KEY`) no app mobile.

## Build & Publicação (EAS)

Perfis configurados em `eas.json` (`development`, `preview`, `production`) com Bundle ID `br.com.argus.app`, deep link `argus-app://auth/callback` e pipeline GitHub Actions em `.github/workflows/eas-build.yml`.

```powershell
eas build --platform android --profile preview
```
