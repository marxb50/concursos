'use strict';
// Converte o catálogo compartilhado para um formato menor usado pelo aplicativo.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const raiz=path.resolve(__dirname,'..');
const ler=n=>fs.readFileSync(path.join(raiz,n),'utf8');
const ui=ler('parnamirim-fichas-ui.js').replace(
  'return {mount,render,abrir,abrirLegado,rota};',
  'return {mount,render,abrir,abrirLegado,rota,catalogo};'
);
assert(ui.includes('rota,catalogo'));
const codigo=['parnamirim-fichas-dados.js','parnamirim-videos.js','parnamirim-roteiro.js','parnamirim-pratica.js']
  .map(ler).join('\n')+'\n'+ui+'\nthis.resultado={catalogo:ParnamirimFichasUI.catalogo,pratica:ParnamirimPratica};';
const contexto={Intl,Date,Map,Set,Object};
vm.runInNewContext(codigo,contexto,{timeout:30000});
const {catalogo,pratica}=contexto.resultado;
const ids=['portugues','matematica','informatica'];
const nomes={portugues:'Português',matematica:'Matemática',informatica:'Informática'};
const banco={materias:ids.map(id=>({
  id,nome:nomes[id],assuntos:[...catalogo[id].values()].map(grupo=>{
    const numero=x=>x.ficha.numero;
    const principal=numero(grupo.meta.ficha);
    const fichas=[grupo.meta.ficha,...grupo.teoria.filter(x=>x!==grupo.meta.ficha)].map(item=>{
      const f=item.ficha;
      return {id:f.numero,titulo:f.titulo,conceito:f.conceito_chave,
        passos:f.fluxo_central.passos,alerta:f.fluxo_central.alerta_rodape,
        lateral:f.bloco_lateral,cards:f.cards,exemplo:f.exemplo_rapido,
        pegadinha:f.pegadinha,comoCai:f.como_cai,lembrar:f.lembre_rapido,perguntas:f.para_fixar,
        aplicacao:item.aplicacao?.ficha.numero||null,aula:item.aula?.[0]||null};
    });
    const questoes=grupo.questoes.map(item=>{
      const f=item.ficha, apoio=item.apoio;
      const {dados,pistas}=pratica.separarApoio(f);
      const correta='ABCD'.indexOf(f.cards.find(c=>c.titulo==='GABARITO').texto[0]);
      const comentario=f.cards.find(c=>c.titulo==='COMENTÁRIO'||c.titulo==='RESOLUÇÃO');
      assert(correta>=0&&correta<4&&comentario);
      return {id:f.numero,titulo:f.titulo,enunciado:f.conceito_chave,contexto:dados,
        opcoes:f.cards.slice(0,4).map(x=>x.texto),correta,comentario:comentario.texto,
        pistas,apoio:apoio?.ficha.numero||null};
    });
    const aulas=new Map(grupo.aulas.map(([id,titulo,canal,,segundos])=>[id,{id,titulo,canal,segundos}]));
    for(const item of grupo.teoria){
      if(!item.ficha.aula_youtube)continue;
      const [id,titulo,canal,,segundos]=item.aula;
      if(!aulas.has(id))aulas.set(id,{id,titulo,canal,segundos,especifica:true});
    }
    const assunto={id:grupo.id,nome:grupo.nome,objetivo:grupo.meta.objetivo,principal,
      treino:grupo.meta.treino.map(numero),prova:grupo.meta.prova,
      fichas,questoes,aulas:[...aulas.values()]};
    const fids=new Set(fichas.map(f=>f.id)),qids=new Set(questoes.map(q=>q.id)),videos=new Set(assunto.aulas.map(a=>a.id));
    assert(fids.has(principal)&&fids.size===fichas.length&&qids.size===questoes.length);
    assert(assunto.treino.every(q=>qids.has(q)));
    assert(fichas.every(f=>(!f.aplicacao||qids.has(f.aplicacao))&&(!f.aula||videos.has(f.aula))));
    assert(questoes.every(q=>q.enunciado.trim()&&q.comentario.trim()&&q.opcoes.length===4&&
      q.opcoes.every(x=>x.trim())&&fids.has(q.apoio)));
    assert(assunto.aulas.every(a=>/^[a-zA-Z0-9_-]{11}$/.test(a.id)&&a.segundos>0));
    return assunto;
  })
}))};
assert.deepEqual(banco.materias.map(m=>m.assuntos.length),[30,10,15]);
const assuntos=banco.materias.flatMap(m=>m.assuntos);
assert.equal(new Set(assuntos.map(g=>g.id)).size,55);
for(const tipo of ['fichas','questoes']){
 const numeros=assuntos.flatMap(g=>g[tipo].map(x=>x.id));
 assert(numeros.every(id=>/^\d{3,4}$/.test(id)));
 assert.equal(new Set(numeros).size,numeros.length,'Número repetido em '+tipo);
}
assert.equal(banco.materias.flatMap(m=>m.assuntos).reduce((n,a)=>n+a.fichas.length,0),571);
assert.equal(banco.materias.flatMap(m=>m.assuntos).reduce((n,a)=>n+a.questoes.length,0),1500);
assert.equal(banco.materias.flatMap(m=>m.assuntos).reduce((n,a)=>n+a.treino.length,0),163);
const saida=path.join(__dirname,'www','dados.js');
fs.mkdirSync(path.dirname(saida),{recursive:true});
fs.writeFileSync(saida,'const BANCO = '+JSON.stringify(banco).replace(/</g,'\\u003c')+';\n','utf8');
console.log('55 assuntos, 571 fichas, 1500 questões e 163 atividades do roteiro gerados em '+saida);
