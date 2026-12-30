// Cartas pequenas (álbum, fila de especiais, ficha do piloto). Cada uma é um canvas pintado só quando chega perto da tela, um por quadro;
// quando há muitas pintadas, as que ficaram longe devolvem a memória (o canvas volta a 1×1 e é pintado de novo se a pessoa rolar de volta).
import{S,e,ic,pl}from'../base.js';
import{carta,modelo,estilo,especial,modeloE,chaveE,ehNova,maisNovo}from'./fonte.js';
import{prepara,pinta,FORMA,FORMAV,W,H}from'./desenho.js';
import{PINTAE,rar,tipo}from'./raro.js';

const TETO=28,LARG=420,vivos=new Set(),fila=[];let roda=false;
const pintaMini=async c=>{const est=estilo();if(c.dataset.esp!=null){const x=especial(c.dataset.esp);if(!x)return false;const d=await prepara(modeloE(x));if(!c.isConnected||!c.perto)return false;pinta(c,est,d,true,null,PINTAE)}
  else{const k=carta(c.dataset.nome);if(!k)return false;const d=await prepara(modelo(k));if(!c.isConnected||!c.perto)return false;pinta(c,est,d,true)}return true};
const solta=c=>{vivos.delete(c);c.pintado=c.pedido=0;c.classList.remove('pi-ok');c.width=c.height=1};
const enxuga=()=>{vivos.forEach(c=>{if(!c.isConnected)vivos.delete(c)});if(vivos.size<=TETO)return;for(const c of[...vivos]){if(vivos.size<=TETO)break;if(!c.perto)solta(c)}};
async function passo(){const c=fila.shift();if(!c){roda=false;return}c.pedido=0;
  if(c.isConnected&&c.perto&&!c.pintado){if(c.width<8){c.width=+c.dataset.w||LARG;c.height=Math.round(c.width*H/W)}try{if(await pintaMini(c)){c.pintado=1;c.classList.add('pi-ok');vivos.add(c);enxuga()}}catch(er){console.error(er)}}
  requestAnimationFrame(passo)}
const pede=c=>{if(c.pintado||c.pedido)return;c.pedido=1;fila.push(c);if(!roda){roda=true;requestAnimationFrame(passo)}};
// um observador por rolador de tela (dentro de moldura de outro site a margem só vale com o rolador como raiz)
const OBS=new WeakMap();
const olho=raiz=>{let o=OBS.get(raiz||document);if(!o){o=typeof IntersectionObserver==='function'?new IntersectionObserver(l=>l.forEach(q=>{const t=q.target;if(!t.isConnected){o.unobserve(t);return}(t.cvs||[t]).forEach(c=>{c.perto=q.isIntersecting?1:0;if(c.perto)pede(c)});if(!q.isIntersecting)enxuga()}),{root:raiz||null,rootMargin:'340px 0px'}):null;OBS.set(raiz||document,o)}return o};
// liga todas as cartas pequenas de `el` que ainda não estão vigiadas. As de uma fila deitada entram juntas, quando a fila chega perto.
export function vigia(el){if(!el)return()=>{};const cs=[...el.querySelectorAll('canvas.pi-cv[data-nome],canvas.pi-cv[data-esp]')].filter(c=>!c.vig),alvos=new Set();
  cs.forEach(c=>{c.vig=1;const f=c.closest('.pi-fila'),a=f||c,o=olho(c.closest('.rol'));if(f)(f.cvs??=[]).push(c);if(!o){c.perto=1;pede(c)}else if(!alvos.has(a)){alvos.add(a);a.olho=o;o.observe(a)}});
  return()=>{alvos.forEach(a=>a.olho?.unobserve(a));cs.forEach(c=>{c.perto=0;vivos.delete(c)})}}
// telas que não são minhas (a ficha do piloto): o encaixe devolve o HTML e pede uma varredura para quando ele já estiver na página
let varr=0;
export const varreLogo=()=>{if(varr)return;let n=0;const f=()=>{varr=0;if(S.raiz&&S.raiz.querySelector('.pi-solta canvas.pi-cv:not(.pi-ok)')){S.raiz.querySelectorAll('.pi-solta').forEach(b=>vigia(b))}else if(++n<12)varr=requestAnimationFrame(f)};varr=requestAnimationFrame(f)};

// ───── pedaços de HTML
export const varsE=(est,m)=>{const q=rar(m.rar);return`--forma:${FORMA[est]};--formav:${FORMAV[est]};--el:${q.m};--el2:${q.l};--el3:${q.k};--rm:${q.m};--rl:${q.l};--rk:${q.k}`};
export const losangos=n=>`<i class="pi-lz" aria-hidden="true">${[0,1,2].map(i=>`<i${i<n?' class="on"':''}></i>`).join('')}</i>`;
export const falaE=(x,m)=>`Carta ${rar(x.raridade).nome.toLowerCase()} de ${x.nome}: ${x.titulo||tipo(x.tipo,x.titulo).nome}. ${x.sub?x.sub+'. ':''}${m.dia}.`;
export const cvE=(x,m,w,cl='')=>`<canvas class="pi-cv${cl}" width="${w}" height="${Math.round(w*H/W)}" data-w="${w}" data-esp="${e(x.id)}" data-k="${e(chaveE(m))}" role="img" aria-label="${e(falaE(x,m))}"></canvas>`;
// carta especial pequena: abre a carta. `dia` = dia de corrida mais novo (para o selo "nova")
export function miniE(x,i=0,dia=maisNovo(),cl=''){const est=estilo(),m=modeloE(x),nv=ehNova(x,dia);return`<button class="pi-mini pi-me pi-${est} pi-r-${e(rar(x.raridade).id)}${cl} toc" data-ir="especial:${e(x.id)}" style="${varsE(est,m)};--i:${Math.min(i,9)}">${cvE(x,m,LARG)}${nv?`<i class="pi-nv" data-nv="${e(x.id)}">nova</i>`:''}</button>`}
// fila deitada de especiais (as mais novas na frente), com atalho para todas
export function filaE(L,o={}){const dia=maisNovo(),n=o.max||8,M=L.slice(0,n);if(!M.length)return'';
  return`<div class="hz pi-fila" data-n="${M.length}">${M.map((x,i)=>miniE(x,i,dia)).join('')}${L.length>M.length&&o.ir?`<button class="pi-mais toc" data-ir="${e(o.ir)}"><b class="T">+${L.length-M.length}</b><span>Ver ${o.todas||'todas'} ${ic('vai')}</span></button>`:''}</div>`}
// vitrine de um piloto: as novas na frente, depois as mais raras, depois as mais novas
export const vitrine=L=>{const dia=maisNovo();return L.map((x,i)=>[x,i]).sort((a,b)=>(ehNova(b[0],dia)-ehNova(a[0],dia))||rar(b[0].raridade).n-rar(a[0].raridade).n||a[1]-b[1]).map(q=>q[0])};
// "12 raras, 2 épicas e 1 lendária"
export function contagem(L){const c={rara:0,epica:0,lendaria:0};L.forEach(x=>c[rar(x.raridade).id]++);const p=[c.lendaria&&pl(c.lendaria,'lendária','lendárias'),c.epica&&pl(c.epica,'épica','épicas'),c.rara&&pl(c.rara,'rara','raras')].filter(Boolean);return{c,texto:p.length>1?p.slice(0,-1).join(', ')+' e '+p[p.length-1]:p[0]||''}}
