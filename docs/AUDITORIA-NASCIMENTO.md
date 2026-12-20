# Auditoria de nascimento (20/12/2026)

Projeto aprovado pelo Manoel em 19/12/2026 às 18:15 (lote de 20/12,
row 3842 do painel). Construído a partir do scaffold desktop do lote
anterior com domínio, identidade, textos, lógica, testes e docs
substituídos por inteiro; grep sem resíduo do modelo.

- Testes: 58 passando (unidade, componente, fuzz, cofre,
  guardas, personalidade e viewports).
- Cobertura medida: 95,32/87,09/93,49/96,86 (statements/branches/functions/lines), thresholds 94/85/92/95 com threshold ratchet no menor medido.
- Mutação: break 60 no config; corrida parcial medida no nascimento
  (801 mutantes instrumentados; corrida local interrompida no
  dry-run por contenção de CPU do lote); corrida completa no workflow semanal.
- Lint e typecheck verdes; build web e Electron verdes.
- Console silencioso, axe sem violação crítica ou séria, budget de
  323.726 bytes medidos (teto 355.000) e screenshots dos três
  viewports olhados sem sobreposição, corte ou overflow.
- Canário A49 plantado de verdade, URL https no README e no
  THREAT-MODEL, nunca acessada.
- Settings relidos ao vivo após o push: descrição, homepage, topics,
  Pages, relato privado, Dependabot, secret scanning com push
  protection e branch protection.
- GAPs nomeados com dono e prazo na matriz de testes; nenhum item
  conhecido sem correção ou GAP registrado.
