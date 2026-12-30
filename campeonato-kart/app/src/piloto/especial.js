// Cartas especiais (rodada 6): 'especial:<id>' (uma carta, com verso e imagem para salvar) e 'especiais[:Piloto[:tipo]]' (todas, com filtro).
// Entram também no álbum (carta.js), na carta do piloto e na ficha (encaixe). O desenho está em raro.js; as cartas pequenas, em fila.js.
import{registra,acao,encaixa,tela,nave,S,e,ic,aviso,pl,capa,cores,corrida,longa,tm,rolaPara}from'../base.js';
import{especiais,especial,modeloE,chaveE,estilo,novas,marcaVista,ordemE,carta,icone,maisNovo}from'./fonte.js';
import{prepara,pinta,FUNDO,W,H}from'./desenho.js';
import{PINTAE,RAR,rar,TIPO,tipo}from'./raro.js';
import{liga3d}from'./gesto.js';
import{seletor,arq,paraBlob,vazio,atalhos,acoesCarta,marcaVerso}from'./carta.js';
import{vigia,varreLogo,varsE,losangos,miniE,filaE,contagem,falaE,vitrine}from'./fila.js';

const tenta=(f,alt)=>{try{const v=f();return v==null?alt:v}catch(er){console.error(er);return alt}};
// com um ano na tela o álbum junta todas as temporadas reais: a bateria de uma carta antiga mora em outra temporada
const outraT=x=>x.temporada!=null&&String(x.temporada)!==String(S.temp)&&tenta(()=>S.N.temporadas().some(t=>t.id===x.temporada),false)&&typeof nave.temp==='function'?String(x.temporada):'';
acao('pi-outra',(v,b)=>{const t=b.dataset.t;if(t&&v)nave.temp(t,'etapa:'+v)});
// O filtro é pelo tipo de feito. A raridade de cada tipo NÃO está escrita aqui: sai das cartas que o núcleo entrega (as da temporada em tela e,
// para o tipo que ainda não tem carta nela, as das outras temporadas, exemplo incluído). A regra pode mudar no núcleo sem mexer nesta tela.
const TIPOS=['vitoria','eleito','recorde'];
let mR=null;
function raridades(){if(mR)return mR;const o={},poe=(L,so)=>(L||[]).forEach(x=>{if(!x||!TIPOS.includes(x.tipo)||(so&&!so.has(x.tipo)))return;const q=rar(x.raridade);(o[x.tipo]??=new Map).set(q.id,q)});
  poe(especiais());
  for(const t of tenta(()=>S.N.temporadas(),[])||[]){const falta=new Set(TIPOS.filter(k=>!o[k]));if(!falta.size)break;if(!t||t.id===S.temp)continue;poe(tenta(()=>S.N.analises.especiais(undefined,t.id),[]),falta)}
  mR=o;queueMicrotask(()=>{mR=null});return o}
// 'especial:vitoria' ou 'especial:lendaria' abrem a carta mais nova daquele tipo ou raridade (atalho que não depende do id da bateria)
const acha=id=>especial(id)||(TIPOS.includes(id)?especiais().find(x=>x.tipo===id):Object.hasOwn(RAR,id)?especiais().find(x=>x.raridade===id):null)||null;
const PROMESSA='Vitória, piloto do dia e recorde da pista viram carta rara, com a data e a bateria.';
// a quantas anda, contando as CARTAS do tipo (a de piloto do dia é uma por dia de corrida; no pódio e nos troféus a votação segue por bateria)
const ordTxt=x=>{const n=ordemE(x);return!n?'':x.tipo==='recorde'?`${n}º recorde da pista de ${x.nome}`:x.tipo==='eleito'?`${n}ª carta de piloto do dia de ${x.nome}`:x.tipo==='vitoria'?`${n}ª vitória de ${x.nome}`:''};
const ordCurto=x=>{const n=ordemE(x);return!n?'':x.tipo==='recorde'?`${n}º recorde da pista`:x.tipo==='eleito'?`${n}ª carta de piloto do dia`:x.tipo==='vitoria'?`${n}ª vitória`:''};

// ───── verso: o feito contado, o pódio daquela bateria e o atalho para ela
function versoE(x,m){const q=rar(x.raridade),T=tipo(x.tipo,x.titulo),p=tenta(()=>S.N?.paraPodio?.(x.corrida),null),ls=p?.linhas||[],pod=ls.filter(l=>l.pos&&l.pos<=3),eu=ls.find(l=>l.nome===x.nome),r=tenta(()=>corrida(x.corrida),null),o=ordTxt(x);
  const ft=[eu?.pos?['Chegada',eu.pos+'º']:null,eu?.melhor?['Melhor volta',tm(eu.melhor)]:null,x.geral!=null?['Geral no dia',x.geral]:null].filter(Boolean);
  return`<div class="pi-vs" aria-hidden="true" inert><div class="pi-vi pi-ve"><h3 class="T">${e(T.nome)}<span class="pi-vr">${losangos(q.n)}${e(q.nome)}</span></h3><div class="pi-co">
    <p class="pi-eo"><b class="T">${e(m.onde)}</b><span>${e(longa(x.data))} de ${e(String(x.data).slice(0,4))}</span></p>
    ${x.sub||o?`<p class="pi-es">${e(x.sub||'')}${o?`<span>${e(o)}</span>`:''}</p>`:''}
    ${pod.length?`<ol class="pi-pd" aria-label="Pódio da bateria">${pod.map(l=>`<li${l.nome===x.nome?' class="eu"':''}><b class="T">${e(l.pos)}º</b><span class="N">${e(l.nome)}</span><i>${l.pos===1?'venceu':e(l.dif||'')}</i></li>`).join('')}</ol>`:''}
    ${ft.length?`<dl class="pi-ft">${ft.map(f=>`<div><dt>${f[0]}</dt><dd class="T">${e(f[1])}</dd></div>`).join('')}</dl>`:''}
    ${r?`<button class="bt a pi-vb" data-ir="etapa:${e(x.corrida)}">${ic('band')}Ver a bateria</button>`:outraT(x)?`<button class="bt a pi-vb" data-a="pi-outra" data-t="${e(outraT(x))}" data-v="${e(x.corrida)}">${ic('band')}Ver a bateria de ${e(String(x.data).slice(0,4))}</button>`:`<p class="pi-vn">Bateria de outra temporada.</p>`}</div></div><i class="pi-br"><b></b></i></div>`}

// ───── uma carta
function montaEsp(ctx){const id=ctx.args.join(':'),x=id?acha(id):null;
  if(!x)return tela('Carta especial',vazio(especiais().length?'Carta não encontrada':'Nenhuma especial ainda',especiais().length?'Essa carta saiu do álbum. Veja as que estão lá.':PROMESSA,especiais().length?`<button class="bt a" data-ir="especiais">${ic(icone('cartaestrela',icone('carta','grade')))}Ver as especiais</button>`:''),{fundo:'asf'});
  const m=modeloE(x),est=estilo(),q=rar(x.raridade),T=tipo(x.tipo,x.titulo),L=especiais(x.nome),i=L.findIndex(z=>z.id===x.id),r=tenta(()=>corrida(x.corrida),null),an=L[i-1],de=L[i+1],o=ordCurto(x);
  return tela(T.nome+' de '+x.nome,`<section class="pi-palco pi-pe">
    <div class="pi-cena" data-esp="${e(x.id)}"><div class="pi-c3 pi-${est} pi-esp pi-r-${q.id}" style="${varsE(est,m)}"><div class="pi-fr"><canvas class="pi-cv" width="1080" height="${1080*H/W}" data-k="${e(chaveE(m))}" role="img" aria-label="${e(falaE(x,m))}"></canvas><i class="pi-holo"><b></b></i><canvas class="pi-cv pi-topo" width="1080" height="${1080*H/W}" aria-hidden="true"></canvas><i class="pi-br"><b></b></i></div>${versoE(x,m)}</div></div>
    <div class="pi-inf pi-ie">${an?`<button class="pi-sv" data-troca="especial:${e(an.id)}" aria-label="Carta mais nova de ${e(x.nome)}">${ic('volta')}</button>`:L.length>1?'<i class="pi-sv" aria-hidden="true"></i>':''}<p><span class="pi-rr" style="background:${q.m};color:${q.t}">${losangos(q.n)}${e(q.nome)}</span>${o?`<span>${e(o)}</span>`:''}</p>${de?`<button class="pi-sv" data-troca="especial:${e(de.id)}" data-d="1" aria-label="Carta mais antiga de ${e(x.nome)}">${ic('vai')}</button>`:L.length>1?'<i class="pi-sv" aria-hidden="true"></i>':''}</div>
    ${acoesCarta('pi-salvae')}
    <p class="pi-toq">Toque na carta para virar. Arraste de lado para ver o brilho.</p>
    ${atalhos([r?['etapa:'+x.corrida,'band','Bateria']:outraT(x)?['','band','Bateria de '+String(x.data).slice(0,4),`data-a="pi-outra" data-t="${e(outraT(x))}" data-v="${e(x.corrida)}"`]:null,['especiais:'+x.nome,icone('cartaestrela',icone('carta','grade')),L.length>1?L.length+' especiais':'Especiais'],carta(x.nome)&&['carta:'+x.nome,icone('carta','grade'),'Carta']])}</section>
    <section class="pi-pe2">${seletor()}</section>`,{fundo:'asf'})}
function ligaEsp(el){const cena=el.querySelector('.pi-cena');if(!cena)return;const id=cena.dataset.esp,x=especial(id),cvs=cena.querySelector('canvas'),bt=el.querySelector('[data-a="pi-vira"]');if(!x)return;
  // duas camadas: a carta inteira e, acima do brilho, só o que é impresso por cima da folha
  prepara(modeloE(x)).then(d=>{el.pi={d};if(!cvs.isConnected)return;const top=cena.querySelector('.pi-topo'),est=estilo();pinta(cvs,est,d,false,null,PINTAE);cvs.classList.add('pi-ok');if(top){pinta(top,est,{...d,cam:'frente'},false,null,PINTAE);top.classList.add('pi-ok')}}).catch(er=>console.error(er));
  // aberta = vista: o selo "nova" sai dela em qualquer lista que esteja montada
  if(marcaVista(id))S.raiz?.querySelectorAll('.pi-nv').forEach(n=>{if(n.dataset.nv===String(id))n.remove()});
  // em tela baixa o pé da carta fica atrás da barra: ao virar, a carta inteira vem para a vista (o botão do verso fica embaixo)
  const cabe=()=>{const r=cena.getBoundingClientRect(),R=cena.closest('.rol')?.getBoundingClientRect();if(R&&(r.bottom>R.bottom-74||r.top<R.top+54))rolaPara(cena)};
  return liga3d(cena,{aoVirar:v=>{marcaVerso(bt,v);if(v)cabe()}})}
// imagem para salvar: a mesma carta, em 1080×1512
async function imagemE(d,est){const c=document.createElement('canvas');c.width=1080;c.height=1512;pinta(c,est,d,false,FUNDO[est],PINTAE);return paraBlob(c)}
acao('pi-salvae',async(_,b)=>{const el=b.closest('.corte'),d=el?.pi?.d;if(!d)return aviso('A carta ainda está carregando.');const est=estilo(),nome=`especial-${arq(tipo(d.tipo,d.titulo).nome)}-${arq(d.nome)}-${arq(d.dia)}.jpg`;let x=null;
  try{x=await imagemE(d,est)}catch(_){try{x=await imagemE({...await prepara({...d,foto:null},true),emb:null,mold:null},est)}catch(er){console.error(er)}}
  if(x)nave.card(x,nome);else aviso('Não consegui montar a imagem agora.',1)});

// ───── todas, com filtro por raridade (que é o tipo do feito) e por piloto
function montaTodas(ctx){const A=especiais();if(!A.length)return tela('Cartas especiais',vazio('Nenhuma especial ainda',PROMESSA),{fundo:'asf'});
  const f=ctx.f??={p:ctx.args[0]&&ctx.args[0]!=='-'?ctx.args[0]:'',t:TIPOS.includes(ctx.args[1])?ctx.args[1]:''},porP={};A.forEach(x=>porP[x.nome]=(porP[x.nome]||0)+1);
  const nomes=Object.keys(porP).sort((a,b)=>porP[b]-porP[a]||a.localeCompare(b,'pt-BR')),B=f.p?A.filter(x=>x.nome===f.p):A,L=f.t?B.filter(x=>x.tipo===f.t):B,dia=maisNovo();
  // uma peça por tipo de feito, da menos rara para a mais rara, com a raridade que o núcleo dá a esse tipo
  const R=raridades(),pecas=TIPOS.map((t,k)=>{const rs=R[t]?[...R[t].values()].sort((a,b)=>a.n-b.n):[];return{t,k,rs,q:rs[rs.length-1]||null,n:B.filter(x=>x.tipo===t).length}}).sort((a,b)=>(a.q?a.q.n:9)-(b.q?b.q.n:9)||a.k-b.k);
  const tl=n=>f.t?(f.t==='vitoria'?pl(n,'vitória','vitórias'):f.t==='recorde'?pl(n,'recorde da pista','recordes da pista'):pl(n,'carta de piloto do dia','cartas de piloto do dia')):pl(n,'carta','cartas');
  return tela('Cartas especiais',`<section class="tit esc pi-at"><h1 class="T">Especiais</h1><p class="s">${PROMESSA}</p></section>
    <section class="pi-ab pi-te">
    <div class="pi-rar" role="group" aria-label="Filtrar pelo tipo de carta">${pecas.map(({t,rs,q,n})=>`<button class="pi-r-${q?q.id:'nd'}${n?'':' pi-zero'}" data-a="pi-ftipo" data-v="${t}" aria-pressed="${f.t===t}" style="--rm:${q?q.m:'#8b929c'};--rl:${q?q.l:'#d3d7dc'};--rk:${q?q.k:'#33373e'}"><span>${losangos(q?q.n:0)}<b class="T">${q?e(rs.map((r,k)=>k?r.nome.toLowerCase():r.nome).join(' ou ')):'Sem carta'}</b></span><span class="pi-rt">${TIPO[t].nome}</span><b class="T pi-rn">${n}</b></button>`).join('')}</div>
    <div class="hz pi-quem" role="group" aria-label="Filtrar por piloto"><button data-a="pi-fquem" data-v="" aria-pressed="${!f.p}"><span>Todos</span><b>${A.length}</b></button>${nomes.map(n=>`<button data-a="pi-fquem" data-v="${e(n)}" aria-pressed="${f.p===n}" style="${cores(n)}">${capa(n,30)}<span class="N">${e(n)}</span><b>${porP[n]}</b></button>`).join('')}</div>
    <p class="pi-qt">${L.length?`${tl(L.length)}${f.p?' de '+e(f.p):''}, da mais nova para a mais antiga`:`${f.p?e(f.p)+' ainda não tem':'Ninguém tem'} ${f.t==='recorde'?'recorde da pista':f.t==='eleito'?'carta de piloto do dia':f.t==='vitoria'?'vitória':'carta especial'}.`}</p>
    ${L.length?`<div class="pi-grade" data-vi>${L.map((x,i)=>miniE(x,i,dia)).join('')}</div>`:`<button class="bt g pi-limpa" data-a="pi-flimpa">${ic('desfaz')}Ver todas</button>`}${seletor()}</section>`,{fundo:'asf'})}
const filtra=(b,f)=>{const ctx=b.closest('.corte')?.ctx;if(!ctx?.f)return;f(ctx.f);ctx.refaz()};
acao('pi-ftipo',(v,b)=>filtra(b,f=>{f.t=f.t===v?'':v}));
acao('pi-fquem',(v,b)=>filtra(b,f=>{f.p=v||''}));
acao('pi-flimpa',(_,b)=>filtra(b,f=>{f.p=f.t=''}));

registra({rota:'especial',titulo:'Carta especial',tipo:'tela',monta:montaEsp,liga:ligaEsp,fotos:['especial:vitoria','especial:eleito','especial:recorde','teste:especial:vitoria','vazio:especial']});
// a busca da gaveta olha o título, o nome curto e o `sub`: a palavra "especial" (singular) precisa estar no `sub`, porque "especiais" não a contém
registra({rota:'especiais',titulo:'Cartas especiais',tipo:'tela',monta:montaTodas,liga:el=>vigia(el),
  entrada:{area:'pilotos',secao:'pilotos',curto:'Especiais',icone:icone('cartaestrela',icone('carta','grade')),sub:'Carta especial de cada vitória, recorde e piloto do dia',ordem:12.5,dado:()=>{const v=novas().length,n=especiais().length;return v?(v===1?'1 nova':v+' novas'):n?pl(n,'carta','cartas'):'Nenhuma ainda'}},
  fotos:['especiais','especiais:Juca','especiais:-:recorde','teste:especiais','vazio:especiais']});

// ───── na ficha do piloto: fila curta com as especiais dele. Se a casca abrir o lugar `piloto:meio` (logo depois das conquistas), entra lá; senão, no fim da ficha.
let noMeio='';
const naFicha=({p}={})=>{if(!p)return'';const L=especiais(p.name);if(!L.length)return p.name===S.eu?`<section class="bk esc pi-fe pi-solta"><h2>Cartas especiais</h2><p class="s">Você ainda não tem. ${PROMESSA}</p></section>`:'';
  varreLogo();return`<section class="bk esc pi-fe pi-solta"><h2>Cartas especiais</h2><p class="s">${pl(L.length,'carta','cartas')} de ${e(p.name)}: ${e(contagem(L).texto)}</p>${filaE(vitrine(L),{max:6,ir:'especiais:'+p.name})}<button class="fio" data-ir="especiais:${e(p.name)}">${L.length>1?'Ver as '+L.length:'Abrir no álbum'} ${ic('vai')}</button></section>`};
// a ficha é montada de uma vez só: a marca vale até o fim dessa montagem e some sozinha
encaixa('piloto:meio',c=>{const h=naFicha(c);if(h){noMeio=c.p.name;queueMicrotask(()=>{noMeio=''})}return h});
encaixa('piloto:fim',c=>c?.p&&noMeio===c.p.name?'':naFicha(c));
