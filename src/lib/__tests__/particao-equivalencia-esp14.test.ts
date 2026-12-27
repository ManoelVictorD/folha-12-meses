import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { situacaoMes, type MesFolha } from '../core';
import { FreioAtualizacaoPgdas } from '../freioAtualizacaoPgdas';

// ESP-14 (A183, ISTQB 4.2.1): partição de equivalência sobre
// situacaoMes, o veredito de cada mes do PGDAS-D. Modelo: seis
// particoes sem sobreposição sobre (valores, tolerância), incluindo
// a inválida de tolerância negativa. Cobertura: 6 de 6 particoes.
const mes = (p: Partial<MesFolha>): MesFolha => ({
  mes: '2026-01', folhaApuradaCentavos: 100000, folhaInformarCentavos: 100000,
  receitaApuradaCentavos: 500000, receitaInformarCentavos: 500000,
  fonte: 'folha', ...p,
} as MesFolha);

describe('partição de equivalência: situação do mes', () => {
  it('sem dado: os quatro valores zerados', () => {
    expect(situacaoMes(mes({ folhaApuradaCentavos: 0, folhaInformarCentavos: 0,
      receitaApuradaCentavos: 0, receitaInformarCentavos: 0 }), 100)).toBe('sem-dado');
  });
  it('confere: diferença dentro da tolerância', () => {
    expect(situacaoMes(mes({ folhaInformarCentavos: 100050 }), 100)).toBe('confere');
  });
  it('confere na fronteira: diferença igual a tolerância', () => {
    expect(situacaoMes(mes({ receitaInformarCentavos: 500100 }), 100)).toBe('confere');
  });
  it('divergente pela folha acima da tolerância', () => {
    expect(situacaoMes(mes({ folhaInformarCentavos: 100101 }), 100)).toBe('divergente');
  });
  it('divergente pela receita abaixo do apurado', () => {
    expect(situacaoMes(mes({ receitaInformarCentavos: 499000 }), 100)).toBe('divergente');
  });
  it('inválida: tolerância negativa não esconde divergencia de 1 centavo', () => {
    expect(situacaoMes(mes({ folhaInformarCentavos: 100001 }), -5)).toBe('divergente');
  });
});

// ESP-10 (A183): recusa local antes da rede sob recusa total.
describe('freio da checagem de atualização', () => {
  it('aceitando, nunca recusa; recusando tudo, recusa local', () => {
    const ok = new FreioAtualizacaoPgdas(0);
    for (let i = 0; i < 4; i += 1) { expect(ok.podeChamar(i, 0)).toBe(true); ok.registrarAceito(i); }
    expect(ok.probabilidadeRecusa(10)).toBe(0);
    const mau = new FreioAtualizacaoPgdas(0);
    for (let i = 0; i < 20; i += 1) mau.podeChamar(i * 1000, 0.999);
    expect(mau.podeChamar(21000, 0)).toBe(false);
  });
});

// ESP-08 (A183): fuse RunAsNode desativado no empacotamento, para o
// binário entregue ignorar ELECTRON_RUN_AS_NODE. A prova no binário
// e scripts/verificar-fuses.mjs no CI; esta trava guarda a config.
describe('fuse RunAsNode desativado', () => {
  it('package.json declara runAsNode falso e o verificador espera 0', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
    expect(pkg.build.electronFuses.runAsNode).toBe(false);
    const verificador = readFileSync('scripts/verificar-fuses.mjs', 'utf-8');
    expect(verificador).toContain("0: '0'");
    expect(verificador).toContain('runAsNode');
  });
});

describe('freio completo: aceitos, contadores e memória entre aberturas', () => {
  it('aceitando nunca recusa e os contadores contam os dois lados', () => {
    const freio = new FreioAtualizacaoPgdas(1000);
    for (let i = 0; i < 4; i += 1) {
      expect(freio.podeChamar(1000 + i, 0)).toBe(true);
      freio.registrarAceito(1000 + i);
    }
    expect(freio.probabilidadeRecusa(2000)).toBe(0);
    expect(freio.contadores()).toEqual({ inicioJanelaMs: 1000, tentados: 4, aceitos: 4 });
  });
  it('contadores salvos dentro da janela são restaurados', () => {
    const salvo = { inicioJanelaMs: 0, tentados: 20, aceitos: 0 };
    const freio = new FreioAtualizacaoPgdas(5000, salvo);
    expect(freio.podeChamar(6000, 0)).toBe(false);
    const vencido = new FreioAtualizacaoPgdas(21600000 + 1, salvo);
    expect(vencido.podeChamar(21600000 + 2, 0)).toBe(true);
    expect(vencido.contadores().tentados).toBe(1);
  });
});
