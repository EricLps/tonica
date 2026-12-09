---
description: Escreve uma lição de teoria musical no formato de cards do app (título com apelido, bloco visual, FactList, quiz). Use quando o usuário pedir uma lição, aula, explicação de teoria para o app, ou um novo nó "Aprender" numa trilha.
---

# Escrever uma lição de teoria

Entrada esperada: o tema (ex. "campo harmônico maior") e a habilidade/trilha.

1. Leia `web/src/content/theory/` para seguir o formato e o tom das lições existentes,
   e a trilha em `web/src/content/paths/<habilidade>.ts` para saber o que o aluno já viu.
2. Escreva a lição em `web/src/content/theory/<slug>.ts` como array de cards
   (veja .claude/rules/content.md e docs/UI.md 8.3):
   - 4 a 7 cards. Cada um: título com apelido, bloco visual (`keytile`, `keyboard`
     ou `play`), FactList de 2–4 frases curtas com destaques `**assim**`.
   - Termine com 2–3 cards de `quiz`.
3. Não pressuponha conceito ainda não ensinado na trilha; se precisar, explique em uma frase.
4. Confira cada afirmação musical. Notas/acordes citados viram MIDI pelas funções de
   `web/src/theory/` (não escreva MIDI na mão).
5. Registre a lição como nó de teoria na trilha da habilidade.
6. Em `web/`: `npm run test` e `npx tsc --noEmit`.
