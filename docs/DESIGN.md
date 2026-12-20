# Design: caderno de ponto pautado

Identidade própria, nunca paleta Armadaine e nunca o modelo do
scaffold. Tokens versionados em `src/index.css`:

| Token | Valor | Uso |
|---|---|---|
| `--fundo` | `#f6ecec` | papel rosado pautado |
| `--vinho` | `#6d1f2c` | capa do caderno: cabeçalho, títulos, ação |
| `--caneta` | `#2456a6` | azul de caneta: prazo, foco, barras |
| `--margem` | `#b3261e` | vermelho de margem: mês divergente, vencido |
| `--fundo-2` | `#efdcda` | etiqueta e cartão interno |
| `--pauta` | `#d9b8b4` | linhas da pauta do fundo |

Caderno pautado como layout: linhas horizontais e verticais de pauta
no fundo, cada mês como folha com margem vermelha quando diverge e
verde quando confere. Hierarquia com respiro, contraste WCAG AA nos
textos, estados completos (carregando com skeleton, vazio, erro,
sucesso, vencido, hover, focus visível, disabled, reduced-motion e
impressão) e dados extremos sem quebrar o layout. QA visual nos três
viewports do gate com screenshots olhados no nascimento.
