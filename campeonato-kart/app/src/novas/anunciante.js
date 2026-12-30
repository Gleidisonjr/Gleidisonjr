// Painel do anunciante (só organizador): quantas vezes cada placa apareceu e foi tocada, as cotas e o relatório para mandar.
// Rota 'anunciante[:lista]' + folha 'cotasel:<id>'. Números: NUCLEO.metricas() (últimos 30 dias). Cotas: NUCLEO.COTAS e salvarAnuncios.
import{registra,acao,tela,nave,S,e,ic,mil,pl,curta,aviso,num}from'../base.js';
import{anuncio,cotas,cotaDe,metricas}from'./fonte.js';
import{placa,chip,COR}from'./patros.js';
import{larg}from'./pecas.js';

let modo='grafico',abertos={},aberta=null;const DADOS={};
const corDe=a=>COR[a.cota]||COR[cotaDe(a).id]||'#8c939d';
const pico=a=>a.dias.reduce((b,d,i)=>d.v>a.dias[b].v?i:b,0);
// leitura de um dia: o valor na frente, o rótulo depois (é o que aparece ao tocar numa barra)
const leitura=(a,i,dePico)=>{const d=a.dias[i];if(!d)return'';if(!a.dias.some(q=>q.v||q.t))return'<span>Nenhuma visão nos últimos 30 dias.</span>';
  return`<b class="n">${mil(d.v)}</b><span>${d.v===1?'visão':'visões'}${d.t?` e <b>${mil(d.t)}</b> ${d.t===1?'toque':'toques'}`:''} em ${curta(d.d)}${dePico?', o dia mais visto':''}</span>`};
// 30 dias em barras finas: um eixo só (visões), mesma escala em todas as placas, cor da cota, só o pico rotulado; o resto sai no toque ou na lista
const grafico=(a,mx)=>{const D=a.dias,pk=pico(a),tem=D.some(d=>d.v>0);
  return`<div class="nv-g30" data-g="${e(a.id)}"><p class="nv-gl" aria-live="polite">${leitura(a,tem?pk:D.length-1,tem)}</p>
  <div class="nv-gb" tabindex="0" role="img" aria-label="Visões por dia de ${e(a.texto)}, últimos 30 dias.${tem?` Dia mais visto: ${curta(D[pk].d)}, com ${D[pk].v}.`:' Sem visões.'} As setas mudam o dia.">${D.map((d,i)=>`<i${i===pk&&tem?` class="nv-pk nv-at" data-v="${mil(d.v)}"`:''} style="--h:${d.v?Math.max(4,d.v/mx*100).toFixed(1):0}%"></i>`).join('')}</div>
  <div class="nv-gx" aria-hidden="true"><span>${curta(D[0].d)}</span><span>${curta(D[D.length-1].d)}</span></div></div>`};
// a mesma coisa em lista: os dias com movimento, do mais novo para o mais antigo
const lista=a=>{const D=[...a.dias].reverse().filter(d=>d.v||d.t),tudo=abertos[a.id],L=tudo?D:D.slice(0,7);if(!D.length)return'<p class="nv-gl"><span>Nenhuma visão nos últimos 30 dias.</span></p>';
  return`<table class="nv-tb"><thead><tr><th scope="col">Dia</th><th scope="col">Visões</th><th scope="col">Toques</th></tr></thead><tbody>${L.map(d=>`<tr><th scope="row">${curta(d.d)}</th><td class="n">${mil(d.v)}</td><td class="n">${mil(d.t)}</td></tr>`).join('')}</tbody></table>${D.length>7?`<button class="fio nv-tm" data-a="nv-adias" data-v="${e(a.id)}">${tudo?'Mostrar só a última semana':`Ver os ${D.length} dias com movimento`} ${ic(tudo?'sobe':'baixo')}</button>`:''}`};
const cartao=(a,mxV,mxD)=>{const real=anuncio(a.id),c=cotaDe(a);
  return`<article class="nv-ad" style="--cc:${corDe(a)}" data-vi><div class="nv-adh" style="--fz:calc((100cqw - 206px) / ${Math.max(4,larg(String(a.texto))).toFixed(2)})">${real?placa(real,'faixa','',false):`<span class="nv-placa nv-pf nv-pex"><span class="nv-pin"><span class="nv-ptx"><b class="T">${e(a.texto)}</b></span></span></span>`}
 ${real&&!real.exemplo?`<button class="nv-cb" data-ir="cotasel:${e(a.id)}" aria-label="Cota ${e(c.nome)}. Trocar a cota de ${e(a.texto)}">${chip(a)}${ic('baixo')}</button>`:chip(a)}</div>
  <div class="nv-adn"><div><b class="n">${mil(a.v)}</b><span>${a.v===1?'visão':'visões'}</span></div><div><b class="n">${mil(a.t)}</b><span>${a.t===1?'toque':'toques'}</span></div><div><b class="n">${mil(a.pessoas)}</b><span>${a.pessoas===1?'pessoa':'pessoas'}</span></div></div>
  <div class="nv-mt" aria-hidden="true"><i style="width:${(a.v/mxV*100).toFixed(1)}%"></i></div><p class="nv-onde">${mil(a.vApp)} no app, ${mil(a.vPista)} na pista 3D</p>
  ${modo==='lista'?lista(a):grafico(a,mxD)}
  <button class="fio nv-rl" data-a="nv-rel" data-v="${e(a.id)}">Relatório para mandar ${ic('manda')}</button></article>`};

function monta(ctx){const T='Painel do anunciante';
  if(!S.org)return tela(T,`<div class="nv-cedo"><h1 class="T">Só para quem organiza</h1><p>Os números das placas ficam com o organizador do campeonato.</p><button class="bt" data-ir="patros">${ic('megafone')}Ver os patrocinadores</button><div class="carro kart" data-vi><img src="car/0.webp" alt=""></div></div>`,{fundo:'am'});
  const m=metricas();if(!m)return tela(T,`<div class="nv-cedo"><h1 class="T">A contagem ainda não está no ar</h1><p>Assim que estiver, as visões e os toques de cada placa aparecem aqui.</p><div class="carro kart" data-vi><img src="car/0.webp" alt=""></div></div>`,{fundo:'am',selo:false});
  if(ctx.args[0]==='lista'&&!ctx.pediu){ctx.pediu=1;modo='lista'}
  const A=m.anuncios||[],mxV=Math.max(1,...A.map(a=>a.v)),mxD=Math.max(1,...A.flatMap(a=>a.dias.map(d=>d.v))),ex=!!m.exemplo,C=cotas();A.forEach(a=>DADOS[a.id]=a);
  const topo=`<section class="tit esc nv-ah" data-vi><h1 class="T">Painel do anunciante</h1><p class="s">Últimos 30 dias${m.desde&&A.length&&m.desde>A[0].dias[0].d?`, contando desde ${curta(m.desde)}`:''}.</p></section>
  <div class="nv-kpi" data-vi><div><span>Visões</span><b class="n">${num(m.total.v)}</b></div><div><span>Toques</span><b class="n">${num(m.total.t)}</b></div><div><span>Pessoas</span><b class="n">${num(m.pessoas)}</b></div></div>
  <p class="nv-cob">${ic('info')}<span>${ex?'':`${pl(m.pessoas,'pessoa','pessoas')} na conta. `}${e(m.cobertura?.motivo||'')} No app, a visão conta quando a placa fica pelo menos 1 s na tela; na pista 3D, uma por placa cada vez que alguém abre a pista.</span></p>`;
  const placas=A.length?`<section class="bk asf nv-aps"><h2>Placa por placa</h2><p class="s">Da mais vista para a menos vista. ${modo==='lista'?'Os dias com movimento.':'Cada barra é um dia de visões; toque para ler.'}</p>
  <div class="seg nv-asg" role="group" aria-label="Como ver os 30 dias">${[['grafico','Gráfico'],['lista','Lista']].map(q=>`<button data-a="nv-amodo" data-v="${q[0]}" aria-pressed="${modo===q[0]}">${q[1]}</button>`).join('')}</div>${A.map(a=>cartao(a,mxV,mxD)).join('')}</section>`
    :`<section class="bk asf nv-aps"><h2>Nenhuma placa no ar</h2><p class="s">Cadastre o primeiro anúncio e a contagem começa.</p><button class="bt a" style="margin-top:16px" data-ir="anuncios">${ic('mais')}Cadastrar anúncio</button></section>`;
  const tab=`<section class="bk br nv-cts" data-vi><h2>Cotas</h2><p class="s">${ex||!A.length?'O que cada cota entrega no app e na pista 3D.':'O que cada cota entrega. Para trocar, toque na cota da placa, ali em cima.'}</p>${C.map(c=>{const n=A.filter(a=>cotaDe(a).id===c.id).length;
    return`<div class="nv-ct3" style="--cc:${COR[c.id]||'#8c939d'}"><div><i class="nv-cota">${e(c.nome)}</i><span class="s">${n?pl(n,'placa','placas'):'nenhuma placa'}</span></div><ul>${(c.onde||[]).map(o=>`<li>${e(o)}</li>`).join('')}</ul></div>`}).join('')}</section>`;
  const fim=`<section class="bk esc"><div class="nv-lk" style="margin-top:0"><button data-ir="kit">${ic('megafone')}<span>Kit do anunciante<span>A imagem pronta para vender cota, com estes números</span></span>${ic('vai')}</button><button data-ir="anuncios">${ic('lapis')}<span>Editar anúncios<span>Texto, cores e logo de cada placa</span></span>${ic('vai')}</button><button data-ir="premios">${ic('presente')}<span>Prêmios com patrocinador<span>A melhor volta e o piloto do dia com nome</span></span>${ic('vai')}</button><button data-ir="patros">${ic('megafone')}<span>Tela de patrocinadores<span>Como o grupo vê as placas</span></span>${ic('vai')}</button></div></section>`;
  return tela(T,topo+placas+tab+fim,{fundo:'esc',cab:'#fff',...(ex?{}:{selo:false})})}

// toque (ou setas) numa barra: a leitura em cima muda para aquele dia
const marca=(g,i)=>{const a=DADOS[g.dataset.g];if(!a)return;i=Math.max(0,Math.min(a.dias.length-1,i));if(g.i===i)return;g.i=i;const bs=g.querySelectorAll('.nv-gb i');bs.forEach((b,k)=>b.classList.toggle('nv-at',k===i));g.querySelector('.nv-gl').innerHTML=leitura(a,i,i===pico(a)&&a.dias[i].v>0)};
function liga(el,ctx){aberta=ctx;let para=null;
  const mv=ev=>{const b=ev.target.closest?.('.nv-gb');if(!b||ev.type==='pointermove'&&ev.pointerType==='mouse'&&!ev.buttons)return;const r=b.getBoundingClientRect(),g=b.parentNode,n=DADOS[g.dataset.g]?.dias.length||30;marca(g,Math.floor((ev.clientX-r.left)/r.width*n))};
  el.addEventListener('pointerdown',mv);el.addEventListener('pointermove',mv);
  el.addEventListener('keydown',ev=>{const b=ev.target.closest?.('.nv-gb');if(!b||!/^Arrow(Left|Right)$/.test(ev.key))return;ev.preventDefault();const g=b.parentNode,a=DADOS[g.dataset.g];if(!a)return;marca(g,(g.i??pico(a))+(ev.key==='ArrowLeft'?-1:1))});
  // a contagem chega em lotes: a tela se refaz sozinha (sem piscar a cada visão: no máximo uma vez a cada 4 s, e só com ela à vista)
  try{let t=0;const sai=S.N?.aoMudar?.(()=>{t||=setTimeout(()=>{t=0;if(el.isConnected&&!el.classList.contains('fora')&&!document.hidden&&!S.raiz?.querySelector('.folha'))ctx.refaz()},4000)},'metricas');para=()=>{clearTimeout(t);typeof sai==='function'&&sai()}}catch(_){}
  return()=>{para?.();if(aberta===ctx)aberta=null}}
acao('nv-amodo',v=>{if(v===modo)return;modo=v;aberta?.refaz()});
acao('nv-adias',id=>{abertos[id]=!abertos[id];aberta?.refaz()});
registra({rota:'anunciante',titulo:'Painel do anunciante',tipo:'tela',monta,liga,
  entrada:{area:'clube',secao:'grupo',curto:'Anunciante',icone:'barras',sub:'Quanto cada placa apareceu e foi tocada',ordem:42,so:'organizador'},
  fotos:['org:anunciante','org:anunciante:lista','anunciante']});

// ───── trocar a cota de uma placa (folha): as três opções, com o que cada uma entrega
registra({rota:'cotasel',titulo:'Cota da placa',tipo:'folha',forma:true,
  monta(ctx){const a=anuncio(ctx.args.join(':'));if(!a||a.exemplo||!S.org)return['Cota da placa','<p class="s">Só quem organiza troca a cota, e a placa precisa estar cadastrada.</p>'];
    return['Cota da placa',`<div class="nv-csp">${placa(a,'placa','',false)}</div><div class="ops nv-cops" role="group" aria-label="Cota de ${e(a.texto)}">${cotas().map(c=>`<button data-a="nv-cota" data-v="${e(a.id)}|${e(c.id)}" aria-pressed="${cotaDe(a).id===c.id}"><i class="nv-cota" style="--cc:${COR[c.id]||'#8c939d'}">${e(c.nome)}</i><span>${(c.onde||[]).map(e).join('<br>')}</span></button>`).join('')}</div>`]}});
let salvando=false;
acao('nv-cota',async(v,b)=>{if(salvando)return;const[id,cota]=v.split('|'),N=S.N,a=anuncio(id);if(!a||a.exemplo||!N?.salvarAnuncios)return aviso('Não deu para trocar a cota agora.',1);if(cotaDe(a).id===cota)return nave.fecha();
  salvando=true;b.closest('.ops')?.classList.add('nv-esp');
  try{let base;try{base=N.versao?.('anuncios')?.versao}catch(_){}await N.salvarAnuncios(N.anuncios().map(q=>({...q,cota:q.id===id?cota:q.cota})),base?{base}:undefined);nave.fecha();aviso(`${a.texto} agora é cota ${String(cotas().find(c=>c.id===cota)?.nome||cota).toLowerCase()}.`);nave.refaz()}
  catch(er){b.closest('.ops')?.classList.remove('nv-esp');aviso(er?.message||'Não deu para trocar a cota agora.',1)}salvando=false});

// ───── relatório para mandar ao anunciante: uma imagem 1080 x 1350 com os números dele
const fig=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const HEX=/^#[0-9a-f]{3,8}$/i;
export async function relatorio(id){const m=metricas(),a=m?.anuncios?.find(q=>q.id===id);if(!a)return null;const real=anuncio(id)||{texto:a.texto},cota=cotaDe(a),cc=corDe(a),D=a.dias;
  try{await Promise.all(['italic 900 80px b-ec','750 40px b-ec','600 34px b-s'].map(f=>document.fonts.load(f)))}catch(_){}
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),I=n=>`italic 900 ${Math.round(n)}px b-ec`,R=n=>`750 ${Math.round(n)}px b-ec`,Sx=n=>`600 ${Math.round(n)}px b-s`;
  const t=(s,X,Y,f,co='#fff',al='left')=>{x.font=f;x.fillStyle=co;x.textAlign=al;x.fillText(s,X,Y)},cabe=(s,f,n,larg)=>{x.font=f(n);const w=x.measureText(s).width;return w>larg?n*larg/w:n},pol=(co,...p)=>{x.fillStyle=co;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
  x.fillStyle='#000';x.fillRect(0,0,1080,1350);
  // tarja do título e período
  pol('#ffd500',[0,0],[1080,0],[1080,196],[0,196]);pol('#000',[820,0],[1080,0],[1080,196],[778,196]);t('Relatório do anunciante',56,104,I(92),'#000');
  t(`Campeonato de kart, ${curta(D[0].d)} a ${curta(D[D.length-1].d)}`.replace(/&#x2F;|&#47;/g,'/'),58,160,Sx(34),'#000');
  t('30 dias',1030,122,I(64),'#ffd500','right');
  // a placa, como aparece na pista e no app
  const pf=HEX.test(real.fundo||'')?real.fundo:'#ffd500',pc=HEX.test(real.cor||'')?real.cor:'#000',nome=String(real.texto||a.texto).toUpperCase(),sub=String(real.sub||'');
  x.fillStyle=pf;x.fillRect(56,244,968,242);let tx=96,larg=888;
  if(real.img&&/^data:image\//.test(real.img)){const im=await fig(real.img);if(im){const h=170,w=Math.min(240,im.naturalWidth*h/im.naturalHeight);try{x.drawImage(im,96,280,w,h);tx=96+w+36;larg=888-w-36}catch(_){}}}
  t(nome,tx,sub?386:404,I(cabe(nome,I,sub?132:150,larg)),pc);if(sub)t(sub,tx+4,444,Sx(cabe(sub,Sx,38,larg)),pc);
  // cota
  x.fillStyle=cc;x.fillRect(56,524,18,56);t(`Cota ${String(cota.nome).toLowerCase()}`,92,568,I(58));
  // os três números
  [[mil(a.v),a.v===1?'visão':'visões'],[mil(a.t),a.t===1?'toque':'toques'],[mil(a.pessoas),a.pessoas===1?'pessoa viu':'pessoas viram']].forEach((q,i)=>{const X=56+i*340;t(q[0],X,760,R(cabe(q[0],R,168,300)),i?'#fff':'#ffd500');t(q[1],X+4,812,Sx(36),'#b4bac3')});
  t(`${mil(a.vApp)} no app e ${mil(a.vPista)} na pista 3D`,60,884,Sx(36));
  // 30 dias em barras finas: um eixo, cor da cota, pico rotulado
  const gx=56,gy=1180,gw=968,gh=190,mx=Math.max(1,...D.map(d=>d.v)),pk=pico(a),bw=gw/D.length;x.fillStyle='#ffffff40';x.fillRect(gx,gy,gw,2);
  D.forEach((d,i)=>{if(!d.v)return;const h=Math.max(6,d.v/mx*gh),X=gx+i*bw+4,w=bw-8;x.fillStyle=cc;x.beginPath();x.roundRect?x.roundRect(X,gy-h,w,h,[6,6,0,0]):x.rect(X,gy-h,w,h);x.fill()});
  if(D[pk].v){const X=Math.max(gx+40,Math.min(gx+gw-40,gx+pk*bw+bw/2));t(mil(D[pk].v),X,gy-Math.max(6,D[pk].v/mx*gh)-14,R(40),'#fff','center')}
  t('Visões por dia',gx,940,Sx(30),'#b4bac3');t(curta(D[0].d).replace(/&#x2F;|&#47;/g,'/'),gx,gy+44,Sx(30),'#b4bac3');t(curta(D[D.length-1].d).replace(/&#x2F;|&#47;/g,'/'),gx+gw,gy+44,Sx(30),'#b4bac3','right');
  // rodapé: de onde vem o número (e a marca de exemplo, grande, quando os dados são simulados)
  t(m.exemplo?'Números de exemplo, simulados':'Contagem feita no app do campeonato',56,1310,Sx(28),'#b4bac3');
  if(m.exemplo){x.save();x.translate(540,640);x.rotate(-.21);x.font=I(250);x.textAlign='center';x.lineWidth=6;x.strokeStyle='#ffd500';x.globalAlpha=.9;x.strokeText('EXEMPLO',0,80);x.restore()}
  return c}
let montando=false;
acao('nv-rel',async(id,b)=>{if(montando)return;montando=true;b.disabled=true;try{const c=await relatorio(id),a=DADOS[id];if(c)nave.card(c,`relatorio-${String(a?.texto||'anunciante').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'anunciante'}.jpg`);else aviso('Esta placa saiu do ar.',1)}catch(er){console.error(er);aviso('Não consegui montar o relatório agora.',1)}b.disabled=false;montando=false});
