/* Rodar com Playwright CLI. Os dados simulados ficam em um perfil descartável. */
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:320,height:700},reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const acao=nome=>p.locator('[data-a="'+nome+'"]').first().click({timeout:4000});
 try{
  await p.clock.setFixedTime(new Date('2026-12-16T16:00:00Z'));
  await p.goto('http://127.0.0.1:8779/');
  await acao('buscar');
  for(const [query,alvo] of [['ficha 10','ficha:010'],['010','ficha:010'],['atividade 301','questao:301'],['Questão 0301','questao:301']]){
   await p.locator('#query').fill(query);
   check(await p.locator('#matches .row').first().getAttribute('data-a')===alvo,'Busca por '+query);
  }
  await acao('back');await acao('tab:treinos');
  for(const modo of ['iniciar:rapida','rapido:matematica']){
   await acao(modo);await acao('opt:2');
   const ids=await p.evaluate(()=>tela().j.ids.join());
   await acao('back');await p.reload();await acao('tab:treinos');await acao(modo);
   check(await p.evaluate(ids=>tela().j.ids.join()===ids&&tela().j.escolhas[0]===2,ids),'Retomada '+modo);
   await acao('back');
  }
  await p.evaluate(()=>{
   S.sons=false;S.escala=1.16;S.noite=true;S.silencio=true;
   const fila=todos.slice(0,12);
   for(const q of fila)registrar(q,(q.correta+1)%4,true);
   salvar();aba('inicio');
  });
  await acao('iniciar:revisao');
  const bloco=await p.evaluate(()=>{
   const ids=tela().j.ids;
   for(const id of ids){
    acionar('opt:'+((Q[id].correta+1)%4));acionar('confere');acionar('confere');
   }
   return ids;
  });
  await acao('iniciar:revisao');
  check(await p.evaluate(ids=>tela().j.ids.length===6&&tela().j.ids.every(id=>!ids.includes(id)),bloco),'Rotação de erros');
  const xp=await p.evaluate(()=>{
   const j=criar('sim','Simulado',simulado());
   j.ids.forEach((id,i)=>j.escolhas[i]=(Q[id].correta+Number(i===0))%4);
   j.duvidas[1]=true;concluir(j);
   // Recria o armazenamento 1.0, sem histórico e com outro resultado geral.
   if(S.ultimoResultado?.tipo!=='revisao'||!S.ultimoResultado.fim)throw Error('Revisão incompleta');
   delete S.historico;delete S.ordem;
   Object.values(S.res).forEach(r=>delete r.ordem);
   salvar();return S.pontos;
  });
  await p.reload();await acao('tab:progresso');await acao('historico');await acao('prova:0');
  check(await p.evaluate(()=>totalCertas(tela().j)===34),'Migração do simulado');
  await acao('filtro');
  check(await p.locator('.result details').count()===2,'Erro e acerto com dúvida');
  await acao('filtro');
  check(await p.locator('.result details').count()===35,'Gabarito completo');
  check(await p.evaluate(()=>S.pontos)===xp,'Reabrir sem duplicar pontos');
  await acao('tab:inicio');await acao('tab:treinos');await acao('siminfo');await acao('iniciar:sim');
  await acao('duvida');await acao('confere');await acao('grade');
  check(!await p.locator('[data-a="entregar"]').count(),'Bloqueio de entrega incompleta');
  await p.getByRole('button',{name:'Rever dúvidas (1)'}).click({timeout:4000});
  check(await p.evaluate(()=>tela().j.i===0),'Voltar à dúvida');
  await p.reload();await acao('tab:treinos');await acao('historico');
  check(await p.evaluate(()=>S.historico.length===1&&!S.jogos.sim.fim),'Histórico durante novo simulado');
  await p.evaluate(()=>{
   for(let n=0;n<11;n++){
    const j=n?criar('sim','Simulado',simulado()):S.jogos.sim;
    if(new Set(j.ids).size!==35||materias.some((m,i)=>j.ids.filter(id=>Q[id].m===m.id).length!==(i?10:15)))throw Error('Composição do simulado');
    j.ids.forEach((id,i)=>j.escolhas[i]=(Q[id].correta+Number(i<n))%4);
    concluir(j);concluir(j);
   }
   const q=todos[0];registrar(q,q.correta,false);registrarConquistas();
   for(const x of todos.filter(resposta))registrar(x,(x.correta+1)%4,false);
   registrarConquistas();salvar();
  });
  await p.reload();await acao('tab:treinos');await acao('historico');
  check(await p.evaluate(()=>S.simulados===12&&S.historico.length===10&&S.recorde===35&&totalCertas(S.historico[0])===25&&totalCertas(S.historico[9])===34),'Histórico limitado e ordenado');
  check(await p.evaluate(()=>conquistas()[0][3]),'Conquista mantida após novos erros');
  for(const tela of ['historico','prova:0']){
   if(tela!=='historico')await acao(tela);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Largura com texto grande em '+tela);
  }
  check(!errors.length,errors.join(' | '));
  return {busca:'ok',retomada:'ok',revisao:'12 distintas',migracao:'34/35',historico:'10 de 12',filtro:'2 de 35',errors};
 }catch(err){
  throw Error([err.message,...errors,await p.evaluate(()=>tela().t)].join(' | '));
 }finally{await ctx.close()}
}
