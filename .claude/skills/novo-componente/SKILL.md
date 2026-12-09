---
description: Cria ou refaz um componente de interface ou uma tela seguindo o sistema de design (docs/UI.md + tokens + referência visual). Use quando o usuário pedir um componente, uma tela, ajustes visuais ou "deixa igual à referência".
---

# Criar componente ou tela

1. Leia a linha do componente em docs/UI.md seção 7 (ou a tela na seção 8) e veja
   como ele aparece em docs/ui-referencia.html, incluindo as notas embaixo de cada tela.
2. Liste em 3–6 tópicos: props (com tipos TS), estados visuais e comportamento de
   teclado/toque. Espere o "ok" se for componente novo.
3. Implemente em `web/src/components/<Nome>/<Nome>.tsx` + `<Nome>.module.css`
   (telas em `web/src/screens/`), só com variáveis de web/src/styles/tokens.css.
4. Adicione à galeria `/dev/componentes` (só em `import.meta.env.DEV`) mostrando
   todos os estados, com seletor dos 4 temas.
5. Verifique em `web/`: `npx tsc --noEmit` e `npm run lint`.
   Com o MCP Playwright: abra a galeria (ou a tela) em 390×844 e 1280×800, nos temas
   claro e escuro, tire screenshots e compare com docs/ui-referencia.html. Corrija
   diferenças (espaçamento, base 3D, tamanhos de fonte, texto cortado, overflow).
6. Resuma em 3 linhas o que fez e um conceito de React/CSS que apareceu.
