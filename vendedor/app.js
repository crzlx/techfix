'use strict';
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M15 8v2m0 4v2', 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21a8 7 0 0 1 16 0M17 5q6 3 0 6m1 4q4 1 4 6', 'M3 6h18v14H3z M3 6l14-4v4 M21 11h-6v4h6', 'M2 18l7-7 4 4 9-10m-7 0h7v7', 'M4 12l5 5L20 6', 'M12 2v11l6 3 M9 3a9 9 0 1 0 7 0'];
const $=id=>document.getElementById(id), tabs=[...document.querySelectorAll('nav button')], modal=document.querySelector('dialog');
const fields='ticket client buyer active stage paid sent plan status base total fee rate created approved settled'.split(' ');
const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const percent=n=>(n/100).toLocaleString('pt-BR')+'%';
const instant=s=>Date.parse(s.replace(' ','T')+'Z');
const date=s=>new Date(instant(s)).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const make=(tag,text,cls='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cls;return el};
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0));
let blob=location.hash.slice(1), data, tab=0, max=15, deadline=0;
if(!blob && history.state?.until>Date.now())blob=history.state.payload||'';
const live=/^v1\.([a-f0-9]{32}\.(\d{10})\.[a-f0-9]{128})\.([A-Za-z0-9_-]{22})$/.exec(blob);
if(blob){
 history.replaceState({payload:blob,until:history.state?.until||Date.now()+900000},'',location.pathname);
 $('web').open=true; $('direct').hidden=true; $('recover').hidden=true;
 $('intro').textContent='Link recebido. Cole a chave da mesma resposta do bot. Não é preciso escolher arquivo.';
}
$('file').onchange=()=>{if($('file').files.length)$('link').value=''};
$('link').oninput=()=>{
 $('file').value='';
 try{
  const u=new URL($('link').value.trim());
  if(u.origin==='https://crzlx.github.io'&&u.pathname==='/techfix/vendedor/'&&u.hash.startsWith('#v1.'))location.replace(location.pathname+u.hash)
 }catch{}
};
function leave(){history.replaceState(null,'',location.pathname);location.replace(location.pathname)}
$('exit').onclick=leave;
$('close').onclick=()=>modal.close();
function check(){if(deadline && Date.now()>=deadline)leave()}
document.addEventListener('visibilitychange',check);
window.addEventListener('pageshow',e=>{if(e.persisted)leave()});
$('unlock').onsubmit=async e=>{
 e.preventDefault();$('error').textContent='';
 try{
  const file=$('file').files[0];
  let payload=blob;
  if(!payload&&file&&file.size<=10000000)payload=(await file.text()).trim();
  if(!payload){
    const raw=$('link').value.trim();
    if(!raw){$('error').textContent='Falta o link privado. Volte ao Discord e clique em Abrir painel na resposta de /painel.';return}
    let u;
    try{u=new URL(raw)}catch{}
    if(u?.origin!=='https://crzlx.github.io'||u.pathname!=='/techfix/vendedor/'||!u.hash){
      $('error').textContent='Este link não contém seus dados. Copie o link do botão no Discord, não o endereço da barra do navegador.';return
    }
    payload=u.hash.slice(1);
  }
  const bytes=decode(payload);
  const key=await crypto.subtle.importKey('raw',decode($('key').value.trim()),'AES-GCM',false,['decrypt']);
  const compressed=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode('TechFix-v1')},key,bytes.slice(12));
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const result=await new Response(stream).json();
  if(!Number.isSafeInteger(result.generated)||result.generated*1000>Date.now()+120000||Date.now()>=(result.generated+900)*1000)throw Error('Acesso expirado. Solicite outro painel no Discord.');
  openData(result,true);
 }catch(err){
  $('error').textContent=err.message.startsWith('Acesso expirado')?err.message:'Confira se a chave e o link ou anexo vieram da mesma resposta de /painel.';
}
};
function openData(result,first){
  data={...result,rows:result.rows.map(row=>Object.fromEntries(fields.map((k,i)=>[k,row[i]])))};
  deadline=(result.expires||result.generated+900)*1000;
  $('fresh').textContent='DADOS DE '+new Date(result.generated*1000).toLocaleString('pt-BR');
  $('title').textContent='Olá, '+data.label;
  $('rate').textContent='Comissão em novos pedidos · '+percent(data.rate)+' sobre a venda com desconto';
  const caption='Copiar cupom · '+data.code;
  $('copy').textContent=caption;
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(data.code);$('copy').textContent='Cupom copiado'}catch{$('copy').textContent=data.code}setTimeout(()=>$('copy').textContent=caption,2000)};
  if(!first){render();return}
  if(!live)$('sync').textContent='Cópia local';
  change(0);blob='';$('unlock').reset();$('login').hidden=true;$('desk').hidden=$('exit').hidden=false;
  setInterval(check,2000);
}
function change(i){
 $('desk').classList.remove('enter');void $('desk').offsetWidth;$('desk').classList.add('enter');
 tab=i;max=15;$('search').value='';
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 $('heading').textContent=['Meu desempenho','Atendimentos','Minha carteira','Meus repasses'][i];
 $('subtitle').textContent=['Últimos pedidos','Tickets por pedido','Clientes por conta Discord','Comissão por pedido'][i];
 const options=i===3?['Todas as comissões','Aguardando','Para aprovar','A pagar','Paga','Cancelada','Divergência','Revisar estorno']:['Todos os tickets','Em aberto','Encerrados'];
 $('filter').replaceChildren(...options.map(s=>make('option',s))); render()
}
tabs.forEach((b,i)=>b.onclick=()=>change(i));
for(const id of ['filter','search','period'])$(id).oninput=()=>{max=15;render()};
$('more').onclick=()=>{max+=15;render()};
const group=rows=>{const map=new Map();for(const r of rows){if(!map.has(r.buyer))map.set(r.buyer,[]);map.get(r.buyer).push(r)}return [...map.values()]};
function render(){
 const days=Number($('period').value);
 const rows=data.rows.filter(r=>!days||instant(r.created)>=(data.generated-days*86400)*1000);
 const sum=(...states)=>money(rows.reduce((n,r)=>n+(states.includes(r.status)?r.fee:0),0));
 chart(rows);
 const paid=rows.filter(r=>r.paid&&r.stage!=='Cancelada');
 const cards=tab===3?[['Em andamento',sum('Aguardando')],['Para aprovar',sum('Para aprovar')],['A pagar',sum('A pagar')],['Já recebidas',sum('Paga')]]:
 [['Vendas confirmadas',money(paid.reduce((n,r)=>n+r.total,0))],['Tickets abertos',rows.filter(r=>r.active).length],['Comissão a pagar',sum('A pagar')],['Clientes',group(rows).length]];
 $('metrics').replaceChildren(...cards.map(([s,n],i)=>{const a=make('article','');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');const p=document.createElementNS(icon.namespaceURI,'path');p.setAttribute('d',paths[(tab===3?[6,6,3,5]:[4,1,3,2])[i]]);icon.append(p);a.append(icon,make('div',s),make('b',n));return a}));
 const q=$('search').value.trim().toLowerCase(),f=$('filter').selectedIndex;
 const filtered=rows.filter(r=>(!f||(tab===3?r.status===$('filter').value:r.active===(f===1)))&&[r.client,r.plan,r.ticket,r.buyer].join(' ').toLowerCase().includes(q));
 const list=tab===2?group(filtered):filtered.map(r=>[r]);
 $('rows').replaceChildren();$('more').hidden=list.length<=max;
 if(!list.length)$('rows').append(make('p',data.rows.length?'Nenhum resultado para esses filtros.':'Quando um cliente usar seu cupom de atendimento, o pedido aparecerá aqui.','empty'));
 for(const items of list.slice(0,max)){
  const r=items[0],b=make('button','','row');
  function cell(label,sub){const d=make('div',label);d.append(make('small',sub));b.append(d)}
  cell(r.client,tab===2?'Último em '+date(r.created):date(r.created));
  if(tab===2){cell(items.length+' ticket(s)',items.filter(x=>x.active).length+' em aberto');cell(items.filter(x=>x.sent).length+' entrega(s)','No período')}
  else{
   cell(r.plan,'#'+r.ticket.slice(-6)+' · '+(r.active?'Aberto':'Fechado'));
   cell(money(tab===3?r.fee:r.total),tab===3?percent(r.rate)+' de '+money(r.total):'Pedido');
   const s=tab===3?r.status:r.stage;
   b.append(make('span',s,['Pago','Entregue','Paga','A pagar'].includes(s)?'good':''))
  }
  b.append(make('em','›'));b.onclick=()=>details(items);$('rows').append(b)
 }
}
function details(items){
 check();modal.tickets=items.map(r=>r.ticket);const box=$('detail');box.replaceChildren(make('div','ATENDIMENTO','label'),make('h2',items[0].client));
 function line(k,v){const el=make('div',k,'line');el.append(make('b',v));box.append(el)}
 for(const r of items){
  line(r.plan,date(r.created));line('Ticket',r.ticket);line('Pedido',r.stage);
  line('Desconto',money(r.base-r.total));line('Valor final',money(r.total));
  line('Comissão · '+percent(r.rate),money(r.fee)+' · '+r.status);
  for(const [k,v] of [['Pagamento',r.paid],['Entrega',r.sent],['Aprovação',r.approved],['Repasse',r.settled]])if(v)line(k,date(v));
  if(r.active&&/^\d{15,20}$/.test(r.ticket)){
   const a=make('a','Abrir ticket no Discord ↗');a.href='https://discord.com/channels/1588455567322521656/'+r.ticket;a.target='_blank';a.rel='noopener';box.append(a)
  }else box.append(make('p','Atendimento encerrado ou sem acesso.'))
 }
 if(!modal.open){modal.showModal();modal.scrollTop=0}
}
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});

function chart(rows){
 const paid=rows.filter(r=>r.paid&&r.stage!=='Cancelada');
 const plans=['Standard','Gamer','Premium'];
 const chart=$('bars');chart.replaceChildren();
 const totals=plans.map(p=>paid.filter(r=>r.plan===p).reduce((sum,r)=>sum+r.total,0));
 plans.forEach((plan,i)=>{
  const line=make('div','','bar');
  const bar=document.createElement('progress');bar.max=Math.max(...totals,1);bar.value=totals[i];
  bar.setAttribute('aria-label',plan);line.append(make('span',plan),bar,make('b',money(totals[i])));chart.append(line)
 });
 const tally=paid.reduce((s,r)=>s+r.total,0);
 $('average').textContent=paid.length?money(Math.round(tally/paid.length)):'—';
 $('count').textContent=paid.length===1?'1 venda confirmada':paid.length+' vendas confirmadas';
 $('insights').hidden=tab!==0
}


const endpoint='https://techfix-painel-vendas.techfix-crzlx.workers.dev/v1';
let etag='',timer, busy=false;
async function sync(){
 if(!live||busy||document.hidden)return;
 busy=true;
 const first=!data;
 try{
  const res=await fetch(endpoint,{headers:{Authorization:'Bearer '+live[1],...(etag?{'X-Panel-Version':etag}:{})},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(6500)});
  if(res.status===410||res.status===403||res.status===401){
    if(!first)return leave();
    throw Error('expired')
  }
  if(res.status!==204){
   if(!res.ok)throw Error();
   const bytes=decode(await res.text());
   const key=await crypto.subtle.importKey('raw',decode(live[3]),'AES-GCM',false,['decrypt']);
   const compressed=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode('TechFix-v1')},key,bytes.slice(12));
   const result=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
   if(result.expires!==Number(live[2])||Date.now()>=result.expires*1000)throw Error('expired');
   const previous=data;openData(result,first);
   etag=res.headers.get('etag');
   if(!first){
    if(modal.open){const selected=data.rows.filter(r=>modal.tickets.includes(r.ticket));if(selected.length)details(selected);else modal.close()}
    celebrate(previous,data);$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3400);
   }
  }
  $('sync').textContent='Sincronizado às '+new Date().toLocaleTimeString('pt-BR');
  $('sync').className='online';
 }catch(e){
  if(first){
   $('intro').textContent=e.message==='expired'?'Acesso expirado. Solicite outra sessão pelo Discord.':'Sem conexão com o painel. Tentando novamente…';
   $('direct').hidden=false;
  }else{
   $('sync').textContent='Reconectando · dados da última consulta';
   $('sync').className='offline';
  }
 }finally{busy=false}
}
if(live){
 $('web').hidden=true;$('intro').textContent='Abrindo seu painel de vendas…';
 sync();setInterval(sync,8000);document.addEventListener('visibilitychange',sync)
}


function celebrate(prev,next){
 const message=next.rows.some(r=>r.approved&&!prev.rows.find(a=>a.ticket===r.ticket)?.approved)?'Comissão aprovada':
 next.rows.some(r=>r.paid&&!prev.rows.find(a=>a.ticket===r.ticket)?.paid)?'Venda confirmada':'Dados atualizados';
 const notice=$('toast'); notice.textContent='✓ '+message;
 if(message==='Dados atualizados'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let j=0;j<24;j++){
  const bit=make('i','','confetti');notice.append(bit);
  const angle=Math.PI*(.14+.72*j/24),speed=60+Math.random()*92;
  const x=Math.cos(angle)*speed,y=-Math.sin(angle)*speed;
  const anim=bit.animate([{transform:'translate(0,0)'},{transform:'translate('+x+'px,'+y+'px) rotate(175deg)',offset:.47},{transform:'translate('+x*1.35+'px,'+(y+126)+'px) rotate(360deg)',opacity:0}],{duration:920+Math.random()*380,easing:'ease-out'});
  anim.onfinish=()=>bit.remove()
 }
}
