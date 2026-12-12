/* Prática intercalada e revisão por data local. Compartilha as respostas das fichas. */
const ParnamirimPratica = (() => {
  const intervalos = [1, 3, 7, 15];
  const motivos = {conteudo:'Faltou conteúdo', leitura:'Interpretei mal', distracao:'Falta de atenção'};
  const hoje = (d=new Date()) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const dataCurta = new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
  const exibirData = dia => dataCurta.format(new Date(dia+'T12:00:00'));
  const correta = (item,r) => ParnamirimRoteiro.resultado(item,r)==='acerto';
  const venceu = (resposta,dia) => ReviewCore.dateOk(resposta?.proxima) && resposta.proxima<=dia;
  const escolhaValida = n => Number.isInteger(n) && n>=0 && n<4;

  function registrar(item, anterior, escolha, duvida, dia=hoje()) {
    if (!escolhaValida(escolha)) throw Error('Alternativa inválida');
    const acertou=correta(item,{escolha});
    const dados={
      escolha, duvida, dia,
      tentativas:(Number.isInteger(anterior?.tentativas)?anterior.tentativas:0)+1,
      erros:(Number.isInteger(anterior?.erros)?anterior.erros:0)+Number(!acertou),
      motivo:acertou?anterior?.motivo||'':''
    };
    if (!acertou) return {...dados, etapa:-1, proxima:null};

    // Acertar de novo antes do dia marcado não aumenta o intervalo.
    let etapa=0;
    if (!duvida && correta(item,anterior) && Number.isInteger(anterior.etapa) &&
        anterior.etapa>=0 && anterior.etapa<=intervalos.length) {
      if (anterior.etapa===intervalos.length || (ReviewCore.dateOk(anterior.proxima) && anterior.proxima>dia)) {
        return {...dados,etapa:anterior.etapa,proxima:anterior.proxima};
      }
      if (venceu(anterior,dia)) etapa=anterior.etapa+1;
    }
    return {...dados,etapa,proxima:etapa<intervalos.length?ReviewCore.plusDays(dia,intervalos[etapa]):null};
  }

  // O material original reúne dados e dicas no mesmo bloco. Em quatro questões
  // a última linha traz uma regra de resolução após os três dados do problema.
  function separarApoio(ficha) {
    const {titulo,itens}=ficha.bloco_lateral;
    if(titulo==='TEXTO-BASE')return {titulo,dados:itens,pistas:[]};
    const dados=[],pistas=[];
    for(const linha of itens) {
      // Tabelas, matrizes e células usam "rótulo: valor numérico".
      const valor=/:.*\d/.test(linha);
      (valor?dados:pistas).push(linha);
    }
    return {titulo:'Dados da questão',dados,pistas};
  }

  function indexar(catalogo) {
    const banco=new Map();
    for (const [materia,grupos] of Object.entries(catalogo)) {
      for (const grupo of grupos.values()) {
        const {ficha,treino}=grupo.meta;
        for (const item of grupo.questoes) {
          const apoio=treino.includes(item)?ficha:grupo.teoria.find(f=>f.aplicacao===item);
          banco.set(item.id,{item,materia,grupo,apoio});
        }
      }
    }
    return banco;
  }

  function selecionar(banco, respostaDa, situacaoDo, dia=hoje(), anteriores=[]) {
    const materias=new Map();
    for (const entrada of banco.values()) {
      const {item,materia,grupo,apoio}=entrada;
      if (!materias.has(materia)) materias.set(materia,[]);
      const r=respostaDa(item);
      const erro=r && !correta(item,r);
      const estudou=apoio && situacaoDo(apoio)!=='novo';
      const meta=grupo.meta.treino.includes(item);
      // Todos os assuntos podem entrar. Em igualdade, prefere itens com ficha específica.
      const prioridade=erro?0:venceu(r,dia)?1:r?6:estudou?2:meta?3:apoio?4:5;
      materias.get(materia).push({...entrada,prioridade,data:r?.proxima||r?.dia||'',repetida:anteriores.includes(item.id)});
    }
    const rodadas=[[],[]];
    for (const fila of materias.values()) {
      const usados=new Set();
      for(const rodada of rodadas) {
        // Alterna assuntos dentro da matéria, sem deixar erros ou revisões para trás.
        fila.sort((a,b)=>Number(a.repetida)-Number(b.repetida) || a.prioridade-b.prioridade ||
          a.data.localeCompare(b.data) || Number(usados.has(a.grupo))-Number(usados.has(b.grupo)));
        const alvo=fila.shift();
        if (!alvo) break;
        usados.add(alvo.grupo);
        rodada.push(alvo);
      }
    }
    for (const rodada of rodadas) rodada.sort((a,b)=>a.prioridade-b.prioridade);
    if(rodadas[0].at(-1)?.materia===rodadas[1][0]?.materia && rodadas[1].length>1) {
      [rodadas[1][0],rodadas[1][1]]=[rodadas[1][1],rodadas[1][0]];
    }
    return rodadas.flat().map(r=>r.item.id);
  }

  function recuperar(treino,banco,dia=hoje()) {
    if (!ReviewCore.dateOk(treino?.dia) || !Array.isArray(treino.ids) ||
        treino.ids.length!==6 || new Set(treino.ids).size!==6 || treino.ids.some(id=>!banco.has(id)) ||
        !Array.isArray(treino.respostas) || treino.respostas.some(r=>!escolhaValida(r?.escolha)) ||
        !Number.isInteger(treino.indice) || treino.indice<0 || treino.indice>6 ||
        treino.respostas.length<treino.indice || treino.respostas.length>Math.min(treino.indice+1,6)) return null;
    if (treino.indice===6 && treino.dia!==dia) return null;
    return treino;
  }

  return {hoje,exibirData,venceu,correta,registrar,separarApoio,indexar,selecionar,recuperar,motivos};
})();
