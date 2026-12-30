import*as B from'../base.js';
import{S,REG,registra,acao,tela,nave,e,ic,temIc,mil,pl}from'../base.js';
import{TELAS,IGUAL,CONCEITOS}from'./textos.js';
export const cabeca=r=>String(r||'').split(':')[0];
const chave=r=>{const t=cabeca(r);return TELAS[t]?t:IGUAL[t]||null};
const org=()=>!!S.org;
export const de=r=>{const k=chave(r),x=k&&TELAS[k];return x&&(!x.org||org())?x:null};
export const mapa=()=>{try{return B.mapa?.()||[]}catch(_){return[]}};
// a tela no menu de verdade (nome, ícone e onde mora); sem menu, o que houver
const noMenu=k=>{for(const a of mapa())for(const i of a.itens)if(i.rota===k)return{...i,onde:a.nome};return null};
const nomeDe=k=>TELAS[k].n||noMenu(k)?.nome||REG.r[k]?.titulo||k;
const iconeDe=k=>{const m=noMenu(k)||noMenu(TELAS[k].m);return m&&temIc(m.icone)?m.icone:k==='inicio'?'casa':k==='org'||TELAS[k].org?'chave':'info'};
const itens=x=>x.p.filter(p=>p[2]!=='org'||org());
// tela com outras dentro: diz quais são as abas do alto, com os nomes do menu de verdade
const abas=k=>{for(const a of mapa()){const F=a.itens.filter(i=>i.dentro===k),f=F.map(i=>i.curto),ch=F.some(i=>REG.r[i.rota]?.tipo==='cheia');if(f.length)return[['No alto: '+(f.length>1?f.slice(0,-1).join(', ')+' e '+f[f.length-1]:f[0]),(f.length>1?'Telas ligadas a esta':'Tela ligada a esta')+(ch?'. A setinha ao lado do nome quer dizer que abre em tela cheia.':'.')]]}return[]};

REG.ajuda=rota=>cabeca(rota)!=='ajuda'&&!!de(rota);
REG.abreAjuda=rota=>nave.folha('ajudade:'+rota);

const fala=t=>e(t);
const lista=L=>`<ol class="gu-l">${L.map(([n,t],i)=>`<li><i class="T">${i+1}</i><div><b>${e(n)}</b><span>${fala(t)}</span></div></li>`).join('')}</ol>`;
const conc=ids=>{const L=(ids||[]).filter(k=>CONCEITOS[k]&&(!CONCEITOS[k].org||org()));return L.length?`<h3 class="T gu-h">Para entender</h3><div class="gu-cc">${L.map(k=>`<button data-ir="conceito:${k}">${ic(CONCEITOS[k].i)}<span>${e(CONCEITOS[k].t)}</span>${ic('vai')}</button>`).join('')}</div>`:''};
const pe=ver=>`<div class="gu-pe">${ver||''}<button class="fio" data-a="gu-tour"><span>Ver o tour de novo</span>${ic('gira')}</button><button class="fio" data-ir="ajuda"><span>Toda a ajuda</span>${ic('vai')}</button></div>`;

// folha do "?": ajudade:<rota com parâmetros>. Aberta pelo índice vem com "idx:" na frente e ganha o botão de abrir a tela.
registra({rota:'ajudade',tipo:'folha',monta(ctx){let a=[...ctx.args];const idx=a[0]==='idx';if(idx)a=a.slice(1);const k=chave(a[0]),x=de(a[0]);
  if(!x)return['Ajuda',`<p class="gu-o">Esta tela ainda não tem ajuda própria.</p>${pe()}`];
  const abre=idx&&(k!=='pilotoed'&&k!=='editar'&&k!=='conquista'&&k!=='especial'&&k!=='etapa'&&k!=='resumo');
  return[e(nomeDe(k)),`<p class="gu-o">${fala(x.o)}</p>${abre?`<button class="bt a gu-ab" data-ir="${k}">Abrir esta tela${ic('vai')}</button>`:''}${lista([...abas(k),...itens(x)])}${conc(x.c)}${pe()}`]}});

// conceito:<id>
const extra={
regras(){let R={};try{R=S.N.regras()||{}}catch(_){}const P=R.points||[];
  return`<p>${P.length?`Quem vence ganha ${pl(P[0],'ponto','pontos')}, o segundo ${P[1]??0}, e assim por diante, até o ${P.length}º.`:'Cada posição vale pontos.'}${R.best?` A melhor volta da bateria vale mais ${R.best}.`:''}</p>${P.length?`<div class="gu-pt" aria-hidden="true">${P.slice(0,10).map((v,i)=>`<span><b class="n">${v}</b><i>${i+1}º</i></span>`).join('')}</div>`:''}
  ${R.discard?`<p>Descarte: em cada semestre, ${R.discard===1?'o pior resultado sai':`os ${R.discard} piores resultados saem`} da conta, a partir de ${pl(R.min||1,'bateria corrida','baterias corridas')}. Um dia ruim não acaba com o seu ano.</p>`:''}<p>NC quer dizer não classificado: correu, mas não completou voltas suficientes. ${R.nc?`Vale ${pl(R.nc,'ponto','pontos')}.`:'Não marca ponto.'}</p>`},
kits(){const L=[];for(let i=9;i>=0;i--){let k=null;try{k=S.N.kitDoElo?.(i)}catch(_){}const n=k?.nome||S.K.ELO?.[i]?.name;if(!n)continue;
    L.push(`<li><span class="gu-ki"><img src="img/h${i}.webp" alt="" loading="lazy"><img class="k" src="${e(k?.imagem||`img/kit${i}.webp`)}" alt="" loading="lazy" onerror="this.remove()" onload="this.classList.add('ok')"></span><span><b class="T">${e(n)}</b>${k?.frase?`<small>${e(k.frase)}</small>`:''}</span></li>`)}
  return L.length?`<h3 class="T gu-h">Os dez kits</h3><ul class="gu-kits">${L.join('')}</ul>`:''}};
registra({rota:'conceito',tipo:'folha',monta(ctx){const c=CONCEITOS[ctx.args[0]];if(!c||(c.org&&!org()))return['Ajuda',pe()];
  const h=(c.h||[]),corpo=c.lista?`<ol class="gu-l">${h.map((t,i)=>`<li><i class="T">${i+1}</i><div><span>${e(t)}</span></div></li>`).join('')}</ol>`:h.map(t=>`<p>${e(t)}</p>`).join('');
  return[e(c.t),`<div class="gu-tx">${c.x==='regras'?extra.regras():''}${corpo}</div>${c.v?`<button class="bt a gu-ab" data-ir="${c.v[0]}">${e(c.v[1])}${ic('vai')}</button>`:''}${c.x==='kits'?extra.kits():''}${pe()}`]}});

// ───── seção Ajuda
const semAc=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let q='';
const linha=(k,nome,sub,ico,ir,busca)=>`<button data-ir="${e(ir)}" data-q="${e(semAc(busca))}">${ic(ico)}<span>${e(nome)}<small>${e(sub)}</small></span>${ic('vai')}</button>`;
const lTela=k=>{const x=TELAS[k],n=nomeDe(k);return linha(k,n,x.o,iconeDe(k),'ajudade:idx:'+k,[n,noMenu(k)?.curto||'',x.o,x.k||'',...itens(x).flat()].join(' '))};
function indice(){const M=mapa(),us=new Set(['inicio',...Object.keys(TELAS).filter(k=>TELAS[k].cap)]),O=[];
  M.forEach(a=>{const L=[];a.itens.forEach(i=>{const k=chave(i.rota);if(!k||us.has(k)||!de(k))return;us.add(k);L.push(k);Object.keys(TELAS).forEach(f=>{if(TELAS[f].m===k&&!us.has(f)&&de(f)){us.add(f);L.push(f)}})});if(L.length)O.push([a.area==='organizar'?'Organizador':a.nome,L])});
  const resto=Object.keys(TELAS).filter(k=>!us.has(k)&&de(k)&&(REG.r[k]||TELAS[k].n||!M.length)),ro=resto.filter(k=>TELAS[k].org),rp=resto.filter(k=>!TELAS[k].org);
  if(ro.length){const g=O.find(o=>o[0]==='Organizador');g?g[1].push(...ro):O.push(['Organizador',ro])}if(rp.length)O.push([M.length?'Outras telas':'Telas',rp]);
  O.unshift(['Começo',['inicio']]);return O}
registra({rota:'ajuda',titulo:'Ajuda',tipo:'tela',entrada:{area:'clube',curto:'Ajuda',icone:'interroga',ordem:95,sub:'O que é cada tela e cada botão'},fotos:['ajuda','org:ajuda','ajudade:ranking','ajudade:idx:garagem','conceito:elo','conceito:pontos','org:conceito:lancar','org:ajudade:lancar'],
  monta(){const C=Object.keys(CONCEITOS).filter(k=>!CONCEITOS[k].org||org());
  return tela('Ajuda',`<div class="tit am"><h1 class="T">Ajuda</h1><p class="s">O que é cada tela e para que serve cada botão.</p>
  <label class="gu-b">${ic('busca')}<input type="search" value="${e(q)}" placeholder="Buscar: kit, descarte, votar" aria-label="Buscar na ajuda" autocomplete="off" autocapitalize="off" enterkeyhint="search"></label></div>
  <div class="gu-top"><button class="bt" data-a="gu-tour">${ic('gira')}Rever o tour</button>${org()?`<button class="bt a" data-ir="conceito:lancar">${ic('mais')}Como lançar uma corrida</button>`:''}</div>
  <section class="gu-g" data-c><h2 class="T">Como funciona</h2><div class="gu-cs">${C.map(k=>{const c=CONCEITOS[k];return`<button class="toc" data-ir="conceito:${k}" data-q="${e(semAc([c.t,c.l,c.k,...(c.h||[])].join(' ')))}">${ic(c.i)}<b class="T">${e(c.t)}</b><span>${e(c.l)}</span></button>`}).join('')}</div></section>
  ${indice().map(([t,L])=>`<section class="gu-g"><h2 class="T">${e(t)}</h2><div class="lst">${L.map(lTela).join('')}</div></section>`).join('')}
  <div class="gu-nada" hidden><b class="T">Nada com esse nome</b><p>Tente uma palavra mais curta, como "volta", "elo" ou "carta".</p><button class="bt" data-a="gu-limpa">Limpar a busca</button></div>`,{selo:false})},
  liga(el){const inp=el.querySelector('.gu-b input'),bs=[...el.querySelectorAll('[data-q]')],top=el.querySelector('.gu-top'),nada=el.querySelector('.gu-nada');
    const f=()=>{q=inp.value;const T=semAc(q.trim()).split(/\s+/).filter(Boolean);let n=0;bs.forEach(b=>{const ok=T.every(t=>b.dataset.q.includes(t));b.hidden=!ok;n+=ok});el.querySelectorAll('.gu-g').forEach(s=>{s.hidden=!s.querySelector('[data-q]:not([hidden])')});top.hidden=!!T.length;nada.hidden=n>0};
    inp.addEventListener('input',f);inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();inp.blur()}});if(q)f()}});
acao('gu-limpa',(_,b)=>{const i=b.closest('.rol').querySelector('.gu-b input');i.value='';i.dispatchEvent(new Event('input'));i.focus()});
