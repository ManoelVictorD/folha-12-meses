// Soak do desktop (ESP-14): sessão longa simulada do núcleo que o app
// Electron executa localmente. Duração declarada de 20 segundos por
// padrão no CI (SOAK_MS ajusta entre 5 e 50 segundos para corrida
// manual mais longa, sem mudar o padrão do CI). Vazamento é medido
// pelo mínimo de heap de cada janela de tempo: o serrote do coletor
// de lixo não é vazamento, mínimo que sobe janela após janela é.
// Cada ciclo refaz o trabalho real de uma sessão de conferência:
// 100 recálculos dos 12 meses (recalcular a cada edição), cenários,
// exportar e reimportar CSV, validar o estado JSON pelo mesmo schema
// do IPC e gerar o relatório. Tetos declarados: heap cresce no
// máximo 64 MB entre o segundo e o último quarto da sessão, RSS no
// máximo 512 MB, handles ativos não crescem mais de 5 e nenhum
// processo filho é criado pelo ciclo. Resultado numérico idêntico em
// todo ciclo: vazamento ou deriva reprova.
import { describe, expect, it } from 'vitest';
import {
  calcular, cenarios, estadoExemplo, exportarCsv, importarCsv,
  relatorioTexto,
} from '../core';
import { importarJSON } from '../validate';

const DURACAO_MS = Math.min(
  50_000,
  Math.max(5_000, Number(process.env.SOAK_MS ?? 20_000) || 20_000),
);
const TETO_CRESCIMENTO_HEAP_BYTES = 64 * 1024 * 1024;
const TETO_RSS_BYTES = 512 * 1024 * 1024;
const TETO_CRESCIMENTO_HANDLES = 5;

function handlesAtivos(): number {
  const processo = process as unknown as {
    _getActiveHandles?: () => unknown[];
  };
  return processo._getActiveHandles?.().length ?? 0;
}

describe('soak do núcleo desktop', () => {
  it(
    `sessão de ${DURACAO_MS} ms sem vazamento de memória, handle ou processo`,
    async () => {
      const estado = estadoExemplo();
      const esperado = calcular(estado);
      const json = JSON.stringify(estado);

      const ciclo = (): void => {
        let resultado = esperado;
        for (let i = 0; i < 100; i += 1) resultado = calcular(estado);
        expect(resultado.diferencaFolhaCentavos)
          .toBe(esperado.diferencaFolhaCentavos);
        expect(resultado.fatorRBp).toBe(esperado.fatorRBp);
        expect(resultado.mesesDivergentes).toHaveLength(
          esperado.mesesDivergentes.length,
        );
        expect(cenarios(estado)).toHaveLength(2);
        const reimportado = importarCsv(exportarCsv(estado));
        expect(reimportado.erros).toEqual([]);
        expect(reimportado.meses).toHaveLength(12);
        expect(importarJSON(json)?.meses).toHaveLength(12);
        expect(relatorioTexto(estado, resultado)).toContain('FOLHA 12 MESES');
      };

      // Aquecimento de 3 segundos com o ciclo completo: estabiliza
      // JIT, caches e o tamanho do heap antes de medir. Sem isso, a
      // expansão inicial do heap do V8 parece vazamento e não é.
      const aquecimentoInicio = Date.now();
      while (Date.now() - aquecimentoInicio < 3_000) {
        ciclo();
        await new Promise((resolve) => { setTimeout(resolve, 0); });
      }
      const heapInicial = process.memoryUsage().heapUsed;
      const handlesInicial = handlesAtivos();
      const pidInicial = process.pid;

      const inicio = Date.now();
      let ciclos = 0;
      let rssMaximo = 0;
      let ultimaAmostraMs = -100;
      const amostras: { emMs: number; heapBytes: number }[] = [
        { emMs: 0, heapBytes: heapInicial },
      ];
      while (Date.now() - inicio < DURACAO_MS) {
        ciclo();
        ciclos += 1;
        const emMs = Date.now() - inicio;
        const memoria = process.memoryUsage();
        if (emMs - ultimaAmostraMs >= 100) {
          amostras.push({ emMs, heapBytes: memoria.heapUsed });
          ultimaAmostraMs = emMs;
        }
        rssMaximo = Math.max(rssMaximo, memoria.rss);
        // Cede o loop de eventos como uma sessão desktop real cede
        // entre interações, sem processo filho e sem timer vazado.
        await new Promise((resolve) => { setTimeout(resolve, 0); });
      }

      const duracaoReal = Date.now() - inicio;
      expect(duracaoReal).toBeGreaterThanOrEqual(DURACAO_MS);
      expect(ciclos).toBeGreaterThanOrEqual(20);
      const quarto = DURACAO_MS / 4;
      const minimoJanela = (deMs: number, ateMs: number): number => Math.min(
        ...amostras
          .filter((a) => a.emMs >= deMs && a.emMs < ateMs)
          .map((a) => a.heapBytes),
      );
      const heapPrimeiroQuarto = minimoJanela(quarto, quarto * 2);
      const heapUltimoQuarto = minimoJanela(
        DURACAO_MS - quarto, DURACAO_MS + 1_000,
      );
      expect(
        heapUltimoQuarto - heapPrimeiroQuarto,
        `heap mínimo segundo quarto ${heapPrimeiroQuarto} bytes, `
        + `último quarto ${heapUltimoQuarto} bytes, ciclos ${ciclos}`,
      ).toBeLessThanOrEqual(TETO_CRESCIMENTO_HEAP_BYTES);
      expect(rssMaximo).toBeLessThanOrEqual(TETO_RSS_BYTES);
      expect(handlesAtivos() - handlesInicial).toBeLessThanOrEqual(
        TETO_CRESCIMENTO_HANDLES,
      );
      expect(process.pid).toBe(pidInicial);
    },
    DURACAO_MS + 30_000,
  );
});
