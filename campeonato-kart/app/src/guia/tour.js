// Passeio da primeira vez. Acende um ponto da navegação por vez (elementos com data-guia, que a casca marca) e explica numa frase.
// Não depende do arranjo do menu: as áreas vêm de mapa(); ponto que não existe na tela vira cartão no meio; área que não existe não vira passo.
import*as B from'../base.js';
import{S,REG,acao,aoAbrir,nave,e,ic,temIc,calmo,capa,SOLTA}from'../base.js';
import{mapa}from'./ajuda.js';
const VISTO='tour:7';
const visto=()=>{try{return!!S.N.visto(VISTO)}catch(_){return!!B.opcao('gu.tour')}},marca=()=>{try{S.N.marcarVisto(VISTO)}catch(_){}try{B.setOpcao('gu.tour',1)}catch(_){}};
const fora=()=>{let x=S.raiz;for(let p=x?.parentElement?.closest('.v-b');p;p=p.parentElement?.closest('.v-b'))x=p;return x};
const menus=()=>{try{return B.menus?.()||{lista:[]}}catch(_){return{lista:[]}}};

// o que cada área tem, numa frase. Área nova, sem frase aqui, é explicada pela lista do que tem dentro.
const AREAS={
campeonato:['trofeu','Quem está na frente, o que falta para o título e cada corrida, bateria a bateria.'],
pilotos:['capacete','Tudo de cada um: ficha, kart e roupa do elo, cartas, medalhas e o confronto entre dois pilotos.'],
clube:['pessoas','A vida do grupo: voto no piloto do dia, cartaz da próxima corrida, patrocinadores, regras e a Ajuda.']};

function passos(){const P=[],M=mapa(),org=S.org;
  P.push({id:'oi',cheio:1});
  P.push({id:'quem',t:'Quem é você?',tx:'Toque no seu nome. O app passa a mostrar a sua posição e o seu rival, e você pode votar.',quem:1});
  P.push({id:'inicio',alvo:['inicio'],sel:'.lado [data-g="inicio"]',ir:'inicio',t:'Início',i:'casa',tx:'A próxima corrida, como você está e o último resultado. É só abrir e olhar.'+(S.ex?' O selo "exemplo" avisa que os números são simulados: ele some quando sair a primeira corrida de verdade.':'')});
  // arranjo com botão Menu, sem as áreas na barra: um passo só, no botão
  const tem=q=>[...(fora()?.querySelectorAll(q)||[])].some(vis),um=tem('.nav [data-guia="busca"]')&&!tem('.nav [data-guia^="area:"]')&&!tem('.lado nav');
  if(um)P.push({id:'area:campeonato',alvo:['busca'],ir:'inicio',t:'Menu',i:'grade',tx:'Tudo o que não está na barra mora aqui, separado por assunto e com busca.',tem:M.filter(a=>a.area!=='pista').map(a=>({curto:a.nome,icone:AREAS[a.area]?.[0]||'chave'}))});
  for(const a of um?[]:M){if(a.area==='pista'||a.area==='organizar')continue;const x=AREAS[a.area];
    P.push({id:'area:'+a.area,alvo:['area:'+a.area],sel:`.lado nav[aria-label="${a.nome}"]`,ir:'inicio',t:a.nome,i:x?.[0]||a.itens[0]?.icone||'vai',tx:x?.[1]||'O que mora aqui:',tem:a.itens.filter(i=>!i.dentro).slice(0,6)})}
  const pp=P.findIndex(p=>p.id==='area:campeonato');
  P.splice(pp<0?P.length:pp+1,0,{id:'pista',alvo:['pista','area:pista'],sel:'.lado [data-g="pista"]',ir:'inicio',t:'Pista 3D',i:'d3',tx:'O kartódromo em 3D, de dia e de noite. Reveja qualquer bateria, com cada kart nas cores do elo do piloto.'});
  if(org){P.push({id:'org',alvo:['organizar','area:organizar','org'],sel:'[data-g="org"],[data-ir="org"],.lado nav[aria-label="Organizador"]',ir:B.menus&&REG.r['a-clube']||tem('.nav [data-guia="area:clube"]')?'a-clube':'org',t:'Organizar',i:'chave',tx:'Fica no Clube e só aparece para quem organiza: corridas, próxima etapa, pilotos, regras e anúncios.'});
    P.push({id:'lancar',alvo:['lancar'],sel:'[data-ir="lancar"]',ir:'org',t:'Lançar corrida',i:'mais',tx:'Depois da corrida, fotografe a folha de tempos aqui. O app preenche, você confere e publica.'})}
  P.push({id:'ajuda',alvo:['ajuda'],ir:'ranking',topo:1,t:'Ficou na dúvida?',i:'interroga',tx:'Este botão está em toda tela e explica cada parte dela. A Ajuda completa fica no Clube.'});
  P.push({id:'fim',fim:1});
  return P}

let T=null; // passeio aberto
const vis=el=>{const r=el.getBoundingClientRect();if(r.width<8||r.height<8)return false;const s=getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none'&&!el.closest('.fora,[hidden]')};
function acha(p){const R=fora();if(!R)return null;const L=[];(p.alvo||[]).forEach(a=>L.push(...R.querySelectorAll(`[data-guia="${a}"]`)));if(p.sel)L.push(...R.querySelectorAll(p.sel));
  const V=L.filter(x=>!x.closest('.gu-tour')&&vis(x));if(!V.length)return null;const b=R.getBoundingClientRect(),dentro=x=>{const r=x.getBoundingClientRect(),m=r.top+r.height/2,n=r.left+r.width/2;return m>b.top&&m<b.bottom&&n>b.left&&n<b.right};
  // só no início o "?" e os botões da tela contam; se nenhum está à vista, rola até o primeiro
  let x=V.find(dentro);if(!x){x=V[0];const r=x.closest('.rol,.lado');if(r){const a=x.getBoundingClientRect(),c=r.getBoundingClientRect();r.scrollTop+=a.top-c.top-(c.height-a.height)/2}if(!dentro(x))return null}return x}

function cartao(p,i,n){const ult=i===n-1,cab=p.cheio?'':`<span class="gu-n">${i+1} de ${n}</span>`;
  const bot=(a,t,c='',x='')=>`<button class="bt ${c}" data-gu="${a}">${t}${x}</button>`;
  if(p.cheio)return`<div class="gu-oi"><b class="T gu-g1">Bem-vindo ao grid</b><p>Aqui fica tudo do campeonato: tabela, corridas, seu elo, suas medalhas e a pista em 3D.</p><p>Quer um passeio rápido? São ${n-1} paradas, menos de um minuto.</p><div class="bts">${bot('mais','Começar','a',ic('vai'))}</div><button class="fio gu-dep" data-gu="pula"><span>Agora não</span></button></div>`;
  if(p.fim){const m=menus(),L=m.lista.length>1?m.lista:[];return`${cab}<h2 class="T">${L.length?'Escolha o seu menu':'Bandeira verde'}</h2>${L.length?`<p>Toque num para ver como fica. Dá para mudar depois, em Clube, Você.</p><div class="gu-ms">${L.map(x=>`<button data-gu="menu" data-v="${e(x.n)}" aria-pressed="${x.n===m.atual}">${x.desenho||''}<b>${e(x.nome)}</b></button>`).join('')}</div>`:'<p>É isso. Para rever este passeio, abra a Ajuda, no Clube.</p>'}<div class="bts">${bot('menos',ic('volta')+'Voltar','g')}${bot('mais','Pronto','a',ic('ok'))}</div>`}
  if(p.quem){let N=[];try{N=S.D.L.map(x=>x.name);S.N.pilotos().forEach(x=>N.includes(x)||N.push(x))}catch(_){}const eu=S.euF?'':S.eu;
    return`${cab}<h2 class="T">${p.t}</h2><p>${eu?`Neste aparelho você é <b>${e(eu)}</b>. Se não for, toque no nome certo.`:e(p.tx)}</p><div class="gu-q">${N.map(x=>`<button data-gu="eu" data-v="${e(x)}" aria-pressed="${x===eu}">${capa(x,30)}<span>${e(x)}</span></button>`).join('')}</div><div class="bts">${bot('menos',ic('volta')+'Voltar','g')}${bot('mais',eu?'Próximo':'Decidir depois',eu?'a':'b')}</div>`}
  return`${cab}<h2 class="T">${ic(temIc(p.i)?p.i:'vai')}${e(p.t)}</h2><p>${e(p.tx)}</p>${p.tem?.length?`<div class="gu-tem">${p.tem.map(x=>`<span>${ic(temIc(x.icone)?x.icone:'vai')}${e(x.curto)}</span>`).join('')}</div>`:''}<div class="bts">${bot('menos',ic('volta')+'Voltar','g')}${bot('mais',ult?'Pronto':'Próximo','a',ic('vai'))}</div>`}

function poe(ja){if(!T)return;const p=T.P[T.i],R=T.el.getBoundingClientRect(),c=T.c,f=T.f,W=R.width,H=R.height,alvo=p.alvo?acha(p):null;T.alvo=alvo;
  T.el.classList.toggle('semfoco',!alvo);let L,Y,w=Math.min(W-24,p.fim||p.quem?420:380);
  const col=S.raiz.getBoundingClientRect();c.style.width=w+'px';c.style.maxHeight=(H-24)+'px';const h=Math.min(c.offsetHeight,H-24);
  if(!alvo){T.el.querySelector('.gu-pula').classList.remove('esq');L=(W-w)/2;Y=Math.max(12,(H-h)/2);if(p.quem&&Y<60&&H-h>=72)Y=60;f.style.opacity=0;T.r=null;c.removeAttribute('data-l')}
  else{const a=alvo.getBoundingClientRect(),m=6,x=Math.max(3,a.left-R.left-m),y=Math.max(3,a.top-R.top-m),fw=Math.min(W-3,a.right-R.left+m)-x,fh=Math.min(H-3,a.bottom-R.top+m)-y;
    f.style.cssText=`opacity:1;left:${x}px;top:${y}px;width:${fw}px;height:${fh}px`;
    const pu=T.el.querySelector('.gu-pula');pu.classList.remove('esq');const q=pu.getBoundingClientRect();pu.classList.toggle('esq',a.right+10>q.left&&a.top-10<q.bottom&&a.bottom+10>q.top);
    const g=16,cima=y-g-12,baixo=H-(y+fh)-g-12,dir=W-(x+fw)-g-12,esq=x-g-12;let lado;
    if(baixo>=h)lado='b';else if(cima>=h)lado='c';else if(dir>=w)lado='d';else if(esq>=w)lado='e';
    else{ // não cabe inteiro em lugar nenhum: usa o maior espaço e o cartão rola por dentro
      const op=[['c',cima*Math.min(w,W-24)],['b',baixo*Math.min(w,W-24)],['d',dir*(H-24)],['e',esq*(H-24)]].sort((A,B)=>B[1]-A[1])[0][0];lado=op;
      if(op==='c'||op==='b')c.style.maxHeight=Math.max(120,op==='c'?cima:baixo)+'px';else{w=Math.max(200,op==='d'?dir:esq);c.style.width=w+'px'}}
    const h2=Math.min(c.offsetHeight,H-24),cx=x+fw/2,cy=y+fh/2,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
    if(lado==='b'||lado==='c'){L=lim(cx-w/2,12,W-w-12);Y=lado==='b'?y+fh+g:y-g-h2;c.style.setProperty('--px',lim(cx-L,26,w-26)+'px')}else{Y=lim(cy-h2/2,12,H-h2-12);L=lado==='d'?x+fw+g:x-g-w;c.style.setProperty('--px',lim(cy-Y,26,h2-26)+'px')}
    c.dataset.l=lado;const r={x,y,w:fw,h:fh},o=T.r;T.r=r;
    if(!ja&&!calmo()){if(o&&(o.x!==x||o.y!==y))f.animate([{transform:`translate(${o.x+o.w/2-x-fw/2}px,${o.y+o.h/2-y-fh/2}px) scale(${o.w/fw},${o.h/fh})`},{transform:'none'}],{duration:380,easing:SOLTA});else f.animate([{transform:'scale(1.5)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:SOLTA})}}
  c.style.left=Math.round(L)+'px';c.style.top=Math.round(Y)+'px'}
const assina=()=>{const p=T.P[T.i],R=T.el.getBoundingClientRect(),a=p.alvo&&(T.alvo?.isConnected&&vis(T.alvo)||(T.alvo=acha(p)))?T.alvo.getBoundingClientRect():null;return[R.width,R.height,a?[a.left,a.top,a.width,a.height].map(Math.round):T.alvo?'x':'-'].join()};
async function vai(i,dir=1){if(!T)return;const t=T;t.i=i;const p=t.P[i],v=++t.v;if(p.ir&&nave.rota?.()!==p.ir){try{nave.ir(p.ir)}catch(er){console.error(er)}t.r=null;t.f.style.opacity=0;t.c.style.visibility='hidden';await new Promise(r=>setTimeout(r,calmo()?60:460));if(T!==t||t.v!==v)return}
  t.c.innerHTML=cartao(p,i,t.P.length);t.c.scrollTop=0;t.el.classList.toggle('cheio',!!p.cheio);t.el.querySelector('.gu-pula').hidden=!!p.cheio||!!p.fim;t.c.style.visibility='';poe();t.as=assina();
  if(i>=2)marca();if(!calmo())t.c.animate([{transform:`translateX(${dir*22}px)`,opacity:0},{transform:'none',opacity:1}],{duration:240,easing:SOLTA});
  try{t.c.focus({preventScroll:true})}catch(_){}}
function fecha(fim){if(!T)return;const t=T;T=null;clearInterval(t.tm);removeEventListener('resize',t.rz);marca();const tira=()=>t.el.remove();t.el.style.pointerEvents='none';if(calmo())tira();else t.el.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=tira;
  try{if(nave.rota()!=='inicio')nave.ir('inicio')}catch(_){}S.raiz.classList.remove('gu-on');t.ok(fim)}
export function tour(){if(T)return T.pr;const R=fora();if(!R)return Promise.resolve();try{while(nave.fecha?.());}catch(_){}
  const el=document.createElement('div');el.className='gu-tour';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Passeio pelo app');
  el.innerHTML=`<i class="gu-f" aria-hidden="true"></i><div class="gu-c" tabindex="-1" aria-live="polite"></div><button class="gu-pula" data-gu="pula">Pular</button>`;R.append(el);S.raiz.classList.add('gu-on');
  const t=T={el,c:el.querySelector('.gu-c'),f:el.querySelector('.gu-f'),P:passos(),i:0,v:0,r:null};t.pr=new Promise(r=>t.ok=r);
  const anda=d=>{const n=t.i+d;if(n<0)return;if(n>=t.P.length)return fecha(true);vai(n,d)};
  el.addEventListener('click',async ev=>{ev.stopPropagation();const b=ev.target.closest('[data-gu]');
    if(!b){if(T===t&&t.r&&!ev.target.closest('.gu-c')){const g=t.f.getBoundingClientRect();if(ev.clientX>=g.left&&ev.clientX<=g.right&&ev.clientY>=g.top&&ev.clientY<=g.bottom)anda(1)}return} // tocar no que está aceso também anda
    const a=b.dataset.gu;if(a==='mais')anda(1);else if(a==='menos')anda(-1);else if(a==='pula')fecha(false);
    else if(a==='eu'){if(t.oc)return;t.oc=1;el.classList.add('esp');b.setAttribute('aria-pressed','true');try{await soueu(b.dataset.v)}catch(er){console.error(er)}t.oc=0;el.classList.remove('esp');if(T===t){t.P=remonta(t);anda(1)}}
    else if(a==='menu'){try{nave.menu?.(+b.dataset.v)}catch(er){console.error(er)}setTimeout(()=>{if(T===t){t.c.innerHTML=cartao(t.P[t.i],t.i,t.P.length);poe(true)}},60)}});
  el.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Escape'){ev.preventDefault();fecha(false)}else if(ev.key==='ArrowRight'&&!t.P[t.i].fim){anda(1)}else if(ev.key==='ArrowLeft')anda(-1);
    else if(ev.key==='Tab'){const L=[...el.querySelectorAll('button')].filter(x=>x.offsetWidth),k=L.indexOf(document.activeElement);if(ev.shiftKey?k<=0:k===L.length-1){ev.preventDefault();L[ev.shiftKey?L.length-1:0]?.focus()}}});
  // a tela por baixo pode mudar (aparelho girado, dados novos, letra que chegou): confere o lugar e acerta sem animar
  t.tm=setInterval(()=>{if(T!==t||!el.isConnected)return clearInterval(t.tm);if(document.hidden||t.c.style.visibility)return;if(assina()!==t.as){poe(true);t.as=assina()}},350);t.rz=()=>{poe(true);t.as=assina()};addEventListener('resize',t.rz);
  vai(0);if(!calmo())el.animate([{opacity:0},{opacity:1}],{duration:240});return t.pr}
// trocar de nome pode mudar os dados em tela: refaz os passos e continua no mesmo
const remonta=t=>{const id=t.P[t.i].id,P=passos();t.i=Math.max(0,P.findIndex(p=>p.id===id));return P};
// o "Eu sou" de verdade é a ação da casca; o botão escondido passa por ela, com tudo o que ela faz (vínculo, aviso, refazer as telas)
async function soueu(n){const R=S.raiz,b=document.createElement('button');b.dataset.a='soueu';b.dataset.v=n;b.hidden=true;R.append(b);b.click();b.remove();for(let k=0;k<40&&S.eu!==n;k++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,120))}
acao('gu-tour',()=>{tour()});
aoAbrir(()=>visto()?null:tour());
