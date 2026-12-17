/* A mesma ficha é usada na página do concurso e no aplicativo offline. */
const FichaEstudo=(()=>{
  const simbolos={
    ideia:'M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7zM12 15v-5m-2-1 2 2 2-2',
    caso:'M4 20h16M5 16l1-4L16 2l4 4-10 10-5 1zM14 4l4 4',
    passos:'M9 5h12M9 12h12M9 19h12M2 5l1 1 3-3M2 12l1 1 3-3M2 19l1 1 3-3',
    alerta:'M12 3 1.5 21h21L12 3zM12 10v4m0 3v.1',
    fixar:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4L7 14.5l-5-5 7-1z',
    play:'M8 5v14l11-7z'
  };
  const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${simbolos[k]}"/></svg>`;
  function render(f,video,esc,externo=false){
    const {conceito,exemplo,passos,cards,pegadinha,comoCai}=f;
    const nova=cards[1].titulo==='EXPLICAÇÃO';
    const quadro=(tipo,rotulo,corpo)=>`<section class="fe-box fe-${tipo}"><div class="fe-band">${icon(tipo)}${rotulo}</div><div class="fe-body">${corpo}</div></section>`;
    const resposta=nova?`<p class="fe-question">${esc(comoCai)}</p>
        <details class="fe-reveal"><summary>Conferir explicação</summary><p>${esc(cards[1].texto)}</p></details>`
      :'';
    const extras=nova?'':`<details class="fe-comparar"><summary>Comparar com outro exemplo do assunto</summary>
      <b>${esc(cards[2].texto)}</b><p>${esc(cards[3].texto)}</p><p>${esc(cards[4].texto)}</p>
      <p><b>Outra regra do assunto</b> · ${esc(cards[5].texto)}</p>
      <p><b>${esc(f.lateral.titulo)}</b></p><ul>${f.lateral.itens.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
      ${f.perguntas?.length?`<p><b>Teste sua memória</b></p><ul>${f.perguntas.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</details>`;
    const aula=video?`<a class="fe-video" href="https://www.youtube.com/watch?v=${esc(video.id)}" ${externo?'target="_blank" rel="noopener noreferrer"':''}>
      <span class="fe-play">${icon('play')}</span><span><b>Videoaula · ${Math.floor(video.segundos/60)} min ${String(video.segundos%60).padStart(2,'0')} s</b>
      <span>${esc(video.titulo)}</span><small>${esc(video.canal)} · YouTube</small></span><span aria-hidden="true">↗</span></a>`:'';
    return `<div class="fe-sheet">
      <div class="fe-grid">
        ${quadro('ideia','Conceito-chave',`<p>${esc(conceito)}</p>`)}
        ${quadro('passos','Passo mental',`<ol>${passos.map((p,i)=>`<li><span>${i+1}</span>${esc(p.sub)}</li>`).join('')}</ol>`)}
        ${quadro('caso','Exemplo guiado',`<p>${esc(exemplo)}</p>${resposta}`)}
        ${quadro('alerta','Cuidado com a pegadinha',`<p>${esc(pegadinha)}</p>`)}
      </div>
      <div class="fe-fixar">${icon('fixar')}<span><b>Para fixar</b> ${esc(nova?f.lembrar[0]:cards[1].texto)}</span></div>
      ${extras}${aula}
    </div>`;
  }
  return {render};
})();
