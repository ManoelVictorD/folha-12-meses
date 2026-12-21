# Folha 12 Meses

![Tela inicial em desktop, baseline visual versionada](tests/visual/baseline-desktop.png)

Conferência local dos 12 meses do PGDAS-D: folha de salários e receita
bruta de dez/2025 a nov/2026 contra os valores a informar ou
complementar, com o mês divergente apontado antes do envio.
Aplicativo desktop local, gratuito e em pt-BR, com demo web do
mesmo núcleo: nenhum dado sai da máquina.

Demo: https://manoelvictord.github.io/folha-12-meses/

## A dor

O PGDAS-D de novembro/2026 vence em 20/12/2026 pedindo a folha de
salários dos 12 meses anteriores para todos os optantes do Simples;
quem ingressa no regime em 2027 complementa receita bruta e folha de
dez/2025 a nov/2026 também até 20/12/2026 (Receita Federal, comunicado
de 16/12/2026). A divergência entre o número do PGDAS-D e o do eSocial
costuma aparecer só no envio, na véspera, e distorce o fator R.

## O que faz

- Os 12 meses linha a linha: folha apurada, folha a informar, receita
  apurada, receita a informar e fonte do mês (eSocial, fechamento da
  folha, manual ou pendente).
- Veredito de conferência: mês divergente nomeado, maior diferença,
  diferenças totais de folha e receita e meses sem dado.
- Fator R apurado com regra declarada: folha de 12 meses dividida pela
  receita bruta de 12 meses; nas atividades sujeitas, 28% separa o
  Anexo III do Anexo V. Mostra o anexo indicado e a folha adicional
  para atingir o mínimo, sempre com ressalva do contador.
- Cenários "como vai informar" contra "apurado na folha".
- Checklist do envio com responsável: eSocial, receita, explicação do
  mês divergente, fator R, complementação de quem ingressa em 2027,
  recibo do PGDAS-D e DAS agendado.
- Importação CSV defensiva com tetos (tamanho, mês fora do período,
  mês repetido, fonte e valores validados), exportação CSV e JSON e
  relatório imprimível. Dinheiro em centavos inteiros, sem float.
- Parâmetros com fonte, data e validade, com aviso de vencimento.

## Como usar

Requer Node 24.24.0 ou maior.

```bash
npm ci
npm run dev          # demo web local
npm run dev:electron # aplicativo desktop
npm test             # testes
npm run test:coverage
npm run build
```

## Testes e matriz de camadas (A65)

A matriz de testes por camada (A65) está em `docs/MATRIZ-TESTES.md`:
40 camadas com ferramenta real e comando, N/A só por superfície
inexistente e GAP nomeado com dono e prazo. Resumo executável:
`npm test` (unidade, componente, fuzz e propriedades, guardas de
elevação e regressão do alerta `js/file-system-race`, estados de UI
carregando, vazio e erro), `npm run test:coverage` com thresholds
ratchet, `npm run test:ui-elevacao` (axe, regressão visual em 3
viewports, budget de performance) e `npm run console-check` contra a
demo construída (console silencioso, zero rede externa).

## Segurança e privacidade

Sem servidor, conta ou telemetria. A única rede do app empacotado
é a checagem de atualização nas Releases do GitHub, sem dado do
estado (CSP `connect-src 'none'` no renderer). Estado local validado com Zod no processo
principal do Electron, escrita atômica 0600 e cofre AES-GCM na demo
web. Modelo de ameaças em `THREAT-MODEL.md`, privacidade em
`PRIVACY.md`, resposta a incidente em `docs/INCIDENT-RESPONSE.md`.

Canário de detecção (A49): https://6d04hn65uirkf8eu21cee5jqs.canarytokens.com/

## Licença

MIT. Veja `LICENSE`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
