# Especificação — Tônica

## Objetivo
App pessoal para aprender teoria musical e treinar o ouvido (notas, intervalos,
acordes, escalas, graus, funções, previsão). Estilo Duolingo: sessão do dia,
trilhas por habilidade com estrelas, XP, streak. Sem vidas/corações.

Roda como **PWA** (instalável no iPhone, Android e PC, funciona offline) e
**sincroniza o progresso** entre aparelhos por uma API própria em Kotlin.

## Estrutura do repositório (monorepo)
```
/            CLAUDE.md, PROMPTS.md, docs/, .claude/, .mcp.json, docker-compose.yml
/web         PWA: React + TypeScript + Vite
/api         API: Kotlin + Spring Boot + PostgreSQL
```

## Navegação (detalhes visuais em docs/UI.md)
- **Abas**: Treinar · Progresso · Afinar · Ajustes.
- **Treinar (Home)**: saudação, streak, semana, card "Sessão de hoje", grade de
  habilidades. Habilidade → folha com **Aprender** (trilha) ou **Praticar** (quiz
  cronometrado com itens já desbloqueados).
- **Trilha da habilidade**: nós com estrelas; cada nó é uma lição de **teoria**
  (Aprender) ou de **treino** (questões). Telas cheias: Trilha, Aprender, Lição, Resultado.

## Habilidades e progressão
| Habilidade | Progressão |
|---|---|
| Notas | mais aguda/grave → 3 notas → escala natural → cromática |
| Intervalos | 3M/5J/8J → +4J/3m/6M → todos; asc, desc, harmônico |
| Acordes | maior/menor → dim/aum → 7, maj7, m7, m7♭5 |
| Escalas | maior/menor natural → pentatônicas/blues → harmônica, melódica, modos |
| Graus | cadência I–IV–V–I em tom aleatório + nota → grau (1-3-5 → 1-5 → 1-7 → cromáticos) |
| Harmonia | funções (cadência + acorde → grau romano), prever próximo acorde, ditado de progressões |

Trilha de cada habilidade alterna nós de teoria e de treino. Estrelas por nó:
3 = ≥ 90% de acerto, 2 = ≥ 70%, 1 = concluiu. Próximo nó desbloqueia com 1 estrela.

### Prever (sem banco de músicas)
Tabela de transições com pesos em `web/src/content/progressions.ts`
(ex. `I → IV 0.3, V 0.3, vi 0.25, ii 0.15`; pesos iniciais são estimativas, ajustar
de ouvido). Gera progressões sorteando pela tabela. Resposta "certa" = maior peso;
no nível avançado aceitar várias e mostrar "comum / menos comum".

## Currículo de teoria (distribuído nas trilhas)
1. Fundamentos: notas, oitava, tom e semitom, ♯ e ♭
2. Intervalos: nome, qualidade, semitons
3. Escala maior (T-T-S-T-T-T-S)
4. Graus e seus nomes/sensações
5. Tríades e tétrades
6. Campo harmônico maior
7. Funções: tônica, subdominante, dominante
8. Cadências: perfeita, plagal, de engano, suspensiva
9. Menor natural/harmônica/melódica e campo menor
10. Progressões comuns: I–V–vi–IV, ii–V–I, i–♭VI–♭VII, blues de 12 compassos
11. Modos e empréstimo modal

Lições de teoria = sequência de cards: `text` (FactList), `play`, `keytile`,
`keyboard`, `quiz`.

## Sessão do dia (repetição espaçada)
- Cada questão tem `itemKey` (ex. `interval:m3:desc`, `degree:5`).
- Força do item (0–1) calculada a partir do histórico de respostas.
- Sessão de hoje (≈ 5/10/20 min conforme a meta): itens vencidos e fracos
  primeiro, depois novos itens da próxima lição de cada habilidade em andamento.
- XP por acerto; bônus por lição 3 estrelas; streak = dias com meta batida.

## Dados e sincronização
**Princípio: offline-first e baseado em eventos.** O app nunca espera a rede.

- Tudo que acontece vira um **evento imutável** com `id` (UUID gerado no aparelho):
  - `answer`: itemKey, correct, chosen, ms, lessonId, ts
  - `lesson_completed`: skill, nodeId, stars, xp, accuracy, ts
  - `bookmark`: nodeId, on/off, ts
- XP, streak, estrelas, força dos itens = **calculados a partir dos eventos**.
  Por isso juntar eventos de vários aparelhos é só uma união sem conflito.
- **Ajustes** (tema, instrumento, meta...) são um documento único com `updatedAt`:
  vence a versão mais recente.
- No aparelho: IndexedDB (Dexie) com tabela `events` (campo `synced`) e `settings`.
  Chamar `navigator.storage.persist()` ao iniciar.
- O app funciona **sem conta**; ao fazer login, os eventos locais sobem.

### Por que a API é necessária
O armazenamento do navegador é separado por aparelho e por navegador (no iPhone,
o app instalado na tela inicial e o Safari nem compartilham dados), e o navegador
pode apagar dados de sites pouco usados. A API é a fonte segura e o ponto de
encontro entre celular, PC, iOS e Android.

### API (Kotlin + Spring Boot)
- Usuário único na prática, mas modelado com `users` normal (e-mail + senha BCrypt).
- Autenticação: JWT de acesso curto + refresh token (rotacionado, salvo com hash).
- Endpoints:
  - `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`
  - `POST /api/sync` — corpo `{ cursor, events[], settings? }`;
    resposta `{ events[] (de outros aparelhos, depois do cursor), settings, cursor }`.
    Idempotente: evento com `id` repetido é ignorado.
  - `GET /api/health`
- Banco: PostgreSQL + Flyway. Tabelas: `users`, `refresh_tokens`, `devices`,
  `events` (id uuid PK, user_id, device_id, type, payload jsonb, occurred_at,
  received_seq bigserial), `settings` (user_id PK, payload jsonb, updated_at).
  O `cursor` é o `received_seq`.
- Validação de payload por tipo de evento; limite de 500 eventos por chamada.
- CORS só para a origem do PWA. Rate limit simples no login.
- Testes: JUnit 5 + MockK + Testcontainers (Postgres real).
- Deploy: imagem Docker; front estático separado (Cloudflare Pages ou similar).

### Sincronização no front
- Gatilhos: ao abrir o app, ao terminar uma lição, ao voltar a ficar online, a cada
  5 min com o app aberto, e no botão "Sincronizar agora".
- Envia eventos `synced=false` em lotes; marca como enviados; aplica os recebidos;
  salva o novo cursor. Erro de rede = tenta depois, sem avisar com modal.
- Progresso mostra "Sincronizado há X" ou "Offline, N respostas na fila".

## Áudio
- Tone.js `Sampler`. Piano: Salamander Grand Piano (CC-BY), 1 nota a cada 3 semitons,
  3–4 oitavas. Outros timbres: repositório tonejs-instruments (nbrosowsky).
- Interface única: `play(notes, { mode: 'melodic' | 'harmonic' })`.
- Samples no cache do service worker.

## Tipos principais do front (ponto de partida)
```ts
type Midi = number;
type PlaySpec = { notes: Midi[]; mode: 'melodic' | 'harmonic'; gapMs?: number };
type Option = { id: string; label: string };
type Question = {
  id: string;
  itemKey: string;
  prompt: string;            // "Qual é o intervalo?"
  context?: string;          // "Ascendente · piano"
  play: PlaySpec[];          // pode ter cadência antes da questão
  options: Option[];
  answerId: string;
  explain: string;           // "Dó → Mi · 4 semitons"
};
type AppEvent =
  | { id: string; type: 'answer'; ts: number; itemKey: string; correct: boolean; chosen: string; ms: number; lessonId?: string }
  | { id: string; type: 'lesson_completed'; ts: number; skill: string; nodeId: string; stars: 0|1|2|3; xp: number; accuracy: number }
  | { id: string; type: 'bookmark'; ts: number; nodeId: string; on: boolean };
```

## Fora do escopo (por enquanto)
Ranking, amigos, vidas, notificações push, app nativo nas lojas.
