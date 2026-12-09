# UI — sistema de design do Tônica

Referência visual: abra `docs/ui-referencia.html` no navegador. Ela mostra as telas
reais e os componentes nos 4 temas, com notas explicando cada decisão.
Tokens: `web/src/styles/tokens.css`.

## 1. Estilo em uma frase
App claro e amigável de treino diário: fundo lilás bem claro, cards brancos com
**base 3D** (uma "sola" de 4 px embaixo), **roxo** como cor principal e **amarelo**
como segunda cor, tipografia arredondada e pesada nos títulos, muito espaço em branco.

### Paleta
| Papel | Token | Claro | Onde aparece |
|---|---|---|---|
| Principal | `--primary` | roxo #7c5cff | botões, nós da trilha, SessionCard, barra de progresso, aba ativa |
| Segunda cor | `--sun` | amarelo #ffc83d | chip "+N novos", círculo decorativo do SessionCard, XP, estrelas, streak |
| Destaque de texto | `--accent` | rosa #ff6fa8 | palavras destacadas na teoria, opção selecionada, tempo no resultado |
| Habilidades | `--sk-*` | amarelo, roxo, rosa, verde-água, azul, laranja | só no azulejo do ícone e na barra do SkillCard |
| Feedback | `--success` / `--danger` | verde / vermelho-coral | certo / errado |

Regra: roxo é a cor da ação; amarelo é a cor da recompensa (XP, estrelas, novidade).
Nunca um botão principal amarelo.

## 2. Princípios
1. **Sessão do dia primeiro.** A Home abre com um card grande "Sessão de hoje"
   (≈ 5 min) que mistura revisões e itens novos. Um toque e você está treinando.
2. **Uma decisão por tela.** Lição mostra só a questão atual; teoria mostra um card por vez.
3. **Tudo é físico.** Botões e cards têm base 3D e afundam ao toque (`translateY(4px)`).
4. **Polegar primeiro.** Ação principal sempre embaixo, botão de largura total.
5. **Feedback imediato:** cor + ícone + som curto + vibração leve, em < 150 ms.

## 3. Temas
Trocados em Ajustes, salvos no localStorage (`et-theme`), aplicados com `data-theme`
no `<html>` antes do React renderizar (script inline no `index.html`).

| Tema | Ideia |
|---|---|
| `claro` (padrão) | o visual da referência: lilás claro, branco, roxo e amarelo |
| `escuro` | o mesmo layout à noite: roxo-noite, roxo e amarelo mais claros |
| `amplificador` | preto e vermelho, todas as habilidades em vermelho; erro vira laranja |
| `contraste` | preto, branco e amarelo, para acessibilidade máxima |

"Automático" = `claro` de dia, `escuro` à noite (`prefers-color-scheme`).
Componentes usam só variáveis. Nunca escreva "vermelho = erro": use `--danger`.

## 4. Tipografia
- **Nunito** variável (`@fontsource-variable/nunito`, embutida → offline).
- Pesos: 600 (texto) e 800 (títulos, botões, números, rótulos).
- Escala: 13 / 15 / 17 / 22 / 30 px; 56 px só para a letra da nota no `KeyTile`.
- Título de tela 30 px/800 com `line-height: 1.1`; saudação acima em 17 px/600 `--text-2`.
- Rótulo de seção dentro do card roxo: 13 px/800, maiúsculas com
  `letter-spacing: 0.08em` ("SESSÃO DE HOJE"). É o **único** lugar com maiúsculas.
- Rótulo de contexto da lição: 15 px/800 `--primary-ink` (roxo) ("Aprender · 1 de 7").
- Destaques dentro do texto da teoria: 800 + `--accent-ink` (rosa).
- Números com `.num` (`tabular-nums`).

## 5. Forma, espaço e movimento
- Grade de 4 px. Margem lateral da tela: 20 px. Espaço entre cards: 16 px.
- Raios: 12 (azulejo de ícone, botão voltar), 18 (botões, opções), 24 (cards),
  32 (folha), 999 (pílulas, dias da semana, nós).
- **Base 3D**: `box-shadow: 0 var(--edge-depth) 0 <cor>`, onde a cor é
  `--edge` para superfícies brancas, `--primary-press` para roxo, `--sun-press` para amarelo.
  No `:active`: `transform: translateY(var(--edge-depth)); box-shadow: 0 0 0 <cor>`.
- Cards brancos: `background: var(--surface)`, `border: 2px solid var(--border)`,
  base 3D `--edge`.
- Durações: 120 ms (toque), 240 ms (folha, troca de questão), 420 ms (celebração).
- `prefers-reduced-motion`: sem deslocamentos, só troca de cor.

## 6. Layout e navegação
- **Abas (barra inferior, < 900 px)**: Treinar · Progresso · Afinar · Ajustes.
  Ícone 28 px acima do rótulo 13 px/800; ativo em `--primary`, inativo `--text-3`.
  Fundo `--surface`, borda superior 2 px `--border`, altura 72 px + safe area.
- **Desktop (≥ 900 px)**: a barra vira trilho lateral (240 px) com os mesmos itens;
  conteúdo centralizado em 520 px (Progresso pode ir a 960 px em 2 colunas).
- **Telas em tela cheia, sem abas**: Trilha da habilidade, Aprender, Lição, Resultado.
  Elas têm o cabeçalho "voltar + barra de progresso".
- Ícones: `lucide-react`, traço 2.5 (mais "gordinho", combina com a fonte).

## 7. Componentes
Todos em `web/src/components/<Nome>/<Nome>.tsx` + `<Nome>.module.css`.

| Componente | Props principais | Visual e estados |
|---|---|---|
| `Button` | `variant: primary/secondary/white/success/danger`, `icon?`, `fullWidth` | altura 52–56 px, raio 18, texto 17/800, base 3D. `primary` roxo/branco; `secondary` branco com borda e base `--edge`, texto `--text`; `white` branco com texto `--primary-ink` (usado sobre o card roxo) |
| `BackButton` | `onClick` | quadrado 48 px, raio 12, fundo `--surface-2`, chevron `--text-2` |
| `TopProgress` | `value 0–1` | barra 14 px, trilho `--surface-2`, preenchimento `--primary`, ao lado do BackButton |
| `StreakPill` | `days` | pílula `--sun-soft` com chama `--streak` e número 800 `--sun-ink` |
| `WeekStrip` | `days: {label, state: done/today/future}` | 7 círculos 40 px: `done` preenchido `--primary-soft` com letra `--primary`; `today` anel 3 px `--primary`; `future` anel `--border`, letra `--text-3` |
| `SessionCard` | `title`, `body`, `minutes`, `newCount`, `onStart` | card roxo raio 24, base `--primary-press`; rótulo "SESSÃO DE HOJE", chip "~5 min" (fundo branco 25%), título 26/800 branco, texto branco 90%, chip "+N novos" amarelo (`--sun` / `--on-sun`), botão `white` com ícone play; círculo decorativo `--sun` a 28% no canto superior direito |
| `SkillCard` | `skill`, `icon`, `title`, `subtitle`, `done`, `total` | card branco 3D; azulejo 56 px raio 16 em `--sk-*-soft` com ícone `--sk-*`; título 20/800; subtítulo `--text-2`; barra fina 10 px em `--sk-*`; "3 de 32 lições" 15/600 `--text-2` |
| `Sheet` | `open`, `onClose`, `children` | folha de baixo, raio 32 em cima, alça 48×6 `--border`, fundo da tela escurecido com `--scrim`; no desktop vira modal central |
| `SkillSheet` | `skill` | dentro do Sheet: azulejo + título 26/800 + "Como você quer treinar?"; dois `ChoiceCard` |
| `ChoiceCard` | `variant: white/primary`, `icon`, `title`, `subtitle` | card largo 3D com azulejo de ícone à esquerda e chevron à direita. "Aprender" branco; "Praticar" roxo |
| `PathHeader` | `title`, `done`, `total` | título 30/800 + "3 de 32" `--text-2` à direita |
| `PathNode` | `state: done/current/locked`, `stars 0–3`, `icon` | círculo 80 px roxo com base 3D `--primary-press`; `done` = check branco + 3 estrelas embaixo (`--star` / `--star-off`); `current` = estrela branca, halo `--primary-soft` de 120 px e balão "COMEÇAR" (branco, borda 2 px, seta); `locked` = cinza `--locked` com cadeado `--locked-ink` |
| `NodeDetailCard` | `index`, `title`, `body`, `onStart`, `onBookmark` | card `--primary-soft` raio 24 sem borda; título 22/800 "3. A terça maior"; descrição `--text-2`; `Button primary` "Começar lição" com play; `Button secondary` "Marcar pra revisar" |
| `KeyTile` | `label` | tecla 3D 150×150, raio 28, fundo `--surface`, borda 3 px `--border`, base `--edge`; letra 56/800 `--primary` (roxo) |
| `FactList` | `items: RichText[]` | card branco com linhas separadas por borda 2 px; destaques em `--accent-ink` 800 (rosa) |
| `PlayButton` | `state: idle/playing/loading`, `size` | círculo 96 px roxo 3D com alto-falante branco; anel pulsando enquanto toca |
| `OptionCard` | `label`, `shortcut`, `state: idle/selected/correct/wrong/dimmed` | card branco 3D raio 18, 60 px; `selected` borda e base `--accent`, texto `--accent-ink`, fundo rosa bem claro; `correct` `--success-bg` + borda/base success; `wrong` danger; `dimmed` opacidade 45% |
| `FeedbackSheet` | `result`, `title`, `detail`, `onContinue`, `onCompare?` | faixa no rodapé `--success-bg`/`--danger-bg`; ícone em círculo + título 22/800; botão de largura total na cor do resultado |
| `MiniKeyboard` | `range`, `highlight`, `onKeyPress?` | teclas brancas com base 3D; destaque `--primary` (tocada) e `--success` (resposta) |
| `StatTile` | `label`, `value`, `tone` | card 3D pequeno: rótulo 13/800 em faixa colorida em cima, número 22/800 |
| `Heatmap`, `AccuracyBar`, `TunerGauge` | — | como na referência; cores via tokens |
| `Toast`, `EmptyState` | — | toast em pílula escura embaixo; empty state com azulejo, título, texto e botão |

## 8. Telas

### 8.1 Treinar (Home)
1. Saudação ("Bom dia" / "Boa tarde" / "Boa noite") + título "Pronto pra treinar?";
   `StreakPill` à direita.
2. `WeekStrip` (D S T Q Q S S, semana atual).
3. `SessionCard`: na primeira vez, "Sua primeira sessão"; depois, "Sessão de hoje"
   com o número de revisões e novos ("8 revisões · 4 novos").
4. "Treinar uma habilidade": grade 2 colunas de `SkillCard`
   (Notas, Intervalos, Acordes, Escalas, Graus, Harmonia).
5. Tocar num `SkillCard` abre a `SkillSheet`: **Aprender** (abre a trilha da
   habilidade) ou **Praticar** (quiz cronometrado só com o que já foi aprendido).

### 8.2 Trilha da habilidade
- `BackButton` + `TopProgress` (lições concluídas / total).
- `PathHeader` ("Intervalos", "3 de 42").
- Nós em zigue-zague (deslocamento −60 / 0 / +60 px seguindo uma senoide),
  estrelas embaixo dos concluídos.
- Tocar no nó atual (ou em qualquer concluído) abre o `NodeDetailCard` logo abaixo
  dele, empurrando os nós seguintes.
- Ao abrir, rola até o nó atual.

### 8.3 Aprender (lição de teoria)
- `BackButton` + `TopProgress`; rótulo "Aprender · 1 de 7"; título 30/800 com um
  "apelido" para o conceito ("Mi, a terça que ilumina").
- Bloco visual central: `KeyTile` (nota), `MiniKeyboard` ou `PlayButton`.
- `FactList` com 2–4 frases curtas, destaques em rosa.
- Botão "Próximo" roxo de largura total, fixo embaixo.
- Blocos de quiz usam o layout da Lição.

### 8.4 Lição (questão)
- `BackButton` (com confirmação ao sair) + `TopProgress`.
- Rótulo "Intervalos · 6 de 10"; enunciado 30/800 ("Qual é o intervalo?");
  contexto `--text-2` ("Ascendente · piano").
- `PlayButton` central + botão redondo de repetir devagar.
- Opções em grade 2 colunas (1 coluna se o texto for longo).
- "Verificar" aparece fixo embaixo depois de escolher; com "Responder com um toque"
  ligado ele não existe.
- Depois de responder: `FeedbackSheet` + `MiniKeyboard` com as notas.
- Graus/Funções: chip "Tom: Sol maior" e dois botões "Cadência" e "Questão".

### 8.5 Resultado
- Estrelas grandes (0–3, animação pop uma a uma), título "Lição concluída".
- Três `StatTile`: XP (amarelo), Acertos (verde), Tempo (rosa).
- Lista "Pra revisar" (itens errados com botão de ouvir).
- "Continuar" (primário) e "Revisar erros agora" (secundário).
- Estrelas: 3 = ≥ 90%, 2 = ≥ 70%, 1 = concluiu.

### 8.6 Progresso
Streak atual e recorde, XP total, `Heatmap`, "Seus pontos fracos" com
`AccuracyBar` + botão "Treinar esses", precisão por habilidade.
Estado da sincronização ("Sincronizado há 2 min" / "Offline, 12 respostas na fila").

### 8.7 Afinar
Abas "Afinador" e "Cante a nota"; `TunerGauge`; sem permissão → `EmptyState`.

### 8.8 Ajustes
Conta (login, sincronizar agora, sair), Aparência (tema), Som (instrumento,
volume, velocidade, tocar automaticamente), Lição (um toque, Dó-Ré-Mi ou C-D-E,
teclado ou braço da guitarra), Meta diária, Dados (exportar/importar, apagar).

### 8.9 Primeira abertura
1. "Toque para ativar o som". 2. Instrumento e nomes das notas.
3. Meta diária (Leve 5 min · Normal 10 · Intenso 20). 4. Entrar (opcional: dá
para usar sem conta e entrar depois para sincronizar).

## 9. Som, vibração e texto
- Efeitos curtos e separados dos samples: acerto, erro, lição concluída, estrela.
- `navigator.vibrate(15)` no acerto, `[30, 40, 30]` no erro.
- Microcopy em português, frases curtas, imperativo nos botões ("Começar lição",
  "Próximo", "Continuar"). Acerto: "Isso aí", "Boa", "Certinho". Erro: "Quase",
  "Não foi dessa vez" + o detalhe ("Dó → Mi · 4 semitons").

## 10. Acessibilidade
- Texto pequeno roxo usa `--primary-ink`; texto sobre amarelo usa `--on-sun`
  (escuro), nunca branco. O tema `contraste` existe para quando isso não basta.
- Certo/errado sempre com ícone + texto. `aria-live="polite"` no feedback.
- Lição inteira por teclado: espaço, 1–4, Enter, Esc.
- Alvos ≥ 48 px; foco visível em `--accent`.
