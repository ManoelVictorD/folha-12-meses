# Folha 12 Meses: caderno do operador

Aplicativo desktop local, com demo web do mesmo núcleo, para conferir
os 12 meses do PGDAS-D antes do envio: folha de salários e receita
bruta de dez/2025 a nov/2026 contra os valores a informar ou
complementar, com o mês divergente apontado na tela. Quem opera este
projeto precisa lembrar que o número errado aqui vira declaração
errada lá fora, então conteúdo e cálculo mandam mais que a página
estar no ar.

## Como subir cada superfície

- Demo: `npm run dev` no trabalho diário e `npm run build:web` para o
  pacote publicado pelo `pages.yml`.
- Desktop: `npm run dev:electron` compila o processo principal e abre
  o aplicativo; `npm run dist` monta AppImage e deb localmente sem
  publicar, porque release sai pelo `release.yml` com soma de
  verificação e atestação conferidas.
- Antes de subir, lint e testes do núcleo em `src/lib/__tests__/`
  verdes. O cálculo dos doze meses mora em `src/lib/core.ts` e a
  entrada é barrada por `src/lib/validate.ts` com motivo nomeado.

## O que conta como saudável

A demo tem uptime vigiado e objetivo de 99% das verificações horárias
em `docs/SLO.md`, com console silencioso cobrado por
`npm run console-check` e zero requisição externa: folha de salário de
empresa nenhuma pode vazar para rede por causa de uma demo. No
desktop, saúde é abrir o arquivo de conferência conhecido e ver os
mesmos meses divergentes de sempre; mantenha um caso sintético com
divergência plantada para esse teste rápido.

## Quando o mês apontado não convence

- Divergência em mês que o contador jura estar certo: reproduza com os
  valores digitados, confira se folha e receita não trocaram de campo
  e leia a regra em `src/lib/core.ts` para aquele mês. Mês de
  competência e mês de pagamento são a confusão mais comum; a tela
  precisa deixar isso impossível de confundir.
- Importação ou digitação recusada sem explicação: defeito de
  validação. O contrato é motivo nomeado em linguagem de contador,
  nunca código de erro cru.
- Aplicativo não abre depois de atualizar: olhe o estado salvo e o
  cofre em `src/lib/cofre.ts`. Migração com cópia de segurança sempre;
  apagar o arquivo do usuário para o aplicativo abrir é proibido.
- Demo fazendo requisição externa: regressão de privacidade, tire do
  ar e investigue com a página fora.

## Mitigação e retorno

Defeito de cálculo confirmado: corrija com teste do mês afetado,
publique versão nova e registre no CHANGELOG qual competência estava
errada e desde quando, para quem conferiu com a versão defeituosa
refazer a conferência. Rollback da demo e do pacote segue
`docs/ROLLBACK.md`, preservando os arquivos locais de quem usa. Tag
publicada não se reescreve.

## Escalação

Responsável e contato: o mantenedor do repositório. Sobe na hora, por
issue de alerta, cálculo divergente do PGDAS-D em uso real, vazamento
de dado de folha e pacote de release que não bate com o código.
Segurança também pelo canal privado de `SECURITY.md`, e nenhum relato
deve anexar folha real de empresa: reproduza com valores sintéticos
antes de escalar.
