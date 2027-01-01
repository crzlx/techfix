'use strict';
const $=id=>document.getElementById(id);
const icons={
 diagonal:'M5 19 19 5M6 5h13v13',down:'M12 3v18M5 14l7 7 7-7',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',
 menu:'M3 6h18M3 12h18M3 18h18',close:'m5 5 14 14M5 19 19 5',check:'m4 12 5 5L20 6',
 screen:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M12 18v3m-4 0h8',
 windows:'M2 3h9v8H2zm11 0h9v8h-9zM2 13h9v8H2zm11 0h9v8h-9z',
 sliders:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M8 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 game:'M7 6h10c3 0 4 3 5 10 .4 3-2.5 4-4 2l-2.5-3h-7L6 18c-1.5 2-4.4 1-4-2C3 9 4 6 7 6ZM6 10.5h4M8 8.5v4m7-1h.1m2.4-2h.1',
 pulse:'M2 12h5l3-9 4 18 3-9h5',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 zoom:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 spark:'m10 3 2.4 7.6L20 13l-7.6 2.4L10 23l-2.4-7.6L1 13l6.6-2.4ZM19 2v6m-3-3h6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 bolt:'M14 2 3 14h8l-1 8 11-13h-8Z',
 layers:'M2 7 12 2l10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5'
};
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(key==='windows'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(key==='windows'?0:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const editions=[
 {name:'Start',icon:'bolt',amount:30,goal:'Quero experimentar sem pagar',intro:'Conheça o fluxo de ajustes antes de escolher uma edição paga.',items:['30 ajustes gratuitos','Filtros por nível de risco','Revisão e restauração'],limit:'Sem ferramentas de organização, central de jogos, monitoramento ou teste do mouse.',extra:'Explore as sugestões e revise o impacto antes de aplicar.'},
 {name:'Standard',pre:1290,regular:1990,icon:'screen',amount:110,goal:'Quero organizar o Windows',intro:'Para quem usa o computador para trabalhar, estudar e navegar.',items:['110 ajustes de uso geral','Interface, busca e navegador','Organização de arquivos'],limit:'Sem central de jogos, monitoramento ou teste do mouse.',extra:'Acesse os controles de armazenamento e inicialização do Windows pelos atalhos da edição.'},
 {name:'Gamer',pre:2290,regular:3490,icon:'game',amount:140,goal:'Quero ajustar jogos e acompanhar meu PC',intro:'Para quem quer testar perfis gráficos e acompanhar o hardware.',items:['140 ajustes selecionados','Guias de jogos e previsão de FPS','Monitoramento e teste do mouse'],limit:'Inclui a organização da Standard. A previsão de FPS não mede a partida, e o teste do mouse não mede o atraso físico.',extra:'Compare requisitos e perfis em nove fichas de jogos. Use as estimativas como ponto de partida para medir o resultado no seu PC.'},
 {name:'Premium',pre:3290,regular:4990,icon:'layers',amount:188,goal:'Quero todos os ajustes disponíveis',intro:'Para quem alterna entre trabalho e jogos no mesmo computador.',items:['188 ajustes disponíveis','Todos os recursos de jogos','48 ajustes extras sobre a Gamer'],limit:'As leituras dependem dos sensores disponíveis. A organização não remove arquivos automaticamente. Alguns controles abrem o próprio Windows.',extra:'A Premium acrescenta 48 ajustes à Gamer, incluindo opções de energia, do Explorador e do navegador.'}
];
const reais=cents=>(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function priceBlock(e){
 if(!e.pre)return '<div class="priceBlock"><strong>Grátis</strong><span>Também após o lançamento</span><b>Sem código de ativação</b></div>';
 return `<div class="priceBlock"><strong>${reais(e.pre)}</strong><span>No lançamento: ${reais(e.regular)}</span><b>Economize ${reais(e.regular-e.pre)}</b></div>`;
}
$('cards').innerHTML=editions.map((e,i)=>`<article class="edition reveal"><div class="edTop">${icon(e.icon)}<span>${i?'Pré-venda':'Gratuita'}</span></div><h3>${e.name}</h3>${priceBlock(e)}<p>${e.intro}</p><ul>${e.items.map(t=>'<li>'+icon('check')+t+'</li>').join('')}</ul><button class="btn ghost" data-ed="${i}" aria-label="Ver detalhes da edição ${e.name}">Ver detalhes ${icon('right')}</button><button class="btn order ${i?'primary':'ghost'}" data-order="${i}">${i?'Comprar '+e.name:'Solicitar Start grátis'}</button></article>`).join('');
const matrix=[
 ['Ajustes',...editions.map(e=>e.amount)],
 ['Revisão e restauração',true,true,true,true],
 ['Organização de arquivos',false,true,true,true],
 ['Sugestões por hardware',true,true,true,true],
 ['Central de jogos e FPS',false,false,true,true],
 ['Monitoramento',false,false,true,true],
 ['Teste do mouse',false,false,true,true],
 ['Painel de arquivos e apps',false,true,true,true],
 ['Catálogo completo',false,false,false,true]
];
$('rows').innerHTML=matrix.map(([feature,...cells])=>'<tr><th scope="row">'+feature+'</th>'+cells.map(v=>'<td>'+(typeof v==='number'?v:v?icon('check')+'<span class="sr">Incluído</span>':'<span aria-hidden="true">—</span><span class="sr">Não incluído</span>')+'</td>').join('')+'</tr>').join('');
const tabs=[...document.querySelectorAll('[role=tab]')];
const screens=[
 ['ajustes','Saiba o que cada ajuste faz.','Filtre as opções por nível de risco, leia o efeito de cada uma e revise a seleção antes de confirmar.','A tela mostra o catálogo da edição Premium. A quantidade de ajustes varia por edição.','Ajustes da edição Premium separados por risco'],
 ['jogos','Escolha um perfil para jogar.','Selecione um jogo e compare cinco perfis gráficos. Veja as sugestões para o hardware detectado e siga o guia para testar as mudanças.','As orientações são aplicadas por você nas configurações do jogo.','Guia do VALORANT na edição Gamer'],
 ['requisitos','Seu PC roda o jogo?','Consulte os requisitos mínimos e recomendados lado a lado. Confira processador, placa de vídeo, memória e sistema antes de instalar.','A biblioteca atual contém nove fichas. As edições Java e Bedrock do Minecraft têm fichas separadas.','Requisitos mínimos e recomendados do VALORANT'],
 ['fps','Compare antes de jogar.','Veja as faixas de FPS estimadas para diferentes níveis de qualidade e registre as suas próprias medições para comparar.','Os números da tela são projeções de exemplo. O desempenho real varia conforme o computador e o jogo.','Projeções de FPS em três perfis gráficos'],
 ['inicio','Conheça seu computador.','Veja processador, memória e placa de vídeo e abra as sugestões para o seu PC.','Meu TechFix mostra a edição e dá acesso ao histórico local.','Visão geral da edição Premium'],
 ['monitor','Acompanhe o uso do PC.','Observe CPU, GPU, memória e disco enquanto usa seus programas.','As leituras dependem dos sensores disponíveis.','Monitoramento da edição Premium com dados de exemplo']
];
let current=0;
function change(i,focus=false){
 current=(i+tabs.length)%tabs.length;
 tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===current);t.tabIndex=j===current?0:-1});
 const [img,title,desc,note,alt]=screens[current];
 $('panel').setAttribute('aria-labelledby',tabs[current].id);
 $('scope').textContent=current!==0&&current!==4?'Gamer e Premium':'Todas as edições';
 $('featureTitle').textContent=title;$('featureText').textContent=desc;$('featureNote').textContent=note;
 $('shot').src='assets/'+img+'-13.png';$('shot').alt=alt;$('count').textContent='0'+(current+1)+' / 0'+tabs.length;
 if(focus)tabs[current].focus({preventScroll:true});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('zoom').animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>change(i);
 tab.onkeydown=e=>{const k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];if(k!==undefined){e.preventDefault();change(k,true)}};
});
$('prev').onclick=()=>change(current-1);$('next').onclick=()=>change(current+1);
const modal=$('modal');
function show(title,html,mode=''){
 modal.className=mode;$('title').textContent=title;$('inside').innerHTML=html;
 if(!modal.open)modal.showModal();
 $('close').focus({preventScroll:true});modal.scrollTop=0;
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
$('zoom').onclick=()=>show(screens[current][1],'<img src="'+$('shot').src+'" alt="'+$('shot').alt+'"><a class="textlink" href="'+$('shot').src+'" target="_blank" rel="noopener">Abrir imagem em tamanho real '+icon('diagonal')+'</a>','wide');
function choose(){
 show('O que você quer fazer no PC?',editions.map((e,i)=>'<button class="option" data-pick="'+i+'">'+icon(e.icon)+e.goal+icon('right')+'</button>').join(''));
}
function detail(i,picked){
 const e=editions[i];
 show((picked?'Sugestão • ':'')+'TechFix '+e.name,`<div class="label">${i?'Pré-venda · Licença vitalícia':'Edição gratuita'}</div>${priceBlock(e)}<p>${e.intro}</p><ul>${e.items.map(x=>'<li>'+icon('check')+x+'</li>').join('')}</ul><p>${e.extra}</p><h4>Limitações</h4><p>${e.limit}</p><button class="btn primary" id="joinEdition">${i?"Comprar "+e.name:"Solicitar Start grátis"}</button><button class="textlink" id="again">${picked?'Refazer escolha':'Qual versão combina comigo?'} ${icon('right')}</button><a class="btn ghost" href="mailto:pedroscandido289@gmail.com?subject=${encodeURIComponent('Dúvida sobre o TechFix '+e.name)}">Tirar dúvida por e-mail ${icon('diagonal')}</a>`);
 $('again').onclick=choose; $('joinEdition').onclick=()=>contact(false,i);
}
$('cards').onclick=e=>{const buy=e.target.closest('[data-order]');if(buy)return contact(false,+buy.dataset.order);const b=e.target.closest('[data-ed]');if(b)detail(+b.dataset.ed,false)};
$('inside').onclick=e=>{const b=e.target.closest('[data-pick]');if(b)detail(+b.dataset.pick,true)};
$('match').onclick=choose;
function menu(open){$('hamb').setAttribute('aria-expanded',open);$('menu').classList.toggle('open',open);$('hamb').innerHTML=icon(open?'close':'menu')}
$('hamb').onclick=()=>menu(!$('menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('hamb'))&&$('menu').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menu').classList.contains('open')){menu(false);$('hamb').focus()}});
const links=[...$('menu').children];
let scheduled=false;
function scrollState(){
 scheduled=false;
 const active=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.38).pop()||links[0];
 if(!active.hasAttribute('aria-current')) links.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(scrollState)}},{passive:true});scrollState();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrive');io.unobserve(e.target)}}),{threshold:.04});
 document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

// A mensagem permanece no navegador até o visitante abrir o e-mail ou copiar.
function contact(feedback,edition=-1){
 const address='pedroscandido289@gmail.com';
 show(feedback?'Relatar bug ou dar feedback':'Solicitar TechFix '+editions[edition].name,`
 <form id="contactForm">
 ${feedback?`<label>Edição<select id="which">${editions.map((e,i)=>'<option '+(i===edition?'selected':'')+'>'+e.name+'</option>').join('')}<option ${edition<0?'selected':''}>Ainda não escolhi</option></select></label>`:`<div class="label">${edition?'Pré-venda • Pagamento único':'Start • Gratuita'}</div>${priceBlock(editions[edition])}`}
 ${feedback?`<label>Assunto<select id="topic"><option>Relato de bug</option><option>Sugestão</option><option>Comentário</option></select></label>
 <label>Mensagem<textarea id="message" required maxlength="500" rows="5" placeholder="Em que tela você estava? O que aconteceu e o que esperava que acontecesse?"></textarea></label>
 <small>Se puder, indique a versão do Windows. Evite senhas, códigos de licença e dados pessoais.</small>`:
 edition?'<p>Licença vitalícia para uma instalação no Windows 64 bits. Confirme o prazo por e-mail. Você receberá um link individual da InfinitePay para pagar por Pix ou cartão. Após a conferência, enviamos o aplicativo e pedimos o ID para emitir a licença.</p>':'<p>Peça o ZIP para Windows 64 bits. A Start é gratuita e dispensa ativação.</p>'}
 <button class="btn primary">Abrir meu e-mail ${icon('diagonal')}</button>
 <small>Confira a mensagem e clique em Enviar no seu e-mail. Se preferir, copie o texto e envie para <strong>${address}</strong>.</small>
 <button class="btn ghost" type="button" id="copyNote">Copiar mensagem</button>
 <output id="copyStatus" aria-live="polite"></output>
 <textarea hidden readonly aria-label="Mensagem para copiar" id="manualCopy" rows="4"></textarea>
 </form>`);
 const form=$('contactForm');
 if(feedback)$('message').oninput=()=> $('message').setCustomValidity('');
 function draft(){
   const chosen=feedback?$('which').value:editions[edition].name;
   const topic=feedback?$('topic').value:edition?'Pedido de pré-venda':'Pedido gratuito';
   const subject='[TechFix] '+topic+' · '+chosen;
   const msg=feedback?$('message').value.trim():edition?`Olá! Quero comprar o TechFix ${chosen} por ${reais(editions[edition].pre)} na pré-venda. Podem confirmar o prazo de entrega, o suporte e as condições de reemissão e enviar o link da InfinitePay?\n\nNome para a licença: `:'Olá! Gostaria de receber a edição gratuita TechFix Start para Windows 64 bits.';
   if(!msg){$('message').setCustomValidity('Descreva o que aconteceu.');form.reportValidity();return}
   return {subject,body:subject+'\n\n'+msg};
 }
 form.onsubmit=e=>{
   e.preventDefault();
   const mail=draft();
   if(mail)location.href='mailto:'+address+'?subject='+encodeURIComponent(mail.subject)+'&body='+encodeURIComponent(mail.body);
 };
 form.oninput=()=>{$('copyStatus').textContent='';$('manualCopy').hidden=true};
 $('copyNote').onclick=async()=>{
   const mail=draft();
   if(!mail)return;
   const status=$('copyStatus'),field=$('manualCopy');
   try{await navigator.clipboard.writeText(mail.body);status.textContent='Mensagem copiada. Cole no seu e-mail e envie.'}
   catch{field.hidden=false;field.value=mail.body;field.select();status.textContent='Copie o texto selecionado e envie pelo seu e-mail.'}
 };
}
$('interest').onclick=()=>contact(false,0);
$('feedback').onclick=()=>contact(true);
if(location.hash==='#feedback')contact(true,['Start','Standard','Gamer','Premium'].indexOf(new URLSearchParams(location.search).get('edicao')));


$('supportTop').onclick=()=>{
 show('Apoie o TechFix','<div class="label">Apoio voluntário</div><p>'+ $('supportText').textContent +'</p><a class="btn primary" target="_blank" rel="noopener noreferrer" href="'+$('livepix').href+'">Apoiar pelo LivePix '+icon('diagonal')+'</a><button class="textlink" id="supportBack">Continuar no site</button>');
 $('supportBack').onclick=()=>modal.close();
};
