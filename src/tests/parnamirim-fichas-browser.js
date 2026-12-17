/* Rodar no Playwright CLI com dist em 8765 e android/www em 8779. */
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:360,height:800},reducedMotion:'reduce'});
 const p=await ctx.newPage(), erros=[];
 p.setDefaultTimeout(5500);
 p.on('pageerror',err=>erros.push(err.message));
 try{
  await p.goto('http://127.0.0.1:8779/');
  const lista=await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const novas=[];
   for(const f of fichas){
    const box=document.createElement('div');
    box.innerHTML=ler(f);
    check(box.querySelector('.fe-alerta p').textContent===f.pegadinha,'Alerta '+f.id);
    if(+f.id<2001)continue;
    const q=Q[f.aplicacao];
    check(q.apoio===f.id&&q.g===f.g&&q.m===f.m,'Vínculo '+f.id);
    check(box.querySelector('[data-a="praticar:'+f.id+'"]'),'Atividade '+f.id);
    const link='https://www.youtube.com/watch?v='+f.aula;
    check(box.querySelector('.fe-video').href===link&&box.querySelector('#aulas a').href===link,'Vídeo '+f.id);
    const outros=G[f.g].aulas.filter(a=>a.especifica&&a.id!==f.aula);
    check(outros.every(a=>!box.querySelector('#aulas a[href$="'+a.id+'"]')),'Aula de outra ficha '+f.id);
    novas.push({id:f.id,m:f.m,aula:link,q:q.id,alerta:f.pegadinha});
   }
   check(novas.length===71,'Total de fichas novas');
   for(const id of ['2001','2067','2071']){
    aba('inicio');acionar('buscar');
    check(resultados('ficha '+id).includes('data-a="ficha:'+id+'"'),'Busca '+id);
    acionar('ficha:'+id);
    check(document.documentElement.scrollWidth<=innerWidth+1,'Largura no Android '+id);
    acionar('praticar:'+id);
    check(tela().j.ids.length===1&&tela().j.ids[0]===F[id].aplicacao,'Praticar '+id);
    delete S.jogos.ficha;
   }
   return novas;
  });
  const url=f=>'http://127.0.0.1:8765/index.html#parnamirim/estudo/'+f.m+'/ficha-'+f.id;
  for(const f of lista){
   await p.goto(url(f));
   await p.locator('.pnf-notes a.fe-video[href="'+f.aula+'"]').waitFor();
   await p.locator('.pnf-bottom-nav [data-pnf-apply="'+f.m+'/'+f.q+'"]').waitFor();
   await p.evaluate(f=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+f.id)};
    check(document.querySelector('[data-pnf-item=ficha]').value===f.m+'/'+f.id,'Seleção');
    check(document.querySelector('[data-pnf-item=questao]').value===f.m+'/'+f.q,'Atividade');
    check(document.querySelector('.pnf-notes .fe-alerta p').textContent===f.alerta,'Pegadinha');
    check(document.querySelector('.pnf-aulas a').href===f.aula,'Destaque');
    check(document.documentElement.scrollWidth<=innerWidth+1,'Largura no site');
    const explicacao=document.querySelector('.pnf-notes .fe-reveal');
    explicacao.querySelector('summary').click();
    check(explicacao.open&&explicacao.querySelector('p').textContent.trim(),'Explicação');
   },f);
  }
  if(erros.length)throw Error(erros.join(' / '));
  return {fichas:lista.length,videos:new Set(lista.map(f=>f.aula)).size,atividades:new Set(lista.map(f=>f.q)).size,erros};
 }finally{await ctx.close()}
}
