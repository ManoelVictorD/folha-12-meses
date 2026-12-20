import { describe, expect, it } from 'vitest';
import {
  MESES, PRAZO_PGDAS, calcular, cenarios, checklistPadrao, diasParaVencimento,
  estadoExemplo, estadoVazio, exportarCsv, formatarBp, formatarReais,
  importarCsv, parametrosVencidos, parseReais, relatorioTexto, rotuloMes,
  situacaoMes,
} from '../core';
import { estadoSchema, importarJSON } from '../validate';

describe('período e exemplo', () => {
  it('12 meses de dez/2025 a nov/2026 na ordem', () => {
    expect(MESES).toHaveLength(12);
    expect(MESES[0]).toBe('2025-12');
    expect(MESES[11]).toBe('2026-11');
    expect(rotuloMes('2025-12')).toBe('dez/2025');
    expect(rotuloMes('2026-11')).toBe('nov/2026');
    expect(rotuloMes('2030-01')).toBe('2030-01');
  });
  it('exemplo fictício aponta mar/2026 e out/2026 divergentes', () => {
    const r = calcular(estadoExemplo());
    expect(r.mesesPreenchidos).toBe(12);
    expect(r.mesesSemDado).toBe(0);
    expect(r.mesesDivergentes.map((l) => l.mes)).toEqual(['2026-03', '2026-10']);
    expect(r.diferencaFolhaCentavos).toBe(-430_000);
    expect(r.diferencaReceitaCentavos).toBe(-300_000);
    expect(r.maiorDivergenciaCentavos).toBe(430_000);
  });
  it('estado vazio: 12 meses sem dado, fator R nulo', () => {
    const r = calcular(estadoVazio());
    expect(r.mesesPreenchidos).toBe(0);
    expect(r.mesesSemDado).toBe(12);
    expect(r.fatorRBp).toBeNull();
    expect(r.anexoIndicado).toBeNull();
    expect(r.folhaNecessariaFatorRCentavos).toBeNull();
    expect(r.maiorDivergenciaCentavos).toBe(0);
  });
});

describe('fator R com regra declarada', () => {
  it('exemplo fica acima de 28% e indica Anexo III', () => {
    const estado = estadoExemplo();
    const r = calcular(estado);
    expect(r.fatorRBp).toBeGreaterThanOrEqual(2_800);
    expect(r.anexoIndicado).toBe('III');
    expect(r.folhaNecessariaFatorRCentavos).toBe(0);
  });
  it('folha alta indica Anexo III e não pede folha adicional', () => {
    const estado = estadoVazio();
    estado.meses = estado.meses.map((m) => ({
      ...m, folhaApuradaCentavos: 400_000, folhaInformarCentavos: 400_000,
      receitaApuradaCentavos: 1_000_000, receitaInformarCentavos: 1_000_000,
      fonte: 'esocial' as const,
    }));
    const r = calcular(estado);
    expect(r.fatorRBp).toBe(4_000);
    expect(r.anexoIndicado).toBe('III');
    expect(r.folhaNecessariaFatorRCentavos).toBe(0);
  });
  it('não sujeito ao fator R não indica anexo', () => {
    const estado = estadoExemplo();
    estado.parametros.sujeitoFatorR = false;
    const r = calcular(estado);
    expect(r.anexoIndicado).toBeNull();
    expect(r.folhaNecessariaFatorRCentavos).toBeNull();
    expect(r.fatorRBp).not.toBeNull();
  });
  it('cenários comparam informar contra apurado', () => {
    const lista = cenarios(estadoExemplo());
    expect(lista.map((c) => c.nome)).toEqual(['Como vai informar', 'Apurado na folha']);
    expect(lista[0].folhaCentavos).toBeLessThan(lista[1].folhaCentavos);
    expect(lista[0].fatorRBp).not.toBeNull();
    const vazio = cenarios(estadoVazio());
    expect(vazio[0].fatorRBp).toBeNull();
  });
});

describe('situação do mês e tolerância', () => {
  const base = estadoExemplo().meses[0];
  it('sem dado quando tudo zero', () => {
    expect(situacaoMes({ ...base, folhaApuradaCentavos: 0, folhaInformarCentavos: 0,
      receitaApuradaCentavos: 0, receitaInformarCentavos: 0 }, 100)).toBe('sem-dado');
  });
  it('diferença dentro da tolerância confere; acima diverge', () => {
    const m = { ...base, folhaInformarCentavos: base.folhaApuradaCentavos + 100 };
    expect(situacaoMes(m, 100)).toBe('confere');
    expect(situacaoMes(m, 99)).toBe('divergente');
    const r = { ...base, receitaInformarCentavos: base.receitaApuradaCentavos - 101 };
    expect(situacaoMes(r, 100)).toBe('divergente');
  });
});

describe('prazo e frescor', () => {
  it('vencimento 20/12/2026 com contagem de dias', () => {
    expect(PRAZO_PGDAS).toBe('2026-12-20');
    expect(diasParaVencimento('2026-12-20')).toBe(0);
    expect(diasParaVencimento('2026-12-13')).toBe(7);
    expect(diasParaVencimento('2026-12-21')).toBe(-1);
  });
  it('parâmetros vencem depois da validade', () => {
    const p = estadoExemplo().parametros;
    expect(parametrosVencidos(p, '2027-01-31')).toBe(false);
    expect(parametrosVencidos(p, '2027-02-01')).toBe(true);
  });
  it('checklist do envio tem 8 itens abertos', () => {
    const lista = checklistPadrao();
    expect(lista).toHaveLength(8);
    expect(lista.every((i) => !i.feito)).toBe(true);
    expect(lista[4].descricao).toContain('20/12/2026');
  });
});

describe('CSV defensivo', () => {
  it('exporta e reimporta os 12 meses sem erro', () => {
    const estado = estadoExemplo();
    const { meses, erros } = importarCsv(exportarCsv(estado));
    expect(erros).toEqual([]);
    expect(meses).toEqual(estado.meses);
  });
  it('mês fora do período, repetido, fonte e valor inválidos viram erro nomeado', () => {
    const csv = [
      'mes;folha_apurada;folha_informar;receita_apurada;receita_informar;fonte',
      '2026-12;1,00;1,00;2,00;2,00;esocial',
      '2026-01;1,00;1,00;2,00;2,00;esocial',
      '2026-01;1,00;1,00;2,00;2,00;folha',
      '2026-02;abc;1,00;2,00;2,00;esocial',
      '2026-03;1,00;1,00;2,00;2,00;desconhecida',
      'linha-curta',
    ].join('\n');
    const { meses, erros } = importarCsv(csv);
    expect(erros).toHaveLength(5);
    expect(meses).toHaveLength(12);
    expect(meses[1].fonte).toBe('esocial');
    expect(meses[0].fonte).toBe('pendente');
  });
  it('CSV gigante é recusado pelo teto de tamanho', () => {
    const { meses, erros } = importarCsv('x'.repeat(200_001));
    expect(meses).toEqual([]);
    expect(erros[0]).toContain('limite');
  });
  it('texto vazio devolve 12 meses pendentes sem erro', () => {
    const { meses, erros } = importarCsv('');
    expect(erros).toEqual([]);
    expect(meses.every((m) => m.fonte === 'pendente')).toBe(true);
  });
});

describe('dinheiro e relatório', () => {
  it('parseReais aceita pt-BR e recusa lixo e teto', () => {
    expect(parseReais('1.234,56')).toBe(123_456);
    expect(parseReais('R$ 10,00')).toBe(1_000);
    expect(parseReais('10')).toBe(1_000);
    expect(parseReais('-5,00')).toBeNull();
    expect(parseReais('abc')).toBeNull();
    expect(parseReais('999999999999,99')).toBeNull();
  });
  it('formatação pt-BR com sinal', () => {
    expect(formatarReais(123_456)).toBe('R$ 1.234,56');
    expect(formatarReais(-430_000)).toBe('−R$ 4.300,00');
    expect(formatarReais(0)).toBe('R$ 0,00');
    expect(formatarBp(2_800)).toBe('28,00%');
  });
  it('relatório nomeia divergentes, fonte e regra', () => {
    const estado = estadoExemplo();
    const texto = relatorioTexto(estado, calcular(estado));
    expect(texto).toContain('mar/2026');
    expect(texto).toContain('Receita Federal, comunicado de 16/12/2026');
    expect(texto).toContain('Anexo III');
    expect(texto).toContain('Nada foi transmitido');
    expect(texto).not.toContain('—');
  });
  it('relatório vazio e sem divergência', () => {
    const vazio = estadoVazio();
    expect(relatorioTexto(vazio, calcular(vazio))).toContain('não calculável');
    const ok = estadoExemplo();
    ok.meses = ok.meses.map((m) => ({ ...m,
      folhaInformarCentavos: m.folhaApuradaCentavos,
      receitaInformarCentavos: m.receitaApuradaCentavos }));
    ok.parametros.sujeitoFatorR = false;
    const texto = relatorioTexto(ok, calcular(ok));
    expect(texto).toContain('nenhum mês divergente');
    expect(texto).toContain('não marcada como sujeita');
  });
});

describe('validação Zod', () => {
  it('aceita exemplo e vazio, recusa mês fora de ordem e negativo', () => {
    expect(estadoSchema.safeParse(estadoExemplo()).success).toBe(true);
    expect(estadoSchema.safeParse(estadoVazio()).success).toBe(true);
    const trocado = estadoExemplo();
    [trocado.meses[0], trocado.meses[1]] = [trocado.meses[1], trocado.meses[0]];
    expect(estadoSchema.safeParse(trocado).success).toBe(false);
    const negativo = estadoExemplo();
    negativo.meses[0].folhaApuradaCentavos = -1;
    expect(estadoSchema.safeParse(negativo).success).toBe(false);
  });
  it('importarJSON defensivo', () => {
    expect(importarJSON(JSON.stringify(estadoExemplo()))?.empresa).toContain('fictícia');
    expect(importarJSON('não é json')).toBeNull();
    expect(importarJSON('x'.repeat(5_000_001))).toBeNull();
    expect(importarJSON('{}')).toBeNull();
  });
});
