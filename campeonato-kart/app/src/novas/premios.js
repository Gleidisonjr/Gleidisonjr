// Prêmios com patrocinador (só organizador): a melhor volta, o piloto do dia, o vencedor e as copas levam o nome de quem patrocina.
// Rota 'premios' + folha 'premiosel:<prêmio>'. Dados: NUCLEO.premios() / salvarPremios({premio: idDoAnuncio|null}).
import{registra,acao,tela,nave,S,e,ic,aviso}from'../base.js';
import{anuncios,porPeso,premios}from'./fonte.js';
import{placa,chip,tinta}from'./patros.js';

// onde o nome aparece, para o organizador saber o que está vendendo
const ONDE={volta:'No resultado da bateria e no telão da pista 3D',eleito:'Na votação e no resultado da bateria',vitoria:'No pódio da bateria'};
const linha=p=>`<button class="toc${p.patro?' nv-com':''}" data-ir="premiosel:${e(p.id)}" aria-label="${e(p.nome)}: ${p.patro?'patrocinado por '+e(p.patro.texto):'sem patrocinador'}. Trocar"><span class="nv-pq"><span class="s">${p.exemplo?'Patrocinador de exemplo':p.patro?'Com patrocinador':'Sem patrocinador'}</span><b class="T">${e(p.titulo||p.nome)}</b></span>${ic('vai')}${p.patro?placa(p.patro,'faixa','',false):'<i class="nv-livre2">escolher patrocinador</i>'}</button>`;
function monta(){const T='Prêmios',so=`<div class="nv-cedo"><h1 class="T">Só para quem organiza</h1><p>Quem organiza escolhe qual patrocinador dá nome a cada prêmio.</p><button class="bt" data-ir="patros">${ic('megafone')}Ver os patrocinadores</button><div class="carro kart" data-vi><img src="car/0.webp" alt=""></div></div>`;
  if(!S.org)return tela(T,so,{fundo:'am'});
  const P=premios(),A=anuncios(),bat=P.filter(p=>!/^copa:/.test(p.id)),cop=P.filter(p=>/^copa:/.test(p.id)),n=P.filter(p=>p.patro&&!p.exemplo).length,ex=P.some(p=>p.exemplo);
  if(!P.length)return tela(T,`<div class="nv-cedo"><h1 class="T">Prêmios a caminho</h1><p>A lista de prêmios aparece aqui assim que estiver no ar.</p><div class="carro kart" data-vi><img src="car/0.webp" alt=""></div></div>`,{fundo:'am',selo:false});
  return tela(T,`<section class="tit am nv-prh" data-vi><h1 class="T">Prêmios com patroci&shy;nador</h1><p class="s">O prêmio leva o nome de quem patrocina, no app e na pista 3D. ${ex?'Os nomes abaixo são de exemplo.':n?`${n} de ${P.length} já ${n===1?'tem':'têm'} nome.`:'Toque num prêmio para escolher.'}</p></section>
  ${A.length?'':`<section class="bk esc nv-prv"><h2>Falta o patrocinador</h2><p class="s">Cadastre um anúncio primeiro. Depois é só escolher aqui qual prêmio leva o nome dele.</p><button class="bt a" style="margin-top:16px" data-ir="anuncios">${ic('mais')}Cadastrar anúncio</button></section>`}
  <section class="bk br nv-prs"><h2>Da bateria</h2><div class="nv-prl">${bat.map(linha).join('')}</div>${bat.some(p=>ONDE[p.id])?`<ul class="nv-pro">${bat.filter(p=>ONDE[p.id]).map(p=>`<li><b>${e(p.nome)}</b>${ONDE[p.id]}</li>`).join('')}</ul>`:''}</section>
  ${cop.length?`<section class="bk br nv-prs"><h2>Das copas</h2><p class="s">O nome aparece na tela das copas paralelas e na taça de quem levar.</p><div class="nv-prl">${cop.map(linha).join('')}</div><button class="fio" style="margin-top:8px" data-ir="copas">Ver as copas ${ic('vai')}</button></section>`:''}`,{fundo:'cz',...(ex?{}:{selo:false})})}
registra({rota:'premios',titulo:'Prêmios com patrocinador',tipo:'tela',monta,
  entrada:{area:'clube',secao:'grupo',curto:'Prêmios',icone:'presente',sub:'Melhor volta e piloto do dia com nome',ordem:43,so:'organizador'},
  fotos:['org:premios','org:premiosel:volta','premios']});

// ───── escolher o patrocinador de um prêmio (folha): nenhum, ou um dos anúncios (cota mais alta primeiro)
registra({rota:'premiosel',titulo:'Patrocinador do prêmio',tipo:'folha',forma:true,
  monta(ctx){const id=ctx.args.join(':'),p=premios().find(q=>q.id===id);if(!p||!S.org)return['Prêmio','<p class="s">Só quem organiza escolhe o patrocinador de um prêmio.</p>'];const A=porPeso(anuncios());
    if(!A.length)return[e(p.nome),`<p class="s">${p.exemplo?`No exemplo, quem dá nome é um patrocinador simulado (${e(p.patro.texto)}). `:''}Cadastre um anúncio de verdade e ele aparece aqui para escolher.</p><button class="bt a" style="width:100%;margin-top:14px" data-ir="anuncios">${ic('mais')}Cadastrar anúncio</button>`];
    return[e(p.nome),`<p class="s" style="margin-bottom:10px">Quem dá nome a este prêmio?${A.some(a=>(a.cota||'prata')!=='ouro')?' Só placa de cota ouro pode; para liberar outra, troque a cota dela no painel do anunciante.':''}</p><div class="ops nv-pops" role="group" aria-label="Patrocinador de ${e(p.nome)}"><button data-a="nv-prem" data-v="${e(id)}|" aria-pressed="${!p.patro}">${ic('x')}<span>Sem patrocinador<br><span class="s">Fica só "${e(p.nome)}"</span></span></button>
    ${A.map(a=>`<button data-a="nv-prem" data-v="${e(id)}|${e(a.id||'')}" aria-pressed="${!!p.patro&&p.patro.id===a.id}"${a.id&&(a.cota||'prata')==='ouro'?'':' disabled'}><i class="nv-sw" style="${tinta(a)}"></i><span class="nv-ppn">${e(p.nome)} <b>${e(a.texto)}</b></span>${chip(a)}</button>`).join('')}</div>`]}});
let salvando=false;
acao('nv-prem',async(v,b)=>{if(salvando)return;const k=v.indexOf('|'),id=v.slice(0,k),an=v.slice(k+1)||null,N=S.N,p=premios().find(q=>q.id===id);if(!p||!N?.salvarPremios)return aviso('Não deu para salvar o prêmio agora.',1);if((p.patro?.id||null)===an)return nave.fecha();
  salvando=true;b.closest('.ops')?.classList.add('nv-esp');
  try{await N.salvarPremios({[id]:an});const q=premios().find(x=>x.id===id);nave.fecha();aviso(an?`Agora é "${q?.titulo||p.nome}".`:`${p.nome} ficou sem patrocinador.`);nave.refaz()}
  catch(er){b.closest('.ops')?.classList.remove('nv-esp');aviso(er?.message||'Não deu para salvar o prêmio agora.',1)}salvando=false});
