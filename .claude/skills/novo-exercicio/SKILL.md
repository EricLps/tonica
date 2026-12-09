---
description: Cria um novo tipo de exercício de treino de ouvido (gerador + testes + registro na trilha e no Praticar). Use quando o usuário pedir um exercício novo, um modo novo (ex. "intervalos harmônicos", "graus com cadência", "prever próximo acorde") ou uma nova habilidade.
---

# Criar um novo exercício

Siga estes passos, nesta ordem. Mostre o plano (passo 1) e espere o "ok" antes de codar.

1. **Plano curto**: qual é o exercício, quais `itemKey` ele treina
   (ex. `interval:m3:desc`), como evolui de nível e o que aparece na tela.
2. **Teoria primeiro**: se faltar algo em `web/src/theory/`, crie a função pura +
   testes com exemplos musicais conhecidos.
3. **Gerador** em `web/src/exercises/<nome>.ts`:
   - Assinatura: `generate(config, strength): Question[]`, onde `strength` vem de
     `web/src/data/` (força de cada item calculada pelos eventos).
   - Sorteio ponderado: mais peso para itens fracos e não vistos há tempo.
   - Nunca repetir a mesma questão duas vezes seguidas.
   - Tom/nota inicial aleatórios dentro da tessitura configurada.
4. **Testes** em `web/src/exercises/<nome>.test.ts`: a resposta certa está sempre
   entre as opções, opções não se repetem, notas tocadas batem com a resposta.
5. **Registro**: nós de treino na trilha `web/src/content/paths/<habilidade>.ts`,
   no Praticar da habilidade e na montagem da Sessão de hoje.
6. **Verificação** (em `web/`): `npm run test` e `npx tsc --noEmit`.
   Só diga que terminou se ambos passarem.
7. **Resumo didático**: 3–5 linhas sobre o que foi criado e um conceito de
   React/TS que apareceu.
