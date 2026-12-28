# SLO

Demo web disponível e íntegra (workflow de uptime confere HTTP 200 e
título), console silencioso, zero requisição externa, build e testes
verdes no HEAD e parâmetros dentro da validade. Sem servidor próprio,
não há SLO de API.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Limitação adaptativa no cliente (ESP-10, A183), 2026-12-27

Quem chama serviço com cota aqui é só o verificador de versão nova
das Releases do GitHub, ao abrir o aplicativo empacotado. A regra
declarada: janela de 6 horas, fator 2, contadores guardados em
`freio-atualizacao.json` na pasta de dados, para a memória atravessar
aberturas. Recusa repetida do serviço faz a abertura seguinte nem
tentar a rede. Os 12 meses, o fator R e o checklist não participam:
conferir folha nunca esperou atualização e continua sem esperar.
Código: `src/lib/freioAtualizacaoPgdas.ts`, ligado em
`electron/main.ts` antes de `checkForUpdatesAndNotify`.

## Alerta que chama uma pessoa (ESP-20), 2026-12-28

Quem fecha a folha so e chamado quando o erro muda o numero que vai
para o PGDAS-D e ainda da tempo de corrigir antes da transmissao:
mes com receita divergente da folha, fator R na fronteira de anexo ou
checklist incompleto na vespera do vencimento. Divergencia antiga ja
transmitida e diferenca dentro da tolerancia declarada ficam no
relatorio do mes, sem interromper ninguem. O chamado nomeia o mes, o
valor em disputa e a tela onde conferir, para a pessoa decidir com o
dado na frente e nao com um susto generico.
