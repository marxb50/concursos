/* Central visual das fichas e questões de Parnamirim. */
const ParnamirimFichasUI = (() => {
  const e = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const materias = ['portugues', 'matematica', 'informatica'];
  const pratica=ParnamirimPratica;
  const situacoes = {novo:'Não lido', lido:'Lido', finalizado:'Finalizado'};
  const storageKey = 'memoria-viva-parnamirim-fichas-v1';
  const normalizar = texto => texto.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR').trim();
  const slug = texto => normalizar(texto).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  // Assuntos das fichas ligados às aulas já catalogadas por conteúdo.
  const codigosDeAulas = {
    portugues: {
      'proposito-comunicativo':'proposito',
      'tipos-e-sequencias-de-texto':'tipos',
      'explicacao-e-argumentacao':'tipos proposito',
      'generos-institucionais-e-cotidianos':'generos proposito',
      'generos-jornalisticos-e-digitais':'generos',
      'informacao-explicita-e-parafrase':'leitura',
      'inferencia-apoiada-no-texto':'leitura',
      'pressupostos-e-subentendidos':'leitura',
      'denotacao-conotacao-e-efeitos-expressivos':'semantica',
      'variacao-linguistica-e-registro':'variacao',
      'referenciacao-e-coesao':'coesao',
      'conectores-e-relacoes-de-sentido':'coesao sintaxe',
      'coerencia-e-consistencia-do-texto':'coesao',
      'progressao-tematica':'paragrafo coesao',
      'ideia-central-e-paragrafacao':'paragrafo',
      'citacao-e-vozes-no-texto':'citacao',
      'substantivos-adjetivos-artigos-e-numerais':'classes',
      'pronomes-verbos-e-locucoes':'classes',
      'adverbios-preposicoes-conjuncoes-e-interjeicoes':'classes',
      'relacoes-de-sentido-entre-palavras':'hiperonimos semantica',
      'sujeito-predicado-e-periodo-simples':'sintaxe classes',
      'complementos-e-demais-termos-da-oracao':'regencia',
      'coordenacao-e-oracoes-substantivas':'sintaxe',
      'oracoes-adjetivas-e-adverbiais':'sintaxe pontuacao',
      'concordancia-verbal':'concordancia',
      'concordancia-nominal':'concordancia',
      'regencia-e-crase':'regencia',
      'pontuacao-e-efeitos-de-sentido':'pontuacao',
      'ortografia-grafia-e-hifen':'ortografia',
      'tonicidade-e-acentuacao':'ortografia'
    },
    matematica: {
      'conjuntos-e-sistemas-de-numeracao':'conjuntos bases numericos',
      'operacoes-divisibilidade-e-proporcao':'aritmetica numericos regra',
      'porcentagem-juros-e-medidas':'proporcao juros medidas tempo',
      'algebra-equacoes-e-matrizes':'polinomios produtos sistemas matrizes moper',
      'funcoes-e-sequencias':'funcoes exponenciais sequencias',
      'geometria-plana-e-espacial':'geometria euler espacial',
      'perimetros-areas-e-volumes':'geometria espacial medidas',
      'tales-trigonometria-e-geometria-analitica':'tales pitagoras trigonometria analitica circulo circunferencia',
      'estatistica-tabelas-e-graficos':'estatistica',
      'combinatoria-e-probabilidade':'combinatoria probabilidade'
    },
    informatica: {
      'windows-ubuntu-arquivos-e-pastas':'sistema ubuntu compactados linux',
      'word-writer-e-documentos-google':'word writer',
      'planilhas-funcoes-e-graficos':'planilhas calc graficos',
      'powerpoint-impress-e-apresentacoes-google':'slides',
      'desenho-equacoes-e-formularios':'apps',
      'redes-internet-e-intranet':'intranet',
      'navegacao-e-dados-locais':'navegador',
      'correio-eletronico':'email',
      'pesquisa-e-sintaxe-de-termos':'busca',
      'redes-sociais-e-compartilhamento-de-midia':'comunicacao',
      'mensagens-voz-video-e-colaboracao':'comunicacao',
      'virus-worms-spyware-e-ameacas':'malware seguranca',
      'antivirus-quarentena-e-firewall':'firewall',
      'copia-de-seguranca-e-restauracao':'backup',
      'nuvem-versoes-e-permissoes':'nuvem backup'
    }
  };
  const catalogo = Object.fromEntries(materias.map(id => {
    const grupos = new Map();
    for(const lote of ParnamirimFichasDados[id].lotes){
      for(const ficha of lote.fichas){
        const assunto = slug(ficha.subtitulo);
        if(!grupos.has(assunto)){
          const codigos = (codigosDeAulas[id][assunto]||'').split(' ').filter(Boolean);
          const aulas = codigos.flatMap(codigo=>ParnamirimVideos[id][codigo]||[]);
          grupos.set(assunto,{id:assunto,nome:ficha.subtitulo,teoria:[],questoes:[],codigos,
            aulas:[...new Map(aulas.map(aula=>[aula[0],aula])).values()]});
        }
        grupos.get(assunto)[lote.tipo].push({id:id+'/'+ficha.numero,ficha,lote});
      }
    }
    return [id,ParnamirimRoteiro.organizar(id,grupos)];
  }));
  const selecoes = new Map();
  const ultimosAssuntos = new Map();
  const banco=pratica.indexar(catalogo);
  let diario=null;
  let host, aoNavegar, materia = 'portugues', busca = '', respostas = {}, leituras = {}, storageOk = true;
  let refazendo = '', buscaGlobal=false;

  function assuntoAtual() {
    const assuntos = catalogo[materia];
    return assuntos.get(ultimosAssuntos.get(materia)) || sugerir(materia) || assuntos.values().next().value;
  }
  function selecao() {
    const chave = materia+'/'+assuntoAtual().id;
    if(!selecoes.has(chave))selecoes.set(chave,{ficha:assuntoAtual().meta.ficha.id,questao:'',situacao:''});
    return selecoes.get(chave);
  }
  function abrir(id, assunto) {
    if(!materias.includes(id))return;
    materia=id;
    buscaGlobal=false;
    if(catalogo[id].has(assunto))ultimosAssuntos.set(id,assunto);
    ultimosAssuntos.set(id,assuntoAtual().id);
    busca='';
    refazendo='';
  }
  function abrirLegado(id,codigo) {
    if(!materias.includes(id))return;
    const grupos=[...catalogo[id].values()];
    const assunto=grupos.find(grupo=>grupo.codigos[0]===codigo) || grupos.find(grupo=>grupo.codigos.includes(codigo));
    abrir(id,assunto?.id);
  }
  function rota() {
    return '#parnamirim/estudo/'+materia+'/'+assuntoAtual().id;
  }
  function situacaoDo(item) {
    return ['lido','finalizado'].includes(leituras[item.id]) ? leituras[item.id] : 'novo';
  }
  function obterFicha() {
    const estado = selecao();
    const {teoria,meta}=assuntoAtual();
    const itens = [meta.ficha,...teoria.filter(item=>item!==meta.ficha)].filter(item=>!estado.situacao||situacaoDo(item)===estado.situacao);
    const indice = Math.max(0,itens.findIndex(item=>item.id===estado.ficha));
    return {itens,indice,item:itens[indice] || null};
  }
  function salvar() {
    try {
      const posicoes=Object.fromEntries([...selecoes].map(([id,estado])=>[id,{ficha:estado.ficha,questao:estado.questao}]));
      localStorage.setItem(storageKey,JSON.stringify({respostas,leituras,materia,assuntos:Object.fromEntries(ultimosAssuntos),posicoes,diario}));
    }
    catch (_) { storageOk = false; }
  }
  function carregar() {
    try {
      const valor = JSON.parse(localStorage.getItem(storageKey)||'null');
      diario=pratica.recuperar(valor?.diario,banco);
      if (valor && valor.respostas && typeof valor.respostas === 'object' && !Array.isArray(valor.respostas)) respostas=valor.respostas;
      if (valor && valor.leituras && typeof valor.leituras === 'object' && !Array.isArray(valor.leituras)) leituras=valor.leituras;
      if (materias.includes(valor?.materia)) materia=valor.materia;
      for (const id of materias) {
        const assunto=valor?.assuntos?.[id];
        if (catalogo[id].has(assunto)) ultimosAssuntos.set(id,assunto);
        for (const grupo of catalogo[id].values()) {
          const chave=id+'/'+grupo.id;
          const posicao=valor?.posicoes?.[chave];
          if (!posicao) continue;
          const ficha=grupo.teoria.find(item=>item.id===posicao.ficha) || grupo.meta.ficha;
          const questao=grupo.questoes.find(item=>item.id===posicao.questao);
          selecoes.set(chave,{ficha:ficha.id,questao:questao?.id||'',situacao:''});
        }
      }
    } catch (_) { storageOk=false; }
  }
  function respostaDa(item) {
    const valor=respostas[item.id];
    return valor && Number.isInteger(valor.escolha) && valor.escolha>=0 && valor.escolha<4 ? valor : null;
  }
  const resultado = item => ParnamirimRoteiro.resultado(item,respostaDa(item));
  const progresso = grupo => ParnamirimRoteiro.progresso(grupo.meta,situacaoDo,respostaDa);

  function sugerir(id, depoisDe=null) {
    const grupos=[...catalogo[id].values()];
    const inicio=grupos.indexOf(depoisDe)+1;
    const naOrdem=grupos.slice(inicio).concat(grupos.slice(0,inicio));
    const abertas=naOrdem.filter(g=>g!==depoisDe).map(g=>({grupo:g,...progresso(g)})).filter(p=>!p.concluida);
    const sugestao=abertas.find(p=>p.erros.length)
      || abertas.find(p=>p.proxima && (p.acertos || p.situacao!=='novo'))
      || abertas.find(p=>p.proxima) || abertas[0];
    return sugestao?.grupo;
  }
  function proximaMeta() {
    const grupo=sugerir(materia,assuntoAtual());
    return grupo?{id:materia,grupo}:null;
  }
  function pendencias() {
    const erros=[], revisoes=[], vencidas=[], futuras=[], dia=pratica.hoje();
    for (const id of materias) {
      for (const grupo of catalogo[id].values()) {
        for (const item of grupo.questoes) {
          const r=respostaDa(item);
          if (!r)continue;
          const entrada={id,grupo,item,r};
          if (resultado(item)==='erro') erros.push(entrada);
          else if (pratica.venceu(r,dia)) vencidas.push(entrada);
          else if (ReviewCore.dateOk(r.proxima)) futuras.push(entrada);
        }
        for (const item of grupo.teoria) {
          if (situacaoDo(item)==='lido') revisoes.push({id,grupo,item});
        }
      }
    }
    const porData=(a,b)=>a.r.proxima.localeCompare(b.r.proxima);
    return {erros,revisoes,vencidas:vencidas.sort(porData),futuras:futuras.sort(porData)};
  }
  function renderRevisoes() {
    const {erros,revisoes,vencidas,futuras}=pendencias();
    const lista=(itens,titulo,tipo='questao')=>itens.length?`<h3>${titulo} (${itens.length})</h3>
      <ul>${itens.map(({id,grupo,item,r})=>`<li><button type="button" data-pnf-revisar="${tipo}" data-materia="${id}" data-assunto="${grupo.id}" data-item="${item.id}">
        <small>${e(ParnamirimFichasDados[id].nome)} · ${e(grupo.nome)}${r?.proxima&&ReviewCore.dateOk(r.proxima)?' · '+pratica.exibirData(r.proxima):''}${r?.duvida?' · Com dúvida':''}${r?.motivo && Object.hasOwn(pratica.motivos,r.motivo)?' · '+pratica.motivos[r.motivo]:''}</small>
        <strong>${tipo==='questao'?'Refazer atividade':'Reler ficha'} ${e(item.ficha.numero)} · ${e(item.ficha.titulo)} →</strong></button></li>`).join('')}</ul>`:'';
    const total=erros.length+revisoes.length+vencidas.length;
    const datas=new Map();
    for (const {r} of futuras)datas.set(r.proxima,(datas.get(r.proxima)||0)+1);
    const agenda=futuras.length?`<details class="pnf-agenda"><summary>Próxima revisão em ${pratica.exibirData(futuras[0].r.proxima)} · Ver agenda</summary>
      <p>Os intervalos são de 1, 3, 7 e 15 dias. Acertou com dúvida? A questão volta amanhã.</p>
      <ul>${[...datas].map(([data,n])=>`<li>${pratica.exibirData(data)} · ${n} ${n===1?'questão':'questões'}</li>`).join('')}</ul></details>`:'';
    return `<details class="pnf-review" id="pnf-revisoes">
      <summary>Minhas revisões <b>${total}</b></summary>
      <div class="pnf-review-list">${total?lista(erros,'Atividades para refazer')+lista(vencidas,'Revisar hoje')+lista(revisoes,'Fichas para reler','ficha'):'<p>Nenhuma revisão pendente. Erros, fichas marcadas como Lido e questões que chegarem à data de revisão aparecerão aqui.</p>'}${agenda}</div>
    </details>`;
  }
  function renderMaterias() {
    return materias.map(id=>{
      const grupos=[...catalogo[id].values()];
      const feitas=grupos.filter(grupo=>progresso(grupo).concluida).length;
      return `<button type="button" data-pnf-subject="${id}" aria-pressed="${id===materia}">${e(ParnamirimFichasDados[id].nome)}
        <small>${feitas} de ${grupos.length} metas</small><progress max="${grupos.length}" value="${feitas}" aria-label="Metas concluídas em ${e(ParnamirimFichasDados[id].nome)}"></progress></button>`;
    }).join('');
  }
  function botaoSeguinte() {
    const prox=proximaMeta();
    if (!prox) return '<button class="pn-action" type="button" data-pnf-jump="pnf-revisoes">Ver minhas revisões ↑</button>';
      const nome=prox.grupo.nome;
    return `<button type="button" class="pn-action" data-pnf-next="${prox.grupo.id}" data-materia="${prox.id}">${progresso(prox.grupo).erros.length?'Retomar':'Próxima meta'} · ${e(nome)} →</button>`;
  }
  function botaoTreinar(grupo) {
    const {proxima}=progresso(grupo);
    if(!proxima)return '';
    const ordem=grupo.meta.treino.indexOf(proxima)+1;
    return `<button type="button" class="pn-action" data-pnf-practice="${proxima.id}">${resultado(proxima)==='erro'?'Refazer':'Fazer'} atividade ${ordem} de ${grupo.meta.treino.length} →</button>`;
  }
  function botaoAplicacao(item) {
    if(!item.aplicacao)return '<button class="pn-action" type="button" data-pnf-jump="pnf-training-title">Atividades do assunto ↓</button>';
    const texto=respostaDa(item.aplicacao)?'Refazer atividade':'Praticar esta ficha';
    return `<button type="button" class="pn-action" data-pnf-apply="${item.aplicacao.id}">${texto} →</button>`;
  }
  function renderMeta(grupo,item) {
    const {ficha,treino,objetivo,prova,ordem}=grupo.meta;
    if(item && item!==ficha){
      return `<section class="pnf-goal" aria-labelledby="pnf-topic-title"><div>
        <div class="pnf-goal-meta"><strong>Estudo livre · Ficha ${item.ficha.numero}</strong>
        <button class="pnf-link" type="button" data-pnf-read="${ficha.id}" data-pnf-resume>Retomar meta ${ordem} →</button></div>
        <h3 id="pnf-topic-title" tabindex="-1">${e(item.ficha.titulo)}</h3>
        <p>${situacoes[situacaoDo(item)]} · ${item.aplicacao?'Atividade '+item.aplicacao.ficha.numero+' da ficha':'Treino geral do assunto'}</p>
        </div><div class="pnf-goal-action">${botaoAplicacao(item)}</div></section>`;
    }
    const {situacao,acertos,proxima,concluida,erros}=progresso(grupo);
    const total=treino.length;
    const verbo=situacao==='novo'?'Ler':'Rever';
    const leitura=`<button type="button" class="pn-action" data-pnf-read="${ficha.id}">${verbo} ficha ${ficha.ficha.numero} →</button>`;
    const acao=concluida?botaoSeguinte():(erros.length || (proxima && situacao!=='novo'))?botaoTreinar(grupo):leitura;
    const historico=prova.length?`<a href="${e(ParnamirimPlano.perfis.prefeitura.caderno)}" target="_blank" rel="noopener noreferrer">Prova da Prefeitura 2015 · ${prova.map(n=>'Q'+n).join(' e ')} ↗</a>`:'';
    const estado=concluida?'Meta concluída ✓':erros.length?'Revise seu erro':!proxima?'Falta finalizar a ficha':'Meta '+String(ordem).padStart(2,'0');
    return `<section class="pnf-goal" aria-labelledby="pnf-topic-title">
      <div><div class="pnf-goal-meta"><strong>${estado}</strong>${historico}</div>
        <h3 id="pnf-topic-title" tabindex="-1">${e(objetivo)}</h3>
        <p>Ficha ${ficha.ficha.numero} · ${situacoes[situacao]} <span aria-hidden="true">/</span> ${acertos} de ${total} ${total===1?'atividade correta':'atividades corretas'}</p>
      </div>
      <div class="pnf-goal-action">${acao}</div>
    </section>`;
  }
  let indiceBusca;
  function indexarBusca() {
    const entradas=[];
    for(const id of materias)for(const grupo of catalogo[id].values()){
      const nome=ParnamirimFichasDados[id].nome;
      const termos=grupo.id==='planilhas-funcoes-e-graficos'?'excel calc':'';
      const incluir=(tipo,titulo,item)=>{
        const numero=item?.ficha.numero;
        entradas.push({id,nome,grupo,tipo,titulo,numero,item,
          chave:normalizar([nome,tipo,numero,titulo,item?'':grupo.nome,termos].join(' '))});
      };
      incluir('Meta',grupo.meta.objetivo);
      for(const item of grupo.teoria)incluir('Ficha',item.ficha.titulo,item);
      for(const item of grupo.questoes)incluir('Atividade',item.ficha.titulo,item);
    }
    return entradas;
  }
  function resultadosBusca() {
    const consulta=normalizar(busca);
    if(!consulta)return '';
    indiceBusca??=indexarBusca();
    const termos=consulta.split(/\s+/);
    const numero=consulta.match(/^(?:(ficha|atividade|questao)\s*)?#?0*(\d+)$/);
    const encontrados=indiceBusca.filter(r=>{
      if(!buscaGlobal&&r.id!==materia)return false;
      if(!numero)return termos.every(t=>r.chave.includes(t));
      return r.numero&&Number(r.numero)===Number(numero[2])&&
        (!numero[1]||r.tipo===(numero[1]==='ficha'?'Ficha':'Atividade'));
    });
    const peso=r=>{
      if(r.numero===consulta||normalizar(r.titulo)===consulta)return 0;
      if(r.tipo==='Meta')return (r.grupo.id==='planilhas-funcoes-e-graficos'&&['excel','calc'].includes(consulta))
        || normalizar(r.titulo+' '+r.grupo.meta.ficha.ficha.titulo).includes(consulta)?1:3;
      return r.tipo==='Ficha'?2:4;
    };
    const resultados=encontrados.map(r=>({...r,peso:peso(r)})).sort((a,b)=>a.peso-b.peso ||
      Number(b.id===materia)-Number(a.id===materia) || Number(a.numero||a.grupo.meta.ordem)-Number(b.numero||b.grupo.meta.ordem));
    if(!resultados.length)return `<p role="status">Nenhum resultado ${buscaGlobal?'nas três matérias. Tente outro termo.':'em '+e(ParnamirimFichasDados[materia].nome)+'. Para ampliar a busca, marque “Todas as matérias”.'}</p>`;
    return `<p role="status">${resultados.length===1?'1 resultado':resultados.length+' resultados'}${resultados.length>30?' · Mostrando os 30 primeiros. Digite mais um termo para filtrar.':''}</p>
      <ul>${resultados.slice(0,30).map(({id,nome,grupo,tipo,titulo,item,numero})=>`<li><button type="button" data-pnf-result="${grupo.id}" data-materia="${id}" data-card="${tipo==='Ficha'?item.id:''}" data-question="${tipo==='Atividade'?item.id:''}">
        <small>${e(nome)} · ${e(grupo.nome)}</small><strong>${tipo} ${numero||grupo.meta.ordem} · ${e(titulo)}</strong></button></li>`).join('')}</ul>`;
  }
  function rotuloAssunto(assunto) {
    const lidas=assunto.teoria.filter(item=>situacaoDo(item)==='lido').length;
    const erros=assunto.questoes.filter(item=>resultado(item)==='erro').length;
    const nome=String(assunto.meta.ordem).padStart(2,'0')+' · '+assunto.nome;
    return [nome,progresso(assunto).concluida?'Meta concluída':'',erros?erros+' para refazer':'',lidas?lidas+' para reler':''].filter(Boolean).join(' · ');
  }
  function renderEscolha(itens, atual, tipo) {
    const fichas = tipo==='ficha';
    const meta=assuntoAtual().meta;
    const principais=(fichas?[meta.ficha]:meta.treino).filter(item=>itens.includes(item));
    const opcoes = lista=>lista.map(item=>{
      const estado = fichas ? situacoes[situacaoDo(item)] : ({acerto:'Correta',erro:'Refazer'})[resultado(item)];
      return `<option value="${e(item.id)}" ${item===atual?'selected':''}>${e(item.ficha.numero)} · ${e(item.ficha.titulo)}${estado&&estado!=='Não lido'?' · '+estado:''}</option>`;
    }).join('');
    const outras=itens.filter(item=>!principais.includes(item));
    const menu=(principais.length?`<optgroup label="Meta deste assunto">${opcoes(principais)}</optgroup>`:'')
      +(outras.length?`<optgroup label="Para aprofundar">${opcoes(outras)}</optgroup>`:'');
    return `<div class="pnf-navigator ${fichas?'':'pnf-activity-picker'}">
      <label>Escolher ${fichas?'ficha':'atividade'}<select data-pnf-item="${tipo}" ${itens.length?'':'disabled'}>${menu||'<option>Nenhuma ficha com este progresso</option>'}</select></label>
      ${fichas?`<label>Progresso<select data-pnf-progress><option value="">Todas as fichas</option>${Object.entries(situacoes).map(([id,nome])=>`<option value="${id}" ${selecao().situacao===id?'selected':''}>${nome}</option>`).join('')}</select></label>`:''}
    </div>`;
  }
  function renderProcesso(ficha,id='pnf-process-title') {
    const fluxo=ficha.fluxo_central;
    return `<section class="pnf-process" aria-labelledby="${id}"><h4 id="${id}">${e(fluxo.titulo)}</h4><ol>${fluxo.passos.map((passo,i)=>`<li><span aria-hidden="true">${i+1}</span><div><strong>${e(passo.titulo)}</strong><p>${e(passo.sub)}</p></div></li>`).join('')}</ol><p class="pnf-tip">${e(fluxo.alerta_rodape)}</p></section>`;
  }
  function renderLateral(ficha) {
    return renderBloco(ficha.bloco_lateral.titulo,ficha.bloco_lateral.itens);
  }
  function renderBloco(titulo,itens) {
    return itens.length?`<aside class="pnf-side"><h4>${e(titulo)}</h4><ul>${itens.map(item=>`<li>${e(item)}</li>`).join('')}</ul></aside>`:'';
  }
  function renderTeoria(ficha) {
    return `<section class="pnf-example-grid" aria-label="Exemplos e pistas">${ficha.cards.map((card,i)=>`<article class="pnf-example"><span class="pnf-example-n">${String(i+1).padStart(2,'0')}</span><h4>${e(card.titulo)}</h4><div class="pnf-example-body"><span class="pnf-mini-icon" aria-hidden="true">${['✎','⌁','✳','▤','↗','✓'][i]}</span><p>${e(card.texto)}</p></div></article>`).join('')}</section>`;
  }
  function cardDe(ficha,titulo) { return ficha.cards.find(card=>card.titulo===titulo); }
  function conselho(motivo) {
    switch(motivo){
      case 'leitura':return 'Antes de olhar as opções, diga com suas palavras o que o enunciado pede.';
      case 'distracao':return 'Confira números, palavras como “não” e “exceto” e a letra marcada antes de confirmar.';
      case 'conteudo':return 'Revise o conceito na ficha e tente explicá-lo com um exemplo seu antes de refazer.';
      default:return '';
    }
  }
  function renderDepoisDaQuestao(item) {
    const grupo=assuntoAtual(), {ficha,treino}=grupo.meta;
    const selecionada=obterFicha().item;
    const aplicacao=selecionada?.aplicacao===item;
    const daMeta=treino.includes(item);
    const {concluida,proxima,acertos}=progresso(grupo);
    const base=aplicacao?selecionada:ficha;
    const reler=`<button type="button" class="pnf-link" data-pnf-read="${base.id}">Rever ficha ${base.ficha.numero} ↑</button>`;
    if (resultado(item)==='erro') {
      return `<div class="pnf-after">
        <span>Esta questão entrou em <strong>Minhas revisões</strong>.</span>
        <div>${daMeta||aplicacao?reler:'<button type="button" class="pnf-link" data-pnf-jump="pnf-fichas-title">Rever as fichas ↑</button>'}
        <button type="button" class="pn-action" data-pnf-apply="${item.id}">Tentar sem gabarito →</button></div>
      </div>`;
    }
    if (aplicacao) return `<div class="pnf-after">${reler}<button type="button" class="pn-action" data-pnf-read="${ficha.id}" data-pnf-resume>Retomar meta →</button></div>`;
    if (!daMeta) {
      const extra=grupo.questoes.find(q=>!treino.includes(q)&&!respostaDa(q));
      return `<div class="pnf-after"><button type="button" class="pnf-link" data-pnf-jump="pnf-topic-title">Voltar à meta ↑</button>
        ${extra?`<button type="button" class="pn-action" data-pnf-training="${extra.id}">Próxima atividade extra →</button>`:''}</div>`;
    }
    const placar=`${acertos} de ${treino.length} ${treino.length===1?'acerto':'acertos'}`;
    if (concluida) return `<div class="pnf-after"><strong>Meta concluída · ${placar}</strong>${botaoSeguinte()}</div>`;
    if (proxima) return `<div class="pnf-after"><strong>${placar} na meta</strong>${botaoTreinar(grupo)}</div>`;
    return `<div class="pnf-after"><span>${placar}. Para concluir a meta, finalize a ficha quando entender o conteúdo.</span>
      <div>${reler}<button type="button" class="pn-action" data-pnf-finish>Entendi · finalizar ficha ${ficha.ficha.numero}</button></div></div>`;
  }
  function renderQuestao(item, noDiario=false) {
    const ficha=item.ficha;
    const resposta=noDiario?diario.respostas[diario.indice]:refazendo===item.id?null:respostaDa(item);
    const rascunho=noDiario?diario.rascunho:null;
    const gabarito=cardDe(ficha,'GABARITO'), comentario=cardDe(ficha,'COMENTÁRIO')||cardDe(ficha,'RESOLUÇÃO');
    const letra=ParnamirimRoteiro.letraCorreta(item), acerto=pratica.correta(item,resposta);
    const data=ReviewCore.dateOk(resposta?.proxima)?pratica.exibirData(resposta.proxima):'';
    const registrarErro=resposta&&!acerto?`<label class="pnf-causa">Por que errei?
      <select name="motivo" data-pnf-reason="${item.id}"><option value="">Escolher motivo (opcional)</option>${Object.entries(pratica.motivos).map(([id,nome])=>`<option value="${id}" ${resposta.motivo===id?'selected':''}>${nome}</option>`).join('')}</select></label>
      <p class="pnf-conselho" role="status">${conselho(resposta.motivo)}</p>`:'';
    return `<form class="pnf-question-form" ${noDiario?'data-pnf-daily-form':'data-pnf-question'}="${e(item.id)}">
      <fieldset class="pnf-answer-grid" ${resposta?'disabled':''}><legend>${resposta?'Confira sua escolha':'Marque uma alternativa'}</legend>${ficha.cards.slice(0,4).map((card,i)=>{
        const marca=!resposta?'':card.titulo===letra?'is-correct':resposta.escolha===i?'is-wrong':'';
        return `<label class="pnf-answer ${marca}"><input type="radio" name="pnf-choice" value="${i}" required ${(resposta||rascunho)?.escolha===i?'checked':''}><span class="pnf-answer-letter">${e(card.titulo)}</span><span>${e(card.texto)}${marca?`<small>${marca==='is-wrong'?'Sua resposta · incorreta':acerto?'Sua resposta · correta':'Resposta correta'}</small>`:''}</span></label>`;
      }).join('')}</fieldset>
      <div class="pnf-question-actions">${resposta?`<span class="pnf-mark ${acerto?'is-correct':'is-wrong'}" role="status">${acerto?'Resposta correta':'Confira a resolução'}</span>${acerto&&!noDiario?`<button type="button" class="pnf-link" data-pnf-apply="${item.id}">Refazer sem gabarito</button>`:''}`:
        `<label class="pnf-doubt"><input type="checkbox" name="duvida" ${rascunho?.duvida?'checked':''}> Respondi com dúvida</label>
        <button type="submit" class="pnf-check">Conferir resposta <span aria-hidden="true">→</span></button>`}</div>
      ${resposta?`<section class="pnf-feedback ${acerto?'':'is-wrong'}" tabindex="-1"><h4>${acerto?'Confira o raciocínio':'Resposta e comentário'}</h4><p><strong>Gabarito ${e(letra)}.</strong> ${e(gabarito?.texto.replace(/^([ABCD])\s*·\s*/i,'')||'')}</p><p>${e(comentario?.texto||'')}</p>
        ${registrarErro}
        ${data?`<p class="pnf-next-review">${resposta.duvida?'Você marcou dúvida. ':''}${pratica.venceu(resposta,pratica.hoje())?'Revisão disponível em Minhas revisões.':'Próxima revisão em '+data+'.'}</p>`:''}
        ${noDiario?`<div class="pnf-after"><span>${acerto?'':'Questão salva em Minhas revisões.'}</span><button class="pn-action" type="button" data-pnf-daily="avancar">${diario.indice===diario.ids.length-1?'Ver resultado':'Próxima questão'} →</button></div>`:renderDepoisDaQuestao(item)}</section>`:''}
    </form>`;
  }
  function renderResumo(ficha) {
    const completar=(valores)=>`<ul>${valores.map(valor=>`<li>${e(valor)}</li>`).join('')}</ul>`;
    return `<div class="pnf-summary-grid">
      <article class="pnf-summary-card pnf-how"><h4>COMO CAI</h4><p>${e(ficha.como_cai)}</p></article>
      <article class="pnf-summary-card pnf-example-fast"><h4>EXEMPLO RÁPIDO</h4><p>${e(ficha.exemplo_rapido)}</p></article>
      <article class="pnf-summary-card pnf-trap"><h4>PEGADINHA</h4><p>${e(ficha.pegadinha)}</p></article>
      <article class="pnf-summary-card"><h4>PASSO MENTAL</h4>${completar(ficha.passo_mental)}</article>
      <article class="pnf-summary-card"><h4>LEMBRE RÁPIDO</h4>${completar(ficha.lembre_rapido)}</article>
    </div>
    <div class="pnf-fix"><strong>Para fixar</strong>${ficha.para_fixar.map(pergunta=>`<span><i aria-hidden="true"></i>${e(pergunta)}</span>`).join('')}</div>
    <p class="pnf-source">${e(ficha.base_legal)}</p>`;
  }
  function renderProgresso(item, rodape=false) {
    const estado = situacaoDo(item);
    return `<div class="pnf-reading-state">
      <strong class="pnf-state pnf-state-${estado}" ${rodape?'':'role="status"'}>${situacoes[estado]}</strong>
      <div class="pnf-state-actions" role="group" aria-label="Progresso da ficha">
        <button type="button" data-pnf-status="lido" aria-pressed="${estado==='lido'}">Lido · revisar depois${estado==='lido'?' ✓':''}</button>
        <button type="button" data-pnf-status="finalizado" aria-pressed="${estado==='finalizado'}">Finalizado · entendi${estado==='finalizado'?' ✓':''}</button>
      </div>
    </div>`;
  }
  function renderTreino(assunto) {
    const {treino}=assunto.meta;
    const questoes = [...treino,...assunto.questoes.filter(q=>!treino.includes(q))];
    const {acertos,proxima}=progresso(assunto);
    const ficha=obterFicha().item;
    const atual = questoes.find(item=>item.id===selecao().questao) || ficha?.aplicacao || proxima || questoes.find(item=>!respostaDa(item)) || questoes[0];
    const indice = questoes.indexOf(atual);
    const rotulo=ficha?.aplicacao===atual?`Atividade da ficha ${ficha.ficha.numero}`:treino.includes(atual)?`Meta · Atividade ${indice+1} de ${treino.length}`:'Atividade extra';
    const {titulo,dados}=pratica.separarApoio(atual.ficha);
    const pista=atual.apoio?.ficha;
    return `<section class="pnf-training" aria-labelledby="pnf-training-title">
      <header class="pnf-section-heading"><h3 id="pnf-training-title" tabindex="-1">Atividades</h3><span>${acertos} de ${treino.length} ${treino.length===1?'acerto':'acertos'} na meta · ${questoes.filter(respostaDa).length} de ${questoes.length} no assunto</span></header>
      <div class="pnf-training-body">
        ${renderEscolha(questoes,atual,'questao')}
        <h4 id="pnf-question-title" tabindex="-1"><small>${e(ParnamirimFichasDados[materia].nome)} · ${rotulo} · ${refazendo===atual.id?'Nova tentativa':'Questão autoral'}</small>Atividade ${e(atual.ficha.numero)} · ${e(assunto.nome)}</h4>
        <p class="pnf-prompt">${e(atual.ficha.conceito_chave)}</p>
        ${renderBloco(titulo,dados)}
        ${renderQuestao(atual)}
        <details class="pnf-dica"><summary>Ver pistas e roteiro de resolução</summary>${pista?renderBloco('Ficha '+pista.numero+' · '+pista.titulo,[pista.conceito_chave]):''}${renderProcesso(atual.ficha,'pnf-question-process')}</details>
        ${respostaDa(atual)&&refazendo!==atual.id&&atual.apoio?`<details class="pnf-dica"><summary>Revisar ficha ${e(atual.apoio.ficha.numero)} · ${e(atual.apoio.ficha.titulo)}</summary><p>${e(atual.apoio.ficha.conceito_chave)}</p>${renderResumo(atual.apoio.ficha)}</details>`:`<p class="pnf-source">${e(atual.ficha.base_legal)}</p>`}
        <div class="pnf-training-nav">
          <button type="button" data-pnf-training="${e(questoes[indice-1]?.id)}" ${indice===0?'disabled':''}>← Atividade anterior</button>
          <span>${indice+1} de ${questoes.length}</span>
          <button type="button" data-pnf-training="${e(questoes[indice+1]?.id)}" ${indice===questoes.length-1?'disabled':''}>Próxima atividade →</button>
        </div>
      </div>
    </section>`;
  }
  function renderFicha(item,indice,total) {
    const ficha=item.ficha, grupo=assuntoAtual(), daMeta=grupo.meta.ficha===item;
    const {proxima,concluida}=progresso(grupo);
    const repetir=refazendo && refazendo===selecao().questao && banco.get(refazendo)?.grupo===grupo;
    const acao=repetir?`<button type="button" class="pn-action" data-pnf-jump="pnf-question-title">Refazer atividade ${e(banco.get(refazendo).item.ficha.numero)} ↓</button>`
      : daMeta && concluida ? botaoSeguinte() : daMeta && proxima ? botaoTreinar(grupo)
      : botaoAplicacao(item);
    return `<article class="pnf-card" aria-labelledby="pnf-title">
      <div class="pnf-card-heading"><div><p>${daMeta?'Ficha da meta':'Ficha extra'} · ${e(ficha.numero)} · ${e(grupo.nome)}</p><h4 id="pnf-title" tabindex="-1">${e(ficha.titulo)}</h4></div>${ProfessorUI.button('ficha-parnamirim',item.id)}</div>
      ${renderProgresso(item)}
      <div class="pnf-top-grid">
        <section class="pnf-concept"><span>CONCEITO-CHAVE</span><p>${e(ficha.conceito_chave)}</p></section>
        ${renderProcesso(ficha)}
        ${renderLateral(ficha)}
      </div>
      ${renderTeoria(ficha)}
      <details class="pnf-more"><summary>Resumo, pegadinhas e perguntas para fixar</summary>${renderResumo(ficha)}</details>
      ${renderProgresso(item,true)}
      <div class="pnf-bottom-nav">
        <button type="button" data-pnf-ficha="-1" ${indice===0?'disabled':''}>← Ficha anterior</button>
        ${acao}
        <button type="button" data-pnf-ficha="1" ${indice===total-1?'disabled':''}>Próxima ficha →</button>
      </div>
    </article>`;
  }
  function renderAulas(assunto,item) {
    const destaque=item?.aula;
    const aulas=destaque?[destaque,...assunto.aulas.filter(a=>a!==destaque)]:assunto.aulas;
    return `<section class="pnf-aulas" aria-labelledby="pnf-aulas-title">
      <header class="pnf-section-heading"><h3 id="pnf-aulas-title" tabindex="-1">Aulas no YouTube</h3><span>${assunto.aulas.length} ${assunto.aulas.length===1?'aula':'aulas'}</span></header>
      <ul>${aulas.map(([id,titulo,canal,,segundos])=>`<li><a href="https://www.youtube.com/watch?v=${e(id)}" target="_blank" rel="noopener noreferrer">${id===destaque?.[0]?`<span>Para a ficha ${item.ficha.numero}</span>`:''}<strong>${e(titulo)} ↗</strong><small>${e(canal)} · ${Math.floor(segundos/60)} min ${String(segundos%60).padStart(2,'0')} s</small></a></li>`).join('')}</ul>
    </section>`;
  }
  function detalhesDiario() {
    return diario.ids.map((id,i)=>{
      const entrada=banco.get(id), r=diario.respostas[i];
      return {...entrada,r,acertou:pratica.correta(entrada.item,r)};
    });
  }
  function renderChamada() {
    const fim=diario?.indice===6;
    const titulo=fim?'Treino concluído':diario?'Continuar treino':'Treino de hoje';
    const legenda=fim?detalhesDiario().filter(x=>x.acertou).length+' de 6 acertos · Ver resultado':
      diario?diario.respostas.length+' de 6 · Treino misto':'Treino misto · 2 por matéria';
    return `<button type="button" class="pnf-daily-open" data-pnf-daily="abrir" aria-haspopup="dialog" aria-controls="pnf-diario">
      <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
        <rect x="5" y="5" width="22" height="23" rx="4"/><path d="M5 12h22M11 3v5M21 3v5M11 20l3 3 7-7"/></svg>
      <span><strong>${titulo}</strong><small>${legenda}</small></span><span aria-hidden="true">→</span></button>`;
  }
  function renderBalanco() {
    const itens=detalhesDiario();
    const acertos=itens.filter(x=>x.acertou).length;
    const revisar=itens.filter(x=>!x.acertou||x.r.duvida).sort((a,b)=>Number(a.acertou)-Number(b.acertou));
    const materiasHtml=materias.map(id=>{
      const daMateria=itens.filter(x=>x.materia===id);
      return `<li><span>${e(ParnamirimFichasDados[id].nome)}</span><strong>${daMateria.filter(x=>x.acertou).length} de ${daMateria.length}</strong></li>`;
    }).join('');
    const pontos=revisar.map(({item,materia,grupo,apoio,r,acertou})=>{
      const causa=Object.hasOwn(pratica.motivos,r.motivo)?pratica.motivos[r.motivo]:'Erro';
      const destino=apoio?'Ficha '+apoio.ficha.numero+' · '+apoio.ficha.titulo:'Ver assunto · '+grupo.nome;
      return `<li><button type="button" data-pnf-help="${item.id}">
        <small>${e(ParnamirimFichasDados[materia].nome)} · ${acertou?'Acerto com dúvida':causa}</small>
        <strong>${e(destino)}</strong><span aria-hidden="true">→</span></button></li>`;
    }).join('');
    return `<div class="pnf-balance"><h3 id="pnf-daily-title" tabindex="-1">Você acertou ${acertos} de ${itens.length}</h3>
      <ul class="pnf-by-subject">${materiasHtml}</ul>
      ${pontos?`<h4>O que revisar primeiro</h4><p>Abra o material e tente a questão de novo, sem o gabarito.</p>
        <ul class="pnf-recommendations">${pontos}</ul>`:'<p>Você acertou todas sem marcar dúvidas. Acompanhe as próximas datas em <strong>Minhas revisões</strong>.</p>'}
      <div class="pnf-after"><button type="button" class="pnf-link" data-pnf-daily="novo">Fazer outro treino</button>
        <button type="button" class="pn-action" data-pnf-daily="fechar">Voltar ao estudo</button></div></div>`;
  }
  function motivoDaQuestao(atual) {
    if(!atual||diario.respostas[diario.indice])return '';
    const anterior=respostaDa(atual.item);
    if(anterior&&!pratica.correta(atual.item,anterior))return 'Você errou esta questão. Tente outra vez.';
    if(pratica.venceu(anterior,pratica.hoje())){
      return anterior.duvida?'Você acertou com dúvida. Tente de novo.':'Chegou o dia de revisar esta questão.';
    }
    if(!anterior&&atual.apoio&&situacaoDo(atual.apoio)!=='novo'){
      return 'Para fixar o que você leu na ficha '+atual.apoio.ficha.numero+'.';
    }
    return '';
  }
  function mostrarDiario(corrigiu=false) {
    const modal=host.querySelector('#pnf-diario');
    const fim=diario.indice===diario.ids.length;
    const titulo=fim?'Resultado do treino':'Questão '+(diario.indice+1)+' de '+diario.ids.length;
    const atual=banco.get(diario.ids[diario.indice]);
    const apoio=atual&&pratica.separarApoio(atual.item.ficha);
    const origem=motivoDaQuestao(atual);
    const barra=detalhesDiario().map(({acertou,r},i)=>`<i class="${r?(acertou?'acerto':'erro'):i===diario.indice?'atual':''}"></i>`).join('');
    modal.innerHTML=`<div class="pnf-daily-head"><div><strong>${titulo}</strong><div class="pnf-daily-steps" aria-hidden="true">${barra}</div></div>
      <button type="button" data-pnf-daily="fechar">${fim?'Fechar':'Pausar'} <span aria-hidden="true">×</span></button></div>
      ${storageOk?'':'<p role="status" class="pnf-storage-note">O progresso está disponível apenas nesta sessão.</p>'}
      ${fim?renderBalanco():`<div class="pnf-training-body">
        <h3 id="pnf-daily-title" tabindex="-1"><small>${e(ParnamirimFichasDados[atual.materia].nome)} · Questão autoral ${atual.item.ficha.numero}</small>
          ${origem?`<span class="pnf-origem">${e(origem)}</span>`:''}
          ${e(atual.item.ficha.conceito_chave)}</h3>
        ${renderBloco(apoio.titulo,apoio.dados)}
        ${renderQuestao(atual.item,true)}
        </div>`}`;
    if(!modal.open)modal.showModal();
    const foco=modal.querySelector(corrigiu?'.pnf-feedback':'#pnf-daily-title');
    foco.focus({preventScroll:true});
    if(corrigiu)foco.scrollIntoView({block:'nearest'});
    else modal.scrollTop=0;
  }
  function acaoDiario(acao,ajuda) {
    const modal=host.querySelector('#pnf-diario');
    if(acao==='fechar'||ajuda){
      modal.close();
      if(ajuda){
        const {materia:id,grupo,apoio}=banco.get(ajuda);
        abrir(id,grupo.id);
        abrirFicha((apoio||grupo.meta.ficha).id);
        selecao().questao=ajuda;
        refazendo=ajuda;
        aoNavegar();
        redraw();
        irPara(apoio?'pnf-title':'pnf-fichas-title');
      }else redraw('[data-pnf-daily="abrir"]');
      return;
    }
    const dia=pratica.hoje();
    if(acao==='novo'||!pratica.recuperar(diario,banco,dia)){
      const ids=pratica.selecionar(banco,respostaDa,situacaoDo,dia,acao==='novo'?diario.ids:[]);
      diario={dia,ids,indice:0,respostas:[]};
    }else if(acao==='avancar' && diario.respostas[diario.indice]){
      diario.indice++;
      if(diario.indice===diario.ids.length)diario.dia=dia;
    }
    salvar();
    mostrarDiario();
  }
  function lerFormulario(form) {
    const dados=new FormData(form);
    const valor=dados.get('pnf-choice');
    return {escolha:valor===null?null:Number(valor),duvida:dados.has('duvida')};
  }
  function render() {
    diario=pratica.recuperar(diario,banco);
    const assunto=assuntoAtual();
    const assuntos=[...catalogo[materia].values()];
    const proximo=assuntos[assuntos.indexOf(assunto)+1];
    const {itens,indice,item}=obterFicha();
    return `<section class="pn-fichas" data-pnf-root aria-labelledby="pnf-library-title">
      <header class="pnf-header"><h2 id="pnf-library-title" tabindex="-1">Estudo guiado · Parnamirim</h2>${renderChamada()}${renderRevisoes()}</header>
      <dialog id="pnf-diario" aria-labelledby="pnf-daily-title"></dialog>
      <div class="pnf-subjects" role="group" aria-label="Escolher matéria">${renderMaterias()}</div>
      <div class="pnf-topic-picker">
        <label>Assunto<select id="pnf-assunto" data-pnf-subtopic>${assuntos.map(grupo=>`<option value="${grupo.id}" ${grupo===assunto?'selected':''}>${e(rotuloAssunto(grupo))}</option>`).join('')}</select></label>
        <div><label>Buscar em <span data-pnf-escopo>${buscaGlobal?'todas as matérias':e(ParnamirimFichasDados[materia].nome)}</span><input type="search" name="busca-parnamirim" data-pnf-search value="${e(busca)}" placeholder="Assunto, ficha ou atividade…" aria-controls="pnf-busca" autocomplete="off"></label>
        <label class="pnf-doubt"><input type="checkbox" data-pnf-global ${buscaGlobal?'checked':''}> Todas as matérias</label></div>
      </div>
      <div id="pnf-busca" class="pnf-search-results">${resultadosBusca()}</div>
      ${renderMeta(assunto,item)}
      <nav class="pnf-section-links" aria-label="Material deste assunto"><button type="button" data-pnf-jump="pnf-library-title">Assuntos ↑</button><button type="button" data-pnf-jump="pnf-fichas-title">Fichas</button><button type="button" data-pnf-jump="pnf-training-title">Atividades</button><button type="button" data-pnf-jump="pnf-aulas-title">YouTube</button></nav>
      <p class="pnf-storage-note" ${storageOk?'hidden':''} role="status">O navegador não salvou o histórico. Seu progresso fica disponível nesta sessão.</p>
      <section class="pnf-theory" aria-labelledby="pnf-fichas-title">
        <header class="pnf-section-heading"><h3 id="pnf-fichas-title" tabindex="-1">Fichas</h3><span>${assunto.teoria.filter(x=>situacaoDo(x)==='finalizado').length} de ${assunto.teoria.length} finalizadas no assunto</span></header>
        ${renderEscolha(itens,item,'ficha')}
        ${item?renderFicha(item,indice,itens.length):'<p class="pnf-empty">Nenhuma ficha com esse progresso neste assunto.</p>'}
      </section>
      ${renderTreino(assunto)}
      ${renderAulas(assunto,item)}
      <footer class="pnf-end"><button type="button" class="pnf-link" data-pnf-jump="pnf-library-title">Trocar matéria ou assunto ↑</button>${proximo?`<button type="button" class="pnf-link" data-pnf-result="${proximo.id}">Próximo assunto · ${e(proximo.nome)} →</button>`:''}</footer>
    </section>`;
  }
  function redraw(foco) {
    const atual=host?.querySelector('[data-pnf-root]');
    if(!atual)return;
    salvar();
    const container=document.createElement('div');container.innerHTML=render();
    atual.replaceWith(container.firstElementChild);
    ProfessorUI.refresh();
    if(foco)host.querySelector(foco)?.focus({preventScroll:true});
  }
  function irPara(id) {
    const alvo=document.getElementById(id);
    if(!alvo||!host.contains(alvo))return;
    if(alvo instanceof HTMLDetailsElement){
      alvo.open=true;
      alvo.querySelector('summary')?.focus({preventScroll:true});
    }
    alvo.focus({preventScroll:true});
    alvo.scrollIntoView({block:'start'});
  }
  function navegar(id,assunto,foco) {
    abrir(id,assunto);
    aoNavegar();
    redraw(foco);
  }
  function abrirFicha(id) {
    const grupo=assuntoAtual();
    Object.assign(selecao(),{ficha:id,situacao:'',questao:''});
    const proxima=obterFicha().item?.aplicacao||progresso(grupo).proxima;
    refazendo=proxima && resultado(proxima)==='erro' ? proxima.id : '';
  }
  function praticar(id) {
    selecao().questao=id;
    refazendo=respostas[id]?id:'';
    redraw();
    irPara('pnf-question-title');
  }
  function marcarLeitura(botao) {
    const item=obterFicha().item;
    if(!item)return;
    const estado=botao.dataset.pnfStatus;
    const noRodape=botao.closest('.pnf-reading-state').nextElementSibling?.matches('.pnf-bottom-nav');
    leituras[item.id]=estado;
    selecao().ficha=item.id;
    if(selecao().situacao&&selecao().situacao!==estado)selecao().situacao='';
    const botoes=`[data-pnf-status="${estado}"]`;
    redraw(noRodape?`.pnf-reading-state:has(+.pnf-bottom-nav) ${botoes}`:botoes);
  }
  function mount(area,navegarParaAssunto) {
    if(host)return;
    host=area;
    aoNavegar=navegarParaAssunto;
    carregar();
    abrir(materia);
    host.addEventListener('cancel',event=>{
      if(event.target.id==='pnf-diario'){
        event.preventDefault();
        acaoDiario('fechar');
      }
    },true);
    host.addEventListener('click',event=>{
      const botao=event.target.closest('[data-pnf-root] button');
      if(!botao||botao.disabled)return;
      const dados=botao.dataset;
      if(dados.pnfDaily||dados.pnfHelp){acaoDiario(dados.pnfDaily,dados.pnfHelp);return;}
      if(dados.pnfSubject){navegar(dados.pnfSubject,null,`[data-pnf-subject="${dados.pnfSubject}"]`);return;}
      if(dados.pnfStatus){marcarLeitura(botao);return;}
      if(dados.pnfJump){irPara(dados.pnfJump);return;}
      if(dados.pnfNext){
        abrir(dados.materia,dados.pnfNext);
        abrirFicha(assuntoAtual().meta.ficha.id);
        aoNavegar();
        redraw();
        irPara('pnf-library-title');
        return;
      }
      if(dados.pnfRevisar){
        abrir(dados.materia,dados.assunto);
        aoNavegar();
        if(dados.pnfRevisar==='questao'){
          const {apoio,grupo}=banco.get(dados.item);
          abrirFicha((apoio||grupo.meta.ficha).id);
          praticar(dados.item);
        }else{
          abrirFicha(dados.item);
          redraw();
          irPara('pnf-title');
        }
        return;
      }
      if(dados.pnfRead){
        abrirFicha(dados.pnfRead);
        redraw();
        irPara('pnfResume' in dados?'pnf-topic-title':'pnf-title');
        return;
      }
      if(dados.pnfApply){praticar(dados.pnfApply);return;}
      if(dados.pnfPractice){
        const meta=assuntoAtual().meta;
        if(meta.treino.some(q=>q.id===dados.pnfPractice))abrirFicha(meta.ficha.id);
        praticar(dados.pnfPractice);
        return;
      }
      if('pnfFinish' in dados){
        leituras[assuntoAtual().meta.ficha.id]='finalizado';
        redraw('.pnf-feedback');
        host.querySelector('.pnf-feedback')?.scrollIntoView({block:'nearest'});
        return;
      }
      if(dados.pnfResult){
        abrir(dados.materia||materia,dados.pnfResult);
        abrirFicha(dados.card||assuntoAtual().meta.ficha.id);
        if(dados.question){
          const apoio=banco.get(dados.question)?.apoio;
          if(apoio)abrirFicha(apoio.id);
          selecao().questao=dados.question;
        }
        aoNavegar();
        redraw();
        irPara(dados.question?'pnf-training-title':dados.card?'pnf-title':'pnf-topic-title');
        return;
      }
      if(dados.pnfTraining){
        selecao().questao=dados.pnfTraining;
        refazendo='';
        redraw();
        irPara('pnf-question-title');
        return;
      }
      if(dados.pnfFicha){
        const {itens,indice}=obterFicha();
        const item=itens[indice+Number(dados.pnfFicha)];
        if(item){selecao().ficha=item.id;selecao().questao='';refazendo='';redraw();irPara('pnf-title');}
      }
    });
    host.addEventListener('input',event=>{
      if(!event.target.matches('[data-pnf-search]'))return;
      busca=event.target.value;
      host.querySelector('#pnf-busca').innerHTML=resultadosBusca();
    });
    host.addEventListener('keydown',event=>{
      if(event.isComposing)return;
      const campo=host.querySelector('[data-pnf-search]');
      const botoes=[...host.querySelectorAll('#pnf-busca [data-pnf-result]')];
      const posicao=botoes.indexOf(event.target);
      if(event.target!==campo&&posicao<0)return;
      if(['ArrowUp','ArrowDown'].includes(event.key)&&botoes.length){
        event.preventDefault();
        const destino=posicao+(event.key==='ArrowDown'?1:-1);
        (botoes[destino]||campo).focus();
        return;
      }
      if(event.key==='Escape'){
        busca='';
        campo.value='';
        host.querySelector('#pnf-busca').replaceChildren();
        campo.focus();
        return;
      }
      if(event.target!==campo)return;
      if(event.key==='Enter'){
        event.preventDefault();
        host.querySelector('#pnf-busca [data-pnf-result]')?.click();
      }
    });
    host.addEventListener('change',event=>{
      const campo=event.target;
      if(campo.matches('[data-pnf-global]')){
        buscaGlobal=campo.checked;
        host.querySelector('[data-pnf-escopo]').textContent=buscaGlobal?'todas as matérias':ParnamirimFichasDados[materia].nome;
        host.querySelector('#pnf-busca').innerHTML=resultadosBusca();
        return;
      }
      if(campo.dataset.pnfReason){
        const id=campo.dataset.pnfReason;
        campo.form.querySelector('.pnf-conselho').textContent=conselho(campo.value);
        if(campo.closest('[data-pnf-daily-form]'))diario.respostas[diario.indice].motivo=campo.value;
        if(resultado(banco.get(id).item)==='erro')respostas[id].motivo=campo.value;
        salvar();
        if(!campo.closest('dialog'))host.querySelector('.pnf-review').outerHTML=renderRevisoes();
        return;
      }
      const formulario=campo.closest('[data-pnf-daily-form]');
      if(formulario){
        diario.rascunho=lerFormulario(formulario);
        salvar();
        return;
      }
      if(campo.matches('[data-pnf-subtopic]')){navegar(materia,campo.value,'[data-pnf-subtopic]');return;}
      if(campo.matches('[data-pnf-progress]')){selecao().situacao=campo.value;selecao().questao='';refazendo='';redraw('[data-pnf-progress]');return;}
      if(campo.dataset.pnfItem){
        selecao()[campo.dataset.pnfItem]=campo.value;
        if(campo.dataset.pnfItem==='ficha')selecao().questao='';
        refazendo='';
        redraw(`[data-pnf-item="${campo.dataset.pnfItem}"]`);
      }
    });
    host.addEventListener('submit',event=>{
      if(!event.target.matches('[data-pnf-question],[data-pnf-daily-form]'))return;
      event.preventDefault();
      const diarioId=event.target.dataset.pnfDailyForm;
      const id=diarioId||event.target.dataset.pnfQuestion;
      const {escolha,duvida}=lerFormulario(event.target);
      const item=banco.get(id)?.item;
      if(!item||escolha===null)return;
      if(diarioId && (id!==diario.ids[diario.indice] || diario.respostas[diario.indice]))return;
      if(!diarioId&&!assuntoAtual().questoes.includes(item))return;
      respostas[id]=pratica.registrar(item,respostaDa(item),escolha,duvida);
      if(diarioId){
        if(refazendo===id)refazendo='';
        diario.respostas.push({...respostas[id]});
        diario.rascunho=null;
        salvar();
        mostrarDiario(true);
        return;
      }
      selecao().questao=id;
      refazendo='';
      redraw('.pnf-feedback');
      host.querySelector('.pnf-feedback')?.scrollIntoView({block:'nearest'});
    });
  }
  return {mount,render,abrir,abrirLegado,rota};
})();
