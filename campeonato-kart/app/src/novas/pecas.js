// Pedaços comuns das telas novas
import{S,e,ic,capa,cores,calmo,SOLTA,secretaFechada,medSvg,medFechada}from'../base.js';
// A marca de dado simulado é uma só, a do ui: selo() de base.js, que ele põe no cabeçalho de toda tela (tela()/cab()), em toda folha e no topo dos cartões (cartoes()).
// Todas as telas novas passam por esses três, então nenhuma fica sem a marca. Aqui sobra só a etiqueta do teste real (a cor se ajusta ao fundo: .nv-ex no CSS).
export const marca=()=>S.temp==='teste'?'<span class="nv-ex">pré-temporada 2026</span>':'';
// linha de apoio (com a etiqueta do teste, quando for o caso): o texto quebra como um bloco, sem deixar palavra órfã
export const comSelo=t=>`<p class="s nv-sl">${marca()}<span>${t}</span></p>`;
// estado "ainda é cedo": ocupa a tela inteira, com título, uma frase, um caminho e o kart no pé
export const cedo=(t,p,bt='',car=0)=>`<div class="nv-cedo"><h1 class="T">${t}</h1><p>${p}</p>${bt||((S.temp==='teste'||!S.D.R.length)&&S.N.temporadas().length>1?`<button class="bt" data-a="folha" data-v="temporada">${ic('cal')}Trocar de temporada</button>`:'')}<div class="carro kart" data-vi><img src="car/${car}.webp" alt=""></div></div>`;
// ───── conquista secreta: decide quem OLHA (regra única da casca, `secretaFechada` de base.js). Quem está no aparelho e ainda não ganhou
// nunca vê nome, desenho nem motivo; vê a medalha fechada. Enquanto a casca não traz o ajudante, vale a mesma regra feita aqui: secreta é fechada para quem não a tem.
export const fechada=b=>{if(!b||!b.secreta)return false;if(typeof secretaFechada==='function')try{return!!secretaFechada(b)}catch(_){return true}return!S.D?.P?.[S.eu]?.c?.[b.id]};
const FECH0='<svg viewBox="-3 0 146 150" role="img" aria-label="Conquista secreta"><circle cx="70" cy="80" r="57" fill="#5b616b"/><circle cx="70" cy="80" r="46" fill="#15171b"/><text x="68.5" y="105" text-anchor="middle" font-family="b-ec,Arial Narrow,Arial" font-style="italic" font-weight="900" font-size="72" fill="#ffd500">?</text></svg>';
// desenho e nome da medalha como quem olha pode ver (`dele` = o piloto da tela já ganhou: a fechada leva o visto)
export const medalha=(b,nivel,vezes,dele=vezes>0)=>{if(fechada(b)){try{return(typeof medFechada==='function'&&medFechada(!!dele))||FECH0}catch(_){return FECH0}}try{if(typeof medSvg==='function')return medSvg(b,nivel,vezes)}catch(_){}return S.K.svg(b,nivel,vezes)};
export const nomeMed=b=>fechada(b)?'Conquista secreta':e(b.name);
export const N=n=>`<span class="N">${e(n)}</span>`;
export const lista=v=>v.length<2?v.join(''):v.slice(0,-1).join(', ')+' e '+v[v.length-1];
export const sinal=(ms,d=2)=>{const t=(Math.abs(ms)/1000).toFixed(d);return(+t===0?'':ms<0?'−':'+')+t.replace('.',',')};

// ───── nomes compridos
// largura de um texto em "em" na fonte dos títulos (medida de verdade, com a fonte já carregada)
let cv=null;const ems={};
export const larg=(t,f='italic 900 100px b-ec')=>{const k=f+'|'+t;if(ems[k])return ems[k];try{cv??=document.createElement('canvas').getContext('2d');cv.font=f;const w=cv.measureText(t).width/100;if(w>0){if(document.fonts.check(f))ems[k]=w;return w}}catch(_){}return t.length*.5};
// nome em caixa alta que cabe em `avail` (cqw): encolhe até `min`; passando disso, quebra em duas linhas no espaço mais perto do meio
export function nomeG(n,max,avail,min=max*.56){n=String(n);const fs=avail/larg(n.toUpperCase());if(fs>=min||!n.trim().includes(' '))return{h:e(n),fs:+Math.min(max,Math.max(fs,min*.5)).toFixed(2),l2:0};
  const ws=n.trim().split(/\s+/);let b=null;for(let i=1;i<ws.length;i++){const x=ws.slice(0,i).join(' '),y=ws.slice(i).join(' '),w=Math.max(larg(x.toUpperCase()),larg(y.toUpperCase()));if(!b||w<b.w)b={x,y,w}}
  return{h:e(b.x)+'<br>'+e(b.y),fs:+Math.min(max,Math.max(avail/b.w,min*.5)).toFixed(2),l2:1}}
// estilo pronto: font-size em cqw com teto em px (para a coluna larga do computador)
export const tam=(n,max,avail,min)=>{const g=nomeG(n,max,avail,min);return{...g,st:`font-size:min(${g.fs}cqw,${(g.fs*4.8).toFixed(1)}px)${g.l2?';white-space:normal;line-height:.86':''}`}};
// nome curto para lista apertada e gráfico: o primeiro nome; se repetir, com a inicial do último
let ct={},ctD=null;
export const curto=n=>{if(ctD!==S.D){ctD=S.D;ct={}}if(ct[n])return ct[n];const s=String(n).trim();if(s.length<=12||!s.includes(' '))return ct[n]=s.length>14?s.slice(0,13)+'…':s;
  const ws=s.split(/\s+/),p=ws[0],rep=S.D.L.some(q=>q.name!==n&&q.name.split(/\s+/)[0]===p);return ct[n]=rep?`${p} ${ws[ws.length-1][0]}.`:p};
// códigos de três letras, como na torre de tempos da TV (sem repetir)
let cd={},cdD=null;
export const cod=n=>{if(cdD!==S.D){cdD=S.D;cd={};const us=new Set();S.D.L.forEach(p=>{const ws=p.name.normalize('NFD').replace(/[^A-Za-z ]/g,'').toUpperCase().split(/\s+/).filter(Boolean),s=ws.join('')||'???';let c=s.slice(0,3),k=3;
    // mesmo primeiro nome: tenta a inicial do sobrenome antes de sair trocando letras
    if(us.has(c)&&ws.length>1)c=ws[0].slice(0,2)+ws[ws.length-1][0];while(us.has(c)&&k<s.length)c=s.slice(0,2)+s[k++];let j=2;while(us.has(c))c=s.slice(0,2)+j++;us.add(c);cd[p.name]=c})}return cd[n]||String(n).slice(0,3).toUpperCase()};
// tarja de piloto (terço inferior de TV): faixa de cor, nome (encolhe para caber) e um valor à direita
export const tarja=(n,dir='',x='',avail=dir?56:84)=>`<span class="nv-tj" style="${cores(n)}" ${x}><i class="nv-c"></i><b class="T N nv-nm" style="font-size:min(${nomeG(n,8.7,avail,4.6).fs}cqw,34px)">${e(n)}</b>${dir?`<b class="T nv-v">${dir}</b>`:''}</span>`;

// ───── movimento
// lista ordenada que troca de lugar com animação (FLIP): mede antes, troca o HTML, anima depois
export function flip(ol,html,dur=430){const an={};[...ol.children].forEach(l=>{if(l.dataset.p)an[l.dataset.p]=l.getBoundingClientRect().top});ol.innerHTML=html;if(calmo())return;
  [...ol.children].forEach((l,i)=>{const a=an[l.dataset.p];if(a==null)return;const d=a-l.getBoundingClientRect().top;if(d){l.style.zIndex=d>0?2:1;l.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:dur,delay:Math.min(i,12)*10,easing:SOLTA,fill:'backwards'})}})}
export const pula=(el,de='translateX(-22px)')=>{if(el&&!calmo())el.animate([{transform:de,opacity:0},{transform:'none',opacity:1}],{duration:280,easing:SOLTA})};
export const vibra=()=>{try{navigator.vibrate?.(8)}catch(_){}};
// roda `f` só enquanto a tela está à vista: para quando ela sai do topo da pilha (classe .fora) ou a aba fica oculta
export function soAVista(el,f,passo=1000){const corte=el.closest('.corte')||el;let t=0;const vis=()=>el.isConnected&&!document.hidden&&!corte.classList.contains('fora'),bate=()=>{clearTimeout(t);t=0;if(!vis())return;if(f()===false)return;t=setTimeout(bate,passo-Date.now()%passo+15)};
  const mo=new MutationObserver(bate);mo.observe(corte,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',bate);bate();
  return()=>{clearTimeout(t);mo.disconnect();document.removeEventListener('visibilitychange',bate)}}
export {ic,capa};
