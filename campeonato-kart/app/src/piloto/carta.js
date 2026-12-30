// Carta do piloto ('carta:Nome') e álbum do grupo ('cartas'). Três estilos para o dono escolher: opcao('carta') = tv | metal | cromo.
import{registra,acao,encaixa,tela,nave,S,e,ic,aviso,pl,calmo,proposta}from'../base.js';
import{carta,cartas,modelo,chave,estilo,setOpcao,ESTILOS,carteira,icone,especiais}from'./fonte.js';
import{prepara,pinta,FORMA,FORMAV,FUNDO,W,H,corElo}from'./desenho.js';
import{TEMAD}from'./dono.js';
import{liga3d}from'./gesto.js';
import{vigia,filaE,contagem,vitrine}from'./fila.js';

export const arq=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'piloto';
const fala=m=>`Carta de ${m.nome}: geral ${m.geral}. ${m.notas.map(q=>`${q.rotulo} ${q.v}`).join(', ')}. Elo ${m.elo.nome}.`;
// escolha do estilo: a linha recolhida da casca (abre ao toque), sempre no pé da tela
export const seletor=()=>proposta('carta',ESTILOS,{nome:'Estilo da carta',atual:estilo(),acao:'pi-estilo'});
// ações secundárias numa fileira só: [rota, ícone, nome] ou [rota, ícone, nome, atributos]
export const atalhos=L=>{L=L.filter(Boolean);return L.length?`<nav class="pi-at3" aria-label="Ver também">${L.map(([r,i,t,x])=>`<button ${x||`data-ir="${e(r)}"`}>${ic(i)}<span>${e(t)}</span></button>`).join('')}</nav>`:''};
// embaixo da carta: salvar é a ação; virar (que o toque na carta já faz) vira um botão pequeno ao lado
export const acoesCarta=(salva,cl='a',cl2='g')=>`<div class="pi-bts"><button class="bt ${cl}" data-a="${salva}">${ic('baixa')}Salvar imagem</button><button class="bt ${cl2} pi-vr" data-a="pi-vira" aria-pressed="false" aria-label="Ver o verso">${ic('troca')}<span>Verso</span></button></div>`;
export const marcaVerso=(bt,v)=>{if(!bt)return;bt.setAttribute('aria-pressed',v);bt.setAttribute('aria-label',v?'Ver a frente':'Ver o verso');bt.querySelector('span').textContent=v?'Frente':'Verso'};
const cv=(m,w,x='')=>`<canvas class="pi-cv" width="${w}" height="${w*H/W}" data-k="${e(chave(m))}" role="img" aria-label="${e(fala(m))}" ${x}></canvas>`;
// a carta do dono do app tem forma e cores próprias; o verso dela usa a moldura do estilo metal
const vars=(est,m)=>{const[a,b,c]=m.dono?TEMAD[m.dono].el:corElo(m.elo.i),k=m.dono?'dono':est;return`--forma:${FORMA[k]};--formav:${FORMAV[k]};--el:${a};--el2:${b};--el3:${c}`};
// estado vazio: uma carta de costas, esperando a primeira bateria
export const vazio=(t,p,bt='')=>`<div class="pi-vazio"><div class="pi-costas" aria-hidden="true"><b class="T">?</b></div><h1 class="T">${t}</h1><p>${p}</p>${bt||((S.temp==='teste'||!S.D.R.length)&&S.N.temporadas().length>1?`<button class="bt a" data-a="folha" data-v="temporada">${ic('cal')}Trocar de temporada</button>`:'')}</div>`;

// ───── verso: a tecla de cada nota mostra como ela sai; embaixo, a curva da geral bateria a bateria
function curva(c){const v=(c.curva||[]).map(q=>Math.round(+q.geral)).filter(Number.isFinite);if(v.length<2)return`<p class="pi-cn">A curva da geral aparece a partir da segunda bateria.</p>`;
  const lo=Math.min(...v),hi=Math.max(...v),A=280,B=58,X=i=>8+i*(A-16)/(v.length-1),Y=q=>B-8-(hi===lo?.5:(q-lo)/(hi-lo))*(B-17),d=v.map((q,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(q).toFixed(1)).join('');
  return`<figure class="pi-cur"><svg viewBox="0 0 ${A} ${B}" role="img" aria-label="Geral a cada bateria: de ${v[0]} para ${v[v.length-1]}, entre ${lo} e ${hi}"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${v.map((q,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(q).toFixed(1)}" r="${i===v.length-1?5.5:2.6}" fill="currentColor"/>`).join('')}</svg><figcaption>Geral a cada bateria: saiu de <b>${v[0]}</b> e está em <b>${v[v.length-1]}</b>.</figcaption></figure>`}
function verso(c){const it=[['Geral',c.geral,'Geral',c.comoGeral||'A geral junta as notas da carta numa só.'],...c.notas.map(q=>[q.curto||q.rotulo.slice(0,3).toUpperCase(),q.v,q.rotulo,q.como||''])];
  return`<div class="pi-vs" aria-hidden="true" inert><div class="pi-vi"><h3 class="T">Como sai cada nota</h3>
    <div class="pi-tc" role="group" aria-label="Escolha uma nota">${it.map((q,i)=>`<button data-a="pi-nota" data-v="${i}" aria-pressed="${!i}" aria-label="${e(q[2])}, ${e(q[1])}"><b class="T">${e(q[1])}</b><span>${e(q[0])}</span></button>`).join('')}</div>
    <div class="pi-ex" aria-live="polite">${it.map((q,i)=>`<p${i?' hidden':''}><strong>${e(q[2])}</strong> ${e(q[3])}</p>`).join('')}</div>${curva(c)}</div><i class="pi-br"><b></b></i></div>`}
acao('pi-nota',(v,b)=>{const vi=b.closest('.pi-vi');if(!vi)return;vi.querySelectorAll('.pi-tc button').forEach(q=>q.setAttribute('aria-pressed',q===b));vi.querySelectorAll('.pi-ex p').forEach((p,i)=>p.hidden=i!==+v)});

function montaCarta(ctx){const D=S.D,T='Carta do piloto',a=ctx.args[0],nome=D.P[a]?a:D.P[S.eu]?S.eu:D.L[0]?.name;
  if(!nome)return tela(T,vazio('Ainda sem cartas','A carta de cada piloto sai depois da primeira bateria dele.'),{fundo:'asf'});
  const c=carta(nome);if(!c)return tela(T,vazio('Carta a caminho',`${e(nome)} ganha a carta depois da primeira bateria.`,`<button class="bt a" data-ir="cartas">${ic(icone('carta','grade'))}Ver o álbum</button>`),{fundo:'asf'});
  const L=cartas(),m=modelo(c,L),est=m.dono?'metal':estilo(),dif=c.antes==null?null:c.geral-c.antes,meu=nome===S.eu,nb=c.n||D.P[nome]?.runs?.length||1;
  return tela('Carta de '+nome,`<section class="pi-palco">
    <div class="pi-cena" data-nome="${e(nome)}"><div class="pi-c3 pi-${est}" style="${vars(est,m)}"><div class="pi-fr">${cv(m,1080)}<i class="pi-br"><b></b></i></div>${verso(c)}</div></div>
    <div class="pi-inf">${dif==null?'':dif>0?`<span class="pi-sobe">${ic('sobe')}Subiu ${dif} na última bateria</span>`:dif<0?`<span class="pi-cai">${ic('baixo')}Caiu ${-dif} na última bateria</span>`:`<span>Manteve a geral</span>`}${m.pos&&S.D.R.length?`<span>${m.pos===1?'A maior geral do grupo':m.pos+'ª geral do grupo'}</span>`:''}</div>
    ${c.amostra==='pouca'?`<p class="pi-am">${ic('alerta')}<span>${c.n===0?'Ainda não correu. Todo mundo começa com 66 em tudo, e cada bateria muda as notas.':`Só ${pl(nb,'bateria','baterias')} até aqui: as notas ainda ficam perto do meio e se soltam conforme ${meu?'você corre':e(nome)+' corre'}.`}</span></p>`:''}
    ${acoesCarta('pi-salva')}
    <p class="pi-toq">Toque na carta para virar. Arraste de lado para inclinar.</p>
    ${atalhos([['cartas',icone('carta','grade'),'Álbum'],carteira(nome)&&['carteira:'+nome,icone('cracha','eu'),'Carteirinha'],['piloto:'+nome,'eu','Ficha']])}</section>
    ${secaoE(especiais(nome),nome)}${m.dono?'':`<section class="pi-pe2">${seletor()}</section>`}`,{fundo:'asf'})}

// pinta um canvas de carta assim que as imagens e as fontes chegam; devolve o modelo pronto
async function poe(cvs,nome,mini){const c=carta(nome);if(!c)return null;const d=await prepara(modelo(c));if(cvs.isConnected){pinta(cvs,estilo(),d,mini);cvs.classList.add('pi-ok')}return d}
let trocou=false; // acabou de trocar de versão: a carta nova entra girando
function ligaCarta(el){const cena=el.querySelector('.pi-cena');if(!cena)return;const cvs=cena.querySelector('canvas'),bt=el.querySelector('[data-a="pi-vira"]');
  poe(cvs,cena.dataset.nome).then(d=>{el.pi={d}}).catch(er=>console.error(er));
  if(trocou&&!calmo())cena.querySelector('.pi-c3').animate([{transform:'rotateY(-88deg)'},{transform:'rotateY(9deg)',offset:.72},{transform:'rotateY(0deg)'}],{duration:440,easing:'cubic-bezier(.2,.75,.25,1)'});trocou=false;
  const a=liga3d(cena,{aoVirar:v=>marcaVerso(bt,v)}),b=vigia(el);return()=>{a();b()}}

acao('pi-vira',(_,b)=>b.closest('.corte')?.querySelector('.pi-cena')?.virar?.());
acao('pi-estilo',v=>{if(v===estilo())return;setOpcao('carta',v);trocou=true;nave.refaz();trocou=false});
// imagem para salvar: a mesma carta, em 1080×1512
const paraBlob=c=>new Promise((ok,no)=>{try{c.toBlob(b=>b?ok(b):no(new Error('vazio')),'image/jpeg',.93)}catch(er){no(er)}});
export {paraBlob};
async function imagem(d,est){const c=document.createElement('canvas');c.width=1080;c.height=1512;pinta(c,est,d,false,FUNDO[d.dono?'dono':est]);return paraBlob(c)}
acao('pi-salva',async(_,b)=>{const el=b.closest('.corte'),d=el?.pi?.d;if(!d)return aviso('A carta ainda está carregando.');const est=estilo(),nome=`carta-${arq(d.nome)}.jpg`;let x=null;
  // se alguma imagem de fora travar o canvas, refaz só com o desenho do app
  try{x=await imagem(d,est)}catch(_){try{x=await imagem({...await prepara({...d,foto:null},true),emb:null,mold:null,retrato:null},est)}catch(er){console.error(er)}}
  if(x)nave.card(x,nome);else aviso('Não consegui montar a imagem agora.',1)});

// ───── álbum
// especiais dentro do álbum e da carta: título, contagem e a fila das mais novas
const PROM='Vitória, piloto do dia e recorde da pista viram carta rara aqui.';
function secaoE(E,nome){if(!E.length)return'';const ir='especiais'+(nome?':'+nome:'');
  return`<section class="pi-se"><div class="pi-sec"><h2 class="T">Especiais${nome?'':' do grupo'}</h2><button class="pi-vt" data-ir="${e(ir)}">${E.length>1?'Ver as '+E.length:'Abrir'} ${ic('vai')}</button></div><p class="pi-sq">${nome?`${e(nome)} tem ${e(contagem(E).texto)}.`:`${e(contagem(E).texto)}, as mais novas na frente.`}</p>${filaE(nome?vitrine(E):E,{max:nome?6:8,ir})}</section>`}
function montaAlbum(){const T='Cartas',D=S.D,L=cartas();
  if(!L.length)return tela(T,vazio('Álbum vazio','Cada piloto ganha a sua carta depois da primeira bateria.'),{fundo:'asf'});
  const est=estilo(),eu=L.find(c=>c.nome===S.eu),pouca=L.every(c=>c.amostra==='pouca'),E=especiais(),qe={};E.forEach(x=>qe[x.nome]=(qe[x.nome]||0)+1);
  const mini=(c,i)=>{const m=modelo(c,L),est=m.dono?'metal':estilo(),n=qe[c.nome]||0;return`<button class="pi-mini pi-${est}${c.nome===S.eu?' pi-eu':''} bate toc" data-ir="carta:${e(c.nome)}" style="${vars(est,m)};--i:${Math.min(i,9)}">${cv(m,420,`data-nome="${e(c.nome)}" data-w="420"`)}${c.nome===S.eu?'<i class="pi-vc">você</i>':''}${n?`<i class="pi-qe">${pl(n,'especial','especiais')}</i>`:''}</button>`};
  return tela(T,`<section class="tit esc pi-at"><h1 class="T">Cartas</h1><p class="s">Uma carta por piloto, com notas de 0 a 99, e as especiais de cada feito.</p></section>
    <section class="pi-ab">
    ${eu?`<button class="pi-dest toc" data-ir="carta:${e(eu.nome)}"><span class="pi-mini pi-${modelo(eu,L).dono?'metal':est}" style="${vars(est,modelo(eu,L))}">${cv(modelo(eu,L),420,`data-nome="${e(eu.nome)}" data-w="420"`)}</span><span class="pi-dt"><b class="T">A sua carta</b><span>Geral ${e(eu.geral)}${S.D.R.length?`, a ${L.indexOf(eu)+1}ª do grupo`:''}.${qe[eu.nome]?` Você tem ${pl(qe[eu.nome],'especial','especiais')}.`:''}</span><span class="pi-ab2">Abrir ${ic('vai')}</span></span></button>`:''}
    ${pouca?`<p class="pi-am">${ic('alerta')}<span>${S.D.R.length?'Com tão poucas baterias, as notas de todo mundo ainda ficam perto do meio.':'Todo mundo começa igual, com 66. As notas mudam a cada bateria.'}</span></p>`:''}</section>
    ${E.length?secaoE(E):`<section class="pi-se"><p class="pi-am pi-sem">${ic(icone('cartaestrela','estrela'))}<span>Ainda sem carta especial. ${PROM}</span></p></section>`}
    <section class="pi-ab pi-ab3"><div class="pi-sec"><h2 class="T">Pilotos</h2><span class="pi-sq">a maior geral primeiro</span></div>
    <div class="pi-grade" data-vi>${L.map(mini).join('')}</div>${seletor()}</section>`,{fundo:'asf'})}
// cada carta pequena só é pintada quando está chegando na tela, uma por quadro (fila.js)
const ligaAlbum=el=>vigia(el);

registra({rota:'carta',titulo:'Carta do piloto',tipo:'tela',monta:montaCarta,liga:ligaCarta,fotos:['carta:Juca','carta:Mauro','teste:carta:Mauro','vazio:carta']});
registra({rota:'cartas',titulo:'Cartas dos pilotos',tipo:'tela',monta:montaAlbum,liga:ligaAlbum,
  entrada:{area:'pilotos',secao:'pilotos',sub:'Notas de 0 a 99 de cada piloto',ordem:12,icone:icone('carta','grade'),curto:'Cartas',dado:()=>{const c=S.eu&&carta(S.eu),n=cartas().length;return c?'Geral '+e(c.geral):n?pl(n,'carta','cartas'):'Sem cartas ainda'}},fotos:['cartas','teste:cartas','vazio:cartas','anon:cartas']});
encaixa('piloto:acoes',({p}={})=>p&&carta(p.name)?`<button class="bt g" data-ir="carta:${e(p.name)}">${ic(icone('carta','grade'))}Carta</button>`:'');
