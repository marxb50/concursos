'use strict';
// Cada conjunto mantém quatro respostas distintas e trabalha uma habilidade.
const PARES=[
 ['portugues','Conectores',[
  ['Porém','Oposição','A segunda ideia contrasta com a primeira.'],
  ['Portanto','Conclusão','Introduz algo que se deduz do que veio antes.'],
  ['Caso chova','Condição','Depende de uma hipótese se realizar.'],
  ['A fim de','Finalidade','Indica o objetivo de uma ação.']]],
 ['portugues','Classes de palavras',[
  ['A equipe CHEGOU.','Verbo','Nomeia a ação que aconteceu.'],
  ['A ATA foi lida.','Substantivo','É o nome de um documento.'],
  ['Um aviso CLARO.','Adjetivo','A palavra caracteriza o aviso.'],
  ['Volte AMANHÃ.','Advérbio','Essa palavra indica quando voltar.']]],
 ['portugues','Acentuação e sílaba tônica',[
  ['Café','Oxítona','A sílaba forte é a última.'],
  ['Lápis','Paroxítona','A sílaba forte é a penúltima.'],
  ['Público','Proparoxítona','A sílaba forte é a antepenúltima.'],
  ['Pé','Monossílabo tônico','Tem uma única sílaba pronunciada com força.']]],
 ['portugues','Documentos',[
  ['Ata','Registro da reunião','Relata os acontecimentos e as decisões dos participantes.'],
  ['Requerimento','Pedido formal','O interessado solicita algo à autoridade competente.'],
  ['Edital','Convocação pública','Dá publicidade a regras, prazos e condições.'],
  ['Procuração','Poder de representar','Permite que alguém pratique atos em nome de outra pessoa.']]],
 ['matematica','Porcentagens',[
  ['15% de 80','12','Calcule 10% e acrescente a metade desse valor.'],
  ['25% de 120','30','Divida 120 em quatro partes iguais.'],
  ['10% de 250','25','Divida por dez.'],
  ['20% de 200','40','Calcule a quinta parte de 200.']]],
 ['matematica','Frações e decimais',[
  ['1/2','0,5','Calcule a metade da unidade.'],
  ['3/4','0,75','Multiplique três quartos por 25/25.'],
  ['1/5','0,2','Dois décimos equivalem a um quinto.'],
  ['1/8','0,125','Divida a unidade por dois, três vezes.']]],
 ['matematica','Encontre o x',[
  ['2x + 4 = 18','7','Subtraia 4 dos dois lados. Depois divida por 2.'],
  ['3x = 27','9','Divida ambos os lados por 3.'],
  ['x/4 = 3','12','Multiplique os dois lados por 4.'],
  ['x − 7 = 8','15','Some 7 aos dois lados.']]],
 ['matematica','Medidas',[
  ['1,5 hora','90 minutos','Uma hora tem 60 minutos.'],
  ['2,5 km','2.500 m','Cada quilômetro tem mil metros.'],
  ['0,75 litro','750 mL','Um litro contém mil mililitros.'],
  ['1 m²','10.000 cm²','Multiplique 100 cm por 100 cm.']]],
 ['informatica','Atalhos do Windows',[
  ['Ctrl + C','Copiar','Cria uma cópia na área de transferência.'],
  ['Ctrl + V','Colar','Insere o conteúdo da área de transferência.'],
  ['Ctrl + Z','Desfazer','Volta atrás na ação mais recente.'],
  ['Ctrl + X','Recortar','Prepara o item para ser movido.']]],
 ['informatica','Planilhas em português',[
  ['SOMA','Totalizar valores','Adiciona os números das células.'],
  ['MÉDIA','Média aritmética','Divide a soma pela quantidade de valores numéricos.'],
  ['MÁXIMO','Maior valor','Retorna o extremo superior do conjunto.'],
  ['MÍNIMO','Menor valor','Retorna o extremo inferior do conjunto.']]],
 ['informatica','Correio eletrônico',[
  ['CCO','Cópia oculta','O endereço do destinatário fica oculto dos demais.'],
  ['CC','Cópia visível','Os outros destinatários veem quem também recebeu a cópia.'],
  ['Anexo','Arquivo enviado','O documento acompanha a mensagem.'],
  ['Assunto','Título do e-mail','Resume o tema da mensagem.']]],
 ['informatica','Ferramentas de escritório',[
  ['Writer','Editar texto','Cria documentos com parágrafos e estilos.'],
  ['Calc','Criar planilhas','Organiza fórmulas em células.'],
  ['Impress','Montar slides','Cria apresentações.'],
  ['Draw','Desenhar vetores','Cria diagramas com objetos gráficos.']]]
];
const basePares=()=>({vistos:{},completos:0});
S.memoria??=basePares();
function comecarPares(materia){
 const niveis=PARES.map(([m],i)=>i).filter(i=>PARES[i][0]===materia);
 const vistos=S.memoria.vistos;
 const nivel=embaralhar(niveis).sort((a,b)=>(vistos[a]||0)-(vistos[b]||0))[0];
 const esq=embaralhar([0,1,2,3]),dir=embaralhar([0,1,2,3]);
 if(esq.join()===dir.join())dir.push(dir.shift());
 S.memoria.jogo={nivel,esq,dir,certos:[],erros:[],tentativas:0,xp:0};
 salvar();render();
}
function menuPares(){
 return topbar('Jogo de pares')+`<main>
 <div class="panel profile"><div class="between"><div class="grow"><div class="over">4 PARES POR RODADA</div><h1>Encontre os pares</h1></div><img src="pipa.svg" alt=""></div>
 <p>Toque em uma carta de cada coluna para formar um par. Jogue no seu ritmo e use as pistas se errar.</p></div>
 ${titulo('Escolha uma matéria')}
 <div class="list">${materias.map(m=>{
 const total=Object.keys(S.memoria.vistos).filter(n=>PARES[n][0]===m.id).length;
 return bt('paresde:'+m.id,avatar(m.id)+'<span class="grow"><strong>'+m.nome+'</strong><small>'+total+' de 4 temas jogados</small></span>'+seta,'row')}).join('')}</div>
 <p class="note">Cada par novo vale 2 XP. Os temas ainda não jogados aparecem primeiro.</p>
 </main>`;
}
function exibirPares(){
 const j=S.memoria.jogo;if(!j)return menuPares();
 const [materia,nome,cartas]=PARES[j.nivel],v=tela(),fim=j.certos.length===4;
 const card=(lado,i)=>{
   const combinada=j.certos.includes(i),sel=v[lado]===i,err=v.err&&sel;
   return `<button class="par ${combinada?'unida':err?'falha':sel?'escolhida':''}" data-a="ligar:${lado}:${i}" ${combinada?'disabled':''} aria-pressed="${sel}">
   ${combinada?icon('ok',16):''}<span>${e(cartas[i][lado==='esq'?0:1])}</span></button>`;
 };
 return topbar('Jogo de pares')+`<main class="pares ${materia}">
 <div class="between"><span class="over">${M[materia].nome}</span>${tag('star',j.certos.length+'/4')}</div>
 <h1>${nome}</h1>
 ${fim?`<div class="panel profile"><div class="between"><div class="grow"><h2>${j.tentativas===4?'Rodada perfeita!':'Você formou todos os pares!'}</h2><p>${j.tentativas} tentativas · +${j.xp} XP</p></div><img alt="" src="pipa.svg"></div></div>
 <div class="panel pairAnswers">${cartas.map(([l,r,d],i)=>`<div><strong>${e(l)} → ${e(r)}</strong>${j.erros.includes(i)?'<small>'+e(d)+'</small>':''}</div>`).join('')}</div>
 ${bt('paresde:'+materia,'Jogar de novo '+icon('right'),'primary')+bt('saipares','Trocar matéria','plain wide')}`:
 `<p>Combine as cartas das duas colunas.</p><div class="pairGrid">${j.esq.map((x,i)=>card('esq',x)+card('dir',j.dir[i])).join('')}</div>
 <div role="status" class="hint ${v.err?'tente':''}">${v.err?'Pista para “'+e(cartas[v.esq][0])+'” · '+e(cartas[v.esq][2]):v.msg||'Toque em uma carta para começar.'}</div>`}
 </main>`;
}
function ligar(lado,i){
 const v=tela(),j=S.memoria.jogo;
 if(j.certos.includes(i))return;
 if(v.err){v.esq=v.dir=undefined;v.err=false}
 v[lado]=v[lado]===i?undefined:i;
 v.msg=v.esq==null&&v.dir==null?'':'Agora escolha uma carta da outra coluna.';
 if(v.esq!=null&&v.dir!=null){
   j.tentativas++;
   if(v.esq===v.dir){
     const xp=pontos('par-'+j.nivel+'-'+i,2);j.xp+=xp;
     j.certos.push(i);v.esq=v.dir=undefined;efeito();movimento('pares');
     v.msg=xp?'Boa! Mais 2 XP.':'Isso mesmo!';
     if(j.certos.length===4){
       S.memoria.vistos[j.nivel]=(S.memoria.vistos[j.nivel]||0)+1;S.memoria.completos++;
     }
   }else{v.err=true;j.erros.push(v.esq);efeito(false)}
   salvar();
 }
 render(j.certos.length===4?0:window.scrollY);
}
