// Folha 12 Meses: núcleo de cálculo puro (sem DOM, sem rede).
// O PGDAS-D de novembro/2026 vence em 20/12/2026 pedindo a folha de
// salários dos 12 meses anteriores; quem ingressa no Simples em 2027
// complementa receita bruta e folha de dez/2025 a nov/2026 também até
// 20/12/2026 (Receita Federal, comunicado de 16/12/2026).
// Tudo em centavos inteiros e pontos-base (bp): nenhum float de dinheiro.
// Conferência educativa: não substitui o contador nem o PGDAS-D.

export const LIMITES = {
  empresa: 120, campo: 200, valorCentavos: 9_000_000_000_00,
  meses: 12, checklist: 40, csvLinhas: 24, bp: 10_000, csvBytes: 200_000,
} as const;

export const MESES = [
  '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05',
  '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11',
] as const;
export type MesId = (typeof MESES)[number];
const ROTULOS: Record<string, string> = {
  '2025-12': 'dez/2025', '2026-01': 'jan/2026', '2026-02': 'fev/2026',
  '2026-03': 'mar/2026', '2026-04': 'abr/2026', '2026-05': 'mai/2026',
  '2026-06': 'jun/2026', '2026-07': 'jul/2026', '2026-08': 'ago/2026',
  '2026-09': 'set/2026', '2026-10': 'out/2026', '2026-11': 'nov/2026',
};
export function rotuloMes(mes: string): string {
  return ROTULOS[mes] ?? mes;
}

export type FonteMes = 'esocial' | 'folha' | 'manual' | 'pendente';
export interface MesFolha {
  mes: MesId;
  folhaApuradaCentavos: number;
  folhaInformarCentavos: number;
  receitaApuradaCentavos: number;
  receitaInformarCentavos: number;
  fonte: FonteMes;
}
export interface Parametros {
  toleranciaCentavos: number;
  fatorRMinimoBp: number;
  sujeitoFatorR: boolean;
  fonte: string; atualizadoEm: string; validade: string;
}
export interface ItemChecklist {
  id: string; descricao: string; responsavel: string; feito: boolean;
}
export interface Estado {
  versao: 1; empresa: string; meses: MesFolha[];
  parametros: Parametros; checklist: ItemChecklist[];
}

export type SituacaoMes = 'confere' | 'divergente' | 'sem-dado';
export interface LinhaMes {
  mes: MesId; rotulo: string;
  diferencaFolhaCentavos: number; diferencaReceitaCentavos: number;
  situacao: SituacaoMes;
}
export interface Resultado {
  mesesPreenchidos: number;
  folhaApuradaCentavos: number; folhaInformarCentavos: number;
  receitaApuradaCentavos: number; receitaInformarCentavos: number;
  diferencaFolhaCentavos: number; diferencaReceitaCentavos: number;
  mesesDivergentes: LinhaMes[]; mesesSemDado: number;
  maiorDivergenciaCentavos: number;
  fatorRBp: number | null;
  anexoIndicado: 'III' | 'V' | null;
  folhaNecessariaFatorRCentavos: number | null;
  linhas: LinhaMes[];
}

export function situacaoMes(m: MesFolha, toleranciaCentavos: number): SituacaoMes {
  const semDado = m.folhaApuradaCentavos === 0 && m.folhaInformarCentavos === 0
    && m.receitaApuradaCentavos === 0 && m.receitaInformarCentavos === 0;
  if (semDado) return 'sem-dado';
  const div = Math.abs(m.folhaInformarCentavos - m.folhaApuradaCentavos) > toleranciaCentavos
    || Math.abs(m.receitaInformarCentavos - m.receitaApuradaCentavos) > toleranciaCentavos;
  return div ? 'divergente' : 'confere';
}

export function calcular(estado: Estado): Resultado {
  const tol = estado.parametros.toleranciaCentavos;
  const linhas: LinhaMes[] = estado.meses.map((m) => ({
    mes: m.mes, rotulo: rotuloMes(m.mes),
    diferencaFolhaCentavos: m.folhaInformarCentavos - m.folhaApuradaCentavos,
    diferencaReceitaCentavos: m.receitaInformarCentavos - m.receitaApuradaCentavos,
    situacao: situacaoMes(m, tol),
  }));
  const soma = (f: (m: MesFolha) => number) => estado.meses.reduce((s, m) => s + f(m), 0);
  const folhaApurada = soma((m) => m.folhaApuradaCentavos);
  const folhaInformar = soma((m) => m.folhaInformarCentavos);
  const receitaApurada = soma((m) => m.receitaApuradaCentavos);
  const receitaInformar = soma((m) => m.receitaInformarCentavos);
  const divergentes = linhas.filter((l) => l.situacao === 'divergente');
  const fatorRBp = receitaApurada > 0
    ? Math.round((folhaApurada / receitaApurada) * 10_000) : null;
  const sujeito = estado.parametros.sujeitoFatorR;
  const anexoIndicado = sujeito && fatorRBp !== null
    ? (fatorRBp >= estado.parametros.fatorRMinimoBp ? 'III' : 'V') : null;
  const folhaNecessaria = sujeito && receitaApurada > 0
    ? Math.max(0, Math.ceil((receitaApurada * estado.parametros.fatorRMinimoBp) / 10_000)
      - folhaApurada)
    : null;
  return {
    mesesPreenchidos: linhas.filter((l) => l.situacao !== 'sem-dado').length,
    folhaApuradaCentavos: folhaApurada,
    folhaInformarCentavos: folhaInformar,
    receitaApuradaCentavos: receitaApurada,
    receitaInformarCentavos: receitaInformar,
    diferencaFolhaCentavos: folhaInformar - folhaApurada,
    diferencaReceitaCentavos: receitaInformar - receitaApurada,
    mesesDivergentes: divergentes,
    mesesSemDado: linhas.filter((l) => l.situacao === 'sem-dado').length,
    maiorDivergenciaCentavos: divergentes.reduce(
      (maior, l) => Math.max(maior, Math.abs(l.diferencaFolhaCentavos),
        Math.abs(l.diferencaReceitaCentavos)), 0),
    fatorRBp, anexoIndicado,
    folhaNecessariaFatorRCentavos: folhaNecessaria,
    linhas,
  };
}

export interface Cenario {
  nome: string; descricao: string;
  folhaCentavos: number; receitaCentavos: number; fatorRBp: number | null;
}
export function cenarios(estado: Estado): Cenario[] {
  const r = calcular(estado);
  const fator = (folha: number, receita: number) => (receita > 0
    ? Math.round((folha / receita) * 10_000) : null);
  return [
    { nome: 'Como vai informar', descricao: 'Valores digitados para o PGDAS-D, sem correção',
      folhaCentavos: r.folhaInformarCentavos, receitaCentavos: r.receitaInformarCentavos,
      fatorRBp: fator(r.folhaInformarCentavos, r.receitaInformarCentavos) },
    { nome: 'Apurado na folha', descricao: 'Folha e receita apuradas mês a mês (eSocial e fechamento)',
      folhaCentavos: r.folhaApuradaCentavos, receitaCentavos: r.receitaApuradaCentavos,
      fatorRBp: r.fatorRBp },
  ];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  return p.validade < hojeIso;
}
export const PRAZO_PGDAS = '2026-12-20';
export function diasParaVencimento(hojeIso: string): number {
  const ms = Date.parse(`${PRAZO_PGDAS}T00:00:00Z`) - Date.parse(`${hojeIso}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function checklistPadrao(): ItemChecklist[] {
  const itens = [
    'Folha de dez/2025 a nov/2026 conferida mês a mês com o eSocial e o fechamento da folha',
    'Receita bruta dos 12 meses conferida com notas, extratos e o livro caixa ou contabilidade',
    'Mês divergente explicado por escrito (13º salário, férias, pró-labore, rescisão ou erro de digitação)',
    'Fator R recalculado com a folha corrigida e anexo conferido com o contador',
    'Quem ingressa no Simples em 2027: receita e folha complementadas no PGDAS-D até 20/12/2026',
    'PGDAS-D de novembro/2026 transmitido e recibo guardado com data e responsável',
    'DAS gerado conferido e agendado, sem deixar o vencimento de 20/12/2026 para a véspera',
    'Relatório desta conferência impresso ou exportado e arquivado com a documentação do mês',
  ];
  return itens.map((descricao, i) => ({ id: `item-${i + 1}`, descricao, responsavel: '', feito: false }));
}

function mes(mesId: MesId, folha: number, folhaInf: number,
  receita: number, receitaInf: number, fonte: FonteMes): MesFolha {
  return { mes: mesId, folhaApuradaCentavos: folha, folhaInformarCentavos: folhaInf,
    receitaApuradaCentavos: receita, receitaInformarCentavos: receitaInf, fonte };
}

export function estadoExemplo(): Estado {
  return {
    versao: 1,
    empresa: 'Clínica exemplo (fictícia)',
    meses: [
      mes('2025-12', 1_840_000, 1_840_000, 6_200_000, 6_200_000, 'esocial'),
      mes('2026-01', 1_790_000, 1_790_000, 5_850_000, 5_850_000, 'esocial'),
      mes('2026-02', 1_815_000, 1_815_000, 5_990_000, 5_990_000, 'esocial'),
      mes('2026-03', 2_260_000, 1_830_000, 6_410_000, 6_410_000, 'esocial'),
      mes('2026-04', 1_860_000, 1_860_000, 6_300_000, 6_300_000, 'folha'),
      mes('2026-05', 1_875_000, 1_875_000, 6_520_000, 6_520_000, 'folha'),
      mes('2026-06', 1_890_000, 1_890_000, 6_610_000, 6_610_000, 'folha'),
      mes('2026-07', 2_110_000, 2_110_000, 6_480_000, 6_480_000, 'esocial'),
      mes('2026-08', 1_905_000, 1_905_000, 6_730_000, 6_730_000, 'esocial'),
      mes('2026-09', 1_920_000, 1_920_000, 6_880_000, 6_880_000, 'esocial'),
      mes('2026-10', 1_935_000, 1_935_000, 7_050_000, 6_750_000, 'esocial'),
      mes('2026-11', 1_950_000, 1_950_000, 7_190_000, 7_190_000, 'esocial'),
    ],
    parametros: {
      toleranciaCentavos: 100, fatorRMinimoBp: 2_800, sujeitoFatorR: true,
      fonte: 'PGDAS-D de novembro/2026 com folha dos 12 meses e complementação de quem ingressa no Simples em 2027 até 20/12/2026: Receita Federal, comunicado de 16/12/2026. Fator R de 28% separa Anexo III e Anexo V nas atividades sujeitas: confira a regra vigente com o contador',
      atualizadoEm: '2026-12-20', validade: '2027-01-31',
    },
    checklist: checklistPadrao(),
  };
}

export function estadoVazio(): Estado {
  const base = estadoExemplo();
  return { ...base, empresa: '',
    meses: MESES.map((m) => mes(m, 0, 0, 0, 0, 'pendente')),
    checklist: checklistPadrao() };
}

const FONTES: FonteMes[] = ['esocial', 'folha', 'manual', 'pendente'];

export function importarCsv(texto: string): { meses: MesFolha[]; erros: string[] } {
  const erros: string[] = [];
  if (texto.length > LIMITES.csvBytes) {
    return { meses: [], erros: ['CSV acima do limite de tamanho aceito.'] };
  }
  const porMes = new Map<string, MesFolha>();
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const [i, linha] of linhas.entries()) {
    if (i === 0 && /^mes\b/i.test(linha)) continue;
    if (porMes.size >= LIMITES.csvLinhas) { erros.push('Limite de linhas do CSV atingido.'); break; }
    const partes = linha.split(';').map((p) => p.trim());
    if (partes.length !== 6) {
      erros.push(`Linha ${i + 1}: formato esperado mes;folha_apurada;folha_informar;receita_apurada;receita_informar;fonte.`);
      continue;
    }
    const mesId = partes[0] as MesId;
    const valores = partes.slice(1, 5).map(parseReais);
    const fonte = partes[5].toLowerCase() as FonteMes;
    if (!(MESES as readonly string[]).includes(mesId)) {
      erros.push(`Linha ${i + 1}: mês fora do período dez/2025 a nov/2026.`);
      continue;
    }
    if (porMes.has(mesId)) {
      erros.push(`Linha ${i + 1}: mês ${rotuloMes(mesId)} repetido no CSV.`);
      continue;
    }
    if (valores.some((v) => v === null) || !FONTES.includes(fonte)) {
      erros.push(`Linha ${i + 1}: valor inválido ou fonte desconhecida (esocial, folha, manual, pendente).`);
      continue;
    }
    porMes.set(mesId, mes(mesId, valores[0] as number, valores[1] as number,
      valores[2] as number, valores[3] as number, fonte));
  }
  const meses = MESES.map((m) => porMes.get(m) ?? mes(m, 0, 0, 0, 0, 'pendente'));
  return { meses, erros };
}

export function exportarCsv(estado: Estado): string {
  const reais = (c: number) => (c / 100).toFixed(2).replace('.', ',');
  const linhas = ['mes;folha_apurada;folha_informar;receita_apurada;receita_informar;fonte'];
  for (const m of estado.meses) {
    linhas.push([m.mes, reais(m.folhaApuradaCentavos), reais(m.folhaInformarCentavos),
      reais(m.receitaApuradaCentavos), reais(m.receitaInformarCentavos), m.fonte].join(';'));
  }
  return linhas.join('\n');
}

export function parseReais(texto: string): number | null {
  const limpo = texto.replace(/^R\$\s?/, '').replace(/\./g, '').replace(',', '.').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const centavos = Math.round(Number(limpo) * 100);
  return centavos <= LIMITES.valorCentavos ? centavos : null;
}

export function formatarReais(centavos: number): string {
  const sinal = centavos < 0 ? '−' : '';
  const abs = Math.abs(centavos);
  const inteiro = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${inteiro},${String(abs % 100).padStart(2, '0')}`;
}

export function formatarBp(bp: number): string {
  return `${(bp / 100).toFixed(2).replace('.', ',')}%`;
}

export function relatorioTexto(estado: Estado, r: Resultado): string {
  const divergentes = r.mesesDivergentes.length === 0
    ? 'nenhum mês divergente acima da tolerância'
    : r.mesesDivergentes.map((l) => `${l.rotulo} (folha ${formatarReais(l.diferencaFolhaCentavos)}, receita ${formatarReais(l.diferencaReceitaCentavos)})`).join('; ');
  return [
    'FOLHA 12 MESES: relatório de conferência do PGDAS-D (exige conferência do contador)',
    `Empresa: ${estado.empresa || '(sem nome)'} · meses preenchidos ${r.mesesPreenchidos}/12 · sem dado ${r.mesesSemDado}`,
    `Período: dez/2025 a nov/2026 · vencimento 20/12/2026 (Receita Federal, comunicado de 16/12/2026)`,
    `Parâmetros: ${estado.parametros.fonte} · atualizados em ${estado.parametros.atualizadoEm} · validade ${estado.parametros.validade}`,
    `Folha apurada nos 12 meses: ${formatarReais(r.folhaApuradaCentavos)} · a informar: ${formatarReais(r.folhaInformarCentavos)} · diferença: ${formatarReais(r.diferencaFolhaCentavos)}`,
    `Receita apurada nos 12 meses: ${formatarReais(r.receitaApuradaCentavos)} · a informar: ${formatarReais(r.receitaInformarCentavos)} · diferença: ${formatarReais(r.diferencaReceitaCentavos)}`,
    `Meses divergentes: ${divergentes}`,
    r.fatorRBp === null
      ? 'Fator R: sem receita apurada, não calculável.'
      : `Fator R apurado: ${formatarBp(r.fatorRBp)} (folha de 12 meses dividida pela receita bruta de 12 meses)${r.anexoIndicado ? ` · anexo indicado pela regra dos ${formatarBp(estado.parametros.fatorRMinimoBp)}: Anexo ${r.anexoIndicado}` : ' · atividade não marcada como sujeita ao fator R'}`,
    r.folhaNecessariaFatorRCentavos !== null && r.folhaNecessariaFatorRCentavos > 0
      ? `Folha adicional para atingir o fator R mínimo: ${formatarReais(r.folhaNecessariaFatorRCentavos)}`
      : 'Folha adicional para o fator R mínimo: nenhuma, pelo cálculo atual.',
    'Regra aplicada: divergência é diferença acima da tolerância informada entre o valor apurado e o valor a informar ou complementar no PGDAS-D, mês a mês.',
    'Nada foi transmitido: este relatório é conferência local. Transmita no PGDAS-D e guarde o recibo.',
  ].join('\n');
}
