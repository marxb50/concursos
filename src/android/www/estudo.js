'use strict';
const materias=BANCO.materias, grupos=materias.flatMap(m=>m.assuntos);
const todos=grupos.flatMap(g=>g.questoes), fichas=grupos.flatMap(g=>g.fichas);
const porId=lista=>Object.fromEntries(lista.map(x=>[x.id,x]));
const M=porId(materias),G=porId(grupos),Q=porId(todos),F=porId(fichas);
for(const m of materias)for(const [i,g] of m.assuntos.entries()){
 g.m=m.id;g.ordem=i+1;
 for(const x of [...g.fichas,...g.questoes]){x.g=g.id;x.m=m.id}
}
const CHAVE='rota.parnamirim.v1';
let storageOK=true;
function carregar(){
 try{return JSON.parse(localStorage.getItem(CHAVE)||'{}')}catch{storageOK=false;return {}}
}
const S={res:{},lidas:{},pontos:0,dias:{},jogos:{},favoritas:{},premios:{},sons:true,toque:true,
         rodadas:0,simulados:0,recorde:0,ultimo:null,escala:1,ordem:0,...carregar()};
const LIMITE_SIMULADOS=10;
// A versão 1.0 guardava a última partida por tipo e o último resultado geral.
if(!Array.isArray(S.historico)){
 const anterior=[S.jogos.sim,S.ultimoResultado].find(j=>j?.tipo==='sim'&&j.fim);
 S.historico=anterior?[anterior]:[];
}
function salvar(){
 try{localStorage.setItem(CHAVE,JSON.stringify(S))}
 catch{storageOK=false;if(typeof aviso==='function')aviso('Sem espaço para salvar o progresso.')}
}
const pad=n=>String(n).padStart(2,'0');
function hoje(d=new Date()){return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')}
function somar(d,n){const t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return hoje(t)}
const dataBR=d=>d.split('-').reverse().slice(0,2).join('/');
function sequencia(){
 let n=0, d=hoje();if(!S.dias[d])d=somar(d,-1);
 while(S.dias[d]){n++;d=somar(d,-1)}
 return n;
}
function pontos(chave,n){
 if(S.premios[chave])return 0;
 S.premios[chave]=1;S.pontos+=n;return n;
}
function movimento(tipo){
 const d=hoje();S.dias[d]??={};S.dias[d][tipo]=(S.dias[d][tipo]||0)+1;
}
function marcar(id,tipo){
 const anterior=S.lidas[id];S.lidas[id]=anterior===tipo?'':tipo;
 if(S.lidas[id]&&anterior!==tipo)movimento('f');
 const xp=S.lidas[id]==='fim'?pontos('f'+id,5):0;registrarConquistas();salvar();return xp;
}
const resposta=q=>S.res[q.id];
const acertou=id=>!!S.res[id]?.ok;
const metaFeita=g=>S.lidas[g.principal]==='fim'&&g.treino.every(acertou);
const metas=m=>m.assuntos.filter(metaFeita).length;
const precisar=q=>{const r=resposta(q);return !!r&&(!r.ok||(r.dia&&r.dia<=hoje()))};
const nota=(a,b)=>b?Math.round(a*100/b)+'%':'—';
function ordemRevisao(a,b){
 const x=resposta(a),y=resposta(b);
 // A tentativa mais recente vai para o fim da fila do mesmo dia, inclusive se errar.
 return (x.dia||x.quando).localeCompare(y.dia||y.quando)||(x.ordem||0)-(y.ordem||0)||
   Number(x.ok)-Number(y.ok)||Number(y.duvida)-Number(x.duvida);
}
function pendentes(){return todos.filter(precisar).sort(ordemRevisao)}
function registrar(q,opcao,duvida){
 const r=resposta(q), ok=opcao===q.correta, d=hoje(), intervalos=[1,3,7,15];
 const vencida=!!(r?.ok&&r.dia&&r.dia<=d);
 let etapa=0,dia=null,xp=0;
 if(ok){
   xp=pontos('q'+q.id,10);
   if(vencida&&!duvida)xp+=pontos('r'+d+q.id,3);
   if(!duvida&&r?.ok){
     etapa=vencida?r.etapa+1:r.etapa;
     dia=vencida?(etapa<4?somar(d,intervalos[etapa]):null):r.dia;
   }else dia=somar(d,1);
 }
 S.res[q.id]={ok,dia,etapa,duvida,opcao,quando:d,ordem:++S.ordem,tentativas:(r?.tentativas||0)+1,acertos:(r?.acertos||0)+Number(ok)};
 movimento('q');return {ok,opcao,duvida,xp,dia};
}
function embaralhar(lista){
 const a=lista.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function prioridade(q){
 const r=resposta(q);
 if(precisar(q))return 0;
 if(r)return 6;
 if(S.lidas[q.apoio])return 3;
 return G[q.g].treino.includes(q.id)?4:5;
}
function selecionar(lista,n){
 const prio=embaralhar(lista).map(q=>({q,p:prioridade(q)})), usadas=new Set(),saida=[];
 while(saida.length<n&&prio.length){
   prio.sort((a,b)=>a.p-b.p||(a.p===0?ordemRevisao(a.q,b.q):Number(usadas.has(a.q.g))-Number(usadas.has(b.q.g))));
   const q=prio.shift().q;usadas.add(q.g);saida.push(q.id);
 }
 return saida;
}
function diaria(){
 const porMateria=materias.map(m=>selecionar(m.assuntos.flatMap(g=>g.questoes),2));
 return [0,1].flatMap(i=>porMateria.map(p=>p[i]));
}
function simulado(){
 // A distribuição por matéria segue o caderno da Prefeitura de 2015.
 return materias.flatMap((m,i)=>{
   const n=i===0?15:10, grupos=embaralhar(m.assuntos);
   const pool=grupos.flatMap(g=>embaralhar(g.questoes).map((q,j)=>({id:q.id,j})));
   return pool.sort((a,b)=>a.j-b.j).slice(0,n).map(x=>x.id);
 });
}
function criar(tipo,nome,ids){
 const j={tipo,nome,ids,dia:hoje(),i:0,feitas:[],escolhas:{},duvidas:{},fim:false};
 S.jogos[tipo]=j;S.ultimoJogo=tipo;salvar();return j;
}
function concluir(j){
 if(j.fim)return;
 j.fim=true;j.dataFim=hoje();S.rodadas++;
 if(j.tipo==='sim'){
   j.feitas=j.ids.map((id,i)=>registrar(Q[id],j.escolhas[i],!!j.duvidas[i]));
   S.simulados++;S.recorde=Math.max(S.recorde,j.feitas.filter(r=>r.ok).length);
   S.historico.unshift(j);
   S.historico.length=Math.min(S.historico.length,LIMITE_SIMULADOS);
 }
 registrarConquistas();salvar();
}
function jogar(j){
 const q=Q[j.ids[j.i]],valor=j.escolhas[j.i];
 if(j.feitas[j.i]||valor==null)return;
 j.feitas[j.i]=registrar(q,valor,!!j.duvidas[j.i]);registrarConquistas();salvar();
 return j.feitas[j.i];
}
function semana(){
 const fim=hoje();
 return Array.from({length:7},(_,i)=>somar(fim,i-6));
}
function conquistas(){
 const acertos=Object.values(S.res).filter(r=>r.ok).length;
 return [
 ['bolt','Primeiro passo','Acerte uma questão',acertos>0],
 ['flag','Na trilha','Conclua uma meta',grupos.some(metaFeita)],
 ['star','Sem deixar dúvida','Acerte uma questão que errou',Object.values(S.res).some(r=>r.ok&&r.tentativas>r.acertos)],
 ['book','Leitura em dia','Finalize dez fichas',Object.values(S.lidas).filter(r=>r==='fim').length>=10],
 ['cup','Ritmo de prova','Conclua um simulado',S.simulados>0],
 ['target','Em todas as frentes','Conclua uma meta de cada matéria',materias.every(m=>metas(m)>0)],
 ['game','Par perfeito','Complete uma rodada de pares',S.memoria.completos>0],
 ['map','Volta completa','Jogue os 12 temas de pares',Object.keys(S.memoria.vistos).length===12]
 ].map(([icone,nome,descricao,atual])=>[icone,nome,descricao,atual||!!S.conquistas?.[icone]]);
}
function registrarConquistas(){
 S.conquistas??={};
 for(const [icone,,,ganhou] of conquistas())if(ganhou)S.conquistas[icone]=true;
}
