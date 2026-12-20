# Desktop

Electron com renderer isolado, preload mínimo via contextBridge,
estado JSON 0600 com escrita atômica e quarentena de ilegível,
validação Zod no main e zero rede. Pacote Linux AppImage e deb pelo
workflow de release e teste de fumaça no CI. Windows e macOS são GAP
nomeado na matriz de testes, com dono e prazo.

## Práticas ESP-08 itemizadas (2026-12-20)

- Isolamento: contextIsolation ligado, sandbox do renderer,
  nodeIntegration desligado, preload mínimo via contextBridge,
  navegação e abertura de janela negadas fora do repositório oficial.
- Instância única: `requestSingleInstanceLock`, segunda abertura foca
  a janela existente.
- Relatório de falha: crashReporter com `uploadToServer: false`,
  minidump só no disco; envio só com opt-in explícito futuro.
- Arquivo aberto como hostil: estado validado com Zod no main, teto de
  tamanho, leitura por descritor único, quarentena datada do ilegível
  e escrita atômica 0600 com temporário O_EXCL.
- safeStorage: N/A sem segredo local guardado; se credencial local
  surgir, ela entra por safeStorage, nunca em claro.
- Deep link: N/A sem protocolo registrado; registrar protocolo exige
  validação do parâmetro como entrada hostil antes de qualquer uso.
- Elevação nomeada: fuses do Electron endurecidos no empacotamento e
  auto-updater assinado gratuito via GitHub Releases, dono Pôti, sem
  inventar updater sem assinatura. Matriz de build: Linux AppImage e
  deb prontos com fumaça no CI; Windows e macOS GAP nomeado com dono
  e prazo na matriz de testes, notarização quando gratuita.
