---
paths:
  - "web/src/audio/**"
---

# Regras de áudio

- Navegadores (principalmente iOS) só liberam áudio depois de um gesto do usuário:
  chame `Tone.start()` dentro de um handler de clique/toque e trate a falha.
- Exponha uma interface única, por exemplo:
  `play(notes: number[], opts: { mode: 'melodic' | 'harmonic'; tempo?: number })`.
  Exercícios e telas nunca falam direto com o Tone.js.
- Instrumentos (piano, violão, guitarra) são intercambiáveis via `instruments.ts`;
  carregue samples sob demanda e mostre estado de carregamento.
- Samples ficam em `public/samples/<instrumento>/` e precisam entrar no cache do
  service worker (configurar `globPatterns` / `runtimeCaching` do vite-plugin-pwa).
- Sempre parar sons anteriores antes de tocar uma nova questão.
