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

## Árvore de oportunidade e solução (OST) e North Star (ESP-01, 2026-12-24)

North Star (definição registrada, sem telemetria afirmada; nenhuma coleta nova é prometida nem medida aqui): conferências dos 12 meses do PGDAS-D concluídas com checklist de envio completo e nenhum mês divergente sem nome.

Oportunidades (dor real, antes de solução):
1. O PGDAS-D de novembro de 2026 pede a folha de salários dos 12 meses anteriores e a divergência contra o eSocial aparece só no envio, na véspera do prazo de 20/12/2026.
2. Quem ingressa no Simples em 2027 complementa receita e folha de dez/2025 a nov/2026 até a mesma data e mistura os dois fluxos.
3. O fator R calculado com folha errada joga a empresa no anexo errado, entre Anexo III e Anexo V na fronteira de 28%.
4. Mês sem dado ou com fonte pendente passa despercebido numa planilha de 12 linhas por 4 colunas.

Soluções comparadas para essas oportunidades:
- Desktop local com os 12 meses linha a linha, veredito com mês divergente nomeado, fator R com regra declarada, cenários e checklist de envio com responsável: adotada. Motivo: confere antes do envio, com dado só no aparelho e ressalva do contador.
- Transmissão direta ao PGDAS-D com certificado: descartada. Motivo: responsabilidade e credencial de transmissão estão fora do produto de conferência.
- Planilha modelo com fórmulas de fator R: descartada. Motivo: sem validação de importação nem nomeação de divergência, repete o erro original.
- Conferência automática puxando eSocial por integração: adiada. Motivo: depende de acesso e credencial do cliente; CSV defensivo cobre sem acoplar.

Teste de suposição: Hipótese: se pelo menos 8 em cada 10 usuários de teste importarem o CSV exemplo e apontarem o mês divergente e o anexo indicado pelo fator R, a tela está legível; abaixo disso, destacar veredito antes de nova função. Limiar é hipótese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificação como hipótese de produto, sem amostra de usuários e sem nenhum coeficiente inventado (nada de satisfação ou insatisfação numérica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lançamento; item Indiferente ou Reversa só entra com justificativa registrada na tabela, nunca por inércia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Mês divergente nomeado, com maior diferença e totais de folha e receita | Obrigatória | Divergência sem nome não se corrige. |
| Fator R com regra declarada e fronteira de 28% explicada | Obrigatória | Anexo errado muda o imposto do ano inteiro. |
| Dado só no aparelho, sem transmissão | Obrigatória | Folha e receita de cliente não vão para servidor alheio. |
| Importação CSV defensiva com tetos e validação por mês | Obrigatória | Arquivo errado não pode virar conferência certa. |
| Fonte do mês declarada (eSocial, fechamento, manual ou pendente) | Unidimensional | Quanto mais procedência, mais confiável a conferência. |
| Checklist de envio com responsável, incluindo recibo e DAS agendado | Unidimensional | Organiza o pós-envio conforme o tamanho da carteira. |
| Cenários como vai informar contra apurado na folha | Atrativa | Ver os dois lados antes de enviar surpreende quem só via o formulário. |
| Folha adicional para atingir o mínimo do fator R calculada | Atrativa | Transforma diagnóstico em número acionável com ressalva do contador. |
| Gráfico decorativo dos 12 meses sem veredito | Indiferente | Não muda o envio; só com justificativa de leitura registrada. |
| Sugestão automática de ajustar folha para cruzar os 28% | Reversa | Contador rejeita, com razão, ferramenta que empurra número; conferência não é maquiagem, fora sem justificativa. |

## CD3: custo de atraso dividido pela duração (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; não é receita medida nem promessa). Duração é o tempo até resultado utilizável, em semanas. Razão é custo dividido pela duração. Fila ordenada da maior razão para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duração até resultado utilizável (semanas) | Razão CD3 |
|---|---|---|---|---|
| 1 | Atualizar período e parâmetros para o ciclo seguinte do PGDAS-D com fonte nova | 90 | 1 | 90,0 |
| 2 | Aviso de parâmetro vencido com validade declarada na tela | 60 | 1 | 60,0 |
| 3 | Relatório imprimível com procedência por mês para arquivo do contador | 40 | 2 | 20,0 |
| 4 | Conferência de vários clientes em lote com veredito por empresa | 50 | 4 | 12,5 |
| 5 | Importação de mais layouts de CSV de sistemas de folha | 30 | 3 | 10,0 |

## Pré-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que não fazer. Causas plausíveis e específicas, cada uma convertida em mitigação, sinal precoce ou decisão com dono:

1. Causa: Usuário informa o número apurado errado achando que a ferramenta validou a folha na origem. Resposta: Mitigação: fonte do mês declarada e ressalva do contador no veredito; dono: mantenedor.
2. Causa: Prazo e regra do PGDAS-D mudam e o período fixo dez/2025 a nov/2026 fica velho. Resposta: Sinal precoce: comunicado novo da Receita; mitigação: parâmetros com fonte, data e validade; dono: mantenedor.
3. Causa: CSV com mês repetido ou fora do período entra e distorce o fator R. Resposta: Mitigação: tetos e validação que nomeiam o erro por linha; dono: mantenedor.
4. Causa: Fator R perto de 28% e lido como garantia de anexo. Resposta: Decisão: mostrar regra e fronteira, nunca promessa; dono: mantenedor.
5. Causa: Dado local é perdido e a conferência de 12 meses precisa ser refeita na véspera. Resposta: Mitigação: exportação CSV e JSON e relatório imprimível; dono: mantenedor.
