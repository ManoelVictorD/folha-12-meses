# Privacidade: Folha 12 Meses

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Programa de governança em privacidade (LGPD, art. 50), 2026-12-27

Quem usa digita ou importa folha e receita dos 12 meses, parâmetros do fator R e checklist de envio; tudo fica no arquivo de estado local com escrita atômica, e a demonstração web guarda no navegador. Boas práticas do programa: minimização por campo, nenhum CPF de empregado é necessário para conferir mês divergente, relatório imprimível só por ação de quem confere e checagem de atualização sem levar valor algum ao GitHub. Risco avaliado: receita e folha revelam o tamanho da empresa; salvaguardas são cofre local, permissão restrita do arquivo, backup de estado ilegível sem sobrescrever e ausência de telemetria. Incidente: se o arquivo de estado vazar, a resposta é revogar acessos à máquina, trocar senhas do PGDAS-D por cautela e registrar pelo `SECURITY.md`; o produto não tem servidor para vazar. Efetividade: testes de cofre e IPC no CI, zero requisição externa na demo e revisão desta seção a cada rotação.
