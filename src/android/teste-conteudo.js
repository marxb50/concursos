/* Playwright CLI com o conteúdo de android/www servido na porta 8779. */
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:360,height:760},reducedMotion:'reduce'});
 const p=await ctx.newPage();
 try{
  await p.goto('http://127.0.0.1:8779/');
  return await p.evaluate(()=>{
   const verificar=(ok,msg)=>{if(!ok)throw Error(msg)};
   S.sons=S.toque=false;
   const caixa=document.createElement('div');
   const amostras=materias.map(m=>m.assuntos[0].questoes[0]);
   for(const q of amostras)registrar(q,(q.correta+1)%4,false);
   for(const m of materias){
    aba('inicio');
    acionar('materia:'+m.id);
    acionar('buscar');
    for(const q of amostras){
     caixa.innerHTML=resultados('atividade '+q.id);
     verificar(!!caixa.querySelector('.row')===(m.id===q.m),'Busca em '+m.id+' por '+q.id);
    }
    acionar('back');
    acionar('revisar:'+m.id);
    const ids=tela().j.ids;
    verificar(ids.length===1&&Q[ids[0]].m===m.id,'Revisão em '+m.id);
   }
   aba('inicio');
   let tentativas=0,apoios=0;
   for(const q of todos){
    if(q.apoio){
     verificar(F[q.apoio].m===q.m&&F[q.apoio].g===q.g,'Ficha em '+q.id);
     apoios++;
    }
    for(let i=0;i<4;i++){
     const r=registrar(q,i,false);
     verificar(r.ok===(q.correta===i),'Correção de '+q.id+' na opção '+i);
     tentativas++;
     if(i!==q.correta&&i!==(q.correta+1)%4)continue;
     const j={tipo:'uma',nome:'Teste',ids:[q.id],i:0,escolhas:{0:i},duvidas:{},feitas:[r]};
     caixa.innerHTML=pratica(j);
     const certas=caixa.querySelectorAll('.option.certa .grow');
     verificar(certas.length===1&&certas[0].textContent===q.opcoes[q.correta],'Alternativa em '+q.id);
     verificar(caixa.querySelector('.feedback').textContent.includes(q.comentario),'Explicação em '+q.id);
     if(!r.ok){
      const alvo=q.apoio?'ficha:'+q.apoio:'lista:'+q.g;
      verificar(caixa.querySelector('.feedback [data-a]').dataset.a===alvo,'Revisão de '+q.id);
     }
    }
   }
   verificar(tentativas===6000,'Total de alternativas');
   return {questoes:todos.length,tentativas,apoios,assuntos:grupos.length,busca:'ok',revisao:'ok'};
  });
 }finally{await ctx.close()}
}
