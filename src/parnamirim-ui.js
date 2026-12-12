/* Navegação e revisão da aba de Parnamirim. */
const ParnamirimUI = (() => {
  const {perfis,portal,notas}=ParnamirimPlano;
  const reviewDays=[1,3,7,15];
  const languageNames={en:'Em inglês',es:'Em espanhol'};
  const storageKey='memoria-viva-parnamirim-v1';
  const escape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const external=(label,url)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} <span aria-hidden="true">↗</span></a>`;
  const route=(profile,subject,topic)=>'#parnamirim'+[profile,subject,topic].filter(Boolean).map(id=>'/'+encodeURIComponent(id)).join('');
  const keyOf=topic=>topic.bank+'/'+topic.id;
  const subjectsFor=profile=>perfis[profile]?.materias||[];
  const secondsLabel=seconds=>`${Math.floor(seconds/60)} min ${String(seconds%60).padStart(2,'0')} s`;
  let profile='prefeitura', subject, topic, host, emTrilhaHistorica=false;
  let progress={}, storageOk=true;
  const sessionAnswers=new Map();

  function answerData(id){
    const entry=Object.hasOwn(progress,id)&&progress[id];
    return entry&&/^\d{4}-\d{2}-\d{2}$/.test(entry.due)&&Number.isInteger(entry.stage)&&entry.stage>=-1&&entry.stage<reviewDays.length?entry:null;
  }
  function dateInDays(offset=0){
    const date=new Date();
    date.setDate(date.getDate()+offset);
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify(progress));}
    catch(_){storageOk=false;}
  }
  function open(requestedProfile,requestedSubject,requestedTopic){
    profile=Object.hasOwn(perfis,requestedProfile)?requestedProfile:'prefeitura';
    emTrilhaHistorica=Object.hasOwn(perfis,requestedProfile);
    if(requestedProfile==='estudo')ParnamirimFichasUI.abrir(requestedSubject,requestedTopic);
    const subjects=subjectsFor(profile);
    subject=subjects.find(s=>s.id===requestedSubject)||subjects[0];
    const topicId=subject.id==='informatica'&&requestedTopic==='rede'?'intranet':requestedTopic;
    topic=subject.topics.find(t=>t.id===topicId)||subject.topics[0];
    if(emTrilhaHistorica)ParnamirimFichasUI.abrirLegado(topic.bank,topic.id);
  }
  function examples(active){
    return perfis[profile].exemplos[active.bank]?.[active.id]||[];
  }
  function queue(){
    const subjects=subjectsFor(profile).map(subject=>({
      subject,
      topics:[...subject.topics].sort((a,b)=>Number(!!examples(b).length)-Number(!!examples(a).length))
    }));
    return Array.from({length:Math.max(...subjects.map(s=>s.topics.length))},(_,i)=>subjects
      .filter(s=>s.topics[i]).map(s=>{
        const topic=s.topics[i];
        return {subject:s.subject,topic,entry:answerData(keyOf(topic))};
      })).flat();
  }

  function activity(){
    const key=keyOf(topic), entry=answerData(key), previous=sessionAnswers.get(key);
    const [question,options,correct,explanation]=topic.question;
    const feedback=previous===undefined?'':`<div class="pn-feedback" tabindex="-1"><strong>${previous===correct?'Resposta correta':'Vale revisar'}</strong><p>${escape(explanation)}</p><small>${storageOk?'Revisão em '+entry.due.split('-').reverse().join('/'):'Progresso salvo nesta sessão.'}</small></div>`;
    const questions=examples(topic);
    const selected=perfis[profile];
    const inExam=questions.map(n=>`Q${n}${selected.anuladas.includes(n)?' (anulada)':''}`).join(', ');
    return `<div class="pn-practice"><h3>Atividade</h3>
      <form data-pn-answer><fieldset><legend>${escape(question)}</legend>
        ${options.map((option,i)=>`<label><input type="radio" name="resposta" value="${i}" required ${previous===i?'checked':''}><span>${escape(option)}</span></label>`).join('')}
      </fieldset><button type="submit" class="pn-action">${previous===undefined?'Conferir resposta':'Conferir novamente'}</button></form>
      ${feedback}${questions.length?`<p class="pn-reading">${external('Na prova: '+inExam,selected.caderno)}</p>`:''}
    </div>`;
  }
  function history(selected){
    const files=[external('Edital '+selected.ano,selected.edital),external('Caderno de prova',selected.caderno)];
    if(selected.gabarito)files.push(external(selected.espelho?'Gabarito definitivo (espelho)':'Gabarito definitivo',selected.gabarito));
    return `<div class="pn-sources">${files.join('')}</div>`;
  }
  function render(mostrarHistorico=emTrilhaHistorica){
    if(!host)return;
    const selected=perfis[profile], all=queue();
    const withHit=all.filter(row=>row.entry?.stage>=0).length;
    const due=all.filter(row=>row.entry?.due<=dateInDays()).sort((a,b)=>a.entry.due.localeCompare(b.entry.due));
    const suggested=due[0]||all.find(row=>!row.entry);
    const index=all.findIndex(row=>row.subject===subject&&row.topic===topic);
    const next=all[index+1];
    const videos=ParnamirimVideos[topic.bank][topic.id];
    host.innerHTML=`${ParnamirimFichasUI.render()}
      <details class="pn-historic" id="pn-historic" tabindex="-1" ${mostrarHistorico?'open':''}>
      <summary>Provas e trilhas históricas</summary>
      <header class="pn-hero">
        <div><p class="pn-kicker">${escape(selected.orgao)} · RN</p><h1>${escape(selected.cargo)}</h1>
          <p class="pn-summary">${escape(selected.referencia)} · ${escape(selected.resumo)}</p>
          ${history(selected)}
        </div>
        <aside aria-label="Seu progresso">
          <strong>${withHit}<span> / ${all.length}</span></strong><span>conteúdos com acerto</span>
          <progress value="${withHit}" max="${all.length}" aria-label="Conteúdos com acerto"></progress>
          ${suggested?`<a class="pn-action" href="${route(profile,suggested.subject.id,suggested.topic.id)}">${due.length?'Revisar agora ('+due.length+')':'Continuar estudo'} →</a>`:''}
        </aside>
      </header>
      <nav class="pn-profiles" aria-label="Trilhas de Parnamirim">${Object.entries(perfis).map(([id,p])=>`<a href="${route(id)}" ${id===profile?'aria-current="page"':''}>${escape(p.menu)}</a>`).join('')}</nav>
      <details class="pn-guide"><summary>Roteiro e referências</summary>
        <p>Faça a prova histórica como diagnóstico. Depois, faça uma aula e o exercício por bloco. A fila revisita seus acertos em 1, 3, 7 e 15 dias.</p>
        ${profile==='prefeitura'?`<p>O programa de 2015 é uma referência histórica. ${external('Acompanhar novos editais da Prefeitura',portal)}</p>`:''}
        ${selected.anuladas.length?`<p>Questões anuladas no gabarito: ${selected.anuladas.join(', ')}.</p>`:''}
        ${selected.extras.length?`<ul>${selected.extras.map(([label,href])=>`<li>${external(label,href)}</li>`).join('')}</ul>`:''}
      </details>
      <div class="pn-layout">
        <aside class="pn-sidebar" aria-label="Matérias e conteúdos">
          <label for="pn-subject">Matéria</label>
          <select id="pn-subject">${subjectsFor(profile).map(s=>`<option value="${s.id}" ${s===subject?'selected':''}>${escape(s.name)}</option>`).join('')}</select>
          <div class="pn-topic-picker"><label for="pn-topic-select">Conteúdo</label>
            <select id="pn-topic-select">${subject.topics.map(t=>`<option value="${t.id}" ${t===topic?'selected':''}>${escape(t.name)}</option>`).join('')}</select>
          </div>
          ${subject.programa?`<p class="pn-programa">${external('Programa do edital',subject.programa)}</p>`:''}
          <ol>${subject.topics.map(t=>{
            const entry=answerData(keyOf(t));
            const status=entry?.due<=dateInDays()?'Revisar':entry?.stage>=0?'Com acerto':'';
            return `<li><a href="${route(profile,subject.id,t.id)}" ${t===topic?'aria-current="true"':''}>${escape(t.name)}${status?`<small>${status}</small>`:''}</a></li>`;
          }).join('')}</ol>
        </aside>
        <article class="pn-lesson" aria-labelledby="pn-topic">
          <p class="pn-kicker">${escape(subject.name)}</p><h2 id="pn-topic" tabindex="-1">${escape(topic.name)}</h2>
          <h3>Aulas de até 30 min</h3>
          <ul class="pn-videos">${videos.map(([id,title,channel,channelUrl,seconds,language])=>`
            <li>${external(title,'https://www.youtube.com/watch?v='+id)}
              <small>${external(channel,channelUrl)} · <span>${secondsLabel(seconds)}</span>${language?` · ${languageNames[language]}`:''}</small>
            </li>`).join('')}</ul>
          ${activity()}
          ${(notas[keyOf(topic)]||[]).map(([label,url])=>`<p class="pn-reading">${external(label,url)}</p>`).join('')}
          ${next?`<a class="pn-next" href="${route(profile,next.subject.id,next.topic.id)}">Próximo conteúdo →</a>`:''}
        </article>
      </div></details>`;
  }
  function currentRoute(){
    return emTrilhaHistorica ? route(profile,subject?.id,topic?.id) : ParnamirimFichasUI.rota();
  }
  function focusRoute(){
    const alvo=host.querySelector(emTrilhaHistorica?'#pn-topic':'#pnf-library-title');
    alvo?.focus();
  }
  function mount(){
    host=document.getElementById('view-parnamirim');
    ParnamirimFichasUI.mount(host,()=>{
      emTrilhaHistorica=false;
      const historico=host.querySelector('#pn-historic');
      if(historico)historico.open=false;
      if(location.hash!==currentRoute())window.history.pushState(null,'',currentRoute());
    });
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey));
      if(saved&&typeof saved==='object'&&!Array.isArray(saved))progress=saved;
    }catch(_){storageOk=false;}
    open();
    host.addEventListener('change',event=>{
      if(event.target.id==='pn-subject')location.hash=route(profile,event.target.value);
      if(event.target.id==='pn-topic-select')location.hash=route(profile,subject.id,event.target.value);
    });
    host.addEventListener('submit',event=>{
      if(!event.target.matches('[data-pn-answer]'))return;
      event.preventDefault();
      const value=new FormData(event.target).get('resposta');
      if(value===null)return;
      const choice=Number(value), id=keyOf(topic), current=answerData(id);
      const correct=choice===topic.question[2];
      if(!correct||!current||current.stage===-1||current.due<=dateInDays()){
        const stage=correct?Math.min((current?.stage??-1)+1,reviewDays.length-1):-1;
        progress[id]={stage,due:dateInDays(correct?reviewDays[stage]:1)};
        persist();
      }
      sessionAnswers.set(id,choice);
      render(true);
      host.querySelector('.pn-feedback').focus();
    });
  }
  return {mount,open,render,subjectsFor,currentRoute,focusRoute};
})();
