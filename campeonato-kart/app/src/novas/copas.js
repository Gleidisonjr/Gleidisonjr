// Copas paralelas: quatro rankings que rendem troféu (rei da volta rápida, mais regular, melhor estreante, quem mais evoluiu).
// Rota 'copas[:<copa>][:vitrine|tudo]'. Números: NUCLEO.analises.copas() (fonte.js). Duas versões de tela para o dono escolher (opcao 'copas').
import{registra,acao,encaixa,tela,S,e,ic,capa,cores,opcao,setOpcao,rolaPara,proposta}from'../base.js';
import{copas}from'./fonte.js';
import{comSelo,cedo,curto,tam,pula}from'./pecas.js';

const CURTO={volta:'Volta rápida',regular:'Regular',estreante:'Estreante',evolucao:'Evolução'},VERS=[['vitrine','Vitrine'],['tudo','Tudo aberto']];
const breve=c=>CURTO[c.id]||c.nome;
// taça desenhada aqui (original): copa, alças, haste e base com o corte de 12°; cada copa tem o seu emblema
const EMB={volta:'<path d="M35 11.5 23.5 27h6.2L27 38.5 39.5 22H33z"/>',regular:'<path d="M23 14.5h18.4L40 19.2H21.6zM23 22.2h18.4L40 26.9H21.6zM23 29.9h18.4L40 34.6H21.6z"/>',
  estreante:'<path d="m32 11.5 3.5 7.1 7.8 1.1-5.6 5.5 1.3 7.8-7-3.7-7 3.7 1.3-7.8-5.6-5.5 7.8-1.1z"/>',evolucao:'<path d="M21.5 29.5h5.4V36h-5.4zM29.3 23h5.4v13h-5.4zM37.1 15.5h5.4V36h-5.4z"/>'};
export const taca=(id,w=56)=>`<svg class="nv-taca" viewBox="0 0 64 76" width="${w}" height="${Math.round(w*76/64)}" aria-hidden="true"><path class="nv-ta" d="M13 13H6.5v7.5c0 6 3.8 9.8 9 10.4M51 13h6.5v7.5c0 6-3.8 9.8-9 10.4"/><path class="nv-tc" d="M12 6h40v20.5C52 37.3 43 46 32 46s-20-8.7-20-19.5z"/><path class="nv-tc" d="M27.5 45h9l1.8 10H25.7z"/><path class="nv-tb" d="M19.5 55h30L46 70H16z"/><g class="nv-te">${EMB[id]||''}</g></svg>`;
// "9 melhores voltas" → ['9','melhores voltas']: o número sobe para o destaque, a unidade fica embaixo
const parte=t=>{const m=/^([+−-]?\d[\d.,:]*)\s*(.*)$/.exec(String(t||''));return m?[m[1],m[2]]:['',String(t||'')]};
// o prêmio leva o nome de quem patrocina: devolve só a parte do patrocinador ('' sem patrocinador)
const patro=c=>{const p=String(c.premio||''),n=String(c.nome||'');return p&&p!==n&&p.startsWith(n)?p.slice(n.length).trim():''};
const nomeCopa=c=>{const pt=patro(c);return pt?`${e(c.nome)}<span class="nv-pat">${e(pt)}</span>`:e(c.premio||c.nome)};
const lider=c=>c.emDisputa&&c.lider?(c.linhas||[]).find(l=>l.nome===c.lider)||null:null;

const linha=l=>`<li><button class="${l.nome===S.eu?'nv-eu':''}" data-ir="piloto:${e(l.nome)}" style="${cores(l.nome)}" aria-label="${l.pos}º ${e(l.nome)}, ${e(l.texto)}"><b class="n nv-ps">${l.pos}º</b><span class="nv-hm">${capa(l.nome,32)}</span><b class="nv-nm">${e(curto(l.nome))}${l.nome===S.eu?'<i>você</i>':''}</b><span class="n nv-vl">${e(l.texto)}</span></button></li>`;
// uma copa inteira: taça e nome, quem está na frente, os cinco primeiros, a regra e o mínimo para entrar
function copaHtml(c){const off=!c.emDisputa,L=c.linhas||[],li=lider(c),resto=L.filter(l=>l!==li).slice(0,li?4:5),eu=S.eu?L.find(l=>l.nome===S.eu):null,euFora=eu&&eu!==li&&!resto.includes(eu);
  let palco='';
  if(li){const[n,u]=parte(li.texto),g=tam(li.nome,12,56,6.4);
    palco=`<button class="nv-cl toc" data-ir="piloto:${e(li.nome)}" style="${cores(li.nome)}" aria-label="${e(li.nome)} ${c.decidida?'levou a taça':'está na frente'}: ${e(li.texto)}"><i class="nv-fx2"></i><span class="nv-hm${c.decidida?' bate':''}">${capa(li.nome,84)}</span><span class="nv-cn"><span class="nv-rot">${c.decidida?'Levou a taça':li.nome===S.eu?'Você está na frente':'Na frente'}</span><b class="T N" style="${g.st}">${g.h}</b></span><span class="nv-cv"><b class="T">${e(n||li.texto)}</b>${n&&u?`<span>${e(u)}</span>`:''}</span></button>`}
  else palco=`<p class="nv-mot">${e(off?c.motivo||'Ainda sem disputa.':'Ninguém entrou na conta ainda.')}</p>`;
  return`<section class="nv-copa${off?' nv-off':''}${c.decidida?' nv-dec':''}" id="nv-c-${e(c.id)}" data-vi><header class="nv-ch">${taca(c.id,58)}<h2 class="T">${nomeCopa(c)}</h2>${c.decidida?'<span class="nv-carimbo bate" style="--i:4"><i>decidida</i></span>':''}</header>${palco}
  ${resto.length?`<ol class="nv-c5">${resto.map(linha).join('')}${euFora?linha(eu):''}</ol>`:''}
  <p class="nv-cr">${e(c.regra||'')}${c.minimo?`<span>${e(c.minimo)}</span>`:''}</p></section>`}

let sel='',aberta=null;
const versao=ctx=>{const a=ctx.args.find(x=>VERS.some(v=>v[0]===x));return a||(VERS.some(v=>v[0]===opcao?.('copas'))?opcao('copas'):'vitrine')};
function monta(ctx){const T='Copas paralelas',D=S.D;
  if(!D.R.length)return tela(T,cedo('As taças esperam a bandeirada','Volta rápida, regularidade, estreante e evolução: quatro rankings que rendem troféu além do campeonato.'),{fundo:'am'});
  const C=copas();if(!C.length)return tela(T,cedo('As copas ainda não abriram','Os quatro rankings paralelos aparecem aqui assim que a conta estiver no ar.'),{fundo:'am'});
  const ped=ctx.args.find(x=>C.some(c=>c.id===x));if(ped&&!ctx.pediu){ctx.pediu=1;sel=ped}
  if(!C.some(c=>c.id===sel))sel=(C.find(c=>c.lider&&c.lider===S.eu)||C.find(c=>c.emDisputa)||C[0]).id;
  const v=versao(ctx),nd=C.filter(c=>c.emDisputa).length;
  const topo=`<section class="tit esc nv-cph" data-vi><h1 class="T">Copas<br>paralelas</h1>${comSelo(nd?'Quatro rankings que rendem troféu, além do campeonato.':'Quatro rankings que rendem troféu. Nenhum está valendo agora.')}</section>`;
  // vitrine: as quatro taças na prateleira, com quem está na frente; a escolhida abre embaixo
  const corpo=v==='tudo'?C.map(copaHtml).join(''):`<div class="nv-vit" role="tablist" aria-label="Copas">${C.map(c=>{const li=lider(c);return`<button role="tab" aria-selected="${c.id===sel}" class="${c.emDisputa?'':'nv-off'}" data-a="nv-copa" data-v="${e(c.id)}">${taca(c.id,46)}<b>${e(breve(c))}</b><span class="${li?'N':''}">${li?e(curto(li.nome)):'sem disputa'}</span></button>`}).join('')}</div><div class="nv-vpal" role="tabpanel">${copaHtml(C.find(c=>c.id===sel))}</div>`;
  return tela(T,topo+`<div class="nv-copas nv-v${v}">${corpo}</div>${proposta('copas',VERS,{nome:'Visual das copas',atual:v,acao:'nv-cver'})}`,{fundo:'esc',cab:'#fff'})}
// trocar de taça refaz a tela no lugar (a casca troca o elemento inteiro): o painel novo sobe de leve e o foco volta para a taça escolhida
acao('nv-copa',id=>{if(id===sel)return;sel=id;const c=aberta;if(!c)return;c.refaz();pula(c.el?.querySelector('.nv-vpal'),'translateY(14px)');c.el?.querySelector('.nv-vit [aria-selected=true]')?.focus({preventScroll:true})});
acao('nv-cver',v=>{setOpcao?.('copas',v);if(aberta){aberta.args=aberta.args.filter(x=>!VERS.some(q=>q[0]===x));aberta.refaz()}});
registra({rota:'copas',titulo:'Copas paralelas',tipo:'tela',monta,
  liga(el,ctx){aberta=ctx;if(versao(ctx)==='tudo'&&ctx.args[0]&&!ctx.rolou){ctx.rolou=1;const a=el.querySelector('#nv-c-'+CSS.escape(ctx.args[0]));if(a)setTimeout(()=>el.isConnected&&rolaPara(a),350)}return()=>{if(aberta===ctx)aberta=null}},
  entrada:{area:'campeonato',secao:'campeonato',curto:'Copas',icone:'taca',sub:'Rankings que rendem troféu',ordem:15},
  fotos:['copas','copas:tudo','copas:evolucao','teste:copas','teste:copas:tudo','vazio:copas']});

// ───── atalho na tela da casca
// ficha do piloto: onde ele está em cada copa
encaixa('piloto:fim',({p})=>{const C=copas();if(!p||!C.some(c=>c.emDisputa))return'';
  return`<section class="bk esc nv-cpp" data-vi><h2>Copas paralelas</h2><div class="nv-cg">${C.map(c=>{const l=c.emDisputa?(c.linhas||[]).find(x=>x.nome===p.name):null;
    return`<button class="${l?(l.pos===1?'nv-li':''):'nv-off'}" data-ir="copas:${e(c.id)}" aria-label="${e(c.nome)}: ${l?`${l.pos}º, ${e(l.texto)}`:c.emDisputa?'fora da conta':'sem disputa'}">${taca(c.id,34)}<span class="nv-cgn">${e(breve(c))}</span><b class="T">${l?l.pos+'º':'–'}</b><span class="nv-cgt">${l?e(l.texto):e(c.emDisputa?(c.id==='volta'?'Ainda sem melhor volta.':c.minimo||'Fora da conta.'):c.motivo||'Sem disputa.')}</span></button>`}).join('')}</div></section>`});
