import { useEffect, useMemo, useState } from 'react';
import {
  calcular, cenarios, diasParaVencimento, estadoExemplo, estadoVazio, exportarCsv,
  formatarBp, formatarReais, importarCsv, parametrosVencidos, parseReais,
  relatorioTexto, rotuloMes, type Estado, type FonteMes, type MesFolha,
} from './lib/core';
import { estadoSchema, importarJSON } from './lib/validate';
import { cifrarTexto, decifrarTexto, ehCifrado } from './lib/cofre';

declare global {
  interface Window {
    folha12Meses?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'folha-12-meses-estado-v1';
const hojeIso = () => new Date().toISOString().slice(0, 10);
const FONTES: Array<[FonteMes, string]> = [
  ['esocial', 'eSocial'], ['folha', 'Fechamento da folha'],
  ['manual', 'Manual'], ['pendente', 'Pendente'],
];
const SITUACAO: Record<string, string> = {
  confere: 'confere', divergente: 'DIVERGENTE', 'sem-dado': 'sem dado',
};

function CampoReais(props: {
  rotulo: string; centavos: number; aoMudar: (centavos: number) => void; id: string;
}) {
  const [texto, setTexto] = useState((props.centavos / 100).toFixed(2).replace('.', ','));
  return (
    <div className="campo">
      <label htmlFor={props.id}>{props.rotulo}</label>
      <input id={props.id} inputMode="decimal" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          const v = parseReais(texto);
          if (v !== null) props.aoMudar(v);
          else setTexto((props.centavos / 100).toFixed(2).replace('.', ','));
        }} />
    </div>
  );
}

function CampoPercentual(props: {
  rotulo: string; bp: number; aoMudar: (bp: number) => void; id: string; ajuda?: string;
}) {
  const [texto, setTexto] = useState((props.bp / 100).toFixed(2).replace('.', ','));
  return (
    <div className="campo">
      <label htmlFor={props.id}>{props.rotulo} (%)</label>
      <input id={props.id} inputMode="decimal" value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          const v = Number(texto.replace(',', '.'));
          if (Number.isFinite(v) && v >= 0 && v <= 100) props.aoMudar(Math.round(v * 100));
          else setTexto((props.bp / 100).toFixed(2).replace('.', ','));
        }} />
      {props.ajuda ? <small>{props.ajuda}</small> : null}
    </div>
  );
}

function EsqueletoCarregando() {
  return (
    <>
      <div className="esqueleto esqueleto-aviso" aria-hidden="true" />
      <p className="carregando" role="status" aria-label="Carregando a conferência salva">
        Carregando a conferência salva…
      </p>
      <div className="grade" aria-hidden="true">
        {[0, 1, 2].map((cartao) => (
          <section key={cartao} className={`cartao esqueleto-cartao esqueleto-cartao-${cartao}`}>
            <div className="esqueleto esqueleto-titulo" />
            {Array.from({ length: 7 }, (_, linha) => (
              <div key={linha} className={`esqueleto esqueleto-linha${linha % 3 === 2 ? ' curta' : ''}`} />
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => estadoExemplo());
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [csv, setCsv] = useState(
    'mes;folha_apurada;folha_informar;receita_apurada;receita_informar;fonte\n'
    + '2025-12;18400,00;18400,00;62000,00;62000,00;esocial');
  const [jsonTexto, setJsonTexto] = useState('');
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (window.folha12Meses) {
          const bruto = await window.folha12Meses.carregarEstado();
          const parsed = estadoSchema.safeParse(bruto);
          if (vivo && parsed.success) setEstado(parsed.data);
        } else {
          const bruto = window.localStorage.getItem(CHAVE_LOCAL);
          const claro = bruto && ehCifrado(bruto)
            ? await decifrarTexto(bruto, 'cofre-folha-12-meses') : bruto;
          if (claro) {
            const parsed = estadoSchema.safeParse(JSON.parse(claro));
            if (vivo && parsed.success) setEstado(parsed.data);
          }
        }
      } catch { /* estado ilegível: mantém o exemplo rotulado */ }
      if (vivo) setCarregado(true);
    })();
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    if (!carregado) return;
    const t = setTimeout(() => {
      if (window.folha12Meses) void window.folha12Meses.salvarEstado(estado);
      else {
        void cifrarTexto(JSON.stringify(estado), 'cofre-folha-12-meses').then((cifrado) => {
          try { window.localStorage.setItem(CHAVE_LOCAL, cifrado); } catch { /* sem espaço */ }
        });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [estado, carregado]);

  const resultado = useMemo(() => calcular(estado), [estado]);
  const listaCenarios = useMemo(() => cenarios(estado), [estado]);
  const dias = diasParaVencimento(hojeIso());
  const vencido = parametrosVencidos(estado.parametros, hojeIso());
  const maiorBarra = Math.max(
    resultado.folhaApuradaCentavos, resultado.receitaApuradaCentavos, 1);
  const feitos = estado.checklist.filter((i) => i.feito).length;
  const divergentes = resultado.mesesDivergentes.length;

  const mudarParam = (campo: keyof Estado['parametros'], valor: number | string | boolean) =>
    setEstado((e) => ({ ...e, parametros: { ...e.parametros, [campo]: valor } }));
  const mudarMes = (indice: number, mudanca: Partial<MesFolha>) =>
    setEstado((e) => ({
      ...e, meses: e.meses.map((x, j) => (j === indice ? { ...x, ...mudanca } : x)),
    }));

  const importarCsvAgora = () => {
    const { meses, erros } = importarCsv(csv);
    const preenchidos = meses.filter((m) => m.fonte !== 'pendente'
      || m.folhaApuradaCentavos > 0 || m.receitaApuradaCentavos > 0).length;
    if (preenchidos === 0) {
      setErro(erros.join(' ') || 'Nenhuma linha válida no CSV.'); setMensagem(''); return;
    }
    setEstado((e) => ({ ...e, meses }));
    setErro(erros.join(' '));
    setMensagem(`Meses importados do CSV: ${preenchidos} de 12.`);
  };

  const baixar = (nome: string, conteudo: string, tipo: string) => {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome; a.click();
    URL.revokeObjectURL(url);
  };

  const importarJsonAgora = () => {
    const parsed = importarJSON(jsonTexto);
    if (!parsed) { setErro('JSON inválido ou fora do formato esperado. Nada foi alterado.'); return; }
    setEstado(parsed); setErro(''); setMensagem('Estado importado do JSON.');
  };

  return (
    <main className="pagina" aria-busy={!carregado}>
      <header className="cabecalho">
        <div>
          <h1>Folha <span className="destaque">12 Meses</span></h1>
          <p>
            Caderno de conferência do PGDAS-D: folha de salários e receita de
            dez/2025 a nov/2026, mês a mês, contra os valores a informar ou
            complementar. O mês divergente aparece antes do envio. Tudo local:
            nenhum dado sai desta máquina.
          </p>
        </div>
        <div className="prazo" role="status">
          <strong>{dias >= 0 ? `${dias} dia${dias === 1 ? '' : 's'}` : 'vencido'}</strong>
          <span>para o PGDAS-D de novembro vencer em 20/12/2026</span>
        </div>
      </header>

      {!carregado ? <EsqueletoCarregando /> : (<>
      <div className={vencido ? 'aviso vencido' : 'aviso'} role="note">
        Conferência educativa com parâmetros editáveis: não substitui o contador
        nem transmite nada ao PGDAS-D. Fonte: {estado.parametros.fonte} ·
        atualizados em {estado.parametros.atualizadoEm} · validade {estado.parametros.validade}
        {vencido ? ' · PARÂMETROS VENCIDOS: atualize antes de enviar.' : '.'}
      </div>
      {mensagem ? <p className="sucesso" role="status">{mensagem}</p> : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}

      <div className="grade">
        <section className="cartao" aria-labelledby="titulo-meses">
          <h2 id="titulo-meses">Os 12 meses, linha a linha</h2>
          <div className="campo">
            <label htmlFor="empresa">Empresa</label>
            <input id="empresa" value={estado.empresa} maxLength={120}
              onChange={(e) => setEstado((s) => ({ ...s, empresa: e.target.value }))} />
          </div>
          {resultado.mesesPreenchidos === 0 ? (
            <p className="vazio">Nenhum mês preenchido ainda: digite folha e receita ou importe o CSV dos 12 meses.</p>
          ) : null}
          {estado.meses.map((m, i) => (
            <fieldset key={m.mes} className={`mes-folha ${resultado.linhas[i].situacao}`}>
              <legend>{rotuloMes(m.mes)} · {SITUACAO[resultado.linhas[i].situacao]}</legend>
              <div className="dupla">
                <CampoReais key={`${m.mes}-folhaApurada-${m.folhaApuradaCentavos}`} id={`fa-${m.mes}`}
                  rotulo="Folha apurada (R$)" centavos={m.folhaApuradaCentavos}
                  aoMudar={(v) => mudarMes(i, { folhaApuradaCentavos: v })} />
                <CampoReais key={`${m.mes}-folhaInformar-${m.folhaInformarCentavos}`} id={`fi-${m.mes}`}
                  rotulo="Folha a informar (R$)" centavos={m.folhaInformarCentavos}
                  aoMudar={(v) => mudarMes(i, { folhaInformarCentavos: v })} />
              </div>
              <div className="dupla">
                <CampoReais key={`${m.mes}-receitaApurada-${m.receitaApuradaCentavos}`} id={`ra-${m.mes}`}
                  rotulo="Receita apurada (R$)" centavos={m.receitaApuradaCentavos}
                  aoMudar={(v) => mudarMes(i, { receitaApuradaCentavos: v })} />
                <CampoReais key={`${m.mes}-receitaInformar-${m.receitaInformarCentavos}`} id={`ri-${m.mes}`}
                  rotulo="Receita a informar (R$)" centavos={m.receitaInformarCentavos}
                  aoMudar={(v) => mudarMes(i, { receitaInformarCentavos: v })} />
              </div>
              <div className="campo">
                <label htmlFor={`fonte-${m.mes}`}>Fonte do mês</label>
                <select id={`fonte-${m.mes}`} value={m.fonte}
                  onChange={(e) => mudarMes(i, { fonte: e.target.value as FonteMes })}>
                  {FONTES.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                </select>
              </div>
              {resultado.linhas[i].situacao === 'divergente' ? (
                <p className="linha-divergencia">
                  Diferença: folha <strong>{formatarReais(resultado.linhas[i].diferencaFolhaCentavos)}</strong>
                  {' '}· receita <strong>{formatarReais(resultado.linhas[i].diferencaReceitaCentavos)}</strong>
                </p>
              ) : null}
            </fieldset>
          ))}
          <div className="campo" style={{ marginTop: 16 }}>
            <label htmlFor="csv">Importar CSV (mes;folha_apurada;folha_informar;receita_apurada;receita_informar;fonte)</label>
            <textarea id="csv" rows={4} value={csv} onChange={(e) => setCsv(e.target.value)} />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={importarCsvAgora}>Importar CSV</button>
            <button type="button" className="secundario"
              onClick={() => { baixar('folha-12-meses.csv', exportarCsv(estado), 'text/csv'); setMensagem('Os 12 meses foram exportados em CSV.'); }}>
              Exportar CSV
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoExemplo()); setMensagem('Exemplo fictício carregado.'); }}>
              Exemplo fictício
            </button>
            <button type="button" className="secundario"
              onClick={() => { setEstado(estadoVazio()); setMensagem('Caderno em branco: digite os 12 meses reais.'); }}>
              Começar do zero
            </button>
          </div>
        </section>

        <section className="cartao" aria-labelledby="titulo-conferencia">
          <h2 id="titulo-conferencia">Conferência antes do envio</h2>
          <div className={`veredito ${divergentes === 0 && resultado.mesesSemDado === 0 ? 'positivo' : 'negativo'}`}>
            <span className="rotulo">Veredito dos 12 meses</span>
            <p className="grande">
              {resultado.mesesPreenchidos === 0
                ? 'Nada preenchido ainda'
                : divergentes === 0
                  ? 'Nenhum mês divergente'
                  : `${divergentes} ${divergentes === 1 ? 'mês divergente' : 'meses divergentes'}`}
            </p>
            <p>
              {resultado.mesesDivergentes.length > 0
                ? `Confira ${resultado.mesesDivergentes.map((l) => l.rotulo).join(', ')} antes de transmitir: a maior diferença é de ${formatarReais(resultado.maiorDivergenciaCentavos)}.`
                : 'Folha e receita a informar batem com o apurado dentro da tolerância.'}
              {resultado.mesesSemDado > 0 ? ` Ainda faltam ${resultado.mesesSemDado} mês(es) sem dado.` : ''}
            </p>
          </div>
          <div className="barras" aria-label="Totais dos 12 meses">
            {([
              ['Folha apurada', resultado.folhaApuradaCentavos, 'folha'],
              ['Receita apurada', resultado.receitaApuradaCentavos, 'receita'],
            ] as Array<[string, number, string]>).map(([rotulo, valor, classe]) => (
              <div className="barra-linha" key={rotulo}>
                <span>{rotulo}</span>
                <div className="barra-trilho">
                  <div className={`barra ${classe}`} style={{ width: `${Math.max(0, (valor / maiorBarra) * 100)}%` }} />
                </div>
                <span className="valor">{formatarReais(valor)}</span>
              </div>
            ))}
          </div>
          <div className="kpis">
            <div className="kpi"><span className="rotulo">Meses preenchidos</span><div className="valor">{resultado.mesesPreenchidos}/12</div></div>
            <div className="kpi"><span className="rotulo">Diferença da folha</span><div className="valor">{formatarReais(resultado.diferencaFolhaCentavos)}</div></div>
            <div className="kpi"><span className="rotulo">Diferença da receita</span><div className="valor">{formatarReais(resultado.diferencaReceitaCentavos)}</div></div>
            <div className="kpi"><span className="rotulo">Fator R apurado</span><div className="valor">{resultado.fatorRBp === null ? 'sem receita' : formatarBp(resultado.fatorRBp)}</div></div>
          </div>
          <h3>Fator R e anexo</h3>
          {resultado.fatorRBp === null ? (
            <p>Sem receita apurada nos 12 meses, o fator R não é calculável.</p>
          ) : (
            <>
              <div className="medidor" role="img" aria-label={`Fator R de ${formatarBp(resultado.fatorRBp)}`}>
                <div className="marcador" style={{ left: `${Math.min(100, resultado.fatorRBp / 60)}%` }} />
                <div className="virada" style={{ left: `${Math.min(100, estado.parametros.fatorRMinimoBp / 60)}%` }} />
              </div>
              <div className="legenda-medidor">
                <span>0%</span>
                <span>mínimo {formatarBp(estado.parametros.fatorRMinimoBp)}</span>
                <span>60%</span>
              </div>
              <p>
                Fator R é a folha dos 12 meses dividida pela receita bruta dos 12 meses.
                {resultado.anexoIndicado
                  ? ` Pela regra declarada, o anexo indicado é o Anexo ${resultado.anexoIndicado}.`
                  : ' A atividade não está marcada como sujeita ao fator R.'}
                {resultado.folhaNecessariaFatorRCentavos !== null
                  && resultado.folhaNecessariaFatorRCentavos > 0
                  ? ` Faltam ${formatarReais(resultado.folhaNecessariaFatorRCentavos)} de folha para atingir o mínimo.`
                  : ''}
              </p>
            </>
          )}
          <h3>Mês a mês</h3>
          <table>
            <thead><tr><th>Mês</th><th>Situação</th><th className="numero">Dif. folha</th><th className="numero">Dif. receita</th></tr></thead>
            <tbody>
              {resultado.linhas.map((l) => (
                <tr key={l.mes} className={l.situacao}>
                  <td>{l.rotulo}</td>
                  <td>{SITUACAO[l.situacao]}</td>
                  <td className="numero">{formatarReais(l.diferencaFolhaCentavos)}</td>
                  <td className="numero">{formatarReais(l.diferencaReceitaCentavos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Cenários</h3>
          <table>
            <thead><tr><th>Cenário</th><th className="numero">Folha</th><th className="numero">Fator R</th></tr></thead>
            <tbody>
              {listaCenarios.map((c) => (
                <tr key={c.nome}>
                  <td><strong>{c.nome}</strong><br /><small>{c.descricao}</small></td>
                  <td className="numero">{formatarReais(c.folhaCentavos)}</td>
                  <td className="numero">{c.fatorRBp === null ? 'sem receita' : formatarBp(c.fatorRBp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="acoes nao-imprimir">
            <button type="button" onClick={() => setMostrarRelatorio((v) => !v)}>
              {mostrarRelatorio ? 'Ocultar relatório' : 'Relatório imprimível'}
            </button>
            <button type="button" className="secundario" onClick={() => window.print()}>Imprimir</button>
          </div>
          {mostrarRelatorio
            ? <pre className="relatorio" style={{ marginTop: 16 }}>{relatorioTexto(estado, resultado)}</pre>
            : null}
        </section>

        <section className="cartao" aria-labelledby="titulo-parametros">
          <h2 id="titulo-parametros">Parâmetros com fonte e data</h2>
          <CampoReais key={`tol-${estado.parametros.toleranciaCentavos}`} id="tolerancia"
            rotulo="Tolerância da divergência (R$)" centavos={estado.parametros.toleranciaCentavos}
            aoMudar={(v) => mudarParam('toleranciaCentavos', v)} />
          <CampoPercentual key={`fatorR-${estado.parametros.fatorRMinimoBp}`} id="fator-r-minimo"
            rotulo="Fator R mínimo" bp={estado.parametros.fatorRMinimoBp}
            aoMudar={(v) => mudarParam('fatorRMinimoBp', v)}
            ajuda="Regra declarada: 28% separa Anexo III e Anexo V nas atividades sujeitas." />
          <div className="campo">
            <label htmlFor="sujeito-fator-r">
              <input id="sujeito-fator-r" type="checkbox" checked={estado.parametros.sujeitoFatorR}
                onChange={(e) => mudarParam('sujeitoFatorR', e.target.checked)} />
              {' '}Atividade sujeita ao fator R
            </label>
          </div>
          <div className="campo">
            <label htmlFor="fonte">Fonte dos parâmetros</label>
            <textarea id="fonte" rows={4} value={estado.parametros.fonte} maxLength={400}
              onChange={(e) => mudarParam('fonte', e.target.value)} />
          </div>
          <div className="dupla">
            <div className="campo">
              <label htmlFor="atualizado">Atualizados em</label>
              <input id="atualizado" type="date" value={estado.parametros.atualizadoEm}
                onChange={(e) => mudarParam('atualizadoEm', e.target.value)} />
            </div>
            <div className="campo">
              <label htmlFor="validade">Validade</label>
              <input id="validade" type="date" value={estado.parametros.validade}
                onChange={(e) => mudarParam('validade', e.target.value)} />
            </div>
          </div>

          <h3>Checklist do envio ({feitos}/{estado.checklist.length})</h3>
          <ul className="checklist">
            {estado.checklist.map((item, i) => (
              <li key={item.id}>
                <input type="checkbox" checked={item.feito} aria-label={`Marcar: ${item.descricao}`}
                  onChange={(e) => setEstado((s) => ({
                    ...s, checklist: s.checklist.map((x, j) => (j === i ? { ...x, feito: e.target.checked } : x)),
                  }))} />
                <div>
                  <span className={item.feito ? 'feito' : ''}>{item.descricao}</span>
                  <input type="text" placeholder="Responsável" aria-label={`Responsável: ${item.descricao}`}
                    value={item.responsavel} maxLength={80}
                    onChange={(e) => setEstado((s) => ({
                      ...s, checklist: s.checklist.map((x, j) => (j === i ? { ...x, responsavel: e.target.value } : x)),
                    }))} />
                </div>
              </li>
            ))}
          </ul>

          <h3>Exportar e importar (JSON)</h3>
          <div className="campo">
            <label htmlFor="json">Estado em JSON</label>
            <textarea id="json" rows={4} value={jsonTexto} onChange={(e) => setJsonTexto(e.target.value)}
              placeholder="Cole aqui um estado exportado para importar" />
          </div>
          <div className="acoes nao-imprimir">
            <button type="button"
              onClick={() => {
                baixar('folha-12-meses-estado.json', JSON.stringify(estado, null, 2), 'application/json');
                setMensagem('Estado exportado em JSON (nada saiu da máquina além do arquivo que você salvou).');
              }}>
              Exportar JSON
            </button>
            <button type="button" className="secundario" onClick={importarJsonAgora}>Importar JSON</button>
          </div>
        </section>
      </div>
      </>)}

      <footer className="rodape">
        <p>
          Folha 12 Meses: aplicativo desktop local e gratuito, com demo web do
          mesmo núcleo. Não acessa o PGDAS-D, não transmite declaração e não
          envia dado: a conferência é sua, com o contador. Código aberto (MIT).
        </p>
      </footer>
    </main>
  );
}
