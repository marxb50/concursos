/* Executar com playwright-cli run-code --filename=tests/parnamirim-guiado-browser.js */
async page => {
  const contexto=await page.context().browser().newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});
  const p=await contexto.newPage();
  const erros=[];
  p.on('pageerror',erro=>erros.push(erro.message));
  p.setDefaultTimeout(6000);
  const base='http://127.0.0.1:8765/index.html#parnamirim';
  const verificar=(ok,mensagem)=>{if(!ok)throw Error(mensagem);};
  const el=seletor=>p.locator(seletor);
  const clicar=seletor=>el(seletor).first().click();
  const tarefa=()=>el('[data-pnf-item=questao]').inputValue();
  const ficha=()=>el('[data-pnf-item=ficha]').inputValue();
  const revisoes=()=>el('#pnf-revisoes b').innerText();
  const responder=async indice=>{
    await el('.pnf-answer').nth(indice).click();
    await clicar('.pnf-check');
    await el('.pnf-feedback').waitFor();
  };
  const procurar=async termo=>{
    await el('[data-pnf-search]').fill(termo);
    await el('[data-pnf-search]').press('Enter');
  };
  try {
    await p.goto(base);
    verificar(await ficha()==='portugues/010' && await tarefa()==='portugues/301','Meta inicial');
    await clicar('.pnf-goal [data-pnf-read]');
    verificar(await p.evaluate(()=>document.activeElement.id)==='pnf-title','Foco na ficha');
    await clicar('[data-pnf-status=lido]');
    await clicar('.pnf-bottom-nav [data-pnf-practice]');
    await responder(0);
    verificar(await revisoes()==='2','Erro e leitura contam separadamente');
    await clicar('.pnf-feedback [data-pnf-apply]');
    verificar(!await el('.pnf-feedback').count() && !await el('.pnf-answer input:checked').count(),'Refazer sem gabarito');
    await p.reload();
    verificar(await revisoes()==='2','Tentar de novo mantém erro até corrigir');
    await clicar('[data-pnf-subject=matematica]');
    verificar(await ficha()==='matematica/1018','Começo de Matemática');
    await procurar('juros compostos');
    verificar(await ficha()==='matematica/1024' && await tarefa()==='matematica/1162','Questão de juros na ficha extra');
    await clicar('.pnf-card [data-professor]');
    verificar(await el('#professor-title').innerText()==='Juros compostos','Professor lê a ficha selecionada');
    await clicar('#professor-close');
    await clicar('.pnf-bottom-nav [data-pnf-apply]');
    await responder(2);
    verificar(await el('.pnf-mark.is-correct').count()===1,'Correção da ficha extra');
    await clicar('.pnf-after [data-pnf-read]:last-child');
    verificar(await ficha()==='matematica/1022' && await tarefa()==='matematica/1152','Retomar meta');
    await clicar('#pnf-revisoes summary');
    await clicar('[data-pnf-revisar=questao]');
    verificar(await tarefa()==='portugues/301'&&!await el('.pnf-feedback').count(),'Revisão de outra matéria sem resposta à vista');
    await responder(1);
    verificar(await revisoes()==='1','Erro saiu da revisão');
    await clicar('.pnf-feedback [data-pnf-practice]');
    verificar(await tarefa()==='portugues/321','Segunda atividade da meta');
    await responder(0);
    await p.reload();
    await clicar('.pnf-goal [data-pnf-practice]');
    verificar(await tarefa()==='portugues/361','Retomar a terceira atividade');
    await responder(2);
    verificar(await el('[data-pnf-subject=portugues] progress').getAttribute('value')==='0','Lido não conclui a meta');
    await clicar('[data-pnf-finish]');
    verificar(await revisoes()==='0' && await el('[data-pnf-subject=portugues] progress').getAttribute('value')==='1','Meta concluída');
    await clicar('.pnf-feedback [data-pnf-next]');
    verificar(await ficha()==='portugues/051' && await tarefa()==='portugues/365','Próxima meta do roteiro');
    await responder(0);
    await el('[data-pnf-subtopic]').selectOption('pressupostos-e-subentendidos');
    await clicar('[data-pnf-status=finalizado]');
    await responder(3);
    verificar(await el('.pnf-feedback [data-pnf-next]').getAttribute('data-pnf-next')==='informacao-explicita-e-parafrase','Prioridade de erro em outro assunto');
    await clicar('[data-pnf-subject=informatica]');
    verificar(await ficha()==='informatica/1503' && await tarefa()==='informatica/1635','Começo de Informática');
    await clicar('[data-pnf-status=lido]');
    await clicar('[data-pnf-subject=matematica]');
    verificar(await ficha()==='matematica/1022','Última posição de Matemática');
    await clicar('#pnf-revisoes summary');
    await clicar('[data-pnf-revisar=ficha]');
    verificar(await ficha()==='informatica/1503','Releitura de outra matéria');
    await clicar('[data-pnf-status=finalizado]');
    await p.reload();
    verificar(await revisoes()==='1' && await ficha()==='informatica/1503','Persistência da releitura');
    for (const width of [320,390,768,1440]) {
      await p.setViewportSize({width,height:850});
      await clicar('#pnf-revisoes summary');
      verificar(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Revisões em '+width);
      await clicar('#pnf-revisoes summary');
    }
    verificar(!erros.length,erros.join(' | '));
    return {metas:'ok', revisoes:'ok', extras:'ok', professor:'ok', erros};
  } finally {await contexto.close();}
}
