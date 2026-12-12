/* Programas históricos lidos na COMPERVE/UFRN. A prova histórica não confirma o próximo edital. */
const ParnamirimPlano = (() => {
  const base = 'https://comperve.ufrn.br/conteudo/concursos/';
  const prefeitura = base+'prefeitura_parnamirim_201501/';
  const camara = base+'camara_parnamirim_201901/';
  const portal = 'https://editais.parnamirim.rn.gov.br/';
  const camaraEdital = camara+'documentos/edital_retificado_20190614.pdf';
  const portfolio = 'sistema ubuntu compactados word planilhas graficos navegador busca backup';

  function materia(id,name,bank,ids,programa=null){
    return {
      id,name,programa,
      topics:ids.split(' ').map(id=>{
        const [name,...question]=ParnamirimQuestoes[bank][id];
        return {id,bank,name,question};
      })
    };
  }
  const portugues = programa => materia('portugues','Língua Portuguesa','portugues',
    'proposito leitura tipos generos coesao paragrafo citacao semantica hiperonimos variacao classes concordancia regencia ortografia sintaxe pontuacao',programa);

  const portugues2015 = portugues(prefeitura+'programas/portugues_medio.pdf');
  const portugues2019 = portugues(camaraEdital);
  const perfis = {
    prefeitura:{
      cargo:'Agente Administrativo', menu:'Prefeitura · Agente', orgao:'Prefeitura de Parnamirim',
      referencia:'Preparação com base no edital de 2015', ano:2015, questoes:35,
      resumo:'15 Português · 10 Matemática · 10 Informática',
      edital:prefeitura+'documentos/edital_20150306.pdf', caderno:prefeitura+'provas/101.pdf',
      gabarito:prefeitura+'gabaritos/definitivo/gabarito_definitivo.php?oferta=101',
      anuladas:[25,27,32],
      extras:[['Prova de Agente Administrativo de 2007 (acervo PCI)','https://www.pciconcursos.com.br/provas/download/agente-administrativo-prefeitura-parnamirim-rn-asperhs-2007']],
      materias:[portugues2015,
        materia('matematica','Matemática','matematica','aritmetica regra proporcao juros sistemas matrizes espacial medidas estatistica probabilidade analitica trigonometria conjuntos numericos bases funcoes polinomios produtos exponenciais sequencias moper geometria tales pitagoras circulo circunferencia euler tempo combinatoria',prefeitura+'programas/matematica_medio.pdf'),
        materia('informatica','Informática','informatica','sistema ubuntu compactados word writer planilhas calc graficos slides apps intranet navegador email busca comunicacao malware firewall backup nuvem',prefeitura+'programas/informatica_medio.pdf')],
      exemplos:{
        portugues:{proposito:[1],leitura:[2],coesao:[3,12],paragrafo:[4,5],citacao:[6],pontuacao:[7],hiperonimos:[8],concordancia:[9],regencia:[10],sintaxe:[11,13,14],variacao:[15]},
        matematica:{aritmetica:[16],regra:[17],sistemas:[18],proporcao:[19],espacial:[20],matrizes:[21],estatistica:[22],probabilidade:[23],analitica:[24],trigonometria:[25]},
        informatica:{sistema:[26],word:[27],planilhas:[28],slides:[29],apps:[30],intranet:[31],navegador:[32],comunicacao:[33],malware:[34],nuvem:[35]}
      }
    },
    camara:{
      cargo:'Agente Administrativo', menu:'Câmara · Agente', orgao:'Câmara de Parnamirim',
      referencia:'Prova COMPERVE de 2019', ano:2019, questoes:35,
      resumo:'10 Português · 25 Conhecimentos Específicos',
      edital:camaraEdital, caderno:camara+'provas/101.pdf',
      gabarito:'https://arquivos.qconcursos.com/prova/arquivo_gabarito/80490/comperve-2019-camara-de-parnamirim-rn-agente-administrativo-gabarito.pdf',
      espelho:true, anuladas:[12,14,19,22,35],
      extras:[['Retificação 4: programa do Agente',camara+'documentos/retificacao_20190606.pdf']],
      materias:[
        materia('administrativo','Conhecimentos administrativos','administrativo','limpe atos processo improbidade tecnica processolegis qualidade servqual servico lideranca equipes cultura decisao orcamento lrf receitas tributos divida redacao',camaraEdital),
        portugues2019, materia('informatica','Noções de Informática','informatica',portfolio,camaraEdital)],
      exemplos:{
        portugues:{proposito:[1],leitura:[2,3,4],paragrafo:[5],pontuacao:[6],coesao:[7,8,9],sintaxe:[10]},
        administrativo:{limpe:[11],improbidade:[12],processo:[13],tecnica:[14],processolegis:[15],orcamento:[16],receitas:[17],tributos:[18],servico:[19],equipes:[20,23,24],qualidade:[21],cultura:[22,25],redacao:[26,27,28,29,30]},
        informatica:{ubuntu:[31],navegador:[32],busca:[33],sistema:[34],word:[35]}
      }
    },
    tecnico:{
      cargo:'Técnico de Informática', menu:'Câmara · Técnico de TI', orgao:'Câmara de Parnamirim',
      referencia:'Prova COMPERVE de 2019', ano:2019, questoes:35,
      resumo:'10 Português · 25 Conhecimentos Específicos',
      edital:camaraEdital, caderno:camara+'provas/104.pdf',
      gabarito:'https://arquivos.qconcursos.com/prova/arquivo_gabarito/80489/comperve-2019-camara-de-parnamirim-rn-tecnico-em-informatica-gabarito.pdf',
      espelho:true, anuladas:[12,22,23],
      extras:[['Professor de Laboratório de Informática, Prefeitura 2015 (prova)',prefeitura+'provas/211.pdf'],
        ['Programa de Professor de Laboratório (docência)',prefeitura+'programas/211.pdf']],
      materias:[
        materia('infra','Eletricidade, hardware e redes','ti','eletricidade digital bios cabeamento subredes',camaraEdital),
        materia('computadores','Base de computadores','informatica','hardware sistema linux',camaraEdital),
        materia('sistemas','Sistemas e bancos de dados','ti','processos sistemaarquivos mer transacoes',camaraEdital),
        materia('operacao','Segurança e SQL','informatica','malware firewall backup dados sql',camaraEdital),
        materia('bases','Sistemas de numeração','matematica','bases',camaraEdital),portugues2019],
      exemplos:{
        portugues:{proposito:[1],leitura:[2,3,4],paragrafo:[5],pontuacao:[6],coesao:[7,8,9],sintaxe:[10]},
        ti:{eletricidade:[11,12],digital:[13,17],bios:[18],cabeamento:[21,22,23],processos:[24],sistemaarquivos:[26],subredes:[27],transacoes:[31,32],mer:[33]},
        matematica:{bases:[16]},
        informatica:{hardware:[14,15,19,20],linux:[25],malware:[28],firewall:[29],backup:[30],sql:[34,35]}
      }
    },
    analista:{
      cargo:'Analista de Informática', menu:'Câmara · Analista de TI', orgao:'Câmara de Parnamirim',
      referencia:'Prova COMPERVE de 2019', ano:2019, questoes:35,
      resumo:'10 Português · 25 Conhecimentos Específicos',
      edital:camaraEdital, caderno:camara+'provas/202.pdf',
      gabarito:null, anuladas:[],
      extras:[['Retificação 2: programa do Analista',camara+'documentos/retificacao_20190515.pdf'],
        ['Professor de Laboratório de Informática, Prefeitura 2015 (prova)',prefeitura+'provas/211.pdf'],
        ['Programa de Professor de Laboratório (docência)',prefeitura+'programas/211.pdf']],
      materias:[
        materia('redes','Redes, servidores e nuvem','ti','tcp cabeamento wifi servidores dhcp subredes diretorio arquivosrede protocolos qos processos virtualizacao cloud',camaraEdital),
        materia('desenvolvimento','Desenvolvimento e gestão de TI','ti','git agil poo uml patterns mer transacoes govti pmbok python java c php django struts',camaraEdital),
        materia('operacao','Microinformática, segurança e SQL','informatica','hardware sistema linux word writer planilhas malware firewall seguranca backup sql',camaraEdital),
        materia('suporte','Suporte ao usuário','ti','suporte',camaraEdital),
        materia('bases','Sistemas de numeração','matematica','bases',camaraEdital),portugues2019],
      exemplos:{
        portugues:{proposito:[1],leitura:[2,4],sintaxe:[3],tipos:[5],pontuacao:[6],coesao:[7,9],classes:[8],variacao:[10]},
        ti:{git:[11],processos:[12,32],cloud:[13],agil:[14],poo:[15],govti:[16],python:[19],django:[20],struts:[21],java:[22],c:[24],suporte:[26],tcp:[27,28],wifi:[29],qos:[30],dhcp:[31,34],subredes:[33],cabeamento:[35]},
        informatica:{sql:[17,18],hardware:[23,25]}
      }
    }
  };
  const notas = {
    'administrativo/limpe':[['Constituição Federal, art. 37','https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art37']],
    'administrativo/processo':[['Lei 9.784/1999','https://www.planalto.gov.br/ccivil_03/leis/l9784.htm']],
    'administrativo/improbidade':[['Lei 8.429/1992 (texto atualizado)','https://www.planalto.gov.br/ccivil_03/leis/l8429.htm']],
    'administrativo/tecnica':[['LC 95/1998','https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp95.htm'],['Decreto 12.002/2024','https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/decreto/d12002.htm']],
    'administrativo/servico':[['Decreto 9.094/2017','https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/decreto/d9094.htm'],['Lei 13.460/2017','https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13460.htm']],
    'administrativo/lrf':[['LC 101/2000 (LRF)','https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp101.htm']],
    'administrativo/receitas':[['Lei 4.320/1964','https://www.planalto.gov.br/ccivil_03/leis/l4320.htm']],
    'administrativo/tributos':[['Código Tributário Nacional','https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm']],
    'administrativo/redacao':[['Manual de Redação da Presidência da República','https://www.gov.br/pt-br/servicos/consultar-o-manual-de-redacao-da-presidencia-da-republica']],
    'ti/agil':[['Guia do Scrum em português','https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-PortugueseBR-3.0.pdf']],
    'ti/struts':[['Documentação oficial do Apache Struts','https://struts.apache.org/core-developers/action-configuration']]
  };
  return {perfis,portal,notas};
})();
