# Tônica — treino de ouvido e teoria musical

App pessoal estilo Duolingo para aprender teoria e treinar o ouvido. PWA offline-first
(`web/`) que sincroniza o progresso entre aparelhos por uma API Kotlin (`api/`).
Especificação: @docs/SPEC.md

## Sobre quem está programando
- Eric vem de Java/Spring e está aprendendo React + TypeScript e Kotlin.
  Explique em poucas linhas decisões que não sejam óbvias para quem vem de Java.
- Prefira código simples e legível a abstrações espertas.

## Repositório
```
web/   React + TypeScript (strict) + Vite + vite-plugin-pwa + Tone.js + Dexie + Vitest
api/   Kotlin + Spring Boot + Spring Security (JWT) + JPA + PostgreSQL + Flyway
docs/  SPEC.md, UI.md, ui-referencia.html
docker-compose.yml  Postgres local
```

## Comandos
- Front (em `web/`): `npm run dev`, `npm run build`, `npm run test`, `npm run lint`,
  `npx tsc --noEmit`
- API (em `api/`): `./gradlew bootRun`, `./gradlew test`, `./gradlew ktlintCheck`
- Banco local (na raiz): `docker compose up -d db`

## Arquitetura do front (respeite as camadas)
```
web/src/
  theory/     teoria pura: notas como MIDI, intervalos, acordes, escalas, tons, graus.
              SEM áudio, SEM React. 100% testável.
  audio/      engine + instrumentos. Converte MIDI em som. Não sabe de exercícios.
  exercises/  geradores: Question[] a partir de config + força dos itens.
  data/       Dexie (events, settings), sync com a API, cálculo de XP/streak/estrelas/força
              a partir dos eventos.
  content/    lições de teoria (cards), trilhas por habilidade, progressões.
  components/ componentes de UI (docs/UI.md seção 7).
  screens/    telas (docs/UI.md seção 8).
```
- Notas são números MIDI (C4 = 60). Nomes (Dó/C, ♯/♭) só na exibição.
- Progresso nunca é salvo como total: é derivado dos eventos (docs/SPEC.md "Dados").
- O app funciona offline e sem conta; a rede nunca bloqueia a interface.

## Arquitetura da API
```
api/src/main/kotlin/.../
  auth/      login, refresh, JWT, usuários
  sync/      POST /api/sync, eventos, settings, cursor
  common/    config (CORS, segurança), tratamento de erros
```
- Camadas: controller → service → repository. DTOs separados das entidades.
- Kotlin idiomático: data classes, null-safety, sem `!!`. Explique quando usar
  um recurso de Kotlin que não existe em Java.

## Interface
- Sistema de design em docs/UI.md; referência visual com notas em docs/ui-referencia.html.
- Tokens e 4 temas em web/src/styles/tokens.css (`data-theme` no `<html>`).
- Nunito (`@fontsource-variable/nunito`), ícones `lucide-react`, CSS Modules.
- Galeria de componentes em `/dev/componentes` (só em desenvolvimento).

## Regras de teoria musical
- Correção musical é prioridade. Toda função de teoria tem teste com exemplos
  conhecidos (Dó maior = Dó Mi Sol; V de Lá menor harmônica = Mi Sol♯ Si).
- Grafia correta de enarmonia na exibição (3ª menor de Mi é Sol, não Fá𝄪).

## Forma de trabalhar
- Antes de mudanças grandes: plano curto e espere aprovação.
- Passos pequenos; rode testes e checagem de tipos antes de dizer que terminou.
- Não instale dependências novas sem perguntar.
- Use o Context7 para conferir APIs de bibliotecas e versões atuais.
- Commits em português, Conventional Commits (`feat:`, `fix:`...).
  NÃO adicionar `Co-Authored-By`, nem qualquer menção ao Claude/IA nos commits ou no repo.
- Nunca commitar segredos: `.env` no `.gitignore`, só `.env.example` versionado.
