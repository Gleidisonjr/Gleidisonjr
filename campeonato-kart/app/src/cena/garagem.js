// Garagem do piloto: o piloto e o kart dele em 3D, com o kit do elo (kart, macacão, capacete e luvas) e a placa do kart mais usado.
// - no perfil (encaixe 'piloto:garagem'): vitrine que abre como imagem leve (garagem2d.js) e vira 3D sozinha quando está à vista e a página parou de rolar
//   (ou ao tocar); arrastar de lado gira, arrastar para cima e para baixo continua sendo a rolagem da página; um toque abre a tela cheia;
// - rota 'garagem' / 'garagem:Nome' (tela cheia): girar, aproximar, foco em tudo, piloto, kart ou capacete, ficha curta, trocar de piloto, salvar imagem.
//   Para fotos de teste: 'garagem:Nome:<tudo|piloto|kart|capacete>' abre parado naquele foco.
// Sem WebGL (ou com o contexto perdido) as duas ficam na imagem 2D, que mostra a mesma coisa.
import{registra,acao,encaixa,nave,S,e,ic,temIc,selo,calmo,aviso,capa,cores,tm,opcao,setOpcao,proposta,abreProposta,botaoAjuda}from'../base.js';
import{garagemDe}from'./dados.js';
import{SKINS,skinDono,skinDe}from'./dono.js';
import{carrega3,palco,livre,limpo,folga,aquece,temGL}from'./tres.js';
import{cenaGaragem,TEMAS_G}from'./garagem3d.js';
import{prepara,como,piloto as malhaPiloto,kart as malhaKart}from'./malha.js';
import{g2,fotoG2}from'./garagem2d.js';

const temaDe=()=>{let v='box';try{v=opcao('garagem','box')}catch(_){}return TEMAS_G.some(t=>t[0]===v)?v:'box'};
const FOCOS=[['tudo','Tudo'],['piloto','Piloto'],['kart','Kart'],['capacete','Capacete']];
const cabe=(nome,larg,max,min=22)=>`font-size:clamp(${min}px,calc(${larg} / ${(Math.max(4,nome.length)*.46).toFixed(2)}),${max}px)`;
const para3=G=>({nome:G.nome,kart:G.kart?G.kart.kart:null,elo:G.elo,dono:skinDe(G.nome)});

// sobe a cena 3D num canvas, em passos curtos: carrega o three e as malhas, decodifica fora da linha principal, manda as texturas uma por quadro e compila antes do primeiro desenho.
// vivo() = a tela ainda quer a cena? Devolve {P, cena, cv} ou null (desistiu). Lança erro se não houver WebGL.
async function sobe(cv,G,o,vivo){if(!temGL())throw new Error('sem WebGL');const T3=await carrega3(true);if(!vivo())return null;await prepara();if(!vivo())return null;await folga();malhaPiloto();await folga();if(!vivo())return null;malhaKart(.24);await folga();if(!vivo())return null;
  try{await document.fonts.load('italic 900 80px b-ec')}catch(_){}if(!vivo())return null;
  cv=limpo(cv);const P=palco(T3,cv,{perdeu:o.perdeu});let cena;try{cena=cenaGaragem(P,para3(G),o)}catch(er){P.mata();throw er}
  if(!await aquece(P,cena.cena,cena.camera,cena.texturas,vivo)){if(P.vivo)P.mata();return null}
  P.malha=como;return{P,cena,cv}}

// ───────────────────────── vitrine no perfil
const vitrine=G=>`<section class="ce-gv t-${temaDe()}" data-nome="${e(G.nome)}" style="--ca:${G.cor[0]};--cb:${G.cor[1]}">
  <button class="ce-gvp" data-ir="garagem:${e(G.nome)}" aria-label="Abrir a garagem de ${e(G.nome)}: piloto e kart em 3D">${g2(G)}<canvas class="ce-gcv" aria-hidden="true"></canvas>
    <span class="ce-gvk"><b class="T">Garagem</b>${G.exemplo&&!S.ex?'<i class="ex">exemplo</i>':''}</span><span class="ce-gvd" aria-hidden="true">${ic('troca')}Arraste para girar</span><span class="ce-gva" aria-hidden="true">${ic('fora')}Abrir</span></button></section>`;

const vivas=new Set(),TOPO=.05,BAIXO=.13,ETIQ=.135; // frações do alto e de baixo da vitrine que a cena deixa livres (folga em cima; etiquetas embaixo) e até onde desce a etiqueta "Garagem" (o nome do elo na parede começa abaixo dela). gera2d.py usa as mesmas
function ligaVitrine(box){if(box.dataset.l)return;box.dataset.l=1;const nome=box.dataset.nome,pal=box.querySelector('.ce-gvp'),rol=box.closest('.rol'),corte=box.closest('.corte');
  let cv=box.querySelector('.ce-gcv'),P=null,cena=null,morto=false,vis=false,abrindo=false,falhou=false,tAbre=0,tFecha=0,vg=0,rolou=0,tRola=0,g=null,arrastou=0;
  const st={t0:Math.round(performance.now()),nome,caixa:box,get modo(){return cena?'3d':'2d'},get palco(){return P},get cena(){return cena},vitrine:true};vivas.add(st);
  const fecha=()=>{try{P?.mata()}catch(_){}P=null;cena=null;box.classList.remove('d3')};
  const perdeu=m=>{P=null;cena=null;box.classList.remove('d3');if(m==='cedido'){clearInterval(vg);vg=setInterval(()=>{if(morto||cena)return clearInterval(vg);if(vis&&livre()){clearInterval(vg);marca(200)}},1300)}else{falhou=true;st.erro3d='contexto'}};
  async function abre(){if(morto||cena||abrindo||falhou||!vis)return;if(!livre()){perdeu('cedido');return}const G=garagemDe(nome);if(!G)return;abrindo=true;
    try{const r=await sobe(cv,G,{tema:temaDe(),vitrine:true,calmo:calmo(),perdeu},()=>!morto&&vis);if(r){P=r.P;cena=r.cena;cv=r.cv;cena.area(TOPO,BAIXO,true,ETIQ);cena.comeca();P.um();box.classList.add('d3');st.t3=Math.round(performance.now())}}
    catch(er){st.erro3d=String(er&&er.message||er);falhou=true;fecha()}abrindo=false;if(cena&&(morto||!vis))fecha()}
  // só sobe com a vitrine à vista e a página parada (rolando, espera): assim a rolagem nunca engasga por causa do 3D
  const marca=ms=>{clearTimeout(tAbre);tAbre=setTimeout(()=>{if(morto||!vis||cena)return;if(performance.now()-rolou<380)return marca(260);abre()},ms)};
  const olha=v=>{v=v&&!document.hidden&&box.isConnected&&!(corte&&corte.classList.contains('fora'));if(!box.isConnected){st.mata();return}if(v===vis)return;vis=v;clearTimeout(tFecha);if(v)marca(520);else{clearTimeout(tAbre);tFecha=setTimeout(()=>{if(!vis)fecha()},900)}};
  let naTela=false;const io=typeof IntersectionObserver==='function'?new IntersectionObserver(l=>{naTela=l[l.length-1].intersectionRatio>=.4;olha(naTela)},{threshold:[0,.4,.8]}):null;io?io.observe(box):(naTela=true,olha(true));
  const mo=corte&&typeof MutationObserver==='function'?new MutationObserver(()=>olha(naTela)):null;mo?.observe(corte,{attributes:true,attributeFilter:['class']});
  const esc=()=>olha(naTela);document.addEventListener('visibilitychange',esc);
  // enquanto a página rola, a cena não desenha
  const rola=()=>{rolou=performance.now();if(P){P.pausa(true);clearTimeout(tRola);tRola=setTimeout(()=>{if(P&&!morto)P.pausa(false)},240)}};rol?.addEventListener('scroll',rola,{passive:true});
  // gesto: de lado gira (a rolagem para cima e para baixo é do navegador: touch-action pan-y); toque sem arrasto é o clique do botão (abre a tela cheia)
  pal.addEventListener('pointerdown',ev=>{if(ev.button>0)return;g={x:ev.clientX,y:ev.clientY,ux:ev.clientX,ut:performance.now(),v:0,arr:false,mex:0,id:ev.pointerId}});
  pal.addEventListener('pointermove',ev=>{if(!g||ev.pointerId!==g.id)return;g.mex=Math.max(g.mex,Math.hypot(ev.clientX-g.x,ev.clientY-g.y));if(!cena)return;const dx=ev.clientX-g.ux,t=performance.now();if(!g.arr){if(Math.abs(ev.clientX-g.x)<8||Math.abs(ev.clientX-g.x)<Math.abs(ev.clientY-g.y))return;g.arr=true;box.classList.add('us');cena.pega();try{pal.setPointerCapture(g.id)}catch(_){}}
    cena.arrasta(dx);const dt=Math.max(1,t-g.ut);g.v=g.v*.6+(dx/dt*1000)*.4;g.ux=ev.clientX;g.ut=t});
  const solta=()=>{if(!g)return;const q=g;g=null;if(q.arr||q.mex>10)arrastou=performance.now();if(q.arr)cena?.solta(performance.now()-q.ut>120?0:q.v)};pal.addEventListener('pointerup',solta);pal.addEventListener('pointercancel',solta);
  pal.addEventListener('click',ev=>{if(performance.now()-arrastou<350){ev.preventDefault();ev.stopPropagation()}}); // soltar um arrasto (em qualquer direção) não abre a tela cheia; só o toque parado
  st.mata=()=>{if(morto)return;morto=true;clearTimeout(tAbre);clearTimeout(tFecha);clearTimeout(tRola);clearInterval(vg);io?.disconnect();mo?.disconnect();document.removeEventListener('visibilitychange',esc);rol?.removeEventListener('scroll',rola);fecha();vivas.delete(st);if(window.__cena===st)window.__cena=null};
  window.__cena=st;return st}
// a ficha é da casca e é remontada quando os dados mudam: quem acha as vitrines novas (e enterra as que saíram) é esta varredura, pedida a cada vez que o encaixe é montado
let varre=0;
const procura=()=>{clearTimeout(varre);varre=setTimeout(()=>{vivas.forEach(st=>{if(st.vitrine&&!st.caixa.isConnected)st.mata()});(S.raiz||document).querySelectorAll('.ce-gv:not([data-l])').forEach(ligaVitrine)},60)};
encaixa('piloto:garagem',({p})=>{if(!p||!p.name)return'';const G=garagemDe(p.name);if(!G)return'';procura();setTimeout(procura,400);return vitrine(G)});

// ───────────────────────── tela cheia
const ficha=G=>{const f=[];
  f.push(['Elo',G.elo!=null?`<img src="img/h${G.elo}.webp" width="432" height="416" alt="" decoding="async"><b class="T">${e(G.eloNome)}</b>`:'<b class="T">Sem elo</b>',G.elo!=null?'':'Entra depois da primeira bateria']);
  f.push(['Carreira',`<b class="T">${e(G.carreiraNome||'Sem degrau')}</b>`,'']);
  f.push(['Kart mais usado',G.kart?`<b class="T">Kart ${e(G.kart.kart)}</b>`:'<b class="T">Nenhum</b>',G.kart?[G.kart.modelo,G.kart.vezes===1?'1 vez':G.kart.vezes+' vezes'].filter(Boolean).map(e).join(' · '):'']);
  f.push(['Melhor volta',`<b class="T n">${G.melhorVolta?tm(G.melhorVolta):'Sem tempo'}</b>`,'']);
  return f.map(([k,v,s])=>`<div><dt>${k}</dt><dd>${v}${s?`<small>${s}</small>`:''}</dd></div>`).join('')};
// cabeçalho: "Garagem" e o selo de exemplo na linha de cima; o nome fica com a linha de baixo inteira, até o X, e a letra encolhe para caber
const EXS='<i class="ex" title="Temporada de exemplo: dados simulados">exemplo</i>';
const cabeca=G=>`<span class="ce-gk"><span>Garagem</span>${G.exemplo?EXS:''}</span><b class="T N" style="font-size:clamp(19px,calc((100cqw - 78px) / ${(Math.max(4,G.nome.length)*.46).toFixed(2)}),44px)"><span>${e(G.nome)}</span></b>`;
const escolheTema=()=>proposta('garagem',TEMAS_G,{nome:'Cenário',atual:temaDe(),acao:'ce-gtema'});
// skin exclusiva do dono do app: só o organizador vê o seletor, e só na garagem do próprio dono
const escolheSkin=()=>'';
const escolhas=G=>escolheSkin(G)+escolheTema();
function html(G,foco){const L=S.D.L||[],tema=temaDe();
  return`<div class="ce-gar t-${tema}" data-f="${foco}" role="dialog" aria-label="Garagem de ${e(G.nome)}" style="--ca:${G.cor[0]};--cb:${G.cor[1]}">
  <div class="ce-gpa"><div class="ce-g2w">${g2(G,true)}</div><canvas class="ce-gcv" aria-hidden="true"></canvas></div><i class="ce-gg"></i>
  <header class="ce-gt"><div class="ce-gti">${cabeca(G)}</div>${botaoAjuda('garagem')}<button class="ib ce-x" data-a="fecha" aria-label="Fechar">${ic('x')}</button>
    <div class="ce-op">${escolhas(G)}</div></header>
  <div class="ce-gz"><button data-a="ce-gzoom" data-v="1" aria-label="Aproximar">${ic('mais')}</button><button data-a="ce-gzoom" data-v="-1" aria-label="Afastar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button></div>
  <div class="ce-gb"><div class="ce-gf" role="group" aria-label="O que mostrar">${FOCOS.map(f=>`<button data-a="ce-gfoco" data-v="${f[0]}" aria-pressed="${f[0]===foco}">${f[1]}</button>`).join('')}</div>
    <dl class="ce-gd">${ficha(G)}</dl>
    <div class="bts ce-gbt"><button class="bt a" data-a="ce-gfoto">${ic('baixa')}Salvar imagem</button><button class="bt g" data-ir="piloto:${e(G.nome)}">${ic('eu')}Ficha</button></div>
    ${L.length>1?`<div class="hz ce-gpl" role="group" aria-label="Garagem de outro piloto">${L.map(p=>`<button data-a="ce-gpil" data-v="${e(p.name)}" aria-pressed="${p.name===G.nome}" aria-label="Garagem de ${e(p.name)}" style="${cores(p.name)}">${capa(p.name,44)}<span class="N">${e(p.name)}</span></button>`).join('')}</div>`:''}</div>
  </div>`}
const vazio=(t,s)=>`<div class="ce-gar ce-gvz" role="dialog" aria-label="Garagem"><header class="ce-gt"><div class="ce-gti"><span class="ce-gk"><span>Garagem</span>${selo()}</span></div><button class="ib ce-x" data-a="fecha" aria-label="Fechar">${ic('x')}</button></header><div class="ce-gvm"><b class="T">${t}</b><span>${s}</span></div></div>`;

const cheias=new WeakMap();
function dirige(el,nome,ini){const raiz=el.querySelector('.ce-gar'),pal=raiz.querySelector('.ce-gpa');let G=garagemDe(nome),cv=raiz.querySelector('.ce-gcv'),P=null,cena=null,morto=false,modo='',foco=FOCOS.some(f=>f[0]===ini)?ini:'tudo',subindo=0;const fixo=FOCOS.some(f=>f[0]===ini),calm=calmo()||fixo;
  const st={t0:Math.round(performance.now()),get G(){return G},get modo(){return modo},get cena(){return cena},get palco(){return P},get foco(){return foco}};cheias.set(raiz,st);window.__cena=st;
  const poeModo=m=>{if(morto)return;modo=m;raiz.classList.toggle('d3',m==='3d');raiz.classList.toggle('d2',m==='2d')};
  const cai2d=()=>{try{P?.mata()}catch(_){}P=null;cena=null;st.erro3d=st.erro3d||'contexto';poeModo('2d')};
  // quanto do alto e de baixo a interface cobre: a cena é enquadrada no que sobra
  const faixa=seco=>{const H=raiz.clientHeight||1,t=(raiz.querySelector('.ce-gt')?.offsetHeight||64)+4,b=(raiz.querySelector('.ce-gb')?.offsetHeight||240)+6;raiz.style.setProperty('--gt',t+'px');raiz.style.setProperty('--gb2',b+'px');const z=raiz.querySelector('.ce-gz'),tn=z&&z.offsetHeight?(t+6+z.offsetHeight+4)/H:null;cena?.area(t/H,b/H,seco,tn,z&&z.offsetHeight?z.offsetLeft/(raiz.clientWidth||1):null)}; // tn: os botões de aproximar ficam logo abaixo do cabeçalho; o nome do elo na parede começa abaixo deles
  async function abre3(){const n=++subindo;try{const r=await sobe(cv,G,{tema:temaDe(),calmo:calm,perdeu:()=>{if(!morto&&modo==='3d'){P=null;cena=null;cai2d()}}},()=>!morto&&n===subindo);if(!r)return;P=r.P;cena=r.cena;cv=r.cv;faixa(true);if(foco!=='tudo')cena.foco(foco,true);if(fixo)cena.fixa();cena.comeca();P.um();poeModo('3d');st.t3=Math.round(performance.now())}
    catch(er){st.erro3d=String(er&&er.message||er);try{P?.mata()}catch(_){}P=null;cena=null;if(!morto)poeModo('2d')}}
  faixa(true);abre3();const t2=setTimeout(()=>{if(!modo)poeModo('2d')},2400); // o 3D demorou: fica a imagem e troca quando chegar
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>faixa(true)):null;ro?.observe(raiz);
  // gestos na cena: um dedo gira e inclina, dois dedos aproximam, a roda do mouse também
  const dedos=new Map();let pin=0,ux=0,uy=0,ut=0,vel=0;
  const baixo=ev=>{if(!cena||ev.target.closest('button,a,.ce-gb,.ce-gt'))return;dedos.set(ev.pointerId,[ev.clientX,ev.clientY]);try{raiz.setPointerCapture(ev.pointerId)}catch(_){}if(dedos.size===1){ux=ev.clientX;uy=ev.clientY;ut=performance.now();vel=0;cena.pega();raiz.classList.add('us')}else if(dedos.size===2){const[a,b]=[...dedos.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}};
  const move=ev=>{if(!dedos.has(ev.pointerId)||!cena)return;dedos.set(ev.pointerId,[ev.clientX,ev.clientY]);if(dedos.size===1){const t=performance.now(),dx=ev.clientX-ux,dy=ev.clientY-uy;cena.arrasta(dx,dy);vel=vel*.6+(dx/Math.max(1,t-ut)*1000)*.4;ux=ev.clientX;uy=ev.clientY;ut=t}
    else if(dedos.size===2){const[a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin>0&&d>0)cena.zoom(pin/d);pin=d}};
  const cima=ev=>{if(!dedos.delete(ev.pointerId))return;if(!cena)return;if(dedos.size===0)cena.solta(performance.now()-ut>120?0:vel);else{const a=[...dedos.values()][0];ux=a[0];uy=a[1];ut=performance.now();vel=0;pin=0}};
  raiz.addEventListener('pointerdown',baixo);raiz.addEventListener('pointermove',move);raiz.addEventListener('pointerup',cima);raiz.addEventListener('pointercancel',cima);
  const roda=ev=>{if(!cena||ev.target.closest('.ce-gb'))return;ev.preventDefault();cena.zoom(Math.exp(ev.deltaY*.0012))};raiz.addEventListener('wheel',roda,{passive:false});
  st.foca=f=>{if(!FOCOS.some(q=>q[0]===f))return;foco=f;raiz.dataset.f=f;raiz.querySelectorAll('[data-a=ce-gfoco]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===f));cena?.foco(f,calm)};
  st.zoom=d=>cena?.zoom(d>0?.8:1.25);
  // troca de piloto sem refazer a cena: só a pintura muda
  st.troca=n=>{const g=garagemDe(n);if(!g||g.nome===G.nome)return;G=g;raiz.style.setProperty('--ca',G.cor[0]);raiz.style.setProperty('--cb',G.cor[1]);raiz.setAttribute('aria-label','Garagem de '+G.nome);raiz.querySelector('.ce-gti').innerHTML=cabeca(G);raiz.querySelector('.ce-gd').innerHTML=ficha(G);raiz.querySelector('.ce-g2w').innerHTML=g2(G,true);raiz.querySelector('.ce-op').innerHTML=escolhas(G);
    raiz.querySelector('.ce-gbt [data-ir]').dataset.ir='piloto:'+G.nome;raiz.querySelectorAll('[data-a=ce-gpil]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===G.nome));
    if(cena)try{cena.pinta(para3(G));if(foco!=='tudo')st.foca('tudo')}catch(er){console.error(er);cai2d()}faixa(true)};
  st.tema=v=>{if(!TEMAS_G.some(t=>t[0]===v))return;setOpcao('garagem',v);TEMAS_G.forEach(t=>raiz.classList.toggle('t-'+t[0],t[0]===v));if(raiz.querySelector('.ce-op .prp.ab'))abreProposta('garagem');raiz.querySelector('.ce-op').innerHTML=escolhas(G);
    if(modo==='3d'&&P){const ant=P;P=null;cena=null;try{ant.mata()}catch(_){}abre3()}};
  // troca a skin do dono sem refazer a cena: só a pintura e a coroa mudam
  st.skin=v=>{if(!SKINS.some(s=>s[0]===v)||!skinDe(G.nome))return;setOpcao('skindono',v);if(raiz.querySelector('.ce-op .prp[data-k=skindono].ab'))abreProposta('skindono');raiz.querySelector('.ce-op').innerHTML=escolhas(G);raiz.querySelector('.ce-g2w').innerHTML=g2(G,true);if(cena)try{cena.pinta(para3(G))}catch(er){console.error(er);cai2d()}faixa(true)};
  st.foto=()=>foto(st);
  st.mata=()=>{if(morto)return;morto=true;subindo++;clearTimeout(t2);ro?.disconnect();try{P?.mata()}catch(_){}P=null;cena=null;cheias.delete(raiz);if(window.__cena===st)window.__cena=null};
  return st}

// ───── imagem para salvar (1080 x 1350): a garagem (3D, ou o desenho 2D), o nome em cima e a ficha embaixo
async function foto(st){const G=st.G,W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');try{await Promise.all(['italic 900 80px b-ec','700 40px b-s'].map(f=>document.fonts.load(f)))}catch(_){}
  const I=n=>`italic 900 ${Math.round(n)}px "b-ec","Arial Narrow",sans-serif`,Sx=(n,p=700)=>`${p} ${n}px "b-s",sans-serif`,t=(s,X,Y,f,co='#fff',al='left')=>{x.font=f;x.fillStyle=co;x.textAlign=al;x.fillText(s,X,Y)},cab=(s,n,larg)=>{x.font=I(n);const m=x.measureText(s).width;return m>larg?n*larg/m:n},pol=(co,...p)=>{x.fillStyle=co;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
  let ok3=false;if(st.modo==='3d'&&st.cena){try{x.drawImage(st.cena.foto(W,H,{t:.225,b:.27}),0,0);ok3=true}catch(er){console.error(er)}}
  if(!ok3)await fotoG2(x,W,H,G,temaDe());
  const g1=x.createLinearGradient(0,0,0,330);g1.addColorStop(0,'#000');g1.addColorStop(.6,'rgba(0,0,0,.9)');g1.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g1;x.fillRect(0,0,W,330);
  const g2_=x.createLinearGradient(0,930,0,H);g2_.addColorStop(0,'rgba(0,0,0,0)');g2_.addColorStop(.22,'rgba(0,0,0,.88)');g2_.addColorStop(1,'#000');x.fillStyle=g2_;x.fillRect(0,930,W,H-930);
  x.font=I(112);const wg=x.measureText('GARAGEM').width+44+58;pol('#ffd500',[0,54],[wg,54],[wg-26,160],[0,160]);t('GARAGEM',44,144,I(112),'#000');
  const nm=G.nome.toUpperCase();let nx=48;  t(nm,nx,262,I(cab(nm,104,W-nx-48)));
  // ficha: quatro fatos em duas linhas
  const F=[['ELO',G.elo!=null?G.eloNome:'Sem elo'],['CARREIRA',G.carreiraNome||'Sem degrau'],['KART MAIS USADO',G.kart?'Kart '+G.kart.kart+(G.kart.modelo?' · '+G.kart.modelo:''):'Nenhum'],['MELHOR VOLTA',G.melhorVolta?tm(G.melhorVolta):'Sem tempo']];
  F.forEach(([k,v],i)=>{const X=48+(i%2)*506,Y=1086+(i>>1)*112;x.fillStyle='#ffd500';x.fillRect(X,Y-34,8,86);t(k,X+24,Y-8,Sx(24,800),'#b4bac3');t(v.toUpperCase(),X+24,Y+50,I(cab(v.toUpperCase(),62,450)))});
  t(G.exemplo?'Temporada de exemplo, dados simulados':'Campeonato de kart, Várzea Grande',48,H-26,Sx(26),'#b4bac3');return c}

acao('ce-gfoco',(v,b)=>cheias.get(b.closest('.ce-gar'))?.foca(v));
acao('ce-gzoom',(v,b)=>cheias.get(b.closest('.ce-gar'))?.zoom(+v));
acao('ce-gpil',(v,b)=>cheias.get(b.closest('.ce-gar'))?.troca(v));
acao('ce-gtema',(v,b)=>cheias.get(b.closest('.ce-gar'))?.tema(v));
acao('ce-gskin',(v,b)=>cheias.get(b.closest('.ce-gar'))?.skin(v));
acao('ce-gfoto',async(_,b)=>{const st=cheias.get(b.closest('.ce-gar'));if(!st)return;b.disabled=true;try{const c=await st.foto();nave.card(c,`garagem-${st.G.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'piloto'}.jpg`)}catch(er){console.error(er);aviso('Não consegui montar a imagem agora.',1)}b.disabled=false});

// sem nome: a de quem disse "Eu sou"; ninguém escolhido: a do líder, com a fila de pilotos embaixo para trocar
const dono=a=>{const D=S.D;if(a&&D.P[a])return a;if(a)return garagemDe(a)?a:'';if(S.eu&&D.P[S.eu])return S.eu;return D.L&&D.L[0]?D.L[0].name:''};
registra({rota:'garagem',titulo:'Garagem',tipo:'cheia',
  monta(ctx){const n=dono(ctx.args[0]||''),G=n?garagemDe(n):null;ctx.nome=G?n:'';if(!G)return ctx.args[0]?vazio('Piloto não encontrado','Abra a garagem pela ficha de um piloto.'):vazio('Garagem fechada','Ela abre depois da primeira bateria da temporada.');return html(G,FOCOS.some(f=>f[0]===ctx.args[1])?ctx.args[1]:'tudo')},
  liga(el,ctx){if(!ctx.nome)return;const st=dirige(el,ctx.nome,ctx.args[1]||'');return()=>st.mata()},
  entrada:{area:'pilotos',secao:'pilotos',curto:'Garagem',icone:temIc('carro')?'carro':'cubo',sub:'Seu piloto e seu kart em 3D, com o kit do seu elo',ordem:25,dado:()=>{const G=S.eu&&S.D.P[S.eu]?garagemDe(S.eu):null;return G?(G.eloNome?'Kit '+G.eloNome:'Piloto e kart 3D'):'Piloto e kart 3D'}},
  fotos:['garagem:Juca','garagem:Vagner:piloto','garagem:Mauro:kart','garagem:Juca:capacete','anon:garagem','teste:garagem:Mauro','vazio:garagem']});
