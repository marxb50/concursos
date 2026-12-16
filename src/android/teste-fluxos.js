/* Executar em uma sessão isolada de Playwright CLI. */
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:360,height:780},reducedMotion:'reduce'});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(8000);
 const act=a=>p.locator('[data-a="'+a+'"]').first().click();
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const current=()=>p.evaluate(()=>({id:tela().j.ids[tela().j.i],correta:Q[tela().j.ids[tela().j.i]].correta,i:tela().j.i}));
 try{
  await p.goto('http://127.0.0.1:8779/');
  await act('buscar');await p.locator('#query').fill('juros compostos');
  ok((await p.locator('#matches').innerText()).includes('Juros compostos'),'Busca por juros');
  await p.locator('#query').press('Enter');
  ok((await p.locator('main').innerText()).includes('Juros compostos'),'Busca abre ficha');
  await act('back');
  await act('back');
  await act('materia:portugues');
  await act('grupo:proposito-comunicativo');
  await act('marcar:lido');
  ok(await p.evaluate(()=>S.lidas['010'])==='lido','Ficha lida');
  await act('marcar:fim');
  ok(await p.evaluate(()=>S.lidas['010'])==='fim','Ficha finalizada');
  await act('praticar:010');
  for(let i=0;i<3;i++){
   const q=await current();await act('opt:'+q.correta);await act('confere');
   ok((await p.locator('#correcao').innerText()).includes('Você acertou'),'Correção');
   await act('confere');
  }
  ok((await p.locator('main').innerText()).includes('Meta concluída'),'Meta concluída');
  await p.reload();
  ok(await p.evaluate(()=>S.lidas['010'])==='fim'&&await p.evaluate(()=>metaFeita(G['proposito-comunicativo'])),'Persistência da meta');
  await act('daily');
  const first=await current();await act('opt:'+((first.correta+1)%4));await act('confere');
  ok((await p.locator('#correcao').innerText()).includes('Vamos revisar'),'Erro registrado');
  await act('confere');const second=await current();await act('opt:2');await act('back');
  await p.reload();await act('daily');
  ok((await current()).id===second.id&&await p.locator('[data-a="opt:2"]').getAttribute('aria-pressed')==='true','Retomada da rodada');
  await act('back');await act('tab:revisao');
  ok(await p.locator('[data-a="questao:'+first.id+'"]').count()>0,'Erro na revisão');
  await act('tab:treinos');await act('siminfo');await act('iniciar:sim');
  const ids=[];
  for(let i=0;i<35;i++){
   const q=await current();ids.push(q.id);
   await act('opt:'+q.correta);
   if(i===2){await act('back');await p.reload();await act('tab:treinos');await act('siminfo');await act('iniciar:sim');ok((await current()).i===2,'Retomada do simulado')}
   await act('confere');
  }
  ok(new Set(ids).size===35,'Questões únicas');
  ok((await p.locator('main').innerText()).includes('35 de 35 respondidas'),'Folha completa');
  await act('ir:0');await act('opt:0');await act('opt:'+(await current()).correta);
  await act('grade');await act('entregar');
  ok((await p.locator('main').innerText()).includes('35 de 35 acertos'),'Nota do simulado');
  ok(await p.evaluate(()=>S.simulados)===1,'Simulado registrado');
  await p.reload();
  ok(await p.evaluate(()=>S.simulados)===1,'Persistência do simulado');
  ok(!errors.length,errors.join(' | '));
  return {busca:'ok',meta:'ok',revisao:'ok',pausa:'ok',simulado:'35/35',persistencia:'ok',errors};
 }finally{await ctx.close()}
}
