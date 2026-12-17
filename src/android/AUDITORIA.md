# Auditoria do Rota Parnamirim

## Versão 1.3.0 · 17 de dezembro de 2026

As 1.500 atividades agora têm uma ficha da mesma disciplina e do mesmo assunto. O [índice das 71 novas fichas](../auditoria-parnamirim/fichas.md) inclui os links do YouTube. Consulte o [relatório completo](../auditoria-parnamirim/README.md).

- O teste percorreu 571 fichas, 71 pares novos de ficha e atividade e as 6.000 escolhas do banco. O vídeo destacado em cada ficha nova é o primeiro na lista de aulas. As aulas específicas das outras fichas não aparecem nessa lista.
- No emulador Android 16, a instalação sobre a versão 1.2.0 preservou os 18 XP e a missão em andamento. A busca por 2069 abriu a ficha sobre formatação condicional. O teste não usou um Galaxy S22 físico.
- A compilação usa o código 4 e o mesmo certificado de assinatura da versão anterior. O [APK e o SHA-256](https://github.com/marxb50/concursos/releases/tag/android-v1.3.0) acompanham a publicação.

Para testar os links, sirva `dist/` em `127.0.0.1:8765` e `android/www/` em `127.0.0.1:8779`. Na sessão de Playwright descrita abaixo, rode também `playwright-cli -s=rota run-code --filename=tests/parnamirim-fichas-browser.js`.

## Versão 1.2.0 · 16 de dezembro de 2026

Consulte os [três gabaritos comentados e a revisão do banco](../auditoria-parnamirim/README.md) ou o [guia de instalação](LEIA-ME.md).

- O [teste de conteúdo](teste-conteudo.js) em perfil descartável conferiu 1.500 questões. Das quatro opções em cada item, uma marca acerto. A tela de correção mostrou a resposta e a explicação correspondentes tanto ao acertar quanto ao errar.
- O teste de busca e revisão por matéria usou erros nas três disciplinas ao mesmo tempo. Cada revisão recuperou apenas os itens da matéria escolhida. Os testes de navegação, metas, pausa, histórico, simulado, migração e revisão também passaram.
- No emulador Android 16, a instalação sobre a versão 1.1.0 preservou os 18 XP do perfil de teste e a missão iniciada. A busca dentro de Informática encontrou a atividade 1997. O teste não usou aparelho físico.
- O APK tem código 3, assinatura verificada nos esquemas v2 e v3 e o mesmo certificado da versão 1.1.0. O pacote não declara permissões. Confira o arquivo SHA-256 na [publicação 1.2.0](https://github.com/marxb50/concursos/releases/tag/android-v1.2.0).

Para repetir o teste de conteúdo, inclua `playwright-cli -s=rota run-code --filename=android/teste-conteudo.js` antes de fechar a sessão descrita abaixo.

## Histórico da versão 1.1.0

Verificação de 16 de dezembro de 2026 para a versão Android de Agente Administrativo da Prefeitura de Parnamirim. [Instalação e guia de uso](LEIA-ME.md).

## Correções verificadas

| Situação | Comportamento verificado |
| --- | --- |
| Um treino curto substituía o simulado como último resultado. | **Meus simulados** conserva até dez provas. Testamos 12 entregas com notas diferentes, um novo simulado em pausa e a recuperação de um resultado 34/35 no formato da versão 1.0. |
| A revisão podia repetir o primeiro bloco indefinidamente. | Depois de errar novamente as seis primeiras questões de uma fila de doze, o próximo bloco exibiu as outras seis. |
| A rodada rápida podia pedir substituição ao ser retomada. | A rodada rápida e o treino de Matemática preservaram a ordem e a alternativa selecionada depois de recarregar o app. |
| A busca numérica dependia da grafia do identificador. | `ficha 10` abriu o resultado 010. `atividade 301` e `questão 0301` levaram à atividade 301. |
| Uma conquista podia sumir após um novo erro. | O emblema de primeiro acerto permaneceu depois de erros e reinício. |

## Cobertura dos testes

- **Dados** — 55 assuntos, 500 fichas, 1.500 questões e 163 atividades das metas. A geração confere identificadores, vínculos internos, quatro alternativas preenchidas, índice do gabarito, comentário e formato dos identificadores das aulas.
- **Estudo** — conclusão das 55 metas, 12 temas de pares, leitura, finalização, persistência e intervalos de 1, 3, 7 e 15 dias. A missão do dia selecionou duas questões de cada matéria.
- **Simulado** — 35 questões distintas, com 15 de Português, 10 de Matemática e 10 de Informática. Verificamos pausa, troca de resposta, dúvidas, bloqueio de entrega incompleta e filtro do gabarito. Reabrir a correção manteve os pontos.
- **Interface** — testes em navegador com larguras de 320 e 360 pixels CSS. A lista de simulados e o gabarito couberam na tela estreita com texto maior e modo noturno.
- **Android** — instalação sobre a 1.0 no emulador Android 16, 1080 × 2340, densidade 480, em modo avião. Os 8 XP de teste foram preservados. Uma segunda instalação da 1.1.0 manteve a questão respondida e a revisão pendente. O atalho abriu a questão errada.
- **Pacote** — mesmo identificador e certificado da 1.0, assinaturas v2 e v3 verificadas. O manifesto não solicita permissão de internet. A WebView abre os arquivos empacotados, com acesso geral a arquivos e provedores de conteúdo desativado. Os 11 arquivos locais conferem com o conteúdo do APK. O QR Code foi decodificado e comparado com o endereço do APK.

## Limites

O teste usou emulador, sem validação em um Galaxy S22 físico. Os testes estruturais não comprovam a correção pedagógica individual das 1.500 questões. A disponibilidade de cada vídeo externo não foi verificada nesta rodada. A distribuição das disciplinas usa a prova de 2015 como referência. Consulte o edital da seleção desejada.

## Como repetir

Na pasta `src/`, execute `node android/conteudo.cjs`. Sirva a pasta com `python -m http.server 8779 --bind 127.0.0.1 --directory android/www`. Em outro terminal na mesma pasta, com Playwright CLI e Chrome instalados, execute os comandos abaixo. Cada teste usa um contexto descartável.

```powershell
playwright-cli -s=rota open http://127.0.0.1:8779/ --browser=chrome
playwright-cli -s=rota run-code --filename=android/teste-fluxos.js
playwright-cli -s=rota run-code --filename=android/teste-aprendizado.js
playwright-cli -s=rota run-code --filename=android/teste-auditoria.js
playwright-cli -s=rota close
```

Para verificar o arquivo baixado, execute `Get-FileHash .\Rota-Parnamirim.apk -Algorithm SHA256` e compare com o arquivo `.sha256` da [publicação](https://github.com/marxb50/concursos/releases/tag/android-v1.1.0).
