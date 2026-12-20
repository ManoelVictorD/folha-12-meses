# Dicionário de dados

| Campo | Tipo | Regra |
|---|---|---|
| `empresa` | texto até 120 | nome livre, fica local |
| `meses[].mes` | enum ordenado | dez/2025 a nov/2026, 12 meses na ordem |
| `meses[].folhaApuradaCentavos` | inteiro de centavos | folha do eSocial ou fechamento |
| `meses[].folhaInformarCentavos` | inteiro de centavos | folha a informar ou complementar |
| `meses[].receitaApuradaCentavos` | inteiro de centavos | receita bruta apurada |
| `meses[].receitaInformarCentavos` | inteiro de centavos | receita a informar ou complementar |
| `meses[].fonte` | enum | esocial, folha, manual, pendente |
| `parametros.toleranciaCentavos` | inteiro de centavos | divergência acima disto é apontada |
| `parametros.fatorRMinimoBp` | bp inteiro | padrão 2800 (28,00%) |
| `parametros.sujeitoFatorR` | booleano | atividade sujeita ao fator R |
| `parametros.fonte/atualizadoEm/validade` | texto e datas ISO | frescor obrigatório |
| `checklist[]` | descrição, responsável, feito | checklist do envio |

Dinheiro sempre em centavos inteiros e percentual em pontos-base.
