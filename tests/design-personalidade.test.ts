import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): caderno de ponto pautado,
// fundo #f6ecec, vinho #6d1f2c, caneta #2456a6, margem #b3261e,
// pauta do caderno; nunca Armadaine, nunca o modelo.
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: caderno de ponto pautado', () => {
  it('tokens vinho, caneta, margem e fundo presentes', () => {
    expect(css).toContain('--fundo: #f6ecec');
    expect(css).toContain('--vinho: #6d1f2c');
    expect(css).toContain('--caneta: #2456a6');
    expect(css).toContain('--margem: #b3261e');
    expect(css).toContain('repeating-linear-gradient');
    expect(css).toContain('.mes-folha');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#1f4d3a');
    expect(baixo).not.toContain('#c98a12');
    expect(baixo).not.toContain('#eef0e6');
  });
});
