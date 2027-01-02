'use strict';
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
if(blob){
 history.replaceState({payload:blob,until:history.state?.until||Date.now()+900000},'',location.pathname);
 $('web').open=true; $('direct').hidden=true; $('recover').hidden=true;
 $('intro').textContent='Link recebido. Cole a chave da mesma resposta do bot. Não é preciso escolher arquivo.';
}
$('file').onchange=()=>{if($('file').files.length)$('link').value=''};
$('link').oninput=()=>{$('file').value=''};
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
  data={...result,rows:result.rows.map(row=>Object.fromEntries(fields.map((k,i)=>[k,row[i]])))};
  deadline=(result.generated+900)*1000;
  $('fresh').textContent='DADOS DE '+new Date(result.generated*1000).toLocaleString('pt-BR');
  $('title').textContent='Olá, '+data.label;
  $('rate').textContent='Comissão em novos pedidos · '+percent(data.rate)+' sobre a venda com desconto';
  const caption='Copiar cupom · '+data.code;
  $('copy').textContent=caption;
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(data.code);$('copy').textContent='Cupom copiado'}catch{$('copy').textContent=data.code}setTimeout(()=>$('copy').textContent=caption,2000)};
  change(0);blob='';$('unlock').reset();$('login').hidden=true;$('desk').hidden=$('exit').hidden=false;
  setInterval(check,2000);
 }catch(err){
  $('error').textContent=err.message.startsWith('Acesso expirado')?err.message:'Confira se a chave e o link ou anexo vieram da mesma resposta de /painel.';
}
};
function change(i){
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
 const paid=rows.filter(r=>r.paid&&r.stage!=='Cancelada');
 const cards=tab===3?[['Em andamento',sum('Aguardando')],['Para aprovar',sum('Para aprovar')],['A pagar',sum('A pagar')],['Já recebidas',sum('Paga')]]:
 [['Vendas confirmadas',money(paid.reduce((n,r)=>n+r.total,0))],['Tickets abertos',rows.filter(r=>r.active).length],['Comissão a pagar',sum('A pagar')],['Clientes',group(rows).length]];
 $('metrics').replaceChildren(...cards.map(([s,n])=>{const a=make('article',s);a.append(make('b',n));return a}));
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
 check();const box=$('detail');box.replaceChildren(make('div','ATENDIMENTO','label'),make('h2',items[0].client));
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
 modal.showModal();modal.scrollTop=0
}
window.addEventListener('hashchange',()=>{if(location.hash)location.reload()});
