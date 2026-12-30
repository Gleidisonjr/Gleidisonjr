import*as base from'./base.js';import*as graf from'./graf.js';import*as resumo from'./resumo.js';
import{S,ic,e,calmo,observa,aviso,dias,corrida,piloto,REG,nave,SOLTA,selo,rolaPara,opcao,setOpcao,ABRE,botaoAjuda,abreProposta}from'./base.js';
import{T,crit,CRIT,poeCrit,ordem,linhaRk,legenda,poeG,grafico,poeCqf,rotCqf,abreCq,paredeDe,poeBat,ultima,carrega,lado,pxid}from'./telas.js';
import{F,desenhaCard,abreImagem}from'./folhas.js';
import{abreResumo}from'./resumo.js';
import{ligaGraf}from'./graf.js';
import{abrePista}from'./pista.js';
import{MENUS,menuN,familia,areaDe,faixaHTML,gavetaHTML,ligaGaveta}from'./menu.js';
import'./org.js';
window.__UI={base,graf,resumo}; // ponte para novas.js (telas novas, empacotadas à parte: veja src/monta.mjs)
// As abas da barra vêm do menu em uso (menu.js): M.abas() dá os nomes na ordem, M.raiz(aba) a primeira tela dela, M.onde(rota) a aba de que esta rota é a primeira tela, M.area(rota) a aba onde uma função mora.
// Tela que tem irmãs (familia, em menu.js) ganha a faixa de abas de dentro no topo; trocar de aba troca a tela sem empilhar.
let fora,palco,nav,tira,aba,pilhas={},sobre=[],guarda=false,ocupado=null,cancela=null,nv=null,nvOk=false,M=MENUS[menuN()],engole=0;
const P=a=>pilhas[a]??=[],ord=a=>M.abas().indexOf(a),cabeca=v=>v?v.rota.split(':')[0]:'';

// ───── telas empilhadas: cada aba guarda a própria pilha e a rolagem
const topo=()=>{const p=P(aba);return p[p.length-1]};
const some=el=>{try{el.limpa?.()}catch(er){console.error(er)}el.remove()};
const norm=h=>h.replace(/gf_\d+/g,'');
const gera=c=>{const[t,...a]=c.rota.split(':'),g=REG.r[t];try{return g?g.monta(c):(T[t]||T.inicio)(...a)}catch(er){console.error(er);return T.erro(c.rota)}};
function cria(rota,ja,h,ctx){const[t,...a]=rota.split(':'),g=REG.r[t],el=document.createElement('section');ctx??={rota,args:a,refaz(){refazUma(this.el)}};ctx.el=el;el.ctx=ctx;el.className='corte'+(ja?' ja':'')+(!REG.r[t]?.forma&&familia(rota)?' rz fam':'');el.rota=rota;h??=gera(ctx);el.h=norm(h);
  el.innerHTML=`<div class="dentro">${h}</div>`;const rol=el.querySelector('.rol'),cb=el.querySelector('.cab,.topo'),fx=el.querySelector('.fixo');
  if(cb&&rol){let on=null;const f=()=>{const n=rol.scrollTop>(cb.classList.contains('cab')&&!el.classList.contains('rz')?92:30);if(n!==on)cb.classList.toggle('on',on=n)};rol.addEventListener('scroll',f,{passive:true});f()}
  poeAjuda(el);ligaGraf(el);el.liga=()=>{ajusta(el);observa(el);if(g?.liga)try{el.limpa=g.liga(el,ctx)}catch(er){console.error(er)}};return el}
// "?" no cabeçalho da tela, quando o pacote `guia` tem ajuda para ela (também refeito se o pacote chegar atrasado)
const poeAjuda=el=>{if(el.classList.contains('fam'))return;const c=el.querySelector('.cab,.topo,.capt'),v=c?.querySelector('.ajd');if(!c)return;const h=botaoAjuda(el.rota);if(!h)return void v?.remove();if(!v)c.insertAdjacentHTML('beforeend',h)};
const ajusta=el=>{const rol=el.querySelector('.rol'),fx=el.querySelector('.fixo');if(fx&&rol&&fx.offsetHeight){const h=fx.offsetHeight+22;rol.style.paddingBottom=`calc(var(--barra) + ${h}px)`;rol.style.scrollPaddingBottom=h+'px'}};
function varre(nova,velha,dir,modo,dur=400){ // corte diagonal: a caixa inclinada e o conteúdo desinclinado andam em sentidos opostos
  ocupado?.();const W=palco.clientWidth,sai=modo==='volta',al=sai?velha:nova,ini=dir*W*1.42;
  if(sai)palco.append(al);const fa=document.createElement('i'),fp=document.createElement('i');fa.className='fx a';fp.className='fx p';
  const bx=.3*W;fa.style.cssText=dir>0?`left:${-bx-90}px`:`left:${W+bx+26}px`;fp.style.cssText=dir>0?`left:${-bx-26}px`:`left:${W+bx}px`;palco.append(fa,fp);al.classList.add('mexe');
  const o={duration:dur,easing:SOLTA,fill:'both'},de=sai?0:ini,pa=sai?ini:0,k=(a,b)=>[{transform:a},{transform:b}];
  const an=[al.animate(k(`translateX(${de}px) skewX(-12deg)`,`translateX(${pa}px) skewX(-12deg)`),o),al.firstElementChild.animate(k(`skewX(12deg) translateX(${-de}px)`,`skewX(12deg) translateX(${-pa}px)`),o),...[fa,fp].map(f=>f.animate([{transform:`translateX(${de}px) skewX(-12deg)`,visibility:'visible'},{transform:`translateX(${pa}px) skewX(-12deg)`,visibility:'visible'}],o))];
  const fim=()=>{if(ocupado!==fim)return;ocupado=null;an.forEach(a=>a.cancel());al.classList.remove('mexe');fa.remove();fp.remove();if(velha!==nova){if(sai||velha.morre)some(velha);else velha.classList.add('fora')}};
  ocupado=fim;an[0].onfinish=fim;return an}
function mostra(nova,velha,dir,modo){ocupado?.();nova.classList.remove('fora');if(!nova.isConnected)palco.append(nova);if(modo!=='volta'&&nova!==palco.lastElementChild){const r=nova.querySelector('.rol'),y=r?.scrollTop;palco.append(nova);if(r)r.scrollTop=y}
  if(nova.y!=null){const r=nova.querySelector('.rol');if(r)r.scrollTop=nova.y;nova.y=null}
  if(!velha||velha===nova){}else if(calmo()||modo==='seco'){if(modo==='volta'||velha.morre)some(velha);else velha.classList.add('fora')}else varre(nova,velha,dir,modo);
  if(!nova.ligada){nova.ligada=1;nova.liga()}marca()}
function empilha(rota,seco){fechaTudo(true);const v=topo(),n=cria(rota);P(aba).push(n);mostra(n,v,1,seco?'seco':'vai');vigia()}
function troca(rota,dir=1,seco){const p=P(aba),v=p.pop();v.morre=1;const n=cria(rota);if(!p.length)n.classList.add('rz');p.push(n);mostra(n,v,dir,seco?'seco':'vai')}
function volta(){if(sobre.length)return fecha();const p=P(aba);if(p.length>1){const v=p.pop();mostra(topo(),v,1,'volta');return true}if(aba!=='inicio'){vaiAba('inicio');return true}return false}
// primeira tela de uma aba: é "raiz" (.rz), então o cabeçalho dela não mostra o botão de voltar
const raizDe=a=>{const el=cria(M.raiz(a));el.classList.add('rz');return el};
function vaiAba(a,seco){fechaTudo(true);const p=P(a);if(a===aba&&p.length){if(p.length>1){const v=p.pop();p.splice(1).forEach(some);mostra(p[0],v,1,seco?'seco':'volta');if(seco)some(v)}else p[0].querySelector('.rol')?.scrollTo({top:0,behavior:calmo()?'auto':'smooth'});return}
  const v=aba&&P(aba).length?topo():null,d=!aba||ord(a)>ord(aba)?1:-1;aba=a;if(!p.length)p.push(raizDe(a));mostra(topo(),v,d,seco||!v?'seco':'vai');vigia()}
// abre uma tela na área onde ela mora: a capa da área fica embaixo, então o voltar cai nela. Formulário aberto nunca é descartado.
const temForma=p=>p.some(v=>REG.r[cabeca(v)]?.forma);
function noLugar(rota,seco){const a=M.area(rota.split(':')[0])||aba,p=P(a),v=aba&&P(aba).length?topo():null,d=ord(a)<ord(aba)?-1:1;fechaTudo(true);if(v&&v.rota===rota)return;
  if(!temForma(p))p.splice(1).forEach(x=>{if(x===v)x.morre=1;else some(x)});if(!p.length){const r=raizDe(a);p.push(r);r.classList.add('fora');palco.prepend(r);if(!r.ligada){r.ligada=1;r.liga()}}
  aba=a;const n=cria(rota);p.push(n);mostra(n,v,d,seco||!v?'seco':'vai');vigia()}
// caminho dos menus (barra, gaveta, trilho): aba da barra, tela na área dela, folha ou tela cheia
function destino(rota){rota=norma(rota);const t=rota.split(':')[0];if(t==='mais'||t==='gaveta')return gaveta();const o=rota===t?M.onde(t):null;
  if(o){const p=P(o);if(o!==aba&&!temForma(p))p.splice(1).forEach(some);return vaiAba(o)} // a barra leva sempre à primeira tela da área
  if(t==='pista'){fechaTudo(true);return A.pista(rota.slice(6))}if(t==='papel'){fechaTudo(true);return A.papel(rota.slice(6))}
  if(tipo(t)==='tela')return noLugar(rota);fechaTudo(true);vai(rota)}
const centra=(r,b,ja)=>{if(r&&b){r.quieto=performance.now()+800;r.scrollTo({left:b.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:ja||calmo()?'auto':'smooth'})}};
// estado da barra, da faixa de abas de dentro e do trilho do computador
function pinta(){const tp=topo(),t0=cabeca(tp),f=tp.classList.contains('fam')?familia(tp.rota):null;const menu=M.n===2&&P(aba).length>1&&(/^a-|^kartodromo$/.test(t0)||areaDe(t0)==='clube'); // arranjo 2: tela que só existe dentro do Menu acende o Menu, não a aba que ficou embaixo
  let cur=null;nav.querySelectorAll('[data-g],.gvb').forEach(x=>{if(menu?x.classList.contains('gvb'):x.dataset.g===aba){x.setAttribute('aria-current','page');cur=x}else x.removeAttribute('aria-current')});
  const mk=nav.querySelector('.mk');if(mk){const ok=cur&&!cur.classList.contains('meio');mk.style.opacity=ok?1:0;if(ok)mk.style.transform=`translate(${cur.offsetLeft+cur.offsetWidth/2-17}px,${cur.offsetTop}px)`}
  S.raiz.classList.toggle('ct',!!f);if(f){const h=faixaHTML(f,P(aba).length>1,botaoAjuda(tp.rota));if(tira.h!==h){tira.h=h;tira.innerHTML=h;centra(tira.querySelector('.tr'),tira.querySelector('[aria-current]'),true)}}
  const ls=[...fora.querySelectorAll('.lado [data-g]')],q=x=>ls.find(b=>b.dataset.g===(x==='kartodromo'?'pista':x)),a=q(t0)||q(f?.mae.rota)||q(cabeca(P(aba)[0]));ls.forEach(x=>x===a?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'))}
const marca=()=>{const tp=topo(),fx=tp.querySelector('.fixo');S.raiz.classList.toggle('semnav',!!REG.r[cabeca(tp)]?.forma);S.raiz.classList.toggle('temfixo',!!fx);S.raiz.style.setProperty('--fxh',(fx?fx.offsetHeight:0)+'px');pinta()};
// a barra de baixo do menu em uso
function poeBarra(){const h=M.barra();if(nav.h!==h){nav.h=h;nav.innerHTML='<i class="mk"></i>'+h}[1,2].forEach(n=>S.raiz.classList.toggle('m'+n,n===M.n))}
function refaz(a='inicio'){ocupado?.();Object.values(pilhas).flat().forEach(some);pilhas={};aba=null;poeBarra();vaiAba(M.abas().includes(a)?a:'inicio',true);poeLado()}
// remonta tudo no lugar (os dados mudaram): mantém pilhas, rolagem e o que está aberto. Formulário em uso não é tocado.
function recria(){ocupado?.();poeBarra();if(!M.abas().includes(aba))return refaz('inicio');Object.keys(pilhas).forEach(a=>pilhas[a]=pilhas[a].map(v=>{if(REG.r[cabeca(v)]?.forma)return v;const h=gera(v.ctx);if(norm(h)===v.h){poeAjuda(v);return v}return poeNova(v,h)}));poeLado();marca()}
function poeNova(v,h){const n=cria(v.rota,1,h,v.ctx),vis=!v.classList.contains('fora');if(v.classList.contains('rz'))n.classList.add('rz');n.y=v.querySelector('.rol')?.scrollTop||0;if(!vis)n.classList.add('fora');v.replaceWith(n);some(v);if(vis)mostra(n,null,1,'seco');return n}
function refazUma(el){const p=Object.values(pilhas).find(q=>q.includes(el));if(!p||!el.isConnected)return;p[p.indexOf(el)]=poeNova(el)}
function gira(){ocupado?.();recria();Object.values(pilhas).flat().forEach(ajusta);marca()}
const poeLado=()=>{const l=fora.querySelector('.lado');if(l&&l.offsetWidth){l.innerHTML=lado();marca()}};

// ───── botão voltar do aparelho: uma entrada de guarda no histórico enquanto houver para onde voltar
const temVolta=()=>sobre.length||P(aba).length>1||aba!=='inicio';
const vigia=()=>{if(guarda||!temVolta()||!S.mao)return;try{history.pushState({b:1},'');guarda=true}catch(_){}};
const pop=()=>{if(!guarda)return;guarda=false;volta();vigia()};

// ───── aoAbrir (base.js): a fila anda uma função por vez, só com o app pronto e nada aberto por cima; quem abre algo segura a seguinte até fechar
let abT=0,abV=false,abF=false;
const abPode=()=>S.vivo&&S.pronto&&!sobre.length&&!fora.querySelector('.vinh')&&!S.N.estado().carregando;
function bomba(){clearTimeout(abT);if(!ABRE.fila.length||(!abF&&navigator.webdriver))return;abT=setTimeout(async()=>{if(abV||!abPode())return;const f=ABRE.fila.shift();abV=true;try{await f()}catch(er){console.error(er)}abV=false;bomba()},320)}
ABRE.bomba=bomba;

// ───── folhas, telas cheias e resumo
const SEMSELO=['eusou','temporada','apagar','rascunho','pilotoed','eleito','regrasok','imagem','menus'];
const fechaFolhas=()=>{sobre=sobre.filter(o=>{if(!o.veu)return true;mata(o);o.f.remove();o.veu.remove();return false});bomba()};
const mata=o=>{try{o.f.mata?.();o.f.limpa?.()}catch(er){console.error(er)}};
function folha(v){fechaFolhas();const[t,...a]=v.split(':'),g=REG.r[t],veu=document.createElement('div'),f=document.createElement('div'),ctx={rota:v,args:a,refaz(){try{f.querySelector('.co').innerHTML=(g?g.monta(ctx):F[t](...a))[1];observa(f)}catch(er){console.error(er)}}};let ti,h;
  try{[ti,h]=g?g.monta(ctx):F[t](...a)}catch(er){console.error(er);return}
  veu.className='veu';f.className='folha';f.setAttribute('role','dialog');f.setAttribute('aria-label',ti||'Detalhe');f.tabIndex=-1;f.innerHTML=`<div class="pega"><h2 class="T">${ti}</h2>${SEMSELO.includes(t)||REG.r[t]?.forma?'':selo()}<button class="ib" data-a="fecha" aria-label="Fechar">${ic('x')}</button></div><div class="co">${h}</div>`;f.volta=document.activeElement;S.raiz.append(veu,f);veu.onclick=fecha;try{f.focus({preventScroll:true})}catch(_){}
  const o={f,veu,tipo:t};sobre.push(o);void f.offsetWidth;veu.classList.add('on');desliza(f,'translateY(102%)','none',380);f.style.transform='none';observa(f);f.classList.add('vi');
  if(t==='card'&&f.querySelector('.cardw'))desenhaCard(f.querySelector('.cardw'));if(t==='conquista'&&!calmo()){const mg=f.querySelector('.mg'),fc=mg.querySelector('.fch'),sv=mg.lastElementChild,ent=[{transform:'scale(.82) rotate(-9deg)'},{transform:'scale(1.05) rotate(3deg)',offset:.65},{transform:'none'}],eo={duration:460,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'};
    if(fc){fc.style.display='grid';sv.style.visibility='hidden';fc.animate(ent,eo);const a=fc.animate([{transform:'none'},{transform:'rotateY(90deg) scale(1.06)'}],{duration:240,delay:760,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}); // a secreta que você ganhou: chega fechada e vira
      a.onfinish=()=>{fc.remove();if(!sv.isConnected)return;sv.style.visibility='';sv.animate([{transform:'rotateY(-90deg) scale(1.06)'},{transform:'rotateY(0) scale(1.1)',offset:.6},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});setTimeout(()=>mg.isConnected&&mg.classList.add('go-shine'),300)}}
    else{sv.animate(ent,eo);setTimeout(()=>f.querySelector('.mg')?.classList.add('go-shine'),420)}}
  if(g?.liga)try{f.limpa=g.liga(f,ctx)}catch(er){console.error(er)}
  arrasta(f);vigia();return f}
const desliza=(el,a,b,d)=>calmo()?{set onfinish(f){f()}}:el.animate([{transform:a},{transform:b}],{duration:d,easing:SOLTA});
function arrasta(f){let p=null;const co=f.querySelector('.co');
  const ini=ev=>{if(ev.target.closest('.ib'))return;p={y:ev.clientY,t:performance.now(),d:0}};
  const mov=ev=>{if(!p)return;p.d=Math.max(0,ev.clientY-p.y);f.style.transform=`translateY(${p.d}px)`};
  const fim=()=>{if(!p)return;const q=p;p=null;if(q.d>110||(q.d>30&&q.d/(performance.now()-q.t)>.5))fecha();else{desliza(f,`translateY(${q.d}px)`,'none',220);f.style.transform='none'}};
  const pg=f.querySelector('.pega');pg.addEventListener('pointerdown',ev=>{ini(ev);if(p)pg.setPointerCapture(ev.pointerId)});pg.addEventListener('pointermove',mov);pg.addEventListener('pointerup',fim);pg.addEventListener('pointercancel',fim);
  // puxar o próprio conteúdo quando ele já está no começo
  let y0=0,vai=false;co.addEventListener('touchstart',ev=>{y0=ev.touches[0].clientY;vai=co.scrollTop<=0&&!ev.target.closest('input,select,textarea')},{passive:true});
  co.addEventListener('touchmove',ev=>{const d=ev.touches[0].clientY-y0;if(vai&&d>0&&co.scrollTop<=0){if(!p)p={y:y0,t:performance.now(),d:0};mov({clientY:ev.touches[0].clientY});ev.preventDefault()}else if(!p)vai=vai&&d>=0},{passive:false});co.addEventListener('touchend',fim);co.addEventListener('touchcancel',fim)}
function fecha(){const o=sobre.pop();if(!o)return false;const f=o.f,at=getComputedStyle(f).transform;mata(o);o.veu?.classList.remove('on');f.style.pointerEvents='none';const fimF=()=>{f.remove();o.veu?.remove()};try{f.volta?.isConnected&&f.volta.focus({preventScroll:true})}catch(_){}if(calmo())fimF();else{const a=f.animate([{transform:at==='none'?'translateY(0)':at},{transform:'translateY(102%)'}],{duration:260,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});a.onfinish=fimF}sobre[sobre.length-1]?.f.segue?.();bomba();return true}
const fechaTudo=seco=>{if(!seco)while(sobre.length)fecha();else{sobre.splice(0).forEach(o=>{mata(o);o.f.remove();o.veu?.remove()});bomba()}};
function cheia(rota,k){fechaTudo(true);const[t,...a]=rota.split(':'),g=REG.r[t],ctx={rota,args:a,refaz(){}};let el;
  try{if(t==='resumo')el=abreResumo(a[0],()=>fecha(),k);else if(t==='pista')el=abrePista(a[0],()=>fecha());else{const c=t==='podio'&&(S.tp||[]).find(q=>q.id===a[0]),D0=S.D;let r; // o pódio 3D procura a bateria em S.D.R: enquanto ela está escondida dos cálculos, entra ali só um marcador (o resultado vem de N.paraPodio)
      if(c)S.D={...D0,R:[...D0.R,{id:c.id,title:c.title,date:c.date,xs:[],f:null}]};try{r=g.monta(ctx)}finally{S.D=D0}if(r instanceof Element)el=r;else{el=document.createElement('div');el.innerHTML=r}}}catch(er){console.error(er);return aviso('Não consegui abrir isso agora.',1)}
  if(el.classList.contains('sto'))el.querySelector('.cb .ib')?.insertAdjacentHTML('beforebegin',botaoAjuda(rota)); // cartões (resumo e retrospectiva): o "?" ao lado do X; a ajuda pausa os cartões
  el.classList.add('cheia');(t==='pista'?fora:S.raiz).append(el);sobre.push({f:el,tipo:t});if(!calmo())el.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:360,easing:SOLTA});observa(el);if(g?.liga)try{el.limpa=g.liga(el,ctx)}catch(er){console.error(er)}vigia();return el}

// gaveta: o índice de tudo, em grade, com busca. Sobe da barra (que continua à vista). `arr` = já vem presa ao dedo.
function gaveta(arr){if(sobre.some(o=>o.tipo==='gaveta'))return void fechaTudo();fechaTudo(true);const f=document.createElement('div');f.className='gav';f.setAttribute('role','dialog');f.setAttribute('aria-label','Todas as funções do app');f.tabIndex=-1;f.innerHTML=gavetaHTML();f.volta=document.activeElement;S.raiz.append(f);
  const bg=()=>nav.querySelector('.gvb');sobre.push({f,tipo:'gaveta'});S.raiz.classList.add('gvon');bg()?.setAttribute('aria-expanded','true');f.mata=()=>{S.raiz.classList.remove('gvon');bg()?.setAttribute('aria-expanded','false')};
  ligaGaveta(f,r=>destino(r));if(!arr)desliza(f,'translateY(102%)','none',360);f.style.transform='none';f.classList.add('vi');arrasta(f);vigia();if(!arr)try{f.focus({preventScroll:true})}catch(_){}return f}
// puxar a barra para cima abre a gaveta (arranjo 2): ela acompanha o dedo
function puxa(){let g=null;nav.addEventListener('pointerdown',ev=>{if(M.n!==2||sobre.length||!S.vivo)return;g={y:ev.clientY,x:ev.clientX,id:ev.pointerId,on:false,t:performance.now(),d:0}});
  nav.addEventListener('pointermove',ev=>{if(!g||ev.pointerId!==g.id)return;const d=g.y-ev.clientY;if(!g.on){if(Math.abs(ev.clientX-g.x)>20&&d<12){g=null;return}if(d<14)return;g.on=true;g.f=gaveta(true);g.h=g.f.offsetHeight;try{nav.setPointerCapture(g.id)}catch(_){}}g.d=Math.max(0,Math.min(g.h,d));g.f.style.transform=`translateY(${g.h-g.d}px)`});
  const fim=ev=>{if(!g)return;const q=g;g=null;if(!q.on)return;engole=performance.now();if(ev.type==='pointerup'&&(q.d>90||q.d/(performance.now()-q.t)>.45)){desliza(q.f,`translateY(${q.h-q.d}px)`,'none',240);q.f.style.transform='none'}else fecha()};
  nav.addEventListener('pointerup',fim);nav.addEventListener('pointercancel',fim)}
const tipo=t=>{const g=REG.r[t];return t==='resumo'||t==='pista'||g?.tipo==='cheia'?'cheia':g?.tipo==='folha'||(!g&&!T[t]&&F[t])?'folha':'tela'};
// endereços antigos ou com regra própria, traduzidos num lugar só
function norma(rota){if(/^comparar(:|$)/.test(rota))rota='rival'+rota.slice(8); // a comparação agora é a tela de Rivalidades
  if(/^num(ero|ok|dar)(:|$)/.test(rota))rota=S.eu?'piloto:'+S.eu:'piloto'; // número fixo do piloto: saiu do app
  if(rota==='historia')rota='hall';if(rota==='painel')rota='inicio';if(rota==='a-pista')rota='kartodromo';
  if(/^conquistas:/.test(rota)){const a=rota.split(':');if(a.length>2){poeCqf(a[2]);rota='conquistas:'+a[1]}} // conquistas:<piloto>:<filtro> abre já no filtro (minhas, faltam, secretas, novas); depois o filtro é de quem mexe
  if(/^podio(:|$)/.test(rota)){const tp=S.tp||[],a1=rota.split(':')[1];if(tp[0]&&(!a1||(a1!==tp[0].id&&tp.some(c=>c.id===a1))))rota='podio:'+tp[0].id} // há bateria por revelar: o pódio abre nela, e na ordem da corrida
  return rota}
function vai(rota,seco){const f=/^conquistas:[^:]*:/.test(rota);rota=norma(rota);const t=rota.split(':')[0],k=tipo(t);if(t==='rival'&&!REG.r.rival)return;if(t==='mais'||t==='gaveta')return gaveta();
  const o=rota===t?M.onde(t):null;if(o)return vaiAba(o,seco);
  if(k==='cheia')return cheia(rota);if(k==='folha')return folha(rota);if(topo().rota===rota){fechaTudo(f);return f?refazUma(topo()):undefined}empilha(rota,seco)}

// ───── ações
const liga=b=>b.parentNode.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));
const pausaT=()=>sobre[sobre.length-1]?.f.pausa?.();
const A={
// aba de dentro: troca a tela no lugar (o voltar continua caindo de onde a pessoa veio); a de tela cheia abre por cima
aba:(v,b)=>{v=norma(v);const t=v.split(':')[0];if(tipo(t)!=='tela')return vai(v);if(topo().rota===v)return topo().querySelector('.rol')?.scrollTo({top:0,behavior:calmo()?'auto':'smooth'});
  const L=[...b.parentNode.children];fechaTudo(true);troca(v,L.indexOf(b)>L.findIndex(x=>x.hasAttribute('aria-current'))?1:-1)},
ajuda:v=>{pausaT();try{REG.abreAjuda?.(v)}catch(er){console.error(er)}},
// seletor de proposta recolhido (base.js, proposta): abre e fecha no lugar; escolher grava e refaz a tela
prp:(v,b)=>{const ab=abreProposta(v),c=b.closest('.prp');c.classList.toggle('ab',ab);b.setAttribute('aria-expanded',ab);c.querySelector('.prv').hidden=!ab},
prpv:(v,b)=>{setOpcao(b.dataset.k,v);const el=b.closest('.corte');if(el)refazUma(el);else recria()},
volta,fecha,fechasto:fecha,
folha:v=>folha(v),
gaveta:()=>gaveta(),
menu:v=>{window.LAYOUTS.b.menu(+v);fechaTudo();aviso(`Menu trocado: ${M.nome}.`)}, // provisório (proposta de menu)
verdireto:v=>{try{S.N.marcarVisto('podio:'+v)}catch(er){console.error(er)}carrega();recria()},
pista:v=>cheia('pista'+(v?':'+v:'')),
temp:v=>{S.auto=false;carrega(v);poeBat(null);fechaTudo();refaz(aba)},
soueu:async v=>{fechaTudo();S.euF='';let r;try{r=await S.N.setEu(v)}catch(_){}carrega();P(aba).some(x=>cabeca(x)==='voce')?recria():refaz('inicio');aviso(r&&!r.ligado&&r.motivo?`Você é ${v} neste aparelho. ${r.motivo}`:'Pronto, você é '+v)},
papel:v=>{try{S.N?.verComo(v||null)}catch(_){}carrega();fechaTudo();refaz(aba);aviso(S.org?'Você voltou a organizar.':'Vendo como piloto. Para voltar a organizar, abra "Você".')},
dono:v=>{fechaTudo();troca('conquistas:'+v)},
crit:v=>{if(sobre.length)fecha();const el=topo();if(v===crit||cabeca(el)!=='ranking')return;const ol=el.querySelector('.rk'),an={};[...ol.children].forEach(l=>an[l.dataset.p]=l.getBoundingClientRect().top);poeCrit(v);el.querySelector('.esb b').textContent=CRIT[v][0];el.querySelector('#rkl').textContent=legenda();ol.innerHTML=ordem().map(linhaRk).join('');
  if(!calmo())[...ol.children].forEach((l,i)=>{const d=an[l.dataset.p]-l.getBoundingClientRect().top;if(d){l.style.zIndex=d>0?2:1;l.style.position='relative';l.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:430,delay:Math.min(i,12)*14,easing:SOLTA,fill:'backwards'})}l.querySelector('.v').animate([{transform:'translateX(24px)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:120+Math.min(i,12)*20,fill:'backwards',easing:SOLTA})})},
batini:v=>{poeBat(v);const s=palco.querySelector('#ult');s.innerHTML=ultima();observa(s)},
graf:(v,b)=>{poeG(v);liga(b);const g=b.closest('section').querySelector('.gx');g.innerHTML=grafico(piloto(b.dataset.p));ligaGraf(g);if(!calmo())g.animate([{transform:'translateX(40px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:SOLTA})},
cqf:v=>{if(sobre.length)fecha();const r=topo().querySelector('.rol[data-dono]');if(!r)return;poeCqf(v);r.querySelector('.esb b').textContent=rotCqf(r.dataset.dono);const w=r.querySelector('.parede');w.innerHTML=paredeDe(piloto(r.dataset.dono));if(!calmo())w.querySelectorAll('.gm button').forEach((m,i)=>i<12&&m.animate([{transform:'translateY(26px) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:300,delay:i*26,fill:'backwards',easing:SOLTA}))},
// abre ou recolhe um grupo grande de medalhas, no lugar: ao abrir, só as que chegam se mexem; ao recolher, a tela volta para o começo do grupo
cqv:(v,b)=>{const ab=abreCq(v),r=b.closest('.rol'),w=r.querySelector('.parede');w.innerHTML=paredeDe(piloto(r.dataset.dono));const g=w.querySelector(`.cqg[data-k="${v}"]`);if(!g)return;
  if(!ab){const y=g.getBoundingClientRect().top-r.getBoundingClientRect().top;if(y<60)r.scrollTo({top:Math.max(0,r.scrollTop+y-64),behavior:'auto'})}else if(!calmo())[...g.querySelectorAll('.gm button')].slice(6).forEach((m,i)=>i<12&&m.animate([{transform:'translateY(22px) scale(.84)',opacity:0},{transform:'none',opacity:1}],{duration:280,delay:i*22,fill:'backwards',easing:SOLTA}));
  try{g.querySelector('.fio')?.focus({preventScroll:true})}catch(_){}},
rola:(v,b)=>rolaPara(b.closest('.rol').querySelector('.'+v)),
// folha das medalhas da bateria: mostra o resto, no lugar
gmais:(_,b)=>{const g=b.previousElementSibling,L=[...g.querySelectorAll('button[hidden]')];L.forEach(x=>{x.hidden=false});b.remove();if(!calmo())L.forEach((m,i)=>i<12&&m.animate([{transform:'translateY(22px) scale(.84)',opacity:0},{transform:'none',opacity:1}],{duration:280,delay:i*22,fill:'backwards',easing:SOLTA}));try{L[0]?.focus({preventScroll:true})}catch(_){}},
liga:(_,b)=>liga(b),
presenca:async(v,b)=>{const N=S.N;if(!N)return;b.closest('.seg')?.classList.add('esp');try{await N.presenca(v==='1',pxid());carrega();recria();aviso(v==='1'?'Presença confirmada. Te vejo no grid.':'Anotado: você não vai nesta.')}catch(er){b.closest('.seg')?.classList.remove('esp');aviso(er.message||'Não deu para salvar agora.',1)}},
salvaimg:async(_,b)=>{const w=b.closest('.folha').querySelector('.cardw'),x=w?.blob;if(!x)return;try{const ok=await S.N.baixar(w.dataset.nome||'kart.jpg',x);if(ok)aviso('Imagem salva. Agora é só mandar no grupo.')}catch(er){aviso('Não deu para salvar. Toque e segure a imagem.',1)}}};
function toque(ev){if(performance.now()-engole<350)return;const b=ev.target.closest('[data-a],[data-ir],[data-aba],[data-troca],[data-g]');if(!b||!fora.contains(b)||b.disabled)return;S.mao=true;const d=b.dataset;if(d.a){const f=A[d.a]||REG.a[d.a];return f?.(d.v,b,ev)}if(d.g)return destino(d.g);if(d.aba)return vai(d.aba);if(d.troca){if(topo().rota===d.troca)return;const k=[...b.parentNode.children].indexOf(b);return troca(d.troca,k||b.dataset.d?1:-1)}vai(d.ir)}

const tecla=ev=>{if(ev.key==='Escape'&&sobre.length){ev.preventDefault();fecha()}else if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches?.('tr[data-ir]')){ev.preventDefault();ev.target.click()}};
// ───── gesto de voltar: puxar da borda esquerda, a tela de baixo aparece pelo corte
function borda(){let g=null;palco.addEventListener('pointerdown',ev=>{const x=ev.clientX-palco.getBoundingClientRect().left;if(x>26||P(aba).length<2||sobre.length||calmo())return;g={x:ev.clientX,y:ev.clientY,on:false,id:ev.pointerId,t:performance.now()}});
  palco.addEventListener('pointermove',ev=>{if(!g||ev.pointerId!==g.id)return;const d=ev.clientX-g.x;if(!g.on){if(Math.abs(ev.clientY-g.y)>14&&d<14){g=null;return}if(d<10)return;g.on=true;try{palco.setPointerCapture(g.id)}catch(_){}const v=topo(),n=P(aba)[P(aba).length-2];n.classList.remove('fora');g.an=varre(n,v,1,'volta',1000);g.an.forEach(a=>{a.effect.updateTiming({easing:'linear'});a.pause()});g.v=v}
    const W=palco.clientWidth;g.k=Math.max(0,Math.min(1,d/(W*1.42)));g.an.forEach(a=>a.currentTime=g.k*1000)});
  const fim=ev=>{if(!g)return;const q=g;g=null;if(!q.on)return;const d=ev.clientX-q.x,ok=ev.type==='pointerup'&&(d>palco.clientWidth*.32||d/(performance.now()-q.t)>.5);if(ok){P(aba).pop();q.an.forEach(a=>{a.playbackRate=2.6;a.play()});marca()}else{ocupado=null;const v=q.v,n=P(aba)[P(aba).length-2];q.an.forEach(a=>{a.onfinish=null;a.playbackRate=-3;a.play()});const lim=()=>{if(ocupado!==lim)return;ocupado=null;q.an.forEach(a=>a.cancel());v.classList.remove('mexe');palco.querySelectorAll('.fx').forEach(x=>x.remove());n.classList.add('fora')};ocupado=lim;q.an[0].onfinish=lim}};
  palco.addEventListener('pointerup',fim);palco.addEventListener('pointercancel',fim)}

Object.assign(nave,{menu:n=>window.LAYOUTS.b.menu(n),rota:()=>topo()?.rota||'',ir:r=>vai(r),troca:(r,seco)=>troca(r,1,seco),volta,fecha,refaz:()=>{carrega();recria()},pista:id=>A.pista(id),card:(x,nome)=>abreImagem(folha,x,nome),folha,
  temp:(t,rota)=>{carrega(t);S.auto=S.temp===S.N.temporada;poeBat(null);fechaTudo(true);refaz(aba);if(rota)tipo(rota.split(':')[0])==='tela'&&!M.onde(rota)?noLugar(rota,true):vai(rota,true)}});
// os dados mudaram no núcleo (outra pessoa lançou, voto, presença, papel…)
const muda=()=>{clearTimeout(S.mt);S.mt=setTimeout(()=>{if(!S.vivo)return;const t=S.temp,v=S.D&&!S.D.R.length;carrega(S.auto?S.N.temporada:undefined);if(S.temp!==t||(v&&S.D.R.length&&!sobre.length))refaz(aba);else recria();bomba()},40)}; // com algo aberto por cima (o pódio revelando a primeira bateria da temporada), refaz no lugar, sem fechar
const FOTOS=['inicio','ranking','ranking:elo','etapas','etapa:s81','etapa:s61','resumo:s81','resumo:s81:1','resumo:s81:2','resumo:s81:3','resumo:s81:4','ganhas:s81','piloto:Juca','piloto:Mauro','mais','conquistas','conquistas::minhas','conquistas::faltam','conquistas::secretas','conquistas::novas','conquistas:Juca:secretas','conquista:vitoria','conquista:malandro','conquista:panelinha:Mauro','conquista:gatopreto:Mauro','conquista:gatopreto:Juca','ganhas:s70','etapa:s70','resumo:s70:3','anon:conquistas','teste:conquistas','vazio:conquistas','elos','carreira','numeros','regras','creditos','eusou','temporada','card:s81','pista','pista:s81','menus','voce','org:voce','a-campeonato','kartodromo','a-pilotos','a-clube','anon:a-pilotos','org:a-clube','vazio:a-campeonato','vazio:a-pilotos','teste:a-campeonato','teste:a-pilotos','vazio:a-clube','ordem','filtro','org:org','piloto','teste','teste:ranking','teste:etapa:teste-1','teste:piloto:Mauro','teste:numeros','vazio','vazio:ranking','vazio:etapas','vazio:mais','teste:resumo:teste-1','teste:resumo:teste-2','teste:card:teste-1','anon:inicio','org:mais','org:etapas','org:lancar','org:editar:teste-1','org:proxima','org:anuncios','org:corridas','org:pilotos','org:pilotoed:Mauro','org:ajustar','org:teste:etapa:teste-1','org:eleito:teste-1'];
window.LAYOUTS=window.LAYOUTS||{};
window.LAYOUTS.b={nome:'Transmissão',
get rotas(){return[...new Set([...FOTOS,...Object.values(REG.r).flatMap(o=>o.fotos||[])])]},
async monta(raiz){const N=window.NUCLEO;Object.assign(S,{fora:raiz,KIT:window.KIT,K:window.K,N,vivo:true,mao:false,auto:true});fora=raiz;
  raiz.innerHTML=`<div class="col"><div class="palco"></div><div class="tira" aria-label="Abas desta tela"></div><nav class="nav" aria-label="Principal"></nav><div class="vinh"><b class="T">Kart<br>2027</b><span>Várzea Grande</span><i></i></div></div><aside class="lado"></aside>`;
  S.raiz=raiz.firstElementChild;palco=raiz.querySelector('.palco');nav=raiz.querySelector('.nav');tira=raiz.querySelector('.tira');const vi=raiz.querySelector('.vinh');sobre=[];ocupado=null;guarda=false;aba=null;pilhas={};M=MENUS[menuN()];poeBarra();puxa();
  // enquanto a vinheta está na tela: espera o núcleo (até 3 s) e carrega as telas novas (novas.js; se faltar ou quebrar, o app abre sem elas)
  const tt=performance.now(),td=setTimeout(()=>vi.classList.add('esp'),500),ate=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
  nv??=Promise.all(['novas.js','nv_piloto.js','nv_cena.js','nv_guia.js'].map(f=>new Promise(r=>{const s=document.createElement('script');s.src=f;s.onload=s.onerror=r;document.head.append(s)}))).then(()=>{nvOk=true});
  await Promise.all([ate(nv,2500),ate(Promise.resolve(N.pronto).catch(()=>0),3000),new Promise(r=>setTimeout(r,30))]);clearTimeout(td);if(!raiz.isConnected)return;
  carrega(N.temporada);poeBarra();vaiAba('inicio',true);poeLado();S.pronto=true;if(!nvOk)nv.then(()=>{if(S.vivo&&fora===raiz){carrega();recria()}}); // pacote de telas que chegou atrasado entra no menu assim que carregar
  this.tempos={abre:Math.round(performance.now()),espera:Math.round(performance.now()-tt)};raiz.addEventListener('click',toque);raiz.addEventListener('submit',ev=>ev.preventDefault());window.addEventListener('keydown',tecla);
  // a caixa do app nunca rola (foco em campo e scrollIntoView empurravam tudo para cima)
  const trava=ev=>{const t=ev.target;if(t===S.raiz||t===fora||t===palco||t.classList?.contains('corte')||t.classList?.contains('dentro')){if(t.scrollTop)t.scrollTop=0;if(t.scrollLeft)t.scrollLeft=0}};raiz.addEventListener('scroll',trava,true);S.tv=trava;
  document.fonts?.ready?.then(()=>S.vivo&&fora===raiz&&pilhas[aba]?.length&&marca()); // a letra dos títulos chegou: refaz a conta do quadro de abas
  window.addEventListener('popstate',pop);borda();cancela=N?.aoMudar?.(muda);
  const sai=()=>{if(!vi.isConnected||vi.foi)return;vi.foi=1;const fim=()=>{vi.remove();bomba()};if(calmo())return fim();vi.animate([{transform:'none'},{transform:'translateX(-135%) skewX(-12deg)'}],{duration:420,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'}).onfinish=fim};vi.onpointerdown=sai;S.t=setTimeout(sai,Math.max(60,420-(performance.now()-tt)));
  S.ro=new ResizeObserver(()=>{const w=S.raiz.clientWidth+fora.clientWidth*7;if(S.w&&w!==S.w&&S.vivo){clearTimeout(S.rt);S.rt=setTimeout(()=>S.vivo&&gira(),160)}S.w=w});S.ro.observe(raiz);
  if(N.estado().carregando)S.lt=setTimeout(()=>{if(S.vivo&&N.estado().carregando){S.lento=true;recria()}},12000)},
// para as fotos: 'org:rota' abre como organizador; as outras, como piloto. 'teste' e 'vazio' trocam de temporada.
ir(rota){ocupado?.();S.fora.querySelector('.vinh')?.remove();fechaTudo(true);const N=S.N;let org=0,anon=0,tp='',m;
  while((m=/^(org|anon|teste|vazio):(.+)$/.exec(rota))){m[1]==='org'?org=1:m[1]==='anon'?anon=1:tp=m[1];rota=m[2]}if(rota==='teste'||rota==='vazio'){tp=rota;rota='inicio'}
  const euF=anon||N.eu()?'':'Mauro',mu=S.euF!==euF,alvo=tp==='teste'?'teste':tp?(N.temporadas().find(q=>q.vazia)||{}).id||'2027':N.temporada;S.euF=euF;this.papel(org?'organizador':'piloto',1);S.auto=!tp;
  if(mu||S.temp!==alvo){carrega(alvo);refaz('inicio')}
  const[t,...a]=rota.split(':');
  if(t==='ranking')poeCrit(a[0]||'pontos');
  if(t==='resumo')return void cheia('resumo:'+a[0],+a[1]||0);
  rota=norma(rota);const o=!a.length||t==='ranking'?M.onde(rota.split(':')[0]):null;if(o){const v=aba&&aba!==o?topo():null;P(o).forEach(some);pilhas[o]=[raizDe(o)];aba=o;mostra(topo(),v,1,'seco');return}if(tipo(rota.split(':')[0])==='tela'&&t!=='mais'&&t!=='gaveta')return topo().rota===rota?refazUma(topo()):noLugar(rota,true);
  if(t==='mais'||t==='gaveta'){if(!sobre.length)gaveta();return}vai(rota,true)},
// roda já o que foi agendado com aoAbrir (para os testes automáticos, onde a fila nunca anda sozinha)
abre(){abF=true;bomba()},
// PROVISÓRIO (proposta): APP.menu() diz o arranjo em uso; APP.menu(n) troca (1 ou 2)
menu(n){n=+n;if(!MENUS[n])return M.n;setOpcao('menu7',n);if(n!==M.n){M=MENUS[n];fechaTudo(true);nav.h=tira.h='';refaz('inicio')}else poeBarra();return n},
papel(p,quieto){const era=S.org;if((p==='organizador')===era)return;try{S.N.verComo(p)}catch(_){}carrega();if(quieto)recria();else refaz(aba)},
desmonta(){S.vivo=false;S.pronto=false;clearTimeout(abT);clearTimeout(S.t);clearTimeout(S.rt);clearTimeout(S.mt);clearTimeout(S.lt);window.removeEventListener('keydown',tecla);S.ro?.disconnect();cancela?.();fechaTudo(true);Object.values(pilhas).flat().forEach(some);window.removeEventListener('popstate',pop);fora?.removeEventListener('click',toque);fora?.removeEventListener('scroll',S.tv,true);fora?.replaceChildren()}};
