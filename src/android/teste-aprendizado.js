/* Teste em contexto descartável. A data muda só dentro da página de teste. */
async page=>{
 const c=await page.context().browser().newContext({viewport:{width:360,height:700},reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
   await p.clock.setFixedTime(new Date('2026-12-30T16:00:00Z'));
   await p.goto('http://127.0.0.1:8779/');
   const result=await p.evaluate(()=>{
    const ok=(v,m)=>{if(!v)throw Error(m)};
    const click=a=>{const el=document.querySelector('[data-a="'+a+'"]');ok(el&&!el.disabled,'Ação indisponível '+a);el.click()};
    const width=()=>ok(document.documentElement.scrollWidth<=innerWidth+1,'Largura '+tela().t);
    click('config');click('toggle:sons');click('toggle:escala');click('toggle:noite');click('back');width();
    click('tab:treinos');click('pares');
    const temas=new Set();
    for(const m of materias)for(let t=0;t<4;t++){
     click('paresde:'+m.id);width();
     const j=S.memoria.jogo;
     temas.add(j.nivel);
     click('ligar:dir:0');click('ligar:esq:1');
     ok(document.querySelector('.hint.tente'),'Pista após erro');
     for(const i of [2,1,3,0]){click('ligar:esq:'+i);click('ligar:dir:'+i)}
     ok(j.tentativas===5&&j.xp===8&&j.certos.length===4,'Placar de pares');
     click('saipares');
    }
    ok(temas.size===12&&S.pontos===96,'Todos os temas');
    click('paresde:matematica');
    for(let i=0;i<4;i++){click('ligar:esq:'+i);click('ligar:dir:'+i)}
    ok(S.pontos===96,'XP não duplica em pares');
    click('back');click('tab:inicio');
    for(const g of grupos){
      click('materia:'+g.m);click('grupo:'+g.id);width();
      const aulas=g.aulas.filter(a=>!a.especifica||a.id===F[g.principal].aula);
      const links=[...document.querySelectorAll('#aulas a')].map(a=>new URL(a.href).searchParams.get('v'));
      ok(links.length===aulas.length&&aulas.length&&aulas.every(a=>links.includes(a.id)),'Aulas de '+g.id);
      click('marcar:fim');click('praticar:'+g.principal);
      for(const id of g.treino){
        ok(tela().j.ids[tela().j.i]===id,'Ordem da meta');
        click('opt:'+Q[id].correta);click('confere');click('confere');
      }
      ok(metaFeita(g),'Meta '+g.id);click('tab:inicio');
    }
    const xp=S.pontos;
    ok(xp===96+55*5+163*10,'Pontos');
    click('daily');let j=tela().j;
    ok(new Set(j.ids).size===6&&materias.every(m=>j.ids.filter(id=>Q[id].m===m.id).length===2),'Distribuição da missão');
    for(const [i,id] of j.ids.entries()){
      if(!i)click('duvida');
      click('opt:'+Q[id].correta);click('confere');click('confere');
    }
    ok(j.fim&&!pendentes().length,'Conclusão');
    return {temas:temas.size,metas:grupos.filter(metaFeita).length,questoes:Object.keys(S.res).length,xp};
   });
   const testes=async(dia,proxima,duvida)=>{
    await p.clock.setFixedTime(new Date(dia+'T16:00:00Z'));
    await p.reload();
    await p.evaluate(({proxima,duvida})=>{
     const id=S.jogos.dia.ids[0],q=Q[id];
     if(!precisar(q))throw Error('Não chegou à revisão');
     const r=registrar(q,q.correta,duvida);salvar();
     if(r.dia!==proxima)throw Error('Próxima data '+r.dia+' esperava '+proxima);
    },{proxima,duvida});
   };
   await testes('2026-12-31','2027-01-01',true);
   await testes('2027-01-01','2027-01-04',false);
   await testes('2027-01-04','2027-01-11',false);
   await testes('2027-01-11','2027-01-26',false);
   await testes('2027-01-26',null,false);
   if(errors.length)throw Error(errors.join(' | '));
   return {...result,agenda:'ok',errors};
 }finally{await c.close()}
}
