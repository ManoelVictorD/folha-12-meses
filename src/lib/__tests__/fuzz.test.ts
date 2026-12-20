import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  MESES, calcular, estadoExemplo, exportarCsv, importarCsv, parseReais,
  type FonteMes, type MesFolha,
} from '../core';

const mesArb = (indice: number) => fc.record({
  mes: fc.constant(MESES[indice]),
  folhaApuradaCentavos: fc.integer({ min: 0, max: 50_000_000 }),
  folhaInformarCentavos: fc.integer({ min: 0, max: 50_000_000 }),
  receitaApuradaCentavos: fc.integer({ min: 0, max: 200_000_000 }),
  receitaInformarCentavos: fc.integer({ min: 0, max: 200_000_000 }),
  fonte: fc.constantFrom<FonteMes>('esocial', 'folha', 'manual', 'pendente'),
}) as fc.Arbitrary<MesFolha>;

const mesesArb = fc.tuple(...MESES.map((_, i) => mesArb(i)));

describe('fuzz e propriedades', () => {
  it('totais são inteiros e coerentes com as diferenças', () => {
    fc.assert(fc.property(mesesArb, (meses) => {
      const r = calcular({ ...estadoExemplo(), meses: [...meses] });
      expect(Number.isInteger(r.diferencaFolhaCentavos)).toBe(true);
      expect(r.diferencaFolhaCentavos)
        .toBe(r.folhaInformarCentavos - r.folhaApuradaCentavos);
      expect(r.diferencaReceitaCentavos)
        .toBe(r.receitaInformarCentavos - r.receitaApuradaCentavos);
      expect(r.mesesPreenchidos + r.mesesSemDado).toBe(12);
      if (r.fatorRBp !== null) expect(r.fatorRBp).toBeGreaterThanOrEqual(0);
    }), { numRuns: 200 });
  });
  it('tolerância maior nunca cria divergente novo (metamórfico)', () => {
    fc.assert(fc.property(
      mesesArb, fc.integer({ min: 0, max: 1_000_000 }),
      (meses, tolerancia) => {
        const base = estadoExemplo();
        const menor = calcular({ ...base, meses: [...meses],
          parametros: { ...base.parametros, toleranciaCentavos: tolerancia } });
        const maior = calcular({ ...base, meses: [...meses],
          parametros: { ...base.parametros, toleranciaCentavos: tolerancia + 100_000 } });
        expect(maior.mesesDivergentes.length)
          .toBeLessThanOrEqual(menor.mesesDivergentes.length);
      }), { numRuns: 200 });
  });
  it('mais folha apurada nunca reduz o fator R (metamórfico)', () => {
    fc.assert(fc.property(mesesArb, (meses) => {
      const base = { ...estadoExemplo(), meses: [...meses] };
      const antes = calcular(base).fatorRBp ?? 0;
      const depois = calcular({ ...base,
        meses: base.meses.map((m) => ({ ...m,
          folhaApuradaCentavos: m.folhaApuradaCentavos + 10_000 })) }).fatorRBp ?? 0;
      expect(depois).toBeGreaterThanOrEqual(antes);
    }), { numRuns: 200 });
  });
  it('CSV exportado reimporta igual', () => {
    fc.assert(fc.property(mesesArb, (meses) => {
      const estado = { ...estadoExemplo(), meses: [...meses] };
      const { meses: volta, erros } = importarCsv(exportarCsv(estado));
      expect(erros).toEqual([]);
      expect(volta).toEqual(estado.meses);
    }), { numRuns: 100 });
  });
  it('parseReais nunca devolve negativo nem fracionário', () => {
    fc.assert(fc.property(fc.string({ maxLength: 30 }), (texto) => {
      const v = parseReais(texto);
      if (v !== null) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(Number.isInteger(v)).toBe(true);
      }
    }), { numRuns: 500 });
  });
  it('importarCsv nunca lança com texto arbitrário', () => {
    fc.assert(fc.property(fc.string({ maxLength: 500 }), (texto) => {
      const { meses, erros } = importarCsv(texto);
      expect(Array.isArray(meses)).toBe(true);
      expect(Array.isArray(erros)).toBe(true);
    }), { numRuns: 200 });
  });
});
