# Matriz de testes (A65): Folha 12 Meses

Camadas com ferramenta real e comando, N/A por superfície inexistente
(nunca por improbabilidade) ou GAP nomeado com dono e prazo.
Superfície: desktop local e offline (Electron e React) com demo web
estática do mesmo código; sem servidor, conta, API ou rede.
Nascimento em 20/12/2026 com piso dos 694, design e QA visual e gate
AUD-01 a AUD-09 (`docs/AUDITORIA-NASCIMENTO.md`).

| # | Camada | Teste, evidência, N/A ou GAP |
|---|---|---|
| 1 | Unidade | Divergência por mês ao centavo, fator R e anexo, cenários, CSV e JSON, frescor, prazo: `src/lib/__tests__/core.test.ts` (`npm test`) |
| 2 | Componente | Exemplo, 12 meses, importar e exportar CSV e JSON, erro sem quebrar, vazio, relatório, checklist, campos inválidos revertem: `src/components/__tests__/App.test.tsx` |
| 3 | Integração | Núcleo, Zod e importação juntos; IPC revalida no main e teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.ts` exercita os canais reais `estado:salvar` e `estado:carregar` pelo `canalProtegido` (origem legítima aceita, origem estranha e argumento hostil recusados) e trava preload e main em exatamente 3 canais |
| 4 | Contrato/API | N/A: sem API nem servidor; contrato interno é o schema Zod testado com entradas hostis |
| 5 | Sistema | Build web e Electron, pacote AppImage e deb com fumaça no CI, demo com uptime e conteúdo |
| 6 | E2E/UI | Chromium headless: exemplo, importar CSV, prova documental, relatório, 0 console, 0 rede externa: `scripts/console-check.mjs` |
| 7 | Acessibilidade | axe-core em `scripts/elevacao-ui.mjs` nos 3 viewports e demo tablet e celular, falha em critical e serious |
| 8 | Visual/regressão | Screenshot contra baselines versionadas 1440x900, 1024x768 e 900x620, diff máximo de 2%, fonte determinística, baselines olhadas |
| 9 | Performance | Budget em `scripts/elevacao-ui.mjs`: medido 323.726 bytes, teto ratchet 355.000 bytes, load até 8.000 ms |
| 10 | Carga | N/A: sem servidor próprio; demo estática e cálculo local de usuário único |
| 11 | Estresse | CSV até 500 linhas com erro por linha, JSON até 5 MB, tetos de centavos, bp e quantidade |
| 12 | Soak | Teste executando no CI a cada push: `src/lib/__tests__/soak.test.ts` na suíte `npm run test:coverage`, aquecimento de 3 segundos com o ciclo completo e sessão declarada de 20 segundos (SOAK_MS ajusta de 5 a 50 segundos em corrida manual) refazendo 100 recálculos dos 12 meses por ciclo, cenários, exportar e reimportar CSV, validar o estado JSON pelo schema do IPC e gerar relatório, com tetos declarados de crescimento de heap de 64 MB entre o segundo e o último quarto da sessão, RSS de 512 MB, crescimento de handles ativos de no máximo 5 e nenhum processo filho; resultado numérico idêntico em todo ciclo. Corrida local de 2026-12-22 verde em 23.005 ms de teste |
| 13 | Spike | N/A: sem servidor para pico; hospedagem estática absorve a demo |
| 14 | Segurança SAST | CodeQL security-extended, Semgrep e Trivy bloqueantes, ESLint e tsc estrito |
| 15 | Segurança DAST | ZAP baseline contra a demo publicada, gate em HIGH |
| 16 | Segurança IAST | N/A: sem servidor ou runtime instrumentável; app local sem rede |
| 17 | SCA | npm audit, Socket, Dependabot com cooldown 7d e 30d major, SBOM CycloneDX, lockfile |
| 18 | Secret scan | Gitleaks histórico completo, TruffleHog verificado, secret scanning e push protection |
| 19 | Fuzz | fast-check: itens extremos, CSV e parse arbitrários nunca lançam: `src/lib/__tests__/fuzz.test.ts` |
| 20 | Pentest | Suíte adversarial dedicada em `tests/esp14-qa-2026-12-23.test.ts` (2026-12-23) executando no CI: poluição de protótipo, versão futura, meses fora de ordem, valores negativos e enormes, JSON acima de 5 MB e injeção de fórmula em CSV recusados; ZAP DAST na demo e IPC com origem estranha recusado |
| 21 | Mutação | Stryker em core, validate e App, workflow semanal e manual; break 60 no config; corrida parcial medida no nascimento: 26/470 mutantes no trecho inicial, 24 mortos e 2 sobreviventes (92,3% no trecho), corrida completa no workflow semanal |
| 22 | Property/metamórfico | Tolerância maior nunca cria divergente; mais folha nunca reduz o fator R; CSV ida e volta |
| 23 | Snapshot | Baselines visuais versionadas e snapshot local sincronizado com o HEAD remoto |
| 24 | Compatibilidade | Node 24.24.0 ou maior, Electron e Chromium; matriz de empacotamento e fumaça nos três sistemas no CI (`electron-dist`: ubuntu-latest, windows-latest e macos-latest, com `dist`, `dist:win` e `dist:mac`), travada por teste em `tests/esp14-qa-2026-12-23.test.ts` |
| 25 | Dispositivo | Emulação de aparelho no gate visual (viewports desktop, tablet e celular com axe e overflow zero) e teste ESP-14 2026-12-23 de viewport, breakpoints e alvo de toque de 44px em `tests/esp14-qa-2026-12-23.test.ts`; pacote de cada sistema abre em fumaça no runner do próprio sistema |
| 26 | Responsivo | Breakpoints e overflow horizontal zero nos viewports do gate, demo tablet e celular |
| 27 | Offline/PWA | Desktop offline por desenho; demo não é PWA instalável, N/A cache e sincronização |
| 28 | Migração/dados | Estado Zod com ilegível em quarentena datada e teste ESP-14 2026-12-23 de migração: estado legado em claro importa, migra e faz ida e volta sem perda, e versão futura é recusada sem tocar o estado atual |
| 29 | Cobertura | Vitest v8 com threshold ratchet medido 93,43/80,41/93,65/95,29 (statements/branches/functions/lines), thresholds 92/79/92/94: `npm run test:coverage` reprova abaixo |
| 30 | Console silencioso | `scripts/console-check.mjs`: 0 mensagens e 0 rede externa (A39) |
| 31 | Frescor de dados | Fonte, data e validade, banner de vencimento e workflow `frescor-dados.yml` |
| 32 | innerHTML | Zero em `src/`; guarda de teste reprova HTML interno e document.write |
| 33 | Monolito de UI | App.tsx até 500 linhas; guarda reprova UI acima de 800 |
| 34 | Design/personalidade | Tokens de caderno pautado, pauta e margem; teste reprova paleta Armadaine e modelo |
| 35 | Estados de UI | Carregando (skeleton com `role=status` e `aria-busy`, testado com IPC pendente em `src/components/__tests__/App.test.tsx`), vazio, erro, sucesso, vencido, foco, reduced-motion e impressão |
| 36 | Golden/diferencial | Fator R conferido contra cálculo manual: folha de R$ 4.000,00 sobre receita de R$ 10.000,00 dá 40,00% e Anexo III |
| 37 | Concorrência/race | Escrita atômica exclusiva com fsync e rename; leitura por descritor único (`openSync` + `fstatSync` + `readFileSync(fd)`) em Electron e nos scripts, sem `statSync`/`existsSync` pelo caminho; regressão funcional e guarda em `src/lib/__tests__/elevacao-guard.test.ts` (padrão herdado com regressão desde o nascimento) |
| 38 | Proveniência | Actions por SHA com `actions.lock`, SBOM, Scorecard, zizmor, dependency-review |
| 39 | Rollback | Quarentena do estado, artefato de release e drill de restore executável em `tests/esp14-qa-2026-12-23.test.ts` (2026-12-23): backup válido restaura igual, backup corrompido é recusado e o estado atual segue íntegro, com backup datado e rename atômico no main |
| 40 | Docs executáveis | Comandos do README são os scripts reais do package.json |

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23, linhas 3, 20, 24, 25, 28 e 39 com teste executando no CI).

## Resolução ESP-14 2026-12-23

Linhas GAP fechadas nesta passada: 6, todas com teste novo ou evidência de CI citada na própria linha.

Correção de 20/12/2026 (auditoria recorrente do lote): alerta CodeQL
`js/file-system-race` #6 fechado pelo padrão de descritor único nos
scripts, estado carregando provado por teste de componente com IPC
pendente e esta matriz referenciada no README e no THREAT-MODEL.
