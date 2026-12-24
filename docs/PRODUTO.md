# Produto: Folha 12 Meses

Dor: o PGDAS-D de novembro/2026 vence em 20/12/2026 pedindo a folha de
salários dos 12 meses anteriores, e quem ingressa no Simples em 2027
complementa receita e folha de dez/2025 a nov/2026 até a mesma data
(Receita Federal, comunicado de 16/12/2026). O produto confere mês a
mês folha e receita apuradas contra os valores a informar, nomeia o
mês divergente, calcula o fator R com regra declarada e organiza o
envio em checklist com responsável. Desktop local, dados só no
aparelho, conferência com ressalva do contador e sem transmissão.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando o prazo do PGDAS-D aperta, quero conferir mês a mês folha e receita contra o que será informado, para enviar sem divergência escondida.

Métrica North Star: Conferências de 12 meses concluídas com checklist de envio completo, medidas localmente.

Métrica de guarda: Nenhum mês divergente passa sem nome e nenhum dado sai do aparelho.

Critério de aceite: fluxo principal funciona como documentado, com estados de erro claros, acessível por teclado com foco visível e movimento reduzido, e regressão coberta por teste automatizado no CI.

## Arvore de oportunidade e solucao (OST) e North Star (ESP-01, 2026-12-24)

North Star (definicao registrada, sem telemetria afirmada; nenhuma coleta nova e prometida nem medida aqui): conferencias dos 12 meses do PGDAS-D concluidas com checklist de envio completo e nenhum mes divergente sem nome.

Oportunidades (dor real, antes de solucao):
1. O PGDAS-D de novembro de 2026 pede a folha de salarios dos 12 meses anteriores e a divergencia contra o eSocial aparece so no envio, na vespera do prazo de 20/12/2026.
2. Quem ingressa no Simples em 2027 complementa receita e folha de dez/2025 a nov/2026 ate a mesma data e mistura os dois fluxos.
3. O fator R calculado com folha errada joga a empresa no anexo errado, entre Anexo III e Anexo V na fronteira de 28%.
4. Mes sem dado ou com fonte pendente passa despercebido numa planilha de 12 linhas por 4 colunas.

Solucoes comparadas para essas oportunidades:
- Desktop local com os 12 meses linha a linha, veredito com mes divergente nomeado, fator R com regra declarada, cenarios e checklist de envio com responsavel: adotada. Motivo: confere antes do envio, com dado so no aparelho e ressalva do contador.
- Transmissao direta ao PGDAS-D com certificado: descartada. Motivo: responsabilidade e credencial de transmissao estao fora do produto de conferencia.
- Planilha modelo com formulas de fator R: descartada. Motivo: sem validacao de importacao nem nomeacao de divergencia, repete o erro original.
- Conferencia automatica puxando eSocial por integracao: adiada. Motivo: depende de acesso e credencial do cliente; CSV defensivo cobre sem acoplar.

Teste de suposicao: Hipotese: se pelo menos 8 em cada 10 usuarios de teste importarem o CSV exemplo e apontarem o mes divergente e o anexo indicado pelo fator R, a tela esta legivel; abaixo disso, destacar veredito antes de nova funcao. Limiar e hipotese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificacao como hipotese de produto, sem amostra de usuarios e sem nenhum coeficiente inventado (nada de satisfacao ou insatisfacao numerica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lancamento; item Indiferente ou Reversa so entra com justificativa registrada na tabela, nunca por inercia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Mes divergente nomeado, com maior diferenca e totais de folha e receita | Obrigatória | Divergencia sem nome nao se corrige. |
| Fator R com regra declarada e fronteira de 28% explicada | Obrigatória | Anexo errado muda o imposto do ano inteiro. |
| Dado so no aparelho, sem transmissao | Obrigatória | Folha e receita de cliente nao vao para servidor alheio. |
| Importacao CSV defensiva com tetos e validacao por mes | Obrigatória | Arquivo errado nao pode virar conferencia certa. |
| Fonte do mes declarada (eSocial, fechamento, manual ou pendente) | Unidimensional | Quanto mais procedencia, mais confiavel a conferencia. |
| Checklist de envio com responsavel, incluindo recibo e DAS agendado | Unidimensional | Organiza o pos-envio conforme o tamanho da carteira. |
| Cenarios como vai informar contra apurado na folha | Atrativa | Ver os dois lados antes de enviar surpreende quem so via o formulario. |
| Folha adicional para atingir o minimo do fator R calculada | Atrativa | Transforma diagnostico em numero acionavel com ressalva do contador. |
| Grafico decorativo dos 12 meses sem veredito | Indiferente | Nao muda o envio; so com justificativa de leitura registrada. |
| Sugestao automatica de ajustar folha para cruzar os 28% | Reversa | Contador rejeita, com razao, ferramenta que empurra numero; conferencia nao e maquiagem, fora sem justificativa. |

## CD3: custo de atraso dividido pela duracao (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; nao e receita medida nem promessa). Duracao e o tempo ate resultado utilizavel, em semanas. Razao e custo dividido pela duracao. Fila ordenada da maior razao para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duracao ate resultado utilizavel (semanas) | Razao CD3 |
|---|---|---|---|---|
| 1 | Atualizar periodo e parametros para o ciclo seguinte do PGDAS-D com fonte nova | 90 | 1 | 90,0 |
| 2 | Aviso de parametro vencido com validade declarada na tela | 60 | 1 | 60,0 |
| 3 | Relatorio imprimivel com procedencia por mes para arquivo do contador | 40 | 2 | 20,0 |
| 4 | Conferencia de varios clientes em lote com veredito por empresa | 50 | 4 | 12,5 |
| 5 | Importacao de mais layouts de CSV de sistemas de folha | 30 | 3 | 10,0 |

## Pre-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que nao fazer. Causas plausiveis e especificas, cada uma convertida em mitigacao, sinal precoce ou decisao com dono:

1. Causa: Usuario informa o numero apurado errado achando que a ferramenta validou a folha na origem. Resposta: Mitigacao: fonte do mes declarada e ressalva do contador no veredito; dono: mantenedor.
2. Causa: Prazo e regra do PGDAS-D mudam e o periodo fixo dez/2025 a nov/2026 fica velho. Resposta: Sinal precoce: comunicado novo da Receita; mitigacao: parametros com fonte, data e validade; dono: mantenedor.
3. Causa: CSV com mes repetido ou fora do periodo entra e distorce o fator R. Resposta: Mitigacao: tetos e validacao que nomeiam o erro por linha; dono: mantenedor.
4. Causa: Fator R perto de 28% e lido como garantia de anexo. Resposta: Decisao: mostrar regra e fronteira, nunca promessa; dono: mantenedor.
5. Causa: Dado local e perdido e a conferencia de 12 meses precisa ser refeita na vespera. Resposta: Mitigacao: exportacao CSV e JSON e relatorio imprimivel; dono: mantenedor.
