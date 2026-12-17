# Parnamirim · Revisão das 1.500 questões

17 de dezembro de 2026 · [Estudar no site](https://marxb50.github.io/concursos/#parnamirim) · [Instalar o Android 1.3.0](../android/LEIA-ME.md)

## Versão 1.3.0 · Todas as questões com ficha

O [índice das 71 fichas novas](fichas.md) reúne links diretos para estudar, conferir a questão e abrir a videoaula no YouTube. As fichas 2001 a 2059 são de Português, 2060 a 2068 de Matemática e 2069 a 2071 de Informática. A numeração anterior continua válida.

| Matéria | Fichas anteriores | Novas | Total | Questões com apoio |
| --- | ---: | ---: | ---: | ---: |
| Português | 300 | 59 | 359 | 700 de 700 |
| Matemática | 100 | 9 | 109 | 400 de 400 |
| Informática | 100 | 3 | 103 | 400 de 400 |
| **Total** | **500** | **71** | **571** | **1.500 de 1.500** |

- As 571 fichas têm alertas de pegadinha próprios. Os quadros destacam o conceito em verde, o exemplo em azul, os passos em roxo, a pegadinha em vermelho e o resumo em amarelo.
- Cada ficha nova tem uma atividade específica e uma pergunta sobre o exemplo. Pense primeiro e depois abra **Conferir explicação**. As atividades 415 e 470 passaram para **Informação explícita e paráfrase** por cobrarem informações presentes no texto.
- Foram selecionadas 37 aulas para as 71 fichas. Um mesmo vídeo pode atender a exemplos diferentes da mesma regra. O YouTube indicou disponibilidade, título, canal e duração na consulta de 16/12/2026. A disponibilidade pode mudar. A verificação dos links não incluiu assistir a cada vídeo inteiro.
- Na ficha de autenticação multifator, a distinção entre fatores segue a [explicação da Microsoft](https://www.microsoft.com/pt-br/security/business/security-101/what-is-multifactor-authentication-mfa).
- O [teste das fichas](../tests/parnamirim-fichas-browser.js) abre os 71 endereços de estudo e compara a atividade, a pegadinha e o vídeo com o Android. O [teste do conteúdo](../android/teste-conteudo.js) confere as 6.000 alternativas e o destino do botão de revisão.

![Ficha de pontuação no site, com o exemplo comentado, a pegadinha e o vídeo](ficha-site.png)

## Gabaritos e histórico da revisão 1.2.0

Abra a matéria e pesquise por **Questão** seguida do número da atividade. Os cadernos mostram o texto de apoio, quando houver, as quatro alternativas, a resposta e a explicação. Os números são os mesmos do site e do aplicativo.

| Gabarito comentado | Questões | Realocadas¹ | Enunciados editados | Comentários editados | Com ficha direta |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Português](portugues.md) | 700 | 30 | 115 | 40 | 641 |
| [Matemática](matematica.md) | 400 | 22 | 48 | 119 | 391 |
| [Informática](informatica.md) | 400 | 35 | 9 | 48 | 397 |
| **Total** | **1.500** | **87** | **172** | **207** | **1.429** |

¹ Quantidade de questões realocadas entre assuntos da própria disciplina. As colunas podem incluir a mesma questão. Os números desta tabela são da versão 1.2.0. A comparação usa a [versão anterior](https://github.com/marxb50/concursos/tree/50c9809b348a0565b9297ef947025f96fcc13c2d/src/output/flow-parnamirim).

### O que mudou na versão 1.2.0

- As 1.500 questões mantêm os identificadores e as letras das respostas. O texto da alternativa correta foi ajustado em 19 casos, 16 em Português e 3 em Informática. Isso inclui itens reescritos. Não foi preciso trocar a letra do gabarito.
- Em Português, a [587](portugues.md#questão-587) explica a passagem de “telefonaria no dia seguinte” para “telefonarei amanhã”. A [847](portugues.md#questão-847) separa **lâm-pa-da**. As [941 a 950](portugues.md#questão-941) trabalham a leitura de comunicados. Se já as respondeu, vale refazê-las porque os textos mudaram.
- Em Matemática, a [1310](matematica.md#questão-1310) explicita a semelhança dos polígonos. Ao triplicar cada medida linear de uma figura semelhante, a área é multiplicada por nove.
- Em Informática, a [1794](informatica.md#questão-1794) distingue animação, transição e PDF estático. A [1994](informatica.md#questão-1994) leva a Planilhas e a [1997](informatica.md#questão-1997) leva a Pesquisa e sintaxe de termos.
- Cada ficha de teoria usa seu próprio exemplo guiado. O número de exercícios com ficha específica passou de 459 para 1.429. Os outros 71 receberam fichas específicas na versão 1.3.0.
- A busca iniciada em uma matéria fica nela. Para ampliar a pesquisa, use **Todas as matérias**. No Android, a busca pela página inicial já cobre as três disciplinas. O treino diário e o simulado continuam combinando matérias.

## Como foi feita a conferência

O banco tem exercícios autorais com base no programa histórico de 2015. Os gabaritos aqui documentam a revisão do material de estudo. A banca não homologou essas respostas. Questões de interpretação dependem da leitura do texto e das alternativas. A verificação automática sozinha não garante que toda ambiguidade foi eliminada.

A revisão comparou enunciados, alternativas marcadas, comentários, assuntos e material de apoio. O [verificador](../auditar_parnamirim.py) compara os 23 lotes JSON com o site e o banco Android. Confere a sequência dos números, quatro alternativas distintas, correspondência da letra ao texto, presença de explicação e vínculos dentro do assunto. O [módulo de cálculo](../auditar_calculos_parnamirim.py) aplica fórmulas aos enunciados e usa respostas de referência para itens conceituais de Matemática. A conferência abrange 400 questões de Matemática, 50 de planilhas e a questão 1994.

Os testes de correção percorrem as 6.000 escolhas em cada plataforma. No Android, o [teste de conteúdo](../android/teste-conteudo.js) também confere a alternativa destacada, o comentário exibido e o destino de revisão após um erro. Veja os [testes de atualização do app](../android/AUDITORIA.md).

### Referências consultadas

- O [programa de Informática da Comperve/UFRN](https://pinga.comperve.ufrn.br/conteudo/concursos/prefeitura_parnamirim_201501/programas/informatica_medio.pdf) orienta a organização dos conteúdos de nível médio.
- O Manual de Comunicação do Senado foi consultado para [concordância verbal](https://www12.senado.leg.br/manualdecomunicacao/estilos/concordancia-verbal) e [crase](https://www12.senado.leg.br/manualdecomunicacao/estilos/crase/). A revisão de grafia considera o [Acordo Ortográfico](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/decreto/d6583.htm).
- Para Informática, foram consultados o [guia de fórmulas do Excel](https://support.microsoft.com/pt-br/excel/get-started/overview-of-formulas-in-excel), a [ajuda do Chrome sobre cookies](https://support.google.com/chrome/answer/95647?hl=pt-br) e o [guia da CISA sobre cópias de segurança](https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf#page=21).

### Repetir os testes

Em `src/`, com Node.js e Python 3.10 ou mais recente, execute os comandos a seguir. A opção `--exportar` atualiza os três cadernos a partir do banco validado.

```sh
node build.cjs
node android/conteudo.cjs
python -B auditar_parnamirim.py --exportar
```

Para incluir o teste das alternativas do site e das gravações, copie a pasta `audio/` da raiz do repositório para `src/dist/audio/` e execute `node verificar.cjs --audio-completo` em `src/`.
