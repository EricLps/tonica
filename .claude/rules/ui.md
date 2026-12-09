---
paths:
  - "web/src/components/**"
  - "web/src/screens/**"
  - "web/src/styles/**"
---

# Regras de UI

- Antes de criar ou mudar componente/tela, leia a seção correspondente de docs/UI.md
  (componentes na seção 7, telas na 8) e olhe a tela em docs/ui-referencia.html.
  Se precisar fugir da especificação, pergunte.
- Cores, fontes, espaços, raios e durações SÓ via variáveis de web/src/styles/tokens.css.
  Nenhum hex em componente. Espaços na grade de 4 px.
- Todo componente funciona nos 4 temas: claro, escuro, amplificador, contraste.
  Nunca assuma "vermelho = erro": use --danger.
- Botões e cards seguem a "base 3D" (box-shadow de --edge-depth e translateY no :active).
- CSS Modules ao lado do componente. Sem biblioteca de UI. Ícones lucide-react (traço 2.5).
- Mobile first (360 px); desktop (≥ 900 px) troca a barra inferior por trilho lateral.
- Alvos de toque ≥ 48 px; foco visível; certo/errado sempre com ícone + texto.
- Animações respeitam prefers-reduced-motion.
- Textos em português; maiúsculas só no rótulo do SessionCard e no balão "COMEÇAR".
