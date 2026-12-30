// Patrocinadores: os anúncios dos amigos, no espírito de placa de pista. Mesmos dados das placas da pista 3D (NUCLEO.anuncios()).
// Rodada 5: cada anúncio tem cota (ouro, prata, bronze), conta visão e toque, e o toque abre a folha do patrocinador ('patro:<id>').
import{registra,acao,encaixa,peca,tela,nave,S,e,ic,calmo}from'../base.js';
import{vitrine,anuncio,cotas,cotaDe,porPeso,visto,tocado,premios}from'./fonte.js';

const hex=v=>/^#[0-9a-f]{3,8}$/i.test(v||'')?v:null;
// cor fixa de cada cota, a mesma em todo lugar (conferida para daltonismo e contraste sobre o preto e o asfalto)
export const COR={ouro:'#c29510',prata:'#6a9de0',bronze:'#ad5c34'};
export const corCota=a=>COR[cotaDe(a).id]||'#8c939d';
export const chip=(a,x='')=>`<i class="nv-cota" style="--cc:${corCota(a)}" ${x}>${e(cotaDe(a).nome)}</i>`;
const LIVRES=[['Anuncie aqui','Sua marca nesta reta'],['Placa livre','Esta curva pode ser sua'],['Seu nome aqui','No app e na pista 3D']];
// uma placa. modo 'placa' = proporção 4:1 da pista; 'faixa' = baixa, para correr no app. Vale para a prévia do editor do organizador.
// Placa de anúncio salvo leva data-an (o id): é por ele que a visão é contada. `conta=false` desliga (folha do patrocinador, painel, relatório).
export const tinta=a=>`--pf:${hex(a?.fundo)||'#ffd500'};--pc:${hex(a?.cor)||'#000'}`;
const logo=a=>a?.img&&/^(data:image\/|img\/|https:\/\/)/.test(a.img)?a.img:null;
const miolo=(a,modo,conta)=>{const t=String(a?.texto||'').trim(),s=String(a?.sub||'').trim(),n=Math.max(5,t.length),img=logo(a),fs=Math.min(s?12.5:16,(img?215:290)/n);
  return`<span class="nv-pin"${conta&&a?.id&&!a.livre&&!a.exemplo?` data-an="${e(a.id)}"`:''}>${img?`<img src="${e(img)}" alt="">`:''}<span class="nv-ptx"><b class="T" style="font-size:${modo==='faixa'?'':fs.toFixed(1)+'cqw'}">${e(t)}</b>${s?`<i>${e(s)}</i>`:''}</span></span>`};
export const placa=(a,modo='placa',x='',conta=true)=>`<span class="nv-placa nv-${modo==='faixa'?'pf':'pp'}${a?.livre?' nv-livre':''}" style="${tinta(a)}" ${x}>${miolo(a,modo,conta)}</span>`;
peca('anuncio',(a,modo)=>placa(a,modo));
// placa que se toca: conta o toque e abre a folha do patrocinador
const toca=(a,modo,cls='')=>a?.id?`<button class="nv-pb toc ${cls}" data-a="nv-an" data-v="${e(a.id)}" aria-label="${e(a.texto)}${a.sub?', '+e(a.sub):''}. Ver o patrocinador">${placa(a,modo)}</button>`:placa(a,modo);

// ───── contagem: vale uma visão quando pelo menos metade da placa fica 1 s à vista (o núcleo guarda uma por anúncio, por lugar, por sessão)
const feitos=new Set(),olhando=new WeakSet(),relogio=new WeakMap(),voltas=new WeakMap();let ioV=null,varre=0;
// à vista de verdade: página aberta, tela no topo e nada por cima no meio da placa (folha, cartões, pista)
const aVista=el=>{if(document.hidden||!el.isConnected||el.closest('.corte.fora'))return false;try{const r=el.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!t||el.contains(t)||t.contains(el)&&!!t.closest('.nv-placa,.nv-pb')}catch(_){return true}};
const desarma=el=>{clearTimeout(relogio.get(el));relogio.delete(el)};
const arma=el=>{if(relogio.has(el))return;relogio.set(el,setTimeout(()=>{relogio.delete(el);const id=el.dataset.an;if(feitos.has(id))return;if(aVista(el)){feitos.add(id);visto(id,'app')}else{const k=(voltas.get(el)||0)+1;voltas.set(el,k);if(el.isConnected&&k<30)arma(el)}},1000))};
function procura(){varre=0;if(typeof IntersectionObserver!=='function')return;const L=document.querySelectorAll('[data-an]');if(!L.length)return;
  ioV??=new IntersectionObserver(l=>l.forEach(x=>{const el=x.target;if(!el.isConnected||feitos.has(el.dataset.an)){desarma(el);ioV.unobserve(el);return}x.intersectionRatio>=.5?arma(el):desarma(el)}),{threshold:[0,.5,1]});
  L.forEach(el=>{if(olhando.has(el)||feitos.has(el.dataset.an)||el.closest('.frm'))return;olhando.add(el);ioV.observe(el)})} // .frm = editor do organizador: prévia não é visão
// as placas entram em telas de outros donos (encaixes, peça): quem avisa que nasceram é a própria página
try{if(typeof MutationObserver==='function')new MutationObserver(()=>{varre||=setTimeout(procura,250)}).observe(document.documentElement,{childList:true,subtree:true})}catch(_){}
acao('nv-an',id=>{if(!anuncio(id))return nave.ir('patros');tocado(id,'app');nave.ir('patro:'+id)});

// ───── faixa que corre devagar, como as placas passando na reta (só transform; parada para quem pede menos movimento)
// Entra quem tem cota de faixa (ouro e prata), ouro primeiro. Bronze fica na tela de patrocinadores.
const naFaixa=()=>porPeso(vitrine()).filter(a=>cotaDe(a).id!=='bronze');
const pilula=(a,dup)=>a.id?`<button class="nv-placa nv-pf" style="${tinta(a)}" data-a="nv-an" data-v="${e(a.id)}"${dup?' tabindex="-1" aria-hidden="true"':` aria-label="${e(a.texto)}. Ver o patrocinador"`}>${miolo(a,'faixa',true)}</button>`:placa(a,'faixa');
export function faixa(){const L=naFaixa(),anda=L.length>1&&!calmo(),rep=anda?Math.max(1,Math.ceil(6/L.length)):1,um=L.map(a=>pilula(a)).join(''),resto=L.map(a=>pilula(a,1)).join('');
  // com um anúncio só (ou nenhum) a tira fica parada; com dois ou mais, corre devagar (só transform). Com movimento reduzido fica parada e dá para arrastar de lado
  return`<div class="nv-apoio${L.length?'':' nv-vz'}${anda?' nv-roda':''}"><button class="nv-apt T toc" data-ir="patros" aria-label="Patrocinadores">Apoio</button><span class="nv-trilho"><span class="${anda?'nv-corre':'nv-para'}" style="--d:${Math.max(20,L.length*rep*6)}s">${L.length?um+(anda?resto.repeat(rep*2-1):''):`<button class="nv-placa nv-pf" data-ir="patros" aria-label="Espaço para patrocinador. Anuncie aqui"><span class="nv-pin"><span class="nv-ptx"><b class="T">Anuncie aqui</b><i>a placa de um amigo cabe aqui</i></span></span></button>`}</span></span></div>`}
// a faixa só corre quando está à vista, uma passada de cada vez, e descansa (aba oculta, tela por baixo ou movimento reduzido: parada)
let io=null;const vistas=new WeakSet(),para=f=>f.classList.remove('nv-anda');
// as placas da faixa andam por transform, e o observador de interseção não acompanha esse movimento: enquanto a faixa corre, ela mesma confere
// as placas dela uma vez por segundo (metade para dentro da janela em duas conferidas seguidas = 1 s à vista). Parou de correr, o relógio para.
const rondas=new WeakMap(),naJanela=(el,q)=>{const r=el.getBoundingClientRect(),w=Math.min(r.right,q.right)-Math.max(r.left,q.left);return r.width>0&&w>=r.width*.5};
function ronda(f){if(rondas.has(f))return;const tr=f.querySelector('.nv-trilho');let antes=new Set();
  rondas.set(f,setInterval(()=>{if(!f.isConnected||!f.classList.contains('nv-anda')||!tr){clearInterval(rondas.get(f));rondas.delete(f);return}const q=tr.getBoundingClientRect(),agora=new Set();
    f.querySelectorAll('[data-an]').forEach(el=>{const id=el.dataset.an;if(feitos.has(id)||!naJanela(el,q)||!aVista(el))return;agora.add(el);if(antes.has(el)){feitos.add(id);visto(id,'app')}});antes=agora},1000))}
function vigia(f){if(vistas.has(f)||calmo()||typeof IntersectionObserver!=='function')return;vistas.add(f);
  io??=new IntersectionObserver(l=>l.forEach(x=>{const el=x.target;if(!el.isConnected)return io.unobserve(el);if(x.isIntersecting&&x.intersectionRatio>.9&&!document.hidden){el.classList.add('nv-anda');ronda(el)}else para(el)}),{threshold:[0,.95]});
  io.observe(f);f.addEventListener('animationend',ev=>{if(ev.animationName==='nv-corre')para(f)})}
// a faixa entra em telas do ui (encaixe): ela mesma avisa que nasceu, por uma animação de 1 quadro
document.addEventListener('animationstart',ev=>{if(ev.animationName==='nv-nasce'&&ev.target.classList?.contains('nv-apoio'))vigia(ev.target)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('.nv-apoio.nv-anda').forEach(para)});

// ───── tela: as placas por cota, os prêmios que cada um oferece e o convite
const oferecidos=()=>premios().filter(p=>p.patro&&p.patro.id);
function monta(){const L=porPeso(vitrine()),org=S.org,ex=L.some(a=>a.exemplo),varias=new Set(L.map(a=>cotaDe(a).id)).size>1,P=oferecidos();let i=0;
  // com cotas diferentes em jogo, cada grupo ganha o nome da cota; com todas iguais, a lista vem lisa como sempre
  const grupos=varias?cotas().map(c=>[c,L.filter(a=>cotaDe(a).id===c.id)]).filter(g=>g[1].length):[[null,L]];
  const cerca=grupos.map(([c,v])=>`${c?`<h2 class="nv-gc" style="--cc:${COR[c.id]||'#8c939d'}"><i></i>Cota ${e(String(c.nome).toLowerCase())}</h2>`:''}${v.map(a=>`<div class="rev" data-vi style="--i:${i++%4}">${toca(a)}</div>`).join('')}`).join('');
  return tela('Patrocinadores',`<section class="tit esc nv-ph" data-vi><h1 class="T">Patroci&shy;nadores</h1><p class="s">${ex?'Placas de exemplo, para ver como fica. As de verdade entram quando o organizador cadastrar a primeira.':L.length?'Os amigos que bancam a brincadeira. As mesmas placas aparecem na pista 3D.':'As placas da pista 3D e deste app estão livres.'}</p></section>
  <div class="nv-cerca">${cerca}${(L.length?LIVRES.slice(0,1):LIVRES).map((x,k)=>`<div class="rev" data-vi style="--i:${(L.length+k)%4}">${placa({texto:x[0],sub:x[1],livre:1,fundo:k%2?'#fff':'#ffd500',cor:'#000'})}</div>`).join('')}</div>
  ${P.length?`<section class="bk asf nv-pof" data-vi><h2>Prêmios oferecidos</h2><p class="s">Quem dá nome a cada prêmio do campeonato.</p><div class="nv-pol">${P.map(p=>`<button class="toc" data-a="nv-an" data-v="${e(p.patro.id)}" aria-label="${e(p.titulo)}"><span><span class="s">${e(p.nome)}</span><b class="T">${e(p.patro.texto)}</b></span>${ic('vai')}</button>`).join('')}</div></section>`:''}
  <section class="bk esc"><h2>${L.length&&!ex?'Cabe mais uma':'Anuncie aqui'}</h2><p class="s">A pizzaria, a oficina, a barbearia do amigo: a placa entra no app e na beira da pista 3D. ${org?'Você organiza: é só cadastrar.':'Fale com o organizador.'}</p>
  <div class="bts" style="margin-top:16px;flex-wrap:wrap">${org?`<button class="bt a" data-ir="anuncios">${ic('lapis')}Editar anúncios</button>`:''}<button class="bt ${org?'g':'a'}" data-a="pista">${ic('d3')}Ver na pista 3D</button></div>
  ${org?`<div class="nv-lk" style="margin-top:14px"><button data-ir="anunciante">${ic('barras')}<span>Painel do anunciante<span>Visões e toques, kit de venda e prêmios</span></span>${ic('vai')}</button></div>`:''}</section>`,{fundo:'esc',cab:'#fff'})}
registra({rota:'patros',titulo:'Patrocinadores',tipo:'tela',monta,entrada:{area:'clube',secao:'grupo',curto:'Patrocínio',icone:'megafone',sub:'As placas dos amigos',ordem:40},fotos:['patros','patro:ex-1','org:patros','teste:patros']});

// ───── folha do patrocinador: abre no toque de qualquer placa
registra({rota:'patro',titulo:'Patrocinador',tipo:'folha',
  monta(ctx){const a=anuncio(ctx.args.join(':'));if(!a)return['Patrocinador','<p class="s">Esta placa saiu do ar.</p>'];const P=oferecidos().filter(p=>p.patro.id===a.id),img=logo(a);
    return['Patrocinador',`<div class="nv-pfo">${placa(a,'placa','',false)}
    <div class="nv-pfn"><b class="T">${e(a.texto)}</b>${chip(a,'title="Cota do patrocinador"')}</div>${a.sub?`<p class="nv-pfs">${e(a.sub)}</p>`:''}
    ${img?`<div class="nv-pfi" style="${tinta(a)}"><img src="${e(img)}" alt="Marca de ${e(a.texto)}"></div>`:''}
    ${P.length?`<p class="nv-pfp"><span class="s">Dá nome a</span>${P.map(p=>`<b>${e(p.nome)}</b>`).join('')}</p>`:''}
    <div class="bts" style="margin-top:18px;flex-wrap:wrap">${a.exemplo?'':`<button class="bt a" data-a="pista">${ic('d3')}Ver na pista 3D</button>`}${S.org?`<button class="bt c" data-ir="anunciante">${ic('barras')}Números</button>`:''}</div></div>`]}});

encaixa('inicio:meio',()=>faixa());
encaixa('resumo:cartao',()=>{const L=porPeso(vitrine());if(!L.length)return null;return['asf',`<div class="T med" style="margin-top:auto">Oferecimento</div><div class="nv-cerca nv-rc">${L.slice(0,4).map((a,i)=>`<div class="desl" style="--i:${i*3+2}">${placa(a)}</div>`).join('')}</div><p class="tx" style="margin-bottom:auto">Os amigos que apoiam o campeonato.</p>`]});
