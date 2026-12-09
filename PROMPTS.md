# Prompts do projeto — cole um por vez no Claude Code

Regras de ouro
- Uma fase por sessão. Entre fases: commit e `/clear`.
- Fases grandes: o Claude mostra o plano antes, você aprova ou corrige.
- Depois de cada fase: rode você mesmo, use `/explicar` no arquivo principal, commit.
- Quando a fase disser "PARE", ele para no meio pra você testar. Responda "continua".

Mapa
| Fase | O quê | Onde |
|---|---|---|
| 0 | Base do monorepo | raiz + web |
| 1 | Sistema de design e galeria | web |
| 2 | Teoria musical (núcleo testável) | web |
| 3 | Áudio com piano | web |
| 4 | Primeira lição jogável | web |
| 5 | Dados locais, Home e Trilha | web |
| 6 | API: base e autenticação | api |
| 7 | API: sincronização | api |
| 8 | Sincronização no app + login | web |
| 9 | Teoria, Graus e Prever | web |
| 10 | Demais telas e habilidades | web |
| 11 | Polimento e publicação | tudo |

---

## Fase 0 — Base do monorepo

```
Vamos começar o projeto descrito em CLAUDE.md, docs/SPEC.md e docs/UI.md.

Objetivo: criar a base do monorepo, sem funcionalidades ainda.

Faça:
1. Na raiz: .gitignore (node, gradle, .env, IDEs), README curto, docker-compose.yml
   com um serviço "db" (PostgreSQL) usando variáveis do .env, e .env.example.
2. Em web/: Vite + React + TypeScript strict. Dependências: react-router-dom, tone,
   dexie, lucide-react, @fontsource-variable/nunito, vite-plugin-pwa, vitest, eslint.
3. Mova web-starter/src/styles/tokens.css para web/src/styles/tokens.css, importe no
   main.tsx com a fonte, e apague web-starter/.
4. No web/index.html: script inline no <head> que aplica data-theme a partir do
   localStorage "et-theme" (padrão "claro"; "auto" segue prefers-color-scheme) antes
   do React; viewport com viewport-fit=cover; theme-color #7c5cff.
5. vite-plugin-pwa: nome "Tônica", display standalone, background #f7f6fc,
   ícones placeholder 192/512 (roxo com uma nota amarela), registerType autoUpdate.
6. Pastas de web/src conforme CLAUDE.md e web/src/types.ts com os tipos de docs/SPEC.md.
7. Tela provisória com um botão roxo que toca um Lá 440 (MIDI 69) com Tone.Synth,
   chamando Tone.start() no clique.

Critérios de aceite:
- `npm run dev` abre com fundo lilás claro, Nunito, e o botão toca som.
- `npm run build` gera o service worker; `npm run test` roda.
- `docker compose up -d db` sobe o Postgres.

Mostre o plano antes. Use o Context7 para conferir a configuração atual do
vite-plugin-pwa e do react-router.
```

---

## Fase 1 — Sistema de design e galeria

```
Agora a base visual. Leia docs/UI.md (seções 1 a 7) e abra docs/ui-referencia.html
com o Playwright para ver as telas e as notas de cada uma.

Use a skill novo-componente para criar, nesta ordem:
Button, BackButton, TopProgress, StreakPill, WeekStrip, SessionCard, SkillCard,
Sheet + ChoiceCard, OptionCard, PlayButton, FeedbackSheet, KeyTile, FactList.

Crie também:
- web/src/theme/useTheme.ts: lê/salva "et-theme", aplica data-theme, suporta "auto".
- Rota /dev/componentes (só em desenvolvimento) com todos os estados de cada
  componente e botões para trocar os 4 temas.

PARE depois do Button, do SkillCard e do SessionCard para eu ver na galeria.
No final, tire screenshots da galeria em 390x844 nos temas claro e escuro e compare
com docs/ui-referencia.html. Liste e corrija as diferenças.
```

---

## Fase 2 — Teoria musical

```
Implemente web/src/theory/ conforme CLAUDE.md. Só funções puras, sem React e sem áudio.

- notes.ts: MIDI ↔ nome (Dó/C, ♯/♭, conforme ajuste), MIDI → frequência.
- intervals.ts: intervalos (nome pt-BR, abreviação, semitons), aplicar asc/desc.
- chords.ts: maior, menor, dim, aum, 7, maj7, m7, m7♭5 → notas MIDI.
- scales.ts: maior, menores, pentatônicas, blues, modos → notas.
- keys.ts: tom + modo → escala, campo harmônico (tríades e tétrades) e grau
  (ex. "vi", "♭VII") → notas MIDI.

Testes com exemplos musicais conhecidos em cada arquivo (Dó maior = Dó Mi Sol;
campo de Sol maior; V de Lá menor harmônica = Mi Sol♯ Si).
Sem UI. Termine rodando testes e tsc.
```

---

## Fase 3 — Áudio com piano

```
Implemente web/src/audio/ seguindo .claude/rules/audio.md.

- instruments.ts: piano com Tone.Sampler e samples locais em web/public/samples/piano/.
  ANTES de codar, me diga exatamente quais notas/arquivos do Salamander Grand Piano
  baixar e com quais nomes, para eu baixar enquanto você trabalha.
- engine.ts: play(notes, { mode, gapMs }), stop(), playSequence(PlaySpec[]),
  estado carregando/pronto.
- Hook useAudio() e efeitos de interface curtos (acerto, erro, conclusão, estrela)
  com Tone.Synth e volume separado (docs/UI.md seção 9).
- vite-plugin-pwa cacheando public/samples/**.

Critério: seção "Áudio" na galeria /dev/componentes tocando uma 3ª maior melódica,
um acorde de Dó maior, a escala de Dó maior e os efeitos. Plano primeiro.
```

---

## Fase 4 — Primeira lição jogável

```
Use a skill novo-exercicio para intervalos, nível 1 (3M, 5J, 8J ascendentes).
Por enquanto passe strength vazio (todos os itens com a mesma força).

Com os componentes da Fase 1, crie as telas de docs/UI.md 8.4 (Lição) e 8.5 (Resultado):
- LessonPlayer genérico (recebe Question[]), 10 questões, som automático,
  "Verificar" só depois de escolher, FeedbackSheet com "Comparar" no erro,
  MiniKeyboard após responder, atalhos (espaço, 1–4, Enter, Esc), confirmação ao sair.
- Resultado com estrelas (regra da UI.md), StatTiles e "Pra revisar".

Ainda sem salvar nada. Rota temporária /licao/teste.
No final, com o Playwright em 390x844: responda 3 questões (uma errada de propósito)
e me mostre screenshots da questão, do erro e do resultado, comparando com a referência.
```

---

## Fase 5 — Dados locais, Home e Trilha

```
1. web/src/data/: Dexie com tabelas events e settings (docs/SPEC.md "Dados e
   sincronização"). Funções puras que calculam a partir dos eventos: XP total,
   streak, dias da semana feitos, estrelas por nó, força de cada itemKey e a lista
   da Sessão de hoje. Testes para cada cálculo. Chame navigator.storage.persist().
   Explique em 5 linhas por que guardamos eventos e não totais.
2. LessonPlayer passa a gravar eventos answer e lesson_completed.
PARE aqui para eu testar.
3. Telas (docs/UI.md 8.1, 8.2, 8.9): Home com SessionCard e SkillCards reais,
   SkillSheet (Aprender/Praticar), Trilha de Intervalos com nós, estrelas e
   NodeDetailCard, Onboarding. AppShell com as 4 abas (barra inferior < 900px,
   trilho lateral ≥ 900px); Trilha/Aprender/Lição/Resultado em tela cheia.
Plano primeiro.
```

---

## Fase 6 — API: base e autenticação (Kotlin)

```
Agora a API em api/, seguindo CLAUDE.md, docs/SPEC.md ("API") e .claude/rules/api.md.

1. Projeto Spring Boot com Kotlin e Gradle Kotlin DSL (versões estáveis atuais;
   confira no Context7): Web, Security, Validation, Data JPA, Flyway, PostgreSQL,
   Actuator; testes com JUnit 5, MockK, Testcontainers; ktlint.
2. Configuração por variáveis de ambiente (.env.example na raiz já existe; complete).
3. Migração V1: users, refresh_tokens, devices.
4. Auth: POST /api/auth/login, /refresh, /logout com JWT de acesso (15 min) e
   refresh token rotacionado (salvo com hash). Senha com BCrypt. Rate limit simples
   no login. Um comando ou endpoint protegido só em dev para criar meu usuário.
5. GET /api/health. CORS liberado só para http://localhost:5173 (e uma variável
   para a URL de produção).

Use a skill novo-endpoint para cada endpoint. Plano primeiro, explicando a
estrutura de pacotes e o que muda de Java para Kotlin no Spring.
```

---

## Fase 7 — API: sincronização

```
Use a skill novo-endpoint para POST /api/sync conforme docs/SPEC.md:
- Migração V2: events (id uuid PK, user_id, device_id, type, payload jsonb,
  occurred_at, received_seq bigserial) e settings (user_id PK, payload jsonb, updated_at).
- Recebe { cursor, events[], settings? }: grava eventos ignorando ids repetidos,
  atualiza settings se updatedAt for mais novo, devolve eventos de OUTROS aparelhos
  com received_seq > cursor, os settings atuais e o novo cursor.
- Validação por tipo de evento; máximo 500 eventos por chamada.
- Testes de integração: primeiro sync, sync repetido (idempotência), dois aparelhos
  trocando eventos, settings mais antigo sendo ignorado.
Explique em 5 linhas como o cursor evita baixar tudo de novo.
```

---

## Fase 8 — Sincronização no app + login

```
No web/:
1. web/src/data/api.ts: cliente HTTP com JWT, refresh automático quando der 401,
   URL da API por variável VITE_API_URL.
2. web/src/data/sync.ts: envia eventos synced=false em lotes, aplica os recebidos,
   guarda o cursor; gatilhos de docs/SPEC.md (abrir, fim de lição, voltar online,
   a cada 5 min, botão). Nunca bloqueia a interface; falha = tenta depois.
3. Tela de login (Sheet a partir de Ajustes e do Onboarding) e seção Conta em Ajustes:
   entrar, "Sincronizar agora", sair.
4. Estado da sincronização em Progresso ("Sincronizado há X" / "Offline, N na fila").

Teste com o Playwright: dois contextos de navegador logados na mesma conta;
responder uma lição em um, sincronizar no outro e mostrar o XP igual nos dois.
```

---

## Fase 9 — Teoria, Graus e Prever

```
1. Tela Aprender (docs/UI.md 8.3): renderizador de cards de teoria com KeyTile,
   MiniKeyboard interativo, PlayButton, FactList (destaques **assim** em rosa) e quiz.
2. Use a skill nova-licao-teoria para as lições 1 a 4 do currículo de docs/SPEC.md,
   como nós de teoria nas trilhas certas.
3. Use a skill novo-exercicio para "Graus": cadência + nota, chip "Tom: ...",
   botões "Cadência" e "Questão"; níveis 1-3-5 → 1-5 → 1-7.
4. Use a skill novo-exercicio para "Prever próximo acorde" com a tabela de transições.
Um item por vez; PARE entre eles.
```

---

## Fase 10 — Demais telas e habilidades

Uma por sessão, sempre "plano primeiro → implementa → testes → screenshots":

```
Implemente Ajustes (docs/UI.md 8.8): tema com prévia dos 4, som, lição, meta diária,
exportar/importar JSON e apagar dados com confirmação.
```
```
Implemente Progresso (docs/UI.md 8.6): Heatmap, pontos fracos com AccuracyBar e
"Treinar esses" (gera uma lição só com esses itens), precisão por habilidade.
```
```
Implemente o Praticar de cada habilidade: quiz cronometrado de 2 minutos só com
itens desbloqueados, placar no fim.
```
```
Implemente Afinar (docs/UI.md 8.7) com pitchy: afinador e "Cante a nota".
Permissão negada → EmptyState.
```
```
Use a skill novo-exercicio para: acordes, depois escalas, depois notas, depois
funções e ditado (Harmonia). Um por sessão, cada um com sua trilha.
```

---

## Fase 11 — Polimento e publicação

```
Revisão de acabamento, sem funcionalidades novas:
1. Animações da docs/UI.md seção 5 (afundar, folha, pop das estrelas, confete leve
   em 3 estrelas), respeitando prefers-reduced-motion.
2. Vibração e efeitos sonoros (seção 9), com opção de desligar.
3. Auditoria de acessibilidade (seção 10) nos 4 temas. Liste antes de corrigir.
4. Teste offline: build + preview, rede desligada no Playwright, fazer uma lição,
   religar e ver a sincronização.
5. Dockerfile da API (multi-stage) e um guia passo a passo para eu publicar:
   front no Cloudflare Pages, API + Postgres num serviço com plano gratuito
   (pesquise as opções atuais e me mostre prós e contras antes), variáveis de
   ambiente, CORS e HTTPS. Depois, como instalar no iPhone e no Android.
```

---

## Prompts do dia a dia

Bug
```
Ao [ação], acontece [X], mas eu esperava [Y]. Erro do console/log: [cola aqui].
Investigue a causa antes de mudar código e me diga sua hipótese.
```

Ajuste visual
```
Na tela [X], [o que está estranho]. Abra com o Playwright em 390x844, compare com
docs/ui-referencia.html e docs/UI.md, me mostre o antes, corrija e mostre o depois.
```

Ficar igual a um print
```
[anexe o print] Quero que [tela/componente] fique com este estilo. Liste as
diferenças em relação ao que temos (cores, tamanhos, espaços, sombras), proponha
mudanças nos tokens ou no componente e só depois aplique.
```

Revisão antes do commit
```
Revise as mudanças não commitadas procurando bugs, código morto, cor fora dos tokens,
segredos e violações do CLAUDE.md. Não altere nada, só liste por gravidade.
```

Aprender
```
/explicar web/src/data/sync.ts
/explicar api/src/main/kotlin/.../sync/SyncService.kt
```

Conferir teoria
```
Confira se web/src/content/theory/campo-harmonico.ts tem algum erro musical.
```
