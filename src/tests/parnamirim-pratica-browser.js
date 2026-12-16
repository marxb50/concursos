/* Executar com playwright-cli run-code --filename=tests/parnamirim-pratica-browser.js */
async page=>{
  const contexto=await page.context().browser().newContext({
    viewport:{width:375,height:812},reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'
  });
  const p=await contexto.newPage(), erros=[];
  const chave='memoria-viva-parnamirim-fichas-v1';
  const el=s=>p.locator(s), treino=s=>el('#pnf-diario '+s);
  const estado=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),chave);
  const ok=(valor,msg)=>{if(!valor)throw Error(msg)};
  const abrir=()=>el('.pnf-daily-open').click();
  const conferirLargura=async()=>{
    ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')]
      .every(e=>e.scrollWidth<=e.clientWidth+1)),'Rolagem horizontal');
  };
  p.on('pageerror',e=>erros.push(e.message));
  p.setDefaultTimeout(4500);
  try {
    await p.clock.setFixedTime(new Date('2026-12-30T17:00:00Z'));
    await p.goto('http://127.0.0.1:8765/index.html#parnamirim');
    await conferirLargura();
    const campo=el('[data-pnf-search]');
    await campo.fill('1701');
    ok(await el('#pnf-busca [data-pnf-result]').count()===0,'Busca na matéria não mistura atividades');
    await el('[data-pnf-global]').check();
    await campo.fill('excel');
    await campo.press('ArrowDown');
    ok(await el('#pnf-busca :focus').getAttribute('data-materia')==='informatica','Busca por Excel');
    await p.keyboard.press('Escape');
    ok(await campo.inputValue()===''&&await campo.evaluate(c=>document.activeElement===c),'Limpar busca');
    await campo.fill('juros compostos');
    await campo.press('Enter');
    ok(await el('[data-pnf-item=ficha]').inputValue()==='matematica/1024','Busca entre matérias');
    await el('[data-pnf-global]').check();
    await campo.fill('atividade 1701');
    await campo.press('Enter');
    ok(await el('[data-pnf-item=questao]').inputValue()==='informatica/1701','Buscar pelo número');
    ok(await el('.pnf-training-body > .pnf-side li').count()===4,'Células de planilha');
    // Uma leitura e uma resposta no formato anterior à agenda.
    await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({
      leituras:{'portugues/010':'lido'},respostas:{'portugues/301':{escolha:0}}
    })),chave);
    await p.reload();
    ok(await el('#pnf-revisoes b').innerText()==='2','Histórico anterior');
    await abrir();
    const ids=(await estado()).diario.ids;
    ok(ids[0]==='portugues/301'&&new Set(ids).size===6,'Prioridade do erro');
    ok((await treino('.pnf-origem').textContent()).includes('errou'),'Motivo da escolha');
    const materias=ids.map(id=>id.split('/')[0]);
    ok(materias.every((m,i)=>m!==materias[i-1]&&materias.filter(x=>x===m).length===2),'Alternância');
    const corretas=await p.evaluate(ids=>ids.map(id=>{
      const [m,n]=id.split('/');
      const ficha=ParnamirimFichasDados[m].lotes.flatMap(l=>l.fichas).find(f=>f.numero===n);
      return 'ABCD'.indexOf(ficha.cards.find(c=>c.titulo==='GABARITO').texto[0]);
    }),ids);
    await treino('.pnf-answer').first().click();
    await treino('[name=duvida]').check();
    await p.keyboard.press('Escape');
    ok(await el('.pnf-daily-open').evaluate(c=>document.activeElement===c),'Retorno de foco');
    await p.reload();
    await abrir();
    ok(await treino('[name=duvida]').isChecked()&&await treino('input:checked').count()===2,'Rascunho');
    await treino('[name=duvida]').uncheck();
    for(let i=0;i<6;i++){
      await conferirLargura();
      ok(await treino('form').getAttribute('data-pnf-daily-form')===ids[i],'Ordem das questões');
      ok(!await treino('.pnf-feedback,.is-correct').count(),'Sem gabarito antes da tentativa');
      if(i===1){
        ok(!await treino('.pnf-side').count(),'Dicas de resolução ocultas');
        await treino('[name=duvida]').check();
      }
      if(i>0)await treino('.pnf-answer').nth(corretas[i]).click();
      await treino('.pnf-check').click();
      ok(await treino('.pnf-feedback').evaluate(e=>document.activeElement===e),'Foco na correção');
      if(i===0){
        await treino('select[name=motivo]').selectOption('leitura');
        ok((await treino('.pnf-conselho').textContent()).includes('enunciado'),'Dica para o erro de leitura');
        await treino('[data-pnf-daily=fechar]').click();
        await abrir();
        ok(await treino('select[name=motivo]').inputValue()==='leitura','Motivo do erro');
        ok((await estado()).diario.respostas.length===1,'Sem contar a questão duas vezes');
      } else ok((await treino('.pnf-next-review').innerText()).includes('31/12/2026'),'Data da revisão');
      await treino('[data-pnf-daily=avancar]').click();
    }
    await conferirLargura();
    ok((await treino('h3').innerText()).includes('5 de 6'),'Resultado');
    ok(await treino('[data-pnf-help]').count()===2,'Reforçar erro e acerto com dúvida');
    await treino('[data-pnf-help]').first().click();
    ok(await el('[data-pnf-item=ficha]').inputValue()==='portugues/010','Ficha indicada');
    ok(await el('[data-pnf-item=questao]').inputValue()===ids[0]&&!await el('.pnf-feedback').count(),'Tentativa sem gabarito');
    ok((await el('.pnf-bottom-nav .pn-action').innerText()).includes('301'),'A ficha leva à questão recomendada');
    await el('#pnf-revisoes > summary').click();
    await el('.pnf-agenda summary').click();
    await el('.pnf-agenda li').waitFor({state:'visible'});
    ok(await el('.pnf-agenda li').textContent()==='31/12/2026 · 5 questões','Revisões agendadas');
    await abrir();
    await treino('[data-pnf-daily=novo]').click();
    ok((await estado()).diario.ids.every(id=>!ids.includes(id)),'Novo treino sem repetir o anterior');
    await treino('[data-pnf-daily=fechar]').click();
    await p.clock.setFixedTime(new Date('2026-12-31T17:00:00Z'));
    await p.reload();
    ok(await el('#pnf-revisoes b').innerText()==='7','Contagem das revisões do dia');
    await el('#pnf-revisoes > summary').click();
    await el('[data-item="'+ids[1]+'"]').click();
    ok(!await el('.pnf-feedback').count(),'Revisão sem mostrar a solução');
    await el('.pnf-answer').nth(corretas[1]).click();
    await el('.pnf-check').click();
    ok((await estado()).respostas[ids[1]].proxima==='2027-01-03','Espaçamento após acerto');
    ok((await estado()).leituras['portugues/010']==='lido','Preservação da leitura');
    ok(!erros.length,erros.join(', '));
    return {busca:'ok',treino:ids,pausa:'ok',agenda:'ok',erros};
  } finally { await contexto.close(); }
}
