// Efeito do kart: quais karts andam mais (descontando o piloto) e a sorte de cada um no sorteio
import{registra,acao,encaixa,peca,tela,S,e,ic,pl}from'../base.js';
import{karts}from'./fonte.js';
import{comSelo,cedo,sinal,curto}from'./pecas.js';

let todos=false;
const seg=ms=>S.K.f2(Math.abs(ms)/1000);
const AM={pouca:'pouco uso',media:'amostra média',boa:'amostra boa'};
const MS={};
// barra que sai do meio: amarelo para a esquerda é mais rápido, branco para a direita é mais lento; listrado = amostra pequena
const linha=(rot,sub,ef,mx,i,cls='',x='')=>{const w=Math.max(1.5,Math.abs(ef)/mx*50);return`<button class="${cls}" data-a="nv-kl" data-v="${i}" ${x}><span class="nv-nm"><b>${rot}</b>${sub?`<i>${sub}</i>`:''}</span><u><i class="${ef<0?'nv-r':'nv-l'}" style="width:${w}%"></i></u><b class="n">${sinal(ef)}</b></button>`};
function monta(ctx){const T='Efeito do kart',D=S.D;if(!D.R.length)return tela(T,cedo('Nenhum kart rodou ainda','Depois de algumas baterias dá para ver quais karts andam mais e quem tem sorte no sorteio.',"",2),{fundo:'am'});
  const k=karts(),K=[...k.karts].sort((a,b)=>a.efeito-b.efeito),ok=K.filter(x=>x.amostra!=='pouca'),cedoD=D.R.length<6,mx=Math.max(1,...K.map(x=>Math.abs(x.efeito))),
    pontas=[...k.rapidos,...[...k.lentos].reverse()],soPontas=!todos&&K.length>10&&pontas.length>=6,lista=soPontas?pontas:K,
    best=k.rapidos[0]||ok[0],worst=k.lentos[0]||ok[ok.length-1],md=[...k.modelos].sort((a,b)=>a.efeito-b.efeito),so=k.sorte||[],ms=Math.max(1,...so.map(x=>Math.abs(x.efeito)));
  const leit=x=>x?`<b class="T">${sinal(x.efeito)} s</b><span>${e(x.kart)}: ${pl(x.usos,'uso','usos')}, ${pl(x.pilotos,'piloto diferente','pilotos diferentes')}<br>${AM[x.amostra]||''}</span>`:'<span>Toque num kart para ver quantas vezes ele foi usado.</span>';
  MS[ctx.rota]={lista,leit};
  const topo=`<section class="tit am nv-kh" data-vi><h1 class="T">O kart faz diferença?</h1>${comSelo(`${pl(D.R.length,'bateria','baterias')}, ${pl(K.length,'kart','karts')}`)}
    ${best&&worst&&best!==worst?`<b class="T nv-kg bate">${seg(worst.efeito-best.efeito)}<small> s</small></b><p class="nv-kp">por volta separam o melhor do pior kart, já descontando quem estava dirigindo.</p></section>
    <div class="nv-kx"><div><span>o foguete</span><b class="T">${e(best.kart)}</b><i class="n">${sinal(best.efeito)} s</i></div><div><span>a carroça</span><b class="T">${e(worst.kart)}</b><i class="n">${sinal(worst.efeito)} s</i></div></div>`
    :`<p class="nv-nota" style="margin-bottom:22px;background:#000;color:#fff">Ainda é cedo: nenhum kart foi usado vezes suficientes por pilotos diferentes para a conta valer.</p></section>`}`;
  const um=`<section class="bk asf" data-vi><h2>Kart por kart</h2><p class="s">Segundos que cada kart tira ou soma na melhor volta.${soPontas?' Os cinco melhores e os cinco piores com uso suficiente.':''}</p>
    <div class="nv-kleg"><span><i class="nv-r"></i>mais rápido</span><span><i class="nv-l"></i>mais lento</span>${lista.some(x=>x.amostra==='pouca')?'<span><i class="nv-p"></i>pouco uso</span>':''}</div><div class="lei nv-ml" id="nv-kl" aria-live="polite">${leit(null)}</div>
    <div class="nv-dv">${lista.map((x,i)=>linha(e(x.kart),'',x.efeito,mx,i,x.amostra==='pouca'?'nv-p':'')).join('')}</div>
    ${K.length>10&&pontas.length>=6?`<button class="fio" style="margin-top:8px;color:#ffd500" data-a="nv-kt">${todos?'Mostrar só os extremos':`Ver todos os ${K.length} karts`} ${ic(todos?'sobe':'baixo')}</button>`:''}
    ${cedoD?`<p class="nv-nota">Ainda é cedo: com ${pl(D.R.length,'bateria','baterias')}, leia como curiosidade.</p>`:''}</section>`;
  const dm=md.length>1?md[md.length-1].efeito-md[0].efeito:0;
  const mod=md.length>1?`<section class="bk br" data-vi><h2>${md.map(m=>e(m.kart)).join(' ou ')}</h2><p class="s">O mesmo cálculo, juntando os karts de cada modelo.</p><div class="nv-mod">${md.map((m,i)=>`<div class="${i?'':'nv-li'}"><b class="T">${e(m.kart)}</b><b class="n">${sinal(m.efeito)} s</b><span>${pl(m.usos,'uso','usos')}</span></div>`).join('')}</div>
    <p style="margin-top:12px;font-weight:600">${dm<100?`Na prática, empate: ${seg(dm)} s de diferença.`:cedoD?`Por enquanto, o ${e(md[0].kart)} está ${seg(dm)} s à frente. Com ${pl(D.R.length,'bateria','baterias')}, é cedo para cravar.`:`O ${e(md[0].kart)} anda ${seg(dm)} s mais rápido por volta.`}</p></section>`:'';
  const sorte=so.length>1?`<section class="bk esc" data-vi><h2>Sorte no sorteio</h2><p class="s">A média dos karts que cada um pegou. Para a esquerda, kart bom; para a direita, kart ruim.</p>
    <div class="nv-dv nv-so">${so.map((x,i)=>`<button class="${x.nome===S.eu?'nv-eu':''}${x.usos<4?' nv-p':''}" data-ir="piloto:${e(x.nome)}" aria-label="${e(x.nome)}: ${sinal(x.efeito)} segundo em ${pl(x.usos,'bateria','baterias')}"><span class="nv-nm"><b>${e(curto(x.nome))}</b></span><u><i class="${x.efeito<0?'nv-r':'nv-l'}" style="width:${Math.max(1.5,Math.abs(x.efeito)/ms*50)}%"></i></u><b class="n">${sinal(x.efeito)}</b></button>`).join('')}</div>
    <p class="s" style="margin-top:12px">O sortudo é ${e(curto(so[0].nome))}; o azarado, ${e(curto(so[so.length-1].nome))}.${cedoD?' Com tão poucas baterias, é só sorte mesmo.':''}</p></section>`:'';
  return tela(T,topo+um+mod+sorte+`<p class="nv-pe2">Como a conta é feita: a melhor volta de cada um é comparada com a mediana da bateria, e o que sobra é dividido entre piloto e kart. Kart com pouco uso puxa para zero.</p>`,{fundo:'cz'})}
// peça para o ui usar em Números: a mesma análise e o mesmo critério desta tela (karts com uso suficiente; os N mais rápidos e os N mais lentos)
peca('karts',(n=3)=>{if(!S.D.R.length)return'';const k=karts(),l=[...k.rapidos.slice(0,n),...k.lentos.slice(0,n).reverse()];if(l.length<2)return'';const mx=Math.max(1,...l.map(x=>Math.abs(x.efeito)));
  return`<div class="nv-dv nv-dvp">${l.map(x=>`<div><span class="nv-nm"><b>${e(x.kart)}</b></span><u><i class="${x.efeito<0?'nv-r':'nv-l'}" style="width:${Math.max(1.5,Math.abs(x.efeito)/mx*50)}%"></i></u><b class="n">${sinal(x.efeito)} s</b></div>`).join('')}</div>`});
let aberta=null; // ctx da tela em uso: refaz() é método, precisa ser chamado nele
acao('nv-kt',()=>{todos=!todos;aberta?.refaz()});
acao('nv-kl',(v,b)=>{const el=b.closest('.corte,.dentro'),m=MS[el?.closest('.corte')?.rota||'karts']||MS.karts,lei=el?.querySelector('#nv-kl');if(!m||!lei)return;b.parentNode.querySelectorAll('.nv-at').forEach(x=>x.classList.remove('nv-at'));b.classList.add('nv-at');lei.innerHTML=m.leit(m.lista[+v])});
registra({rota:'karts',titulo:'Efeito do kart',tipo:'tela',monta,liga(el,ctx){aberta=ctx;return()=>{if(aberta===ctx)aberta=null}},entrada:{secao:'pista',sub:'Quais karts andam mais',ordem:20},fotos:['karts','teste:karts']});
