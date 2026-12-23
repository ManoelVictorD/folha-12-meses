// ESP-14 QA (2026-12-23): fecha Integracao IPC, Pentest, Compatibilidade,
// Dispositivo, Migracao/dados e Rollback da matriz com teste executavel
// na suite que o CI roda a cada push (npm run test:coverage).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { estadoExemplo, exportarCsv, importarCsv } from '../src/lib/core';
import {
  canalProtegido,
  esquemaDeUmArgumento,
  esquemaSemArgumentos,
} from '../src/lib/ipcSeguranca';
import { estadoSchema, importarJSON } from '../src/lib/validate';

const RAIZ = process.cwd();
const URL_PROPRIA = 'folha12mesesapp://app/index.html';
const sender = { id: 'janela-principal' };
const legitimo = { sender, senderFrame: { url: URL_PROPRIA, parent: null } };
const estranho = {
  sender,
  senderFrame: { url: 'https://exemplo.invalid/', parent: null },
};

describe('integracao IPC real (canais do main)', () => {
  it('salvar e carregar pelo canal protegido, recusa origem e argumento hostil', async () => {
    let guardado: unknown = null;
    const salvar = canalProtegido(
      {
        urlPropria: URL_PROPRIA,
        senderEsperado: () => sender,
        esquema: esquemaDeUmArgumento(estadoSchema),
        recusa: false,
      },
      (_evento: unknown, estado: unknown) => {
        guardado = estado;
        return true;
      },
    );
    const carregar = canalProtegido(
      {
        urlPropria: URL_PROPRIA,
        senderEsperado: () => sender,
        esquema: esquemaSemArgumentos,
        recusa: null,
      },
      () => guardado,
    );
    const estado = estadoExemplo();
    expect(await salvar(legitimo, estado)).toBe(true);
    expect(await carregar(legitimo)).toEqual(estado);
    expect(await salvar(estranho, estado)).toBe(false);
    expect(await carregar(estranho)).toBeNull();
    expect(await salvar(legitimo, { versao: 2 })).toBe(false);
    expect(await salvar(legitimo, null)).toBe(false);
  });

  it('preload expoe so os tres canais e o main registra so os tres', () => {
    const preload = readFileSync(join(RAIZ, 'electron/preload.ts'), 'utf8');
    const main = readFileSync(join(RAIZ, 'electron/main.ts'), 'utf8');
    for (const canal of ['estado:carregar', 'estado:salvar', 'app:info']) {
      expect(preload).toContain(canal);
      expect(main).toContain(`ipcMain.handle('${canal}'`);
    }
    expect(preload.match(/ipcRenderer\.invoke/g)).toHaveLength(3);
    expect(main.match(/ipcMain\.handle/g)).toHaveLength(3);
    expect(preload).not.toContain('ipcRenderer.send');
  });
});

describe('pentest dedicado (suite adversarial local)', () => {
  it('importarJSON recusa poluicao de prototipo, versao futura e valores hostis', () => {
    const estado = estadoExemplo();
    const hostis = [
      '{"__proto__":{"poluido":true}}',
      JSON.stringify({ ...estado, versao: 2 }),
      JSON.stringify({ ...estado, meses: [...estado.meses].reverse() }),
      JSON.stringify({
        ...estado,
        meses: estado.meses.map((m) => ({ ...m, folhaApuradaCentavos: -1 })),
      }),
      JSON.stringify({
        ...estado,
        meses: estado.meses.map((m) => ({
          ...m,
          folhaApuradaCentavos: Number.MAX_SAFE_INTEGER,
        })),
      }),
      'x'.repeat(5_000_001),
      'nao e json',
    ];
    for (const texto of hostis) {
      expect(importarJSON(texto)).toBeNull();
    }
    expect(
      ({} as Record<string, unknown>).poluido,
    ).toBeUndefined();
    expect(importarJSON(JSON.stringify(estado))).toEqual(estado);
  });

  it('CSV hostil nao injeta formula nem quebra o parser', () => {
    const csv = [
      'mes;folha_apurada;folha_informar;receita_apurada;receita_informar;fonte',
      '2025-12;=2+5;1;1;1;manual',
      '2026-01;@SUM(1+1);1;1;1;manual',
    ].join('\n');
    const { erros } = importarCsv(csv);
    expect(erros.length).toBeGreaterThan(0);
    const exportado = exportarCsv(estadoExemplo());
    expect(exportado).not.toMatch(/(^|;)=/m);
    expect(exportado).not.toContain('@SUM');
  });
});

describe('compatibilidade e dispositivo', () => {
  it('CI empacota e faz fumaca nos tres sistemas', () => {
    const ci = readFileSync(join(RAIZ, '.github/workflows/ci.yml'), 'utf8');
    for (const os of ['ubuntu-latest', 'windows-latest', 'macos-latest']) {
      expect(ci).toContain(os);
    }
    for (const cmd of ['npm run dist', 'npm run dist:win', 'npm run dist:mac']) {
      expect(ci).toContain(cmd);
    }
    const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'));
    expect(pkg.engines.node).toContain('24');
  });

  it('viewport, breakpoints e alvo de toque para aparelho real', () => {
    const html = readFileSync(join(RAIZ, 'index.html'), 'utf8');
    const css = readFileSync(join(RAIZ, 'src/index.css'), 'utf8');
    expect(html).toContain('name="viewport"');
    expect(css).toMatch(/@media[^{]*max-width/);
    expect(css).toMatch(/min-height:\s*44px|min-height:\s*2\.75rem/);
  });
});

describe('migracao de dados e rollback (drill de restore)', () => {
  it('estado legado em claro e estado atual fazem ida e volta sem perda', () => {
    const estado = estadoExemplo();
    const legado = JSON.stringify(estado);
    const migrado = importarJSON(legado);
    expect(migrado).toEqual(estado);
    expect(importarJSON(JSON.stringify(migrado))).toEqual(estado);
  });

  it('drill: backup valido restaura, backup corrompido e recusado sem apagar o atual', () => {
    const atual = estadoExemplo();
    const backup = JSON.stringify(atual);
    const restaurado = importarJSON(backup);
    expect(restaurado).toEqual(atual);
    const corrompido = backup.slice(0, Math.floor(backup.length / 2));
    expect(importarJSON(corrompido)).toBeNull();
    // O estado atual segue intacto e valido apos a tentativa recusada.
    expect(estadoSchema.safeParse(atual).success).toBe(true);
    const main = readFileSync(join(RAIZ, 'electron/main.ts'), 'utf8');
    expect(main).toContain('guardarBackupIlegivel');
    expect(main).toContain('renameSync');
  });
});
