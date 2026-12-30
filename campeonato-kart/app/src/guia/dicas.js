// Dica de uma linha na primeira visita a uma tela grande. Entra no fluxo da tela, logo abaixo do título (nunca por cima de nada), some sozinha ou ao toque. Uma vez por tela, por aparelho.
import{S,ic,e,calmo}from'../base.js';
import{cabeca}from'./ajuda.js';
const D={ranking:'Toque num piloto para abrir a ficha dele.',
etapa:'Toque numa medalha para saber por que ela saiu.',
etapas:'Toque numa bateria para ver a tabela completa.',
piloto:'Arraste a garagem para girar o piloto e o kart.',
cartas:'Toque numa carta e depois nela de novo: tem verso.',
elos:'Em "Trocas de elo", no alto, dá para rever quem subiu e quem caiu.',
kartodromo:'Toque numa bateria para rever a corrida em 3D.'};
const k=r=>'dica:7:'+r;let ob=null;
const auto=()=>navigator.webdriver&&!window.GUIA_TESTE;
function poe(el){const r=cabeca(el.rota),t=D[r];if(!t||auto()||el.classList.contains('ja')||S.raiz.parentElement?.querySelector('.gu-tour'))return;try{if(!S.N.visto||S.N.visto(k(r)))return}catch(_){return}
  const rol=el.querySelector('.rol'),alvo=rol&&[...rol.children].find(x=>!x.matches('.cab,.topo,.tq,.capt,nav'));if(!alvo)return;
  const b=document.createElement('button');b.className='gu-d';b.setAttribute('aria-label',t+' Fechar a dica');b.innerHTML=`<i class="T">Dica</i><span>${e(t)}</span>${ic('x')}`;alvo.after(b);try{S.N.marcarVisto(k(r))}catch(_){}
  let foi=0;const sai=()=>{if(foi)return;foi=1;clearTimeout(tm);if(calmo()||!b.isConnected||!b.offsetHeight)return b.remove();b.style.overflow='hidden';b.animate([{height:b.offsetHeight+'px',opacity:1},{height:0,minHeight:0,opacity:0}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=()=>b.remove()};
  const tm=setTimeout(sai,9000);b.addEventListener('click',ev=>{ev.stopPropagation();sai()})}
// a casca põe cada tela nova como .corte dentro de .palco
const liga=()=>{const p=S.raiz?.querySelector('.palco');if(!p)return setTimeout(liga,400);if(ob)return;ob=new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList.contains('corte')&&!n.guD){n.guD=1;try{poe(n)}catch(er){console.error(er)}}})));ob.observe(p,{childList:true})};
setTimeout(liga,0);
