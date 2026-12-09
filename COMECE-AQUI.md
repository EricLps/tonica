# Comece aqui

## O que tem neste kit
| Arquivo | Para que serve |
|---|---|
| `CLAUDE.md` | Memória do projeto: lida pelo Claude Code em toda sessão |
| `docs/SPEC.md` | O que o app faz: habilidades, currículo, sessão do dia, dados, API |
| `docs/UI.md` | Como o app é: temas, tipografia, componentes, cada tela |
| `docs/ui-referencia.html` | Referência visual com notas: abra no navegador |
| `web-starter/src/styles/tokens.css` | Cores e medidas dos 4 temas (vai para `web/src/styles/`) |
| `.claude/rules/` | Regras que só carregam ao mexer em áudio, conteúdo, UI ou API |
| `.claude/skills/` | Receitas: `novo-exercicio`, `nova-licao-teoria`, `novo-componente`, `novo-endpoint`, `explicar` |
| `.mcp.json` | Ferramentas: Context7 (docs atualizadas) e Playwright (navegador) |
| `PROMPTS.md` | Os prompts das 12 fases, prontos para colar |

## O que instalar antes
- Node.js LTS (`node -v`)
- JDK 21 ou mais novo (`java -version`) — para a API em Kotlin
- Docker Desktop (`docker -v`) — Postgres local e testes com Testcontainers
- Git
- Claude Code, logado (`claude`)
- IntelliJ IDEA para a parte Kotlin (o Gradle é baixado pelo próprio projeto)

## Checklist do primeiro dia
1. Crie a pasta do projeto, descompacte o kit dentro, `git init`.
2. Abra `docs/ui-referencia.html` no navegador e leia `docs/UI.md` (15 min).
3. Na pasta, rode `claude`. Aprove os servidores MCP quando ele perguntar.
   Confira com `/mcp` que context7 e playwright estão conectados.
   (Na primeira vez o Playwright pode pedir `npx playwright install chromium`.)
4. Cole a Fase 0 do `PROMPTS.md`.
5. Na Fase 3, baixe os samples do piano que ele pedir.
6. As fases 6–8 (API e sync) precisam do Docker rodando.

## Comandos do Claude Code que você vai usar
- `/clear` — limpa a conversa entre fases.
- `/mcp` — status das ferramentas.
- `/explicar <arquivo>` — sua skill de professor.
- `/novo-exercicio`, `/novo-componente`, `/nova-licao-teoria`, `/novo-endpoint`.
- `Shift+Tab` — alterna modos (incluindo o de planejamento, que só planeja sem editar).
- `Esc` — interrompe se ele for pelo caminho errado.
- `/help` — lista os comandos da sua versão (podem mudar com atualizações).

## Quando algo der errado
- Ele ignorou uma regra → a regra está clara no CLAUDE.md/rules? Ajuste o texto.
- Ele repete o mesmo erro → vire isso uma regra ou um passo de skill.
- A conversa ficou longa e confusa → commit do que presta, `/clear`, recomece a fase
  com um prompt mais específico.
