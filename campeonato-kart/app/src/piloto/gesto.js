// Carta nas mãos: inclina e passa o brilho com o dedo (ou o mouse), e vira com um toque.
// Arrastar para os lados inclina; para cima e para baixo a tela rola normalmente (touch-action: pan-y no CSS).
import{calmo}from'../base.js';
export function liga3d(cena,o={}){const c3=cena.querySelector('.pi-c3');if(!c3)return()=>{};
  const br=[...c3.querySelectorAll('.pi-br>b')],hl=[...c3.querySelectorAll('.pi-holo>b')],fr=c3.querySelector('.pi-fr'),vs=c3.querySelector('.pi-vs');let rx=0,ry=0,u=0,w=0,vira=false,p=null,q=0;
  // o reflexo anda para o lado oposto ao do dedo, como luz batendo numa carta inclinada
  const poe=()=>{q=0;c3.style.transform=`rotateX(${rx.toFixed(2)}deg) rotateY(${(ry+(vira?180:0)).toFixed(2)}deg)`;br.forEach((b,i)=>b.style.transform=`translateX(${((i?u:-u)*64).toFixed(1)}%)`);
    // carta especial: a folha colorida corre por baixo do desenho da raridade, nos dois eixos
    hl.forEach(b=>b.style.transform=`translate(${(-u*42).toFixed(1)}%,${(-w*26).toFixed(1)}%)`)};
  const pede=()=>{q||=requestAnimationFrame(poe)};
  const mira=ev=>{const r=cena.getBoundingClientRect(),a=Math.max(-.5,Math.min(.5,(ev.clientX-r.left)/r.width-.5)),b=Math.max(-.5,Math.min(.5,(ev.clientY-r.top)/r.height-.5));u=a;w=b;ry=a*(o.ry||30);rx=-b*(o.rx||16);c3.classList.add('pi-mao');pede()};
  const solta=()=>{p=null;rx=ry=0;c3.classList.remove('pi-mao');pede()};
  const virar=v=>{vira=v??!vira;c3.classList.toggle('pi-virada',vira);fr?.setAttribute('aria-hidden',vira);if(vs){vs.setAttribute('aria-hidden',!vira);vs.inert=!vira}pede();o.aoVirar?.(vira)};
  const ini=ev=>{if(ev.button)return;p={x:ev.clientX,y:ev.clientY,t:performance.now(),m:false};mira(ev)};
  const mov=ev=>{if(ev.pointerType==='mouse'&&!p){mira(ev);return}if(!p)return;if(Math.hypot(ev.clientX-p.x,ev.clientY-p.y)>9)p.m=true;mira(ev)};
  const fim=ev=>{const era=p;solta();if(era&&!era.m&&performance.now()-era.t<450&&!ev.target.closest('a,button'))virar()};
  cena.addEventListener('pointerdown',ini);cena.addEventListener('pointermove',mov);cena.addEventListener('pointerup',fim);cena.addEventListener('pointercancel',solta);cena.addEventListener('pointerleave',solta);
  // ao abrir, o brilho passa uma vez para mostrar que a carta é viva
  let an=[];if(!calmo()&&br[0]){const t={duration:950,delay:480,easing:'cubic-bezier(.4,0,.2,1)'};an=[br[0].animate([{transform:'translateX(-62%)'},{transform:'translateX(62%)'}],t),br[0].parentNode.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],t)];
    if(hl[0]&&getComputedStyle(hl[0]).animationName==='none'){const th={...t,duration:1500,delay:380};an.push(hl[0].animate([{transform:'translate(40%,12%)'},{transform:'translate(-40%,-12%)'}],th),hl[0].parentNode.animate([{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.8},{opacity:0}],th))}}
  cena.virar=virar;
  return()=>{cancelAnimationFrame(q);an.forEach(a=>a.cancel());cena.removeEventListener('pointerdown',ini);cena.removeEventListener('pointermove',mov);cena.removeEventListener('pointerup',fim);cena.removeEventListener('pointercancel',solta);cena.removeEventListener('pointerleave',solta)}}
