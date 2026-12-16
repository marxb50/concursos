'use strict';
const $=s=>document.querySelector(s),app=$('#app');
const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plural=(n,s,p=s+'s')=>n+' '+(n===1?s:p);
const qt=n=>plural(n,'questão','questões');
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const barra=(a,b)=>`<div class="bar" aria-hidden="true"><i style="width:${b?a/b*100:0}%"></i></div>`;
const bt=(acao,conteudo,classe='',label='',disabled=false)=>`<button type="button" data-a="${e(acao)}" class="${classe}" ${label?'aria-label="'+e(label)+'"':''} ${disabled?'disabled':''}>${conteudo}</button>`;
const seta=icon('chev',18);
const star=()=>`<span class="star">${icon('star',19,'#ffcf38')}</span>`;
const mini=(acao,ic,label,classe='')=>bt(acao,icon(ic,22),'mini '+classe,label);
const titulo=(t,k='')=>`<div class="sec"><h2>${t}</h2>${k}</div>`;
const tag=(k,t,cls='')=>`<span class="tag ${cls}">${icon(k,16)} ${t}</span>`;
const sheet=(msg,acao,rotulo)=>`<dialog><h2>Treino em pausa</h2><p>${msg}</p>${bt(acao,rotulo,'primary')+bt('dismiss','Cancelar','plain wide')}</dialog>`;
let pilha=[{t:'inicio'}], timer, som;
const tela=()=>pilha.at(-1);
function navegar(t,id,extra={}){
 tela().pos=window.scrollY;pilha.push({t,id,...extra});render();
}
function aba(t){pilha=[{t:'inicio'}];if(t!=='inicio')pilha.push({t});render()}
function voltar(){
 if($('dialog[open]')){$('dialog[open]').remove();return true}
 if(pilha.length<2)return false;
 pilha.pop();render(tela().pos||0);return true;
}
window.voltarAndroid=voltar;
function aviso(s){
 const n=$('#recado');n.textContent=s;n.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>n.classList.remove('on'),2500);
}
function efeito(ok=true){
 if(S.toque)window.Android?.haptic?.();
 if(!S.sons||!window.AudioContext)return;
 try{
  som??=new AudioContext();if(som.state==='suspended')som.resume();
  (ok?[659,988]:[330]).forEach((hz,i)=>{
   const t=som.currentTime+i*.095, o=som.createOscillator(),g=som.createGain();
   o.frequency.value=hz;o.type='sine';g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.09,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+.24);
   o.connect(g).connect(som.destination);o.start(t);o.stop(t+.25);
  });
 }catch{}
}
function topbar(nome,extra='',back='back'){
 return `<header class="topbar">${mini(back,'back','Voltar')}<strong>${e(nome)}</strong>${extra||'<i></i>'}</header>`;
}
const tabs=[['inicio','home','Início'],['treinos','game','Treinos'],['revisao','review','Revisão'],['progresso','stats','Progresso']];
function nav(ativa){
 const n=pendentes().length+Object.values(S.lidas).filter(x=>x==='lido').length;
 return `<nav aria-label="Menu principal">${tabs.map(([v,i,l])=>`<button data-a="tab:${v}" ${v===ativa?'aria-current="page"':''}><span>${icon(i,23)}${v==='revisao'&&n?'<b>'+Math.min(99,n)+(n>99?'+':'')+'</b>':''}</span>${l}</button>`).join('')}</nav>`;
}
const avatar=(tipo)=>`<span class="tile ${tipo}">${dibujo(tipo)}</span>`;
const xpBtn=()=>bt('tab:progresso',star()+' '+S.pontos+' XP','xp','Progresso, '+S.pontos+' XP');
function resume(j){
 return bt('rodada:'+j.tipo,`<span class="tile sea">${icon('play',22,'currentColor')}</span><span class="grow"><small>Continuar de onde parei</small><strong>${e(j.nome)}</strong><small>Questão ${j.i+1} de ${j.ids.length}</small></span>${seta}`,'row resume');
}
function semanaUI(){
 return `<div class="week panel"><div class="between"><b>Últimos 7 dias</b><small>${plural(semana().filter(d=>S.dias[d]).length,'dia ativo','dias ativos')}</small></div><div class="days">${semana().map((d,i)=>{
 const letra=['D','S','T','Q','Q','S','S'][new Date(d+'T12:00:00').getDay()];
 return `<span class="${i===6?'today ':''}${S.dias[d]?'checked':''}" aria-label="${dataBR(d)} ${S.dias[d]?'com estudo':'sem estudo'}">${letra}<i>${S.dias[d]?icon('ok',17):Number(d.slice(-2))}</i></span>`}).join('')}</div></div>`;
}
function inicio(){
 const daily=S.jogos.dia;
 const j=daily?.fim&&daily.dataFim!==hoje()?null:daily;
 const n=j?.feitas.length||0,ultimo=S.jogos[S.ultimoJogo];
 const revisar=pendentes().length;
 const retomar=ultimo&&!ultimo.fim&&ultimo.tipo!=='dia';
 return `<header class="brand"><div class="brandart">${dibujo('logo')}</div><div class="grow"><h1>Parnamirim</h1><small>Agente Administrativo</small></div>${xpBtn()}${mini('config','tune','Preferências')}</header>
 <main>
 <section class="hero">
 <img class="bird" src="pipa.svg" alt="">
 <div class="hero-copy"><span class="eyebrow">${icon(j?.fim?'ok':'bolt',17,'#ffcc48')} ${j?.fim?'CONCLUÍDA':n?'EM ANDAMENTO':'DESAFIO DIÁRIO'}</span>
 <h2>${j?.fim?'Você conseguiu!':'Missão do dia'}</h2>
 <p>${j?.fim?j.feitas.filter(x=>x.ok).length+' de 6 acertos':j?n+' de 6 · Treino misto':'Treino misto · 6 questões'}</p>
 <div class="dots">${Array.from({length:6},(_,i)=>`<i class="${i<n?'done':''}"></i>`).join('')}</div></div>
 ${bt('daily',j?.fim?'Ver resultado':j?'Continuar':'Jogar agora','sun-btn').replace('</button>',icon('right',20)+'</button>')}
 </section>
 ${retomar?resume(ultimo):''}
 ${revisar&&(!retomar||ultimo.tipo!=='revisao')?bt('iniciar:revisao',icon('review',20)+'Revisar agora · '+qt(revisar)+seta,'plain wide revisar-agora'):''}
 ${titulo('Sua trilha',bt('buscar',icon('search',18)+'Buscar','textbtn'))}
 <div class="list">${materias.map(m=>{
 const a=metas(m),b=m.assuntos.length;
 return bt('materia:'+m.id,`${avatar(m.id)}<span class="grow"><span class="between"><strong>${m.nome}</strong><small>${a}/${b} metas</small></span>${barra(a,b)}</span>${seta}`,'row subject '+m.id,m.nome+', '+a+' de '+b+' metas concluídas')
 }).join('')}</div>
 ${S.ultimo&&F[S.ultimo]?titulo('Última leitura')+linhaFicha(F[S.ultimo]):''}
 ${semanaUI()}
 </main>`
}
function linhaGrupo(g){
 const feito=metaFeita(g), n=g.treino.filter(acertou).length;
 return bt('grupo:'+g.id,`<span class="num ${feito?'good':''}">${feito?icon('ok'):pad(g.ordem)}</span><span class="grow"><strong>${e(g.nome)}</strong><small>${feito?'Meta concluída':n?n+' de '+g.treino.length+' acertos na meta':plural(g.fichas.length,'ficha')+' · '+qt(g.questoes.length)}</small></span>${seta}`,'row '+g.m);
}
function materia(id){
 const m=M[id],feitas=metas(m);
 return topbar(m.nome,mini('buscar','search','Buscar'))+`<main class="${m.id}">
 <div class="intro"><div class="between">${avatar(id)}<div class="grow"><h1>${m.nome}</h1><small>${feitas} de ${m.assuntos.length} metas concluídas</small></div></div>
 ${barra(feitas,m.assuntos.length)}</div>
 ${bt('rapido:'+id,icon('game')+' Treinar só '+m.nome,'primary')}
 ${pendentes().some(q=>q.m===id)?bt('revisar:'+id,icon('review',18)+' Revisar '+m.nome,'plain wide revisar-agora'):''}
 ${titulo('Assuntos',bt('filtro',tela().filtro?'Ver todos':'Só pendentes','textbtn'))}
 <div class="list">${m.assuntos.filter(g=>!tela().filtro||!metaFeita(g)).map(linhaGrupo).join('')||'<p>Você concluiu todas as metas!</p>'}</div></main>`;
}
const estadoFicha=f=>S.lidas[f.id]==='fim'?'Finalizado':S.lidas[f.id]==='lido'?'Lido · reler':'Ficha '+f.id;
function linhaFicha(f){
 return bt('ficha:'+f.id,`<span class="tile small ${f.m}">${icon(S.lidas[f.id]==='fim'?'ok':'book')}</span><span class="grow"><strong>${e(f.titulo)}</strong><small>${M[f.m].nome} · ${estadoFicha(f)}</small></span>${seta}`,'row');
}
function linhaQuestao(q,info=''){
 return bt('questao:'+q.id,`<span class="grow"><small>${M[q.m].nome} · Atividade ${q.id}${info?' · '+e(info):''}</small><strong>${e(q.titulo)}</strong></span>${seta}`,'row');
}
let indiceBusca;
function resultados(termo){
 const materia=tela().materia;
 const incluir=x=>x&&(!materia||x.m===materia);
 const numero=normalize(termo).match(/^(?:(ficha|atividade|questao)\s*)?#?0*(\d+)$/);
 if(numero){
   const id=numero[2].padStart(3,'0'),tipo=numero[1];
   const f=(!tipo||tipo==='ficha')&&incluir(F[id])&&F[id],q=tipo!=='ficha'&&incluir(Q[id])&&Q[id];
   return f||q?'<div class="list">'+(f?linhaFicha(f):'')+(q?linhaQuestao(q):'')+'</div>':'<p role="status">Número não encontrado. Confira a ficha ou atividade.</p>';
 }
 const exemplos={portugues:['Crase','Pontuação'],matematica:['Porcentagem','Juros'],informatica:['Excel','Windows']};
 if(!termo.trim())return `<p class="muted">Busque um assunto, uma ficha ou o número de uma atividade.</p><div class="chips">${(exemplos[materia]||Object.values(exemplos).flat()).map(x=>bt('termo:'+x,x,'chip')).join('')}</div>`;
 indiceBusca??=[...grupos,...fichas,...todos].map(x=>{
 const g=x.g?G[x.g]:x;
 const nome=x.titulo||x.nome, busca=normalize([x.id,nome,g.nome,g.objetivo,M[x.m].nome,g.id.startsWith('planilhas')?'excel calc':'',x.conceito||x.enunciado||''].join(' '));
 return {x,nome:normalize(nome),busca};
 });
 const t=normalize(termo),words=t.split(/\s+/);
 const matches=indiceBusca.filter(r=>incluir(r.x)&&words.every(w=>r.busca.includes(w))).map(r=>({x:r.x,p:r.x.id===t||r.nome===t?0:r.nome.includes(t)?1:!r.x.g?2:r.x.conceito?3:4})).sort((a,b)=>a.p-b.p);
 return `<p role="status" class="muted">${matches.length?plural(matches.length,'resultado')+(matches.length>40?' · Refine para ver mais':''):'Nada encontrado. Tente outro termo.'}</p><div class="list">${matches.slice(0,40).map(({x})=>x.conceito?linhaFicha(x):x.enunciado?linhaQuestao(x):linhaGrupo(x)).join('')}</div>`;
}
function busca(){
 const t=tela().termo||'';
 const m=M[tela().materia];
 return topbar(m?'Buscar em '+m.nome:'Buscar nas matérias')+`<main><label class="search">${icon('search')}<input type="search" aria-label="Busca" id="query" enterkeyhint="search" value="${e(t)}" placeholder="Assunto ou número…" autocomplete="off"></label>${m?bt('ampliar','Buscar em todas as matérias','plain wide'):''}<div id="matches">${resultados(t)}</div></main>`;
}
function aulas(g,f){
 const lista=g.aulas.slice().sort((a,b)=>Number(b.id===f.aula)-Number(a.id===f.aula));
 return `<div id="aulas">${titulo('Aulas no YouTube')}<div class="list">${lista.map(a=>`<a class="row" href="https://www.youtube.com/watch?v=${a.id}"><span class="yt">${icon('video',24)}</span><span class="grow"><strong>${e(a.titulo)}</strong><small>${e(a.canal)} · ${Math.floor(a.segundos/60)} min</small></span>${icon('exit',17)}</a>`).join('')}</div><p class="note">Os vídeos abrem fora do app e precisam de internet.</p></div>`;
}
function listaFichas(g){
 return topbar('Fichas do assunto')+`<main><h1>${e(g.nome)}</h1><div class="list">${g.fichas.map(linhaFicha).join('')}</div></main>`;
}
function ler(f){
 const g=G[f.g],m=M[f.m],ix=g.fichas.indexOf(f),status=S.lidas[f.id],principal=f.id===g.principal;
 const ids=principal?g.treino:f.aplicacao?[f.aplicacao]:[];
 const n=ids.filter(acertou).length,feito=metaFeita(g);
 const proximo=m.assuntos.slice(g.ordem).find(x=>!metaFeita(x))||m.assuntos.find(x=>!metaFeita(x));
 const parte=(k,v)=>`<div class="expl"><b>${e(k)}</b><p>${e(v)}</p></div>`;
 return topbar(m.nome,mini('buscar','search','Buscar'))+`<main class="${m.id} lesson">
 <div class="over">ASSUNTO ${pad(g.ordem)} DE ${m.assuntos.length}</div>
 <h1>${e(g.nome)}</h1>
 <div class="jump">${bt('lista:'+g.id,icon('book',18)+'Fichas '+(ix+1)+'/'+g.fichas.length,'jumper')+bt('jump:atividades',icon('target',18)+'Atividades','jumper')+bt('jump:aulas',icon('video',18)+'Aulas','jumper')}</div>
 <article class="panel lesson-card">
 <div class="between"><span class="over">${principal?'FICHA DA META':'FICHA EXTRA'} · ${f.id}</span>${bt('favorita:'+f.id,icon('pin',21,S.favoritas[f.id]?'currentColor':'none'),'mini',S.favoritas[f.id]?'Remover dos favoritos':'Guardar nos favoritos')}</div>
 <h2>${e(f.titulo)}</h2>
 <p class="concept">${e(f.conceito)}</p>
 <div class="example">${parte('Exemplo',f.exemplo)}</div>
 <details><summary>Como resolver</summary>${f.passos.map((x,i)=>parte((i+1)+'. '+x.titulo,x.sub)).join('')}${parte('Na prova',f.comoCai)}${parte('Atenção',f.alerta)}</details>
 <details><summary>Mais exemplos e pegadinhas</summary>${f.cards.slice(1).map(c=>parte(c.titulo,c.texto)).join('')}${parte('Pegadinha',f.pegadinha)}</details>
 <details><summary>Para memorizar</summary>${parte(f.lateral.titulo,f.lateral.itens.join(' '))}${parte('Lembre destes pontos',f.lembrar.join(' · '))}</details>
 <div class="pair read">${bt('marcar:lido',icon('review',18)+'<span>Lido<small>Rever depois</small></span>','choice '+(status==='lido'?'active':''))}${bt('marcar:fim',icon('ok',18)+'<span>Finalizado<small>Já entendi</small></span>','choice '+(status==='fim'?'active':''))}</div>
 <div class="between booknav">${bt('trocar:-1',icon('prev',17)+'Anterior','textbtn','Ficha anterior',ix===0)}${bt('lista:'+g.id,'Ver fichas','textbtn')}${bt('trocar:1','Próxima'+seta,'textbtn','Próxima ficha',ix===g.fichas.length-1)}</div>
 </article>
 <section id="atividades">
 ${titulo('Atividades',ids.length?tag('ok',n+'/'+ids.length):'')}
 <div class="panel">
 <b>${principal?e(g.objetivo):ids.length?'Aplique o que você leu':'Prática geral do assunto'}</b>
 ${principal?`<p class="muted">${feito?'Meta concluída!':n===ids.length?'Finalize a ficha quando entender o conteúdo.':'Para concluir a meta, finalize a ficha e acerte '+(ids.length===1?'a questão.':'as '+ids.length+' questões.')}</p>`:''}
 ${bt('praticar:'+f.id,icon('game')+(ids.length?(n===ids.length?'Refazer ':'Praticar ')+qt(ids.length):'Treinar 5 questões'),'primary')}
 ${feito&&principal&&proximo?bt('grupo:'+proximo.id,'Próxima meta '+seta,'plain wide'):''}
 </div>
 <details class="panel compact"><summary>Todas as atividades (${g.questoes.length})</summary><div class="list">${g.questoes.map(q=>linhaQuestao(q,resposta(q)?acertou(q.id)?'Correta':'Refazer':'')).join('')}</div></details></section>
 ${aulas(g,f)}
 </main>`;
}
function jogoRow(k,tc,h,p,classe='sea'){
 return bt(k,`<span class="tile ${classe}">${icon(tc,26)}</span><span class="grow"><strong>${h}</strong><small>${p}</small></span>${seta}`,'row mode');
}
function treinos(){
 const abertos=Object.values(S.jogos).filter(j=>!j.fim).sort((a,b)=>Number(b.tipo===S.ultimoJogo)-Number(a.tipo===S.ultimoJogo));
 return `<main><h1>Treinos</h1>${abertos.length?titulo('Continuar')+'<div class="list">'+resume(abertos[0])+'</div>':''}
 ${abertos.length>1?`<details class="panel compact"><summary>Outros treinos em pausa (${abertos.length-1})</summary><div class="list">${abertos.slice(1).map(resume).join('')}</div></details>`:''}
 ${titulo('Escolha como jogar')}
 <div class="list">
 ${S.jogos.dia&&!S.jogos.dia.fim?'':jogoRow('daily','bolt','Missão do dia','2 questões de cada matéria','honey')}
 ${jogoRow('pares','game','Jogo de pares',S.memoria.jogo?.certos.length<4?'Continuar · '+S.memoria.jogo.certos.length+' de 4 pares':'Combine cartas · 12 temas','lav')}
 ${jogoRow('iniciar:rapida','random','Rodada rápida',S.jogos.rapida&&!S.jogos.rapida.fim?'Continuar rodada':'5 questões das três matérias','sea')}
 ${jogoRow('siminfo','timer','Simulado de 35 questões','Correção ao terminar · Modelo 2015')}
 ${linkHistorico()}
 ${jogoRow('tab:revisao','review','Revisar erros e dúvidas','Reforce o que precisa de atenção','coral')}
 </div>
 ${titulo('Por matéria')}
 <div class="list">${materias.map(m=>bt('rapido:'+m.id,avatar(m.id)+'<span class="grow"><strong>'+m.nome+'</strong><small>5 questões</small></span>'+seta,'row')).join('')}</div>
 ${S.ultimoResultado?.fim?titulo('Último resultado')+resumoLink(S.ultimoResultado):''}
 </main>`;
}
function resumoLink(j){
 return jogoRow('ultimo','cup',e(j.nome),j.feitas.filter(x=>x.ok).length+' de '+j.ids.length+' acertos · '+dataBR(j.dataFim),'honey')
}
const totalCertas=j=>j.feitas.filter(r=>r.ok).length;
function linkHistorico(){
 const ultimo=S.historico[0];
 return ultimo?jogoRow('historico','cup','Meus simulados','Última nota · '+totalCertas(ultimo)+'/35 · Ver gabaritos','honey'):'';
}
function historico(){
 return topbar('Meus simulados')+`<main><h1>Histórico</h1>
 <p>Melhor nota · ${S.recorde}/35. Toque em um simulado para rever a correção e treinar os erros.</p>
 <div class="list">${S.historico.map((j,i)=>{
   const n=totalCertas(j),ant=S.historico[i+1],delta=ant?n-totalCertas(ant):0;
   const tendencia=!ant?'':delta===0?' · Mesma nota':' · '+(delta>0?'+':'−')+plural(Math.abs(delta),'acerto');
   return jogoRow('prova:'+i,'timer','Simulado '+(S.simulados-i)+' · '+dataBR(j.dataFim),n+'/35 · '+nota(n,35)+tendencia);
 }).join('')}</div>
 <p class="note">Até ${LIMITE_SIMULADOS} resultados neste aparelho. A variação compara cada nota com a anterior.</p></main>`;
}
function simInfo(){
 return topbar('Simulado')+`<main><div class="simhead panel"><span class="tile honey">${icon('timer',30)}</span><h1>Ritmo de prova</h1>
 <p>Faça 35 questões autorais na distribuição da prova de Agente Administrativo da Prefeitura de Parnamirim de 2015.</p>
 ${materias.map((m,i)=>`<div class="between simrow">${avatar(m.id)}<b class="grow">${m.nome}</b>${i?10:15}</div>`).join('')}
 <p>Sem limite de tempo. Você pode pausar e trocar as respostas. O gabarito aparece ao terminar.</p>
 ${bt('iniciar:sim',S.jogos.sim&&!S.jogos.sim.fim?'Continuar simulado':'Começar simulado','primary')}
 </div>${linkHistorico()}${linkProva()}</main>`;
}
const linkProva=()=>`<a class="external" href="https://comperve.ufrn.br/conteudo/concursos/prefeitura_parnamirim_201501/provas/101.pdf">Prova de 2015 · Comperve ${icon('exit',17)}</a>`;
function revisao(){
 const qs=pendentes(),agora=hoje(),erros=qs.filter(q=>!resposta(q).ok),duvidas=qs.filter(q=>resposta(q).ok&&resposta(q).duvida);
 const pausa=S.jogos.revisao&&!S.jogos.revisao.fim;
 const reler=fichas.filter(f=>S.lidas[f.id]==='lido'),salvas=fichas.filter(f=>S.favoritas[f.id]);
 const futuro=todos.filter(q=>resposta(q)?.dia>agora).sort((a,b)=>resposta(a).dia.localeCompare(resposta(b).dia));
 const unicas=[...new Set(futuro.map(q=>resposta(q).dia))];
 const lista=(t,arr,fn)=>arr.length?titulo(t,`<small>${arr.length}</small>`)+`<div class="list">${arr.slice(0,tela().mais?arr.length:6).map(x=>fn(x)).join('')}</div>${arr.length>6&&!tela().mais?bt('mais','Ver lista completa','plain wide'):''}`:'';
 return `<main><h1>Revisão</h1><div class="panel rev">
 <div class="between"><div class="grow"><div class="over">PARA HOJE</div><h2>${qs.length?qt(qs.length):reler.length?plural(reler.length,'ficha')+' para reler':'Tudo em dia!'}</h2></div><span class="tile sea">${icon(qs.length?'review':'ok',30)}</span></div>
 <p>${qs.length?'Refaça os erros e as questões que chegaram à data de revisão.':reler.length?'Volte às fichas que você marcou como lidas.':'As questões erradas e as revisões agendadas aparecem aqui.'}</p>
 ${pausa?bt('rodada:revisao','Continuar revisão '+seta,'primary'):qs.length?bt('iniciar:revisao','Revisar '+qt(Math.min(6,qs.length))+icon('right'),'primary'):reler.length?bt('ficha:'+reler[0].id,'Reler ficha','primary'):bt('daily','Missão do dia '+seta,'primary')}
 </div>
 ${lista('Para refazer',erros,q=>linhaQuestao(q,'Erro'))}
 ${lista('Acertos com dúvida',duvidas,q=>linhaQuestao(q,'Revisar'))}
 ${lista('Revisões do dia',qs.filter(q=>resposta(q).ok&&!resposta(q).duvida),q=>linhaQuestao(q))}
 ${lista('Para reler',reler,linhaFicha)}
 ${lista('Favoritos',salvas,linhaFicha)}
 ${titulo('Próximas revisões')}
 <div class="panel">${unicas.map(d=>`<div class="between scheduled"><b>${dataBR(d)}</b><span>${qt(futuro.filter(q=>resposta(q).dia===d).length)}</span></div>`).join('')}
 <p class="muted">Um acerto volta no dia seguinte. Se acertar sem dúvida na revisão, os intervalos passam para 3, 7 e 15 dias. Acertou com dúvida? A questão volta em um dia.</p>
 </div></main>`;
}
function progresso(){
 const rs=Object.values(S.res),badges=conquistas(),quantos=grupos.filter(metaFeita).length,feitas=Object.values(S.lidas).filter(l=>l==='fim').length;
 const dif=grupos.map(g=>[g,g.questoes.filter(q=>resposta(q)&&!resposta(q).ok).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return `<main><div class="between"><h1>Progresso</h1>${mini('config','tune','Preferências')}</div>
 <div class="panel profile"><div class="between"><div class="grow"><div class="over">NÍVEL ${1+Math.floor(S.pontos/100)}</div><h2>${star()} ${S.pontos} XP</h2></div><img src="pipa.svg" alt=""></div>
 ${barra(S.pontos%100,100)}<small>Mais ${100-S.pontos%100} XP para o próximo nível</small></div>
 <div class="numbers"><div><b>${quantos}/55</b>Metas</div><div><b>${feitas}</b>Fichas finalizadas</div><div><b>${rs.length}</b>Questões feitas</div></div>
 ${semanaUI()}
 ${titulo('Desempenho')}<div class="panel"><small>Última resposta de cada questão</small>
 ${materias.map(m=>{
 const arr=m.assuntos.flatMap(g=>g.questoes).filter(resposta),n=arr.filter(q=>resposta(q).ok).length;
 return `<div class="stat ${m.id}"><div class="between"><b>${m.nome}</b><small>${n}/${arr.length} · ${nota(n,arr.length)}</small></div>${barra(n,arr.length)}</div>`}).join('')}
 ${S.simulados?'<p>Melhor simulado · '+S.recorde+' de 35 acertos</p>':''}</div>
 ${linkHistorico()}
 ${dif.length?titulo('Onde reforçar')+'<div class="list">'+dif.map(([g,n])=>jogoRow('grupo:'+g.id,'target',e(g.nome),M[g.m].nome+' · '+qt(n)+' para refazer','coral')).join('')+'</div>':''}
 ${titulo('Conquistas',`<small>${badges.filter(b=>b[3]).length} de ${badges.length}</small>`)}
 <div class="awards">${badges.map(([ic,a,b,c])=>`<div class="panel badge ${c?'earned':''}"><span>${icon(ic,26)}</span><strong>${a}</strong><small>${c?'Conquistado':b}</small></div>`).join('')}</div>
 <p class="note">+10 XP no primeiro acerto de cada questão, +5 ao finalizar uma ficha pela primeira vez e +3 por uma revisão no prazo ou depois dele, sem dúvida.</p></main>`;
}
function config(){
 return topbar('Preferências')+`<main>
 <h1>Do seu jeito</h1>
 <div class="list">${[['noite','Modo noturno'],['sons','Sons do treino'],['toque','Vibração ao responder'],['silencio','Reduzir animações'],['escala','Texto maior']].map(([k,l])=>{
 const on=k==='escala'?S.escala>1:S[k];return `<button data-a="toggle:${k}" class="row pref" role="switch" aria-checked="${on}">${l}<i></i></button>`
 }).join('')}</div>
 ${titulo('Sobre o app')}<div class="panel"><h3>Rota Parnamirim</h3>
 <p>Agente Administrativo • Prefeitura de Parnamirim, RN</p>
 <p>Estudo independente baseado na prova de 2015. As questões do app são autorais. Confira o edital da sua seleção para saber o conteúdo exigido.</p>
 <p>As fichas e os treinos funcionam offline. O progresso fica neste app, neste aparelho. Desinstalar apaga os dados locais.</p>
 ${linkProva()}<small>Versão 1.2.0 · Fonte Nunito, SIL OFL 1.1</small></div></main>`;
}
function pratica(j){
 const q=Q[j.ids[j.i]],m=M[q.m],r=j.feitas[j.i],sim=j.tipo==='sim',ultima=j.i===j.ids.length-1;
 const n=sim?Object.keys(j.escolhas).length:j.feitas.length;
 const sel=j.escolhas[j.i],duvida=j.duvidas[j.i];
 const atual=sim?'Simulado':j.tipo==='dia'?'Missão do dia':j.nome;
 const registro=resposta(q);
 const motivo=sim||r||!registro?'':!registro.ok?'Você errou esta questão. Tente de novo.':precisar(q)?registro.duvida?'Você marcou dúvida. Tente sem pistas.':'Chegou a hora de revisar.':'';
 const ctx=q.contexto.length?`<div class="contexto"><b>${q.m==='portugues'?'Texto-base':'Dados da questão'}</b>${q.contexto.map(t=>`<p>${e(t)}</p>`).join('')}</div>`:'';
 const opcoes=q.opcoes.map((texto,i)=>{
 const acerta=r&&i===q.correta,erra=r&&i===sel&&!acerta;
 return `<button type="button" data-a="opt:${i}" class="option ${acerta?'certa':erra?'errada':sel===i?'escolhida':''}" aria-pressed="${i===sel}" ${r?'disabled':''}><b>${'ABCD'[i]}</b><span class="grow">${e(texto)}</span>${acerta?icon('ok'):erra?icon('close'):''}</button>`}).join('');
 const base=`<header class="gamebar"><div class="between">${mini('back','pause','Pausar e voltar')}<div class="grow"><strong>${e(atual)}</strong>${barra(n,j.ids.length)}</div><span>${j.i+1}/${j.ids.length}</span>${sim?mini('grade','list','Folha de respostas'):''}</div></header>`;
 const feedback=r?`<section class="feedback ${r.ok?'acerto':'erro'}" id="correcao" tabindex="-1" role="status"><div class="between"><b>${icon(r.ok?'ok':'info')} ${r.ok?'Você acertou!':'Vamos revisar'}</b>${r.xp?tag('star','+'+r.xp+' XP','gold'):''}</div>
 <p><b>${'ABCD'[q.correta]}) ${e(q.opcoes[q.correta])}</b></p><p>${e(q.comentario)}</p>
 <small>${r.ok?r.dia?'Próxima revisão em '+dataBR(r.dia)+'.':'Ciclo de revisões concluído.':'Guardada em Revisão para uma nova tentativa.'}</small>
 ${!r.ok||r.duvida?bt(q.apoio?'ficha:'+q.apoio:'lista:'+q.g,icon('book',17)+(q.apoio?'Rever ficha':'Ver fichas do assunto'),'textbtn'):''}</section>`:'';
 const concluir=sim?ultima?'Folha de respostas':'Próxima':r?ultima?'Ver resultado':'Próxima questão':'Confirmar';
 return base+`<main class="quiz ${m.id}">
 <span class="over">${m.nome} · ${sim?'Questão '+(j.i+1):'Atividade '+q.id}</span>
 ${motivo?`<small class="motivo">${motivo}</small>`:''}
 <h1>${e(q.enunciado)}</h1>${ctx}
 <div class="opcoes" role="group" aria-label="Escolha uma alternativa">${opcoes}</div>
 ${!r?`<button class="doubt" data-a="duvida" role="checkbox" aria-checked="${!!duvida}"><i>${duvida?icon('ok',16):''}</i>Estou com dúvida</button>`:''}
 ${feedback}</main>
 <footer class="gamefoot">${sim&&j.i?mini('ant','prev','Questão anterior'):''}${bt('confere',concluir+icon('right',20),'primary','',!sim&&sel==null)}</footer>`;
}
function grade(j){
 const n=Object.keys(j.escolhas).length;
 const duvidas=j.ids.map((_,i)=>i).filter(i=>j.duvidas[i]);
 const proximaDuvida=duvidas.find(i=>i>j.i)??duvidas[0];
 return topbar('Folha de respostas')+`<main><h1>${n} de 35 respondidas</h1><p>Toque em um número para voltar à questão. O ponto laranja indica dúvida.</p>
 <div class="grid35">${j.ids.map((_,i)=>bt('ir:'+i,pad(i+1), (j.escolhas[i]!=null?'respondida ':'')+(j.duvidas[i]?'incerta':''),'Questão '+(i+1)+(j.escolhas[i]!=null?', respondida':'')+(j.duvidas[i]?', com dúvida':''))).join('')}</div>
 ${duvidas.length?bt('ir:'+proximaDuvida,'Rever dúvidas ('+duvidas.length+')','plain wide'):''}
 ${n===35?bt('entregar','Encerrar e ver gabarito','primary'):bt('ir:'+j.ids.findIndex((_,i)=>j.escolhas[i]==null),'Em branco ('+(35-n)+') · Ir à primeira','primary')}
 </main>`;
}
function resultado(j){
 const acertos=j.feitas.filter(r=>r.ok).length, xp=j.feitas.reduce((n,r)=>n+r.xp,0);
 const dif=j.ids.map((id,i)=>({i,q:Q[id],r:j.feitas[i]})).sort((a,b)=>Number(a.r.ok)-Number(b.r.ok)||Number(b.r.duvida)-Number(a.r.duvida));
 const revisar=dif.filter(x=>!x.r.ok||x.r.duvida),p=revisar[0];
 const reforco=p?bt(p.q.apoio?'ficha:'+p.q.apoio:'lista:'+p.q.g,`<span class="tile small sea">${icon('book')}</span><span class="grow"><small>${p.r.ok?'Acerto com dúvida':'Reforce este ponto'}</small><strong>${e(p.q.apoio?F[p.q.apoio].titulo:G[p.q.g].nome)}</strong></span>${seta}`,'row'):'';
 const g=G[j.grupo],prox=g&&M[g.m].assuntos.find(x=>!metaFeita(x)&&x!==g);
 const disciplina=j.tipo.startsWith('rev-')?j.tipo.slice(4):null;
 const continuar=(j.tipo==='revisao'||disciplina)&&pendentes().some(q=>(!disciplina||disciplina===q.m)&&!j.ids.includes(q.id));
 const acao=continuar?bt(disciplina?'revisar:'+disciplina:'iniciar:revisao','Próximo bloco de revisão '+seta,'primary'):g&&metaFeita(g)&&prox?bt('grupo:'+prox.id,'Próxima meta '+seta,'primary'):g&&!metaFeita(g)?bt('ficha:'+g.principal,'Voltar à ficha da meta '+seta,'primary'):bt('tab:inicio','Voltar ao início','primary');
 return topbar('Resultado',mini('tab:inicio','home','Início'))+`<main class="result">
 <div class="panel score"><img src="pipa.svg" alt=""><div><div class="over">${e(j.nome)}</div><h1>${acertos} de ${j.ids.length} ${acertos===1?'acerto':'acertos'}</h1>${xp?tag('star','+'+xp+' XP','gold'):tag('ok','Treino feito')}</div></div>
 ${g&&metaFeita(g)?'<p class="success">Meta concluída! Você finalizou a ficha e acertou o treino.</p>':g&&g.treino.every(acertou)?'<p>Acertos em dia. Marque a ficha como finalizada quando entender o conteúdo.</p>':''}
 <div class="panel">${materias.map(m=>{
 const a=dif.filter(x=>x.q.m===m.id);
 return a.length?`<div class="between scoreline"><b>${m.nome}</b><span>${a.filter(x=>x.r.ok).length} / ${a.length}</span></div>`:''
 }).join('')}</div>
 ${reforco}
 ${p?bt('refazer','Treinar erros e dúvidas '+icon('review',18),'primary'):''}
 ${acao}
 ${titulo('Gabarito comentado')}
 ${p&&revisar.length<dif.length?bt('filtro',tela().filtro?'Ver todas ('+dif.length+')':'Só erros e dúvidas ('+revisar.length+')','plain wide'):''}
 ${(tela().filtro?revisar:dif).map(({q,r,i})=>`<details class="panel compact"><summary><small class="${r.ok?'correct':'wrong'}">${r.ok?'Acerto':'Erro'}${r.duvida?' · Dúvida':''} · ${i+1}</small> ${e(q.enunciado)}</summary>
 ${q.contexto.length?`<p>${e(q.contexto.join(' '))}</p>`:''}
 <p>Sua resposta · ${'ABCD'[r.opcao]} · ${e(q.opcoes[r.opcao])}</p><p class="correct">Correta · ${'ABCD'[q.correta]} · ${e(q.opcoes[q.correta])}</p><p>${e(q.comentario)}</p>
 ${bt(q.apoio?'ficha:'+q.apoio:'lista:'+q.g,'Rever material '+seta,'textbtn')}</details>`).join('')}</main>`;
}
function render(pos=0){
 const v=tela(),id=v.id;
 const principal=tabs.some(([t])=>t===v.t);
 const views={inicio,treinos,progresso,revisao,config,historico,pares:exibirPares,materia:()=>materia(id),ficha:()=>ler(F[id]),
  lista:()=>listaFichas(G[id]),buscar:busca,siminfo:simInfo,partida:()=>pratica(v.j),grade:()=>grade(v.j),placar:()=>resultado(v.j)};
 document.documentElement.style.fontSize=16*S.escala+'px';document.body.classList.toggle('quiet',!!S.silencio);
 const raiz=document.documentElement;
 if(raiz.classList.contains('noite')!==!!S.noite){
   raiz.classList.toggle('noite',!!S.noite);window.Android?.night?.(!!S.noite);
 }
 app.innerHTML=(!storageOK?'<div class="warn">O progresso está disponível apenas nesta sessão.</div>':'')+views[v.t]()+(principal?nav(v.t):'');
 app.className=principal?'rootview':'subview';
 window.scrollTo(0,pos);
}
function abrirFicha(id,trocar=false){
 S.ultimo=id;salvar();
 if(trocar){tela().id=id;render()}else navegar('ficha',id);
}
function rodada(j){
 if(!j.fim){
   S.ultimoJogo=j.tipo;salvar();
   const aberta=pilha.findIndex(v=>v.t==='partida'&&v.j===j);
   if(aberta>=0){pilha.length=aberta+1;return render(tela().pos||0)}
 }
 navegar(j.fim?'placar':'partida',null,{j});
}
function novo(tipo,nome,ids,grupo){
 const atual=S.jogos[tipo];
 if(atual&&!atual.fim){
   if(['sim','dia','revisao','rapida'].includes(tipo)||M[tipo]||
      (tipo==='ficha'?atual.nome===nome:atual.ids.join()===ids.join()))return rodada(atual);
   tela().pendente={tipo,nome,ids,grupo};
   app.insertAdjacentHTML('beforeend',sheet('Já existe uma rodada de “'+e(atual.nome)+'”. Quer substituí-la? As respostas já corrigidas ficam salvas.','substituir','Começar nova rodada'));
   const dialogo=app.lastElementChild;
   dialogo.addEventListener('close',()=>dialogo.remove(),{once:true});
   dialogo.showModal();return;
 }
 const j=criar(tipo,nome,ids);j.grupo=grupo;rodada(j);
}
function proxima(j){
 if(j.i+1<j.ids.length){j.i++;salvar();render();return}
 if(j.tipo==='sim'){navegar('grade',null,{j});return}
 fecharJogo(j);
}
function fecharJogo(j){
 concluir(j);S.ultimoResultado=j;salvar();
 if(tela().t==='grade')pilha.pop();
 if(tela().t==='partida')pilha.pop();
 pilha.push({t:'placar',j});render();
 if(j.feitas.some(r=>r.ok)){
   efeito();
   if(!S.silencio&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const chuva=document.createElement('div');chuva.className='confete';chuva.setAttribute('aria-hidden','true');
     chuva.innerHTML=Array.from({length:32},(_,i)=>`<i style="left:${Math.random()*100}%;animation-delay:${Math.random()*.38}s;--g:${Math.round(Math.random()*600)}deg;background:${['#ffbf39','#03ab9a','#fc8060','#8a82ef'][i%4]}"></i>`).join('');
     app.append(chuva);setTimeout(()=>chuva.remove(),1900);
   }
 }
}
function acionar(acao,el){
 const [k,val]=acao.split(':'),v=tela(),j=v.j;
 switch(k){
 case 'back':return voltar();
 case 'pares':return navegar('pares');
 case 'paresde':v.esq=v.dir=undefined;v.err=false;v.msg='';return comecarPares(val);
 case 'ligar':return ligar(val,Number(acao.split(':')[2]));
 case 'saipares':delete S.memoria.jogo;salvar();return render();
 case 'tab':return aba(val);
 case 'prova':return rodada(S.historico[Number(val)]);
 case 'historico':case 'config':case 'siminfo':return navegar(k);
 case 'buscar':navegar(k,null,{materia:v.t==='materia'?v.id:F[v.id]?.m});$('#query').focus();return;
 case 'ampliar':v.materia=null;render();$('#query').focus();return;
 case 'materia':case 'lista':return navegar(k,val);
 case 'filtro':v.filtro=!v.filtro;return render(window.scrollY);
 case 'mais':v.mais=true;return render(window.scrollY);
 case 'termo':$('#query').value=val;v.termo=val;$('#matches').innerHTML=resultados(val);return;
 case 'grupo':
   if(v.t==='placar')pilha=[{t:'inicio'},{t:'materia',id:G[val].m}];
   return abrirFicha(G[val].principal);
 case 'ficha':return abrirFicha(val);
 case 'trocar':{
   const f=F[v.id],lista=G[f.g].fichas;return abrirFicha(lista[lista.indexOf(f)+Number(val)].id,true);
 }
 case 'jump':return $('#'+val).scrollIntoView({block:'start',behavior:S.silencio||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 case 'favorita':{
   S.favoritas[val]=!S.favoritas[val];salvar();const pos=window.scrollY;
   el.innerHTML=icon('pin',21,S.favoritas[val]?'currentColor':'none');el.setAttribute('aria-label',S.favoritas[val]?'Remover dos favoritos':'Guardar nos favoritos');
   aviso(S.favoritas[val]?'Ficha salva em Revisão · Favoritos':'Removida dos favoritos');return;
 }
 case 'marcar':{
   const pos=window.scrollY,open=[...document.querySelectorAll('details')].map(d=>d.open),xp=marcar(v.id,val);
   render();document.querySelectorAll('details').forEach((d,i)=>d.open=open[i]);window.scrollTo(0,pos);
   if(xp)efeito();aviso(!S.lidas[v.id]?'Marcação removida':val==='lido'?'Ficha guardada em Revisão':(metaFeita(G[F[v.id].g])?'Meta concluída!':'Ficha finalizada')+(xp?' · +5 XP':''));return;
 }
 case 'toggle':{
   if(val==='escala')S.escala=S.escala===1?1.16:1;else S[val]=!S[val];
   salvar();render(window.scrollY);if(val==='sons'&&S.sons)efeito();return;
 }
 case 'daily':{
   const d=S.jogos.dia;
   if(d&&(!d.fim||d.dataFim===hoje()))return rodada(d);
   return novo('dia','Missão do dia',diaria());
 }
 case 'iniciar':
   if(val==='rapida')return novo('rapida','Rodada rápida',embaralhar(materias).flatMap((m,i)=>selecionar(m.assuntos.flatMap(g=>g.questoes),i===2?1:2)).map((_,i,a)=>a[[0,2,4,1,3][i]]));
   if(val==='sim')return novo('sim','Simulado',simulado());
   if(val==='revisao'){const ids=pendentes().slice(0,6).map(q=>q.id);if(ids.length)return novo('revisao','Revisão',ids);return aba('revisao')}
   return;
 case 'revisar':{
   const tipo='rev-'+val,pausa=S.jogos[tipo];
   if(pausa&&!pausa.fim)return rodada(pausa);
   const ids=pendentes().filter(q=>q.m===val).slice(0,6).map(q=>q.id);
   if(ids.length)return novo(tipo,'Revisão · '+M[val].nome,ids);
   return aviso('Revisão em dia em '+M[val].nome);
 }
 case 'rapido':return novo(val,M[val].nome,selecionar(M[val].assuntos.flatMap(g=>g.questoes),5));
 case 'rodada':return rodada(S.jogos[val]);
 case 'ultimo':return rodada(S.ultimoResultado);
 case 'questao':return novo('uma','Atividade '+val,[val]);
 case 'praticar':{
   const f=F[val],g=G[f.g],meta=g.principal===val;
   const ids=meta?g.treino:f.aplicacao?[f.aplicacao]:selecionar(g.questoes,5);
   return novo('ficha','Ficha '+val,ids,meta?g.id:null);
 }
 case 'refazer':return novo('refazer','Reforço',j.ids.filter((id,i)=>!j.feitas[i].ok||j.feitas[i].duvida));
 case 'dismiss':$('dialog').remove();return;
 case 'substituir':{
   const p=v.pendente;
   pilha=pilha.filter(item=>item.j!==S.jogos[p.tipo]);
   delete S.jogos[p.tipo];return novo(p.tipo,p.nome,p.ids,p.grupo);
 }
 case 'opt':
   if(j.feitas[j.i])return;
   j.escolhas[j.i]=Number(val);salvar();
   document.querySelectorAll('.option').forEach((op,i)=>{op.classList.toggle('escolhida',i===Number(val));op.setAttribute('aria-pressed',String(i===Number(val)))});
   $('.gamefoot .primary').disabled=false;
   if(j.tipo==='sim')$('.gamebar .bar i').style.width=Object.keys(j.escolhas).length/35*100+'%';
   return;
 case 'duvida':{
   const d=j.duvidas[j.i]=!j.duvidas[j.i];salvar();el.setAttribute('aria-checked',String(d));el.querySelector('i').innerHTML=d?icon('ok',16):'';return;
 }
 case 'confere':
   if(j.tipo==='sim'||j.feitas[j.i])return proxima(j);
   if(j.escolhas[j.i]==null)return;
   const res=jogar(j);efeito(res.ok);render(window.scrollY);
   $('#correcao').focus({preventScroll:true});$('#correcao').scrollIntoView({block:'nearest'});return;
 case 'ant':if(j.i>0){j.i--;salvar();render()}return;
 case 'grade':return navegar('grade',null,{j});
 case 'ir':j.i=Number(val);salvar();pilha.pop();return render();
 case 'entregar':if(Object.keys(j.escolhas).length===35)return fecharJogo(j);return;
 }
}
app.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-a]');
 if(!el||el.disabled)return;acionar(el.dataset.a,el);
});
app.addEventListener('input',ev=>{
 if(ev.target.id==='query'){tela().termo=ev.target.value;$('#matches').innerHTML=resultados(tela().termo)}
});
app.addEventListener('keydown',ev=>{
 if(ev.target.id==='query'&&ev.key==='Enter'){$('#matches .row')?.click()}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tabs.some(([t])=>tela().t===t))render(window.scrollY)});
registrarConquistas();
render();
