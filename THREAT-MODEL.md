# Modelo de ameaças: Folha 12 Meses

Superfície: aplicativo desktop local (Electron + React) com demo web
estática do mesmo código. Sem servidor, conta, API, banco remoto nem
rede no app. Dado sensível: folha de salários e receita da empresa,
que nunca saem da máquina. Baseline aplicada: seção 1 (todos) e
trilha Desktop (D1 a D5) de `seguranca-baseline-projetos.md`; N/A só
por superfície inexistente, com motivo.

## Ativos e fronteiras

- Estado local (empresa, 12 meses, parâmetros, checklist) em JSON 0600 na
  pasta de dados do usuário; demo web usa armazenamento cifrado
  AES-GCM com chave não extraível no IndexedDB do aparelho.
- Fronteira renderer e main: o renderer é não confiável; o main valida
  o estado com Zod antes de gravar e confere a origem do remetente IPC.
- Entradas não confiáveis: CSV e JSON importados (validados, limitados
  em tamanho, linhas e valores) e campos digitados (parse estrito).

## Ameaças e controles (A57 a A64)

| Ameaça | Controle |
|---|---|
| Vazamento de folha e receita | Zero rede no app (CSP `connect-src 'none'`), estado local 0600, sem telemetria, exportação só por ação do usuário |
| Renderer comprometido grava estado arbitrário | Validação Zod no main, remetente IPC conferido, escrita atômica com temporário exclusivo 0600, fsync e rename |
| Estado ilegível sobrescrito em silêncio | Backup datado de quarentena antes de qualquer sobrescrita; leitura por descritor único com teto de tamanho |
| CSV ou JSON hostil (overflow, valores absurdos, XSS) | Parse estrito, tetos de centavos, bp, tamanho e linhas, mês fora do período e repetido recusados, React sem HTML interno (guarda de teste), CSP estrita e frame-buster |
| Navegação ou janela externa maliciosa | Navegação bloqueada e abertura de janela negada, exceto o repositório oficial no navegador do sistema |
| Dependência comprometida | Lockfile, auditoria npm, Socket, Dependabot com cooldown, SBOM, actions por SHA com `actions.lock` |
| Segredo no repositório | Gitleaks com histórico completo, TruffleHog verificado, secret scanning e push protection |
| Parâmetro fiscal vencido induz envio errado | Fonte, data e validade visíveis, banner de vencimento, workflow agendado de frescor e ressalva contábil permanente |
| Fator R calculado sobre mês divergente vira decisão | Mês divergente nomeado com margem vermelha, regra do fator R declarada com fonte e ressalva do contador permanente |

## N/A por superfície inexistente

Servidor, API, banco remoto, PWA com cache, container, LLM ou MCP,
modelo de ML e domínio próprio: superfícies que este produto não tem.
Improbabilidade nunca é o motivo.

## Canário A49

URL-armadilha plantada no nascimento em 20/12/2026 (nunca acessada;
acesso dispara alerta ao mantenedor): https://6d04hn65uirkf8eu21cee5jqs.canarytokens.com/
A trava `canary-trava` confere a presença nos dois arquivos sem acessar.

Testes por camada (matriz A65): `docs/MATRIZ-TESTES.md`, incluindo a camada de concorrência e race com leitura por descritor único (padrão herdado e regredido em teste desde o nascimento).
