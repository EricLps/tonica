---
paths:
  - "web/src/content/**"
---

# Regras de conteúdo (lições de teoria e trilhas)

- Lições são DADOS, não componentes: um array de cards tipados
  (`text`, `play`, `keytile`, `keyboard`, `quiz`). A UI só renderiza.
- Cada card de teoria tem: rótulo ("Aprender · 2 de 7" é gerado pela UI), um título
  com apelido para o conceito ("Mi, a terça que ilumina"), um bloco visual e uma
  FactList de 2 a 4 frases curtas. Destaques com a marcação `**texto**` (viram rosa).
- Toda explicação de som tem um `play` no mesmo card ou no seguinte.
- Lição termina com 2–3 cards de `quiz`.
- Nomes de notas em português (Dó, Ré, Mi...), com a cifra entre parênteses na
  primeira vez: Dó (C).
- Trilhas ficam em web/src/content/paths/<habilidade>.ts, alternando nós de teoria
  e de treino.
- Confira a teoria: se uma afirmação musical for duvidosa, sinalize em vez de inventar.
