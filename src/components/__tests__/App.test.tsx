import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App Folha 12 Meses', () => {
  it('mostra título, vencimento e exemplo fictício rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Folha');
    expect(screen.getByText(/PGDAS-D de novembro vencer em 20\/12\/2026/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    expect(screen.getByLabelText('Empresa')).toHaveValue('Clínica exemplo (fictícia)');
    expect(screen.getByText(/não substitui o contador/)).toBeInTheDocument();
  });
  it('mostra conferência, meses divergentes e checklist', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Conferência antes do envio')).toBeInTheDocument());
    expect(screen.getByText('2 meses divergentes')).toBeInTheDocument();
    expect(screen.getByText(/Checklist do envio \(0\/8\)/)).toBeInTheDocument();
    expect(screen.getAllByText(/DIVERGENTE/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Como vai informar')).toBeInTheDocument();
  });
  it('começar do zero mostra estado vazio', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Começar do zero')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Começar do zero'));
    expect(screen.getByText(/Nenhum mês preenchido/)).toBeInTheDocument();
    expect(screen.getByText(/Caderno em branco/)).toBeInTheDocument();
    expect(screen.getByText('Nada preenchido ainda')).toBeInTheDocument();
  });
  it('importar CSV inválido mostra erro sem apagar os meses', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/Importar CSV \(mes/)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Importar CSV \(mes/), {
      target: { value: 'lixo;sem;formato' },
    });
    fireEvent.click(screen.getByText('Importar CSV'));
    expect(screen.getByRole('alert')).toHaveTextContent('formato esperado');
    expect(screen.getAllByLabelText('Folha apurada (R$)')).toHaveLength(12);
  });
  it('importar CSV válido substitui os meses', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/Importar CSV \(mes/)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Importar CSV \(mes/), {
      target: { value: '2026-01;1000,00;1000,00;5000,00;5000,00;esocial' },
    });
    fireEvent.click(screen.getByText('Importar CSV'));
    expect(screen.getByText('Meses importados do CSV: 1 de 12.')).toBeInTheDocument();
  });
  it('relatório imprimível abre com a regra aplicada', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Relatório imprimível')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Relatório imprimível'));
    expect(screen.getByText(/FOLHA 12 MESES/)).toBeInTheDocument();
    expect(screen.getByText(/Nada foi transmitido/)).toBeInTheDocument();
  });
  it('JSON inválido é recusado com erro', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Estado em JSON')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Estado em JSON'), { target: { value: '{"x":1}' } });
    fireEvent.click(screen.getByText('Importar JSON'));
    expect(screen.getByRole('alert')).toHaveTextContent('JSON inválido');
  });
  it('marcar checklist atualiza o contador', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/Checklist do envio \(0\/8\)/)).toBeInTheDocument());
    const caixas = screen.getAllByRole('checkbox');
    fireEvent.click(caixas[caixas.length - 8]);
    expect(screen.getByText(/Checklist do envio \(1\/8\)/)).toBeInTheDocument();
  });
  it('editar empresa recalcula', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Empresa')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Empresa'), { target: { value: 'Minha empresa' } });
    expect(screen.getByLabelText('Empresa')).toHaveValue('Minha empresa');
  });
});

describe('App: fluxos completos', () => {
  it('exportar JSON e CSV baixa arquivo e avisa', async () => {
    const criar = vi.fn(() => 'blob:teste');
    const revogar = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: criar, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revogar, configurable: true });
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<App />);
    await waitFor(() => expect(screen.getByText('Exportar JSON')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Exportar JSON'));
    expect(screen.getByText(/Estado exportado em JSON/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Exportar CSV'));
    expect(screen.getByText('Os 12 meses foram exportados em CSV.')).toBeInTheDocument();
    expect(clique).toHaveBeenCalledTimes(2);
    clique.mockRestore();
  });
  it('importar JSON válido substitui o estado', async () => {
    const { estadoExemplo } = await import('../../lib/core');
    const estado = { ...estadoExemplo(), empresa: 'Empresa importada' };
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Estado em JSON')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('Estado em JSON'), {
      target: { value: JSON.stringify(estado) },
    });
    fireEvent.click(screen.getByText('Importar JSON'));
    expect(screen.getByText('Estado importado do JSON.')).toBeInTheDocument();
    expect(screen.getByLabelText('Empresa')).toHaveValue('Empresa importada');
  });
  it('exemplo fictício recarrega após começar do zero', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Começar do zero')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Começar do zero'));
    fireEvent.click(screen.getByText('Exemplo fictício'));
    expect(screen.getByText('Exemplo fictício carregado.')).toBeInTheDocument();
    expect(screen.getByText('2 meses divergentes')).toBeInTheDocument();
  });
  it('editar fonte do mês e sujeito ao fator R recalcula', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByLabelText('Fonte do mês')).toHaveLength(12));
    fireEvent.change(screen.getAllByLabelText('Fonte do mês')[0], { target: { value: 'manual' } });
    expect(screen.getAllByLabelText('Fonte do mês')[0]).toHaveValue('manual');
    const sujeito = screen.getByLabelText(/Atividade sujeita ao fator R/);
    fireEvent.click(sujeito);
    expect(screen.getByText(/não está marcada como sujeita/)).toBeInTheDocument();
  });
  it('campo em reais válido aplica e inválido reverte', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByLabelText('Folha apurada (R$)')).toHaveLength(12));
    const campo = screen.getAllByLabelText('Folha apurada (R$)')[0];
    fireEvent.change(campo, { target: { value: '100,00' } });
    fireEvent.blur(campo);
    const campo2 = screen.getAllByLabelText('Folha apurada (R$)')[0];
    fireEvent.change(campo2, { target: { value: 'lixo' } });
    fireEvent.blur(campo2);
    expect(screen.getAllByLabelText('Folha apurada (R$)')[0]).toHaveValue('100,00');
  });
  it('percentual válido aplica e inválido reverte; fonte e datas editam', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Fator R mínimo (%)')).toBeInTheDocument());
    const campo = screen.getByLabelText('Fator R mínimo (%)');
    fireEvent.change(campo, { target: { value: '25,00' } });
    fireEvent.blur(campo);
    const campo2 = screen.getByLabelText('Fator R mínimo (%)');
    fireEvent.change(campo2, { target: { value: '999' } });
    fireEvent.blur(campo2);
    expect(screen.getByLabelText('Fator R mínimo (%)')).toHaveValue('25,00');
    fireEvent.change(screen.getByLabelText('Fonte dos parâmetros'), { target: { value: 'Fonte nova' } });
    fireEvent.change(screen.getByLabelText('Atualizados em'), { target: { value: '2026-12-20' } });
    fireEvent.change(screen.getByLabelText('Validade'), { target: { value: '2026-01-01' } });
    expect(screen.getByText(/PARÂMETROS VENCIDOS/)).toBeInTheDocument();
  });
  it('responsável do checklist e botão imprimir', async () => {
    const imprimir = vi.fn();
    Object.defineProperty(window, 'print', { value: imprimir, configurable: true });
    render(<App />);
    await waitFor(() => expect(screen.getByText('Imprimir')).toBeInTheDocument());
    const responsaveis = screen.getAllByPlaceholderText('Responsável');
    fireEvent.change(responsaveis[0], { target: { value: 'Maria' } });
    expect(responsaveis[0]).toHaveValue('Maria');
    fireEvent.click(screen.getByText('Imprimir'));
    expect(imprimir).toHaveBeenCalled();
    fireEvent.click(screen.getByText('Relatório imprimível'));
    fireEvent.click(screen.getByText('Ocultar relatório'));
    expect(screen.queryByText(/FOLHA 12 MESES: relatório/)).not.toBeInTheDocument();
  });
});

describe('App: estado carregando (A95/F75)', () => {
  it('mostra skeleton carregando com aria-busy enquanto o estado salvo não chega, depois revela a conferência', async () => {
    const { estadoExemplo } = await import('../../lib/core');
    let resolver: (valor: unknown) => void = () => {};
    const pendente = new Promise<unknown>((res) => { resolver = res; });
    window.folha12Meses = {
      carregarEstado: () => pendente,
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    try {
      const { container } = render(<App />);
      expect(screen.getByRole('status', { name: /Carregando a conferência salva/ })).toBeInTheDocument();
      expect(screen.getByText(/Carregando a conferência salva/)).toBeInTheDocument();
      expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
      expect(container.querySelectorAll('.esqueleto-cartao')).toHaveLength(3);
      expect(screen.queryByLabelText('Empresa')).not.toBeInTheDocument();
      resolver({ ...estadoExemplo(), empresa: 'Empresa do disco' });
      await waitFor(() => expect(screen.getByLabelText('Empresa')).toHaveValue('Empresa do disco'));
      expect(screen.queryByText(/Carregando a conferência salva/)).not.toBeInTheDocument();
      expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'false');
    } finally {
      delete window.folha12Meses;
    }
  });
});
