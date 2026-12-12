/* Uma meta de entrada por assunto. A ordem é pedagógica. A última coluna indica
   questões relacionadas no caderno de Agente Administrativo da Prefeitura (2015).
   Os números na segunda coluna são sempre exercícios autorais do próprio app. */
const ParnamirimRoteiro = (() => {
  const metas = {
    portugues: [
      [10, [301,321,361], 'Identificar o objetivo principal de um texto', [1]],
      [51, [365,402,923], 'Localizar a informação exata que o enunciado pede', [2]],
      [61, [313,332,305], 'Tirar conclusões que o texto permite sustentar'],
      [109, [304,334,353], 'Descobrir qual fato uma expressão retoma', [3,12]],
      [112, [314,303,375], 'Reconhecer o contraste entre duas ideias', [3,12]],
      [141, [571,573,578], 'Escolher a frase que desenvolve a ideia do parágrafo', [4,5]],
      [140, [310,370,930], 'Explicar como o último trecho fecha o raciocínio', [4,5]],
      [158, [437,453,962], 'Identificar de quem é a fala ou a opinião citada', [6]],
      [276, [329,409,919], 'Explicar o uso da vírgula depois de uma expressão inicial', [7]],
      [196, [591,592,927], 'Distinguir uma categoria de um exemplo específico', [8]],
      [203, [701,957,947], 'Localizar o sujeito e seu núcleo na oração'],
      [241, [336,601,621], 'Concordar o verbo com o sujeito que vem depois dele', [9]],
      [267, [671,683,696], 'Usar a troca pelo masculino para decidir se há crase', [10]],
      [220, [346,730,965], 'Identificar quem pratica a ação na voz passiva'],
      [228, [732,733,738], 'Distinguir orações que completam o verbo com ou sem preposição'],
      [231, [791,792,797], 'Comparar o sentido das orações adjetivas com e sem vírgulas'],
      [87, [381,481,933], 'Reconhecer características humanas atribuídas a coisas'],
      [13, [444,471,988], 'Reconhecer uma instrução pelos verbos que orientam o leitor'],
      [23, [311,341,371], 'Resumir em uma frase a proposta defendida no texto'],
      [31, [401,411,422], 'Distinguir aviso, ata e solicitação pela finalidade'],
      [41, [451,431,461], 'Distinguir notícia, entrevista e resenha pela estrutura'],
      [75, [496], 'Identificar o que a palavra “ainda” deixa implícito'],
      [94, [881,882,893], 'Adaptar a linguagem ao destinatário e à situação'],
      [121, [380,358,929], 'Escolher a conclusão coerente com as informações do texto'],
      [165, [308,458,467], 'Identificar a palavra que caracteriza um substantivo'],
      [177, [307,367,909], 'Explicar o efeito de uma locução verbal no trecho'],
      [184, [327,356,958], 'Localizar expressões que indicam quando a ação ocorre'],
      [251, [389,648,649], 'Fazer o adjetivo concordar com o substantivo'],
      [281, [801,802,805], 'Escolher entre “por que” e “porque” em perguntas e explicações'],
      [292, [841,842,843], 'Justificar a acentuação de palavras oxítonas']
    ],
    matematica: [
      [1018, [1132,1134,1138], 'Usar o MMC para resolver problemas de ciclos e restos iguais', [16]],
      [1022, [1152,1154,1156], 'Calcular o preço final após um aumento e um desconto', [19]],
      [1040, [1261,1262,1263], 'Calcular o determinante de uma matriz 2 × 2', [21]],
      [1065, [1341,1346,1351], 'Distinguir volume e área total de um prisma retangular', [20]],
      [1081, [1401,1402,1403], 'Ler uma tabela e calcular total, diferença e amplitude', [22]],
      [1098, [1471,1472,1473], 'Calcular uma probabilidade contando os casos favoráveis', [23]],
      [1078, [1388,1389,1390], 'Encontrar a equação da reta que passa por dois pontos', [24]],
      [1005, [1101,1102,1103], 'Contar a união de dois grupos sem repetir a interseção'],
      [1041, [1271,1272,1273], 'Calcular um custo com parcela fixa e parcela variável'],
      [1060, [1331,1332,1333], 'Relacionar faces, vértices e arestas pela fórmula de Euler']
    ],
    informatica: [
      [1503, [1635,1636,1684], 'Reconhecer o gerenciador de arquivos no Windows e no Ubuntu', [26]],
      [1523, [1701,1702,1791], 'Calcular SOMA e MÉDIA em um intervalo de células', [28]],
      [1536, [1761,1762,1780], 'Distinguir animação de um objeto e transição entre slides', [29]],
      [1540, [1784,1785,1786], 'Escolher entre um editor de equações e uma fórmula de planilha', [30]],
      [1544, [1801,1802,1809], 'Distinguir Internet e intranet pelo acesso permitido', [31]],
      [1567, [1871,1872,1879], 'Escolher onde publicar e quem poderá ver a mensagem', [33]],
      [1577, [1908,1901,1902], 'Reconhecer a diferença entre vírus e worm', [34]],
      [1600, [1964,1974,1966], 'Recuperar um arquivo após uma edição ou exclusão na nuvem', [35]],
      [1592, [1942,1943,1951], 'Distinguir backup incremental e diferencial na restauração'],
      [1588, [1921,1922,1934], 'Distinguir as funções do antivírus e do firewall'],
      [1515, [1644,1645,1646], 'Escolher o alinhamento e o recuo de um parágrafo'],
      [1552, [1831,1832,1833], 'Distinguir o que o navegador guarda em cache e em cookies'],
      [1556, [1851,1852,1853], 'Escolher entre Para, CC e CCO ao enviar um e-mail'],
      [1564, [1841,1844,1847], 'Buscar uma frase exata e excluir termos indesejados'],
      [1576, [1886,1887,1888], 'Decidir quando compartilhar a tela ou enviar um arquivo']
    ]
  };

  // No estudo livre, uma questão de aplicação só é indicada quando há
  // correspondência de conteúdo. As demais fichas levam ao banco do assunto.
  const aplicacoes = {
    2:961, 3:442, 4:442, 5:421, 7:321, 8:301,
    11:482, 12:465, 14:432, 15:931, 16:416, 17:465, 19:471, 20:432,
    22:302, 26:921, 33:411, 38:422, 45:431, 46:491, 47:441, 50:461,
    54:452, 55:365, 59:306, 60:312, 62:484, 64:939, 68:372, 69:305, 70:332,
    71:496, 77:496, 81:449, 82:381, 84:355, 90:355, 91:891, 92:892, 95:881,
    96:882, 97:898, 98:894, 99:886, 100:896, 101:541, 102:543, 103:455, 105:545,
    106:546, 107:394, 111:393, 113:493, 114:323, 117:425, 119:530, 120:474,
    128:380, 129:929, 135:337, 142:573, 145:395, 149:955,
    151:315, 152:320, 154:587, 155:582, 156:581, 157:936, 159:583, 160:954,
    169:428, 178:439, 179:535, 180:407, 181:356, 189:557, 190:551,
    191:328, 192:349, 193:976, 197:599, 200:597,
    204:702, 205:704, 206:703, 207:705, 208:711, 209:712, 210:713,
    211:721, 212:722, 213:723, 214:724, 215:725, 216:726, 217:727, 218:728, 219:729,
    221:757, 222:938, 223:956, 226:915, 227:731, 229:733, 230:734,
    232:792, 233:749, 234:743, 235:744, 236:745, 237:742, 238:741, 239:746, 240:748,
    242:603, 243:630, 244:604, 245:605, 246:606, 247:609, 248:610, 249:626, 250:616,
    252:647, 253:631, 254:634, 255:636, 256:637, 257:640, 258:641, 259:643, 260:644,
    261:651, 262:653, 263:655, 264:656, 265:659, 266:663, 268:677, 269:675, 270:691,
    271:771, 272:780, 273:777, 274:772, 275:773, 277:776, 278:783, 279:781, 280:784,
    282:803, 283:815, 284:817, 285:820, 286:822, 287:823, 288:826, 289:871, 290:873,
    291:841, 293:844, 294:849, 295:850, 296:852, 297:855, 298:857, 299:859,
    1003:1101, 1004:1102, 1006:1127, 1007:1126, 1008:1125, 1009:1111, 1010:1112,
    1017:1131, 1019:1142, 1020:1141, 1021:1151, 1023:1161, 1024:1162,
    1025:1173, 1028:1175, 1029:1176, 1031:1201, 1032:1202, 1033:1211, 1034:1212,
    1035:1221, 1036:1231, 1037:1233, 1038:1241, 1039:1251,
    1043:1276, 1044:1281, 1045:1284, 1046:1289, 1047:1291, 1048:1293, 1049:1292,
    1051:1301, 1052:1311, 1053:1310, 1054:1303, 1056:1309, 1057:1302, 1058:1336, 1059:1307,
    1061:1321, 1062:1324, 1063:1327, 1064:1329, 1066:1342, 1067:1343, 1068:1344, 1069:1345, 1070:1325,
    1071:1312, 1072:1379, 1073:1362, 1074:1371, 1075:1374, 1076:1377, 1077:1381, 1080:1391,
    1085:1422, 1086:1411, 1087:1421, 1088:1412, 1089:1413,
    1091:1431, 1092:1451, 1093:1452, 1094:1441, 1095:1442, 1096:1461, 1097:1462, 1099:1481, 1100:1491,
    1501:1631, 1502:1633, 1504:1611, 1505:1613, 1506:1602, 1507:1626, 1508:1603,
    1509:1605, 1510:1627, 1512:1617, 1513:1671, 1514:1641, 1516:1651,
    1517:1656, 1518:1653, 1519:1663, 1520:1662, 1521:1701, 1522:1711, 1524:1703,
    1525:1705, 1526:1741, 1527:1732, 1528:1721, 1529:1792, 1530:1751, 1531:1756, 1532:1753,
    1533:1771, 1534:1767, 1535:1765, 1537:1766, 1538:1772, 1539:1781, 1541:1788, 1542:1789,
    1543:1804, 1545:1807, 1546:1811, 1547:1814, 1548:1810, 1549:1838, 1550:1821,
    1551:1822, 1553:1835, 1554:1824, 1555:1864, 1557:1855, 1558:1865, 1559:1861,
    1560:1867, 1561:1857, 1563:1845, 1565:1842, 1566:1843, 1569:1873, 1570:1878,
    1571:1874, 1572:1875, 1573:1889, 1574:1881, 1575:1883, 1578:1901, 1579:1902,
    1580:1903, 1581:1904, 1582:1905, 1583:1907, 1584:1906, 1585:1921, 1586:1931,
    1587:1933, 1589:1923, 1590:1944, 1591:1941, 1593:1952, 1594:1959, 1595:1954,
    1596:1978, 1597:1962, 1598:1963, 1599:1971
  };
  // Aulas de apoio específicas em assuntos que reúnem vários vídeos.
  // Faixa de fichas, grupo no catálogo de aulas e posição no grupo.
  const aulas = [
    [191,195,'hiperonimos',1], [196,198,'hiperonimos'], [200,200,'hiperonimos',1],
    [213,213,'regencia',1], [221,226,'sintaxe'], [227,240,'sintaxe',1],
    [261,265,'regencia'], [266,266,'regencia',1], [267,270,'regencia',2],
    [281,290,'ortografia'], [291,300,'ortografia',1],
    [1001,1005,'conjuntos'], [1006,1008,'numericos',1], [1009,1010,'bases'],
    [1012,1012,'numericos'], [1014,1018,'aritmetica'], [1019,1020,'regra',1],
    [1021,1022,'proporcao'], [1023,1024,'juros'], [1025,1028,'medidas'], [1029,1029,'tempo'],
    [1033,1034,'produtos'], [1036,1037,'polinomios'], [1038,1038,'sistemas'],
    [1039,1039,'moper'], [1040,1040,'matrizes'], [1041,1042,'funcoes'],
    [1044,1044,'exponenciais'], [1045,1045,'exponenciais',1],
    [1048,1048,'sequencias'], [1049,1049,'sequencias',1],
    [1054,1057,'euler',1], [1060,1060,'euler'], [1061,1064,'geometria',1],
    [1065,1067,'espacial'], [1068,1068,'espacial',1], [1071,1071,'tales'],
    [1072,1072,'pitagoras'], [1074,1074,'circulo'], [1075,1076,'trigonometria'],
    [1078,1078,'analitica'], [1080,1080,'circunferencia'],
    [1081,1085,'estatistica',1], [1086,1089,'estatistica'], [1090,1090,'estatistica',1],
    [1092,1093,'combinatoria'], [1094,1095,'combinatoria',1], [1096,1097,'combinatoria'],
    [1098,1100,'probabilidade'], [1501,1503,'sistema'], [1504,1504,'ubuntu'],
    [1510,1511,'compactados'], [1514,1515,'word'], [1521,1527,'calc'],
    [1528,1529,'planilhas'], [1531,1531,'graficos',1], [1532,1532,'graficos'],
    [1539,1539,'apps',2], [1540,1540,'apps',1], [1541,1542,'apps'],
    [1544,1544,'intranet'], [1546,1546,'intranet',1], [1552,1553,'navegador',1],
    [1567,1572,'comunicacao'], [1574,1576,'comunicacao',1],
    [1590,1593,'backup'], [1596,1599,'nuvem'], [1600,1600,'backup',1]
  ];
  function organizar(materia, grupos) {
    const porNumero = new Map();
    for (const grupo of grupos.values()) {
      for (const item of grupo.teoria) {
        const numero=+item.ficha.numero;
        porNumero.set(numero, {grupo, item});
        const referencia=aulas.find(([de,ate])=>numero>=de && numero<=ate);
        if (referencia) {
          const [,,codigo,indice=0]=referencia;
          item.aula=ParnamirimVideos[materia][codigo][indice];
          if (!item.aula || !grupo.aulas.includes(item.aula)) throw Error('Aula fora do assunto na ficha ' + numero);
        }
        if (aplicacoes[numero]) {
          item.aplicacao=grupo.questoes.find(q=>+q.ficha.numero===aplicacoes[numero]);
          if (!item.aplicacao) throw Error('Atividade de outro assunto na ficha ' + numero);
        }
      }
    }
    const roteiro = new Map();
    for (const [numero, exercicios, objetivo, prova=[]] of metas[materia]) {
      const {grupo, item} = porNumero.get(numero);
      const treino = exercicios.map(n => grupo.questoes.find(q => +q.ficha.numero === n));
      if (treino.some(q => !q) || roteiro.has(grupo.id)) throw Error('Meta inválida na ficha ' + numero);
      grupo.meta = {ficha:item, treino, objetivo, prova, ordem:roteiro.size+1};
      roteiro.set(grupo.id, grupo);
    }
    if (roteiro.size !== grupos.size) throw Error('Faltam metas de ' + materia);
    return roteiro;
  }

  function letraCorreta(item) {
    return item.ficha.cards.find(c => c.titulo === 'GABARITO')?.texto.match(/^([ABCD])\s*·/i)?.[1] || '';
  }
  function resultado(item, resposta) {
    if (!resposta) return 'pendente';
    return item.ficha.cards[resposta.escolha]?.titulo === letraCorreta(item) ? 'acerto' : 'erro';
  }
  function progresso(meta, leitura, resposta) {
    const situacao = leitura(meta.ficha);
    const erros = meta.treino.filter(q => resultado(q, resposta(q)) === 'erro');
    const novas = meta.treino.filter(q => !resposta(q));
    const acertos = meta.treino.length - novas.length - erros.length;
    const proxima = erros[0] || novas[0];
    return {situacao, erros, acertos, proxima, concluida:situacao === 'finalizado' && !proxima};
  }
  return {organizar, letraCorreta, resultado, progresso};
})();
