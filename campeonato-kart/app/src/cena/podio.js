// Pódio com revelação ('podio', 'podio:<corridaId>'; para fotos: 'podio:<id>:<lista|p3|p2|p1|dest|fim>' abre parado naquele ponto).
// Roteiro: abertura → do último ao 4º em tarjas → 3º, 2º e 1º subindo ao pódio → destaques → quadro final.
// O palco é 3D (podio3d.js) quando há WebGL; sem ele, ou com o contexto perdido, o mesmo roteiro roda no pódio 2D em CSS.
import{registra,acao,encaixa,nave,S,e,ic,selo,calmo,aviso,capa,cores,pts,tm,tampada,opcao,setOpcao,proposta,abreProposta,botaoAjuda}from'../base.js';
import{podioDe}from'./dados.js';
import{carrega3,palco,limpo}from'./tres.js';
import{cenaPodio}from'./podio3d.js';
import{NOMES}from'./kit.js';
import{KIT,kitDe,kitImg,kitCanvas}from'./garagem2d.js';
import{depoisDoPodio}from'./elo.js';

// ambiente do pódio: duas versões para o dono escolher (provisório; depois da escolha fica uma só)
const TEMAS=[['noite','Noite'],['estudio','Estúdio']],temaDe=()=>{let v='noite';try{v=opcao('podio','noite')}catch(_){}return TEMAS.some(t=>t[0]===v)?v:'noite'};
const eloN=l=>l.elo==null?'':NOMES[l.elo];
const posT=l=>l.pos?l.pos+'º':'NC';
const cr=l=>`--ca:${l.cor[0]};--cb:${l.cor[1]}`; // as cores vêm do mesmo dado que pinta o macacão no 3D (já conferidas em dados.js)
// tamanho de letra que faz o nome caber numa linha (n letras numa largura CSS)
const cabe=(nome,larg,max,min=22)=>`font-size:clamp(${min}px,calc(${larg} / ${(Math.max(4,nome.length)*.46).toFixed(2)}),${max}px)`;

// ───── roteiro: lista de tempos (segundos)
function roteiro(D){const B=[{t:'abre',dur:3}],n=D.resto.length,cada=n?Math.min(1.35,Math.max(.75,9/n)):0;
  D.resto.forEach((l,i)=>B.push({t:'lista',i,dur:cada+(i===n-1?.7:0)}));
  [2,1,0].forEach(k=>{if(D.top[k])B.push({t:'sobe',k,dur:k?4.7:6.6})});
  if(D.destaques.length)B.push({t:'dest',dur:Math.min(6.5,2.4+D.destaques.length*1.5)});
  B.push({t:'fim',dur:0});let s=0;B.forEach(b=>{b.t0=s;s+=b.dur});B.total=s;return B}

// ───── pódio 2D (sem WebGL): mesmos degraus, o piloto com o kit do elo de cada um, mesma ordem de revelação
// recorta só o piloto da imagem do kit (ele fica à esquerda do kart)
const recorte=K=>{const[RX0,RY0,RX1,RY1]=K.pil;return`aspect-ratio:${((RX1-RX0)*K.px[0]/((RY1-RY0)*K.px[1])).toFixed(4)};--iw:${(100/(RX1-RX0)).toFixed(2)}%;--ix:${(-RX0/(RX1-RX0)*100).toFixed(2)}%;--iy:${(-RY0/(RY1-RY0)*100).toFixed(2)}%`};
const piloto2=(l,k)=>l?`<div class="ce-2pl" style="${cr(l)}"><span class="ce-2ki" style="${recorte(kitDe(l.nome))}">${kitImg(l.elo,'','',l.nome)}</span></div>`:'';
const palco2=D=>`<div class="ce-2d" aria-hidden="true"><div class="ce-2c"><div class="ce-2n"><i></i><i></i><i></i><i></i></div>
  <div class="ce-2p"><b class="T">Pódio</b><span class="T">${e(D.titulo)}</span><small>${e(D.dataTxt)}</small></div><i class="ce-2f a"></i><i class="ce-2f b"></i>
  <div class="ce-2g">${[1,0,2].map(k=>`<div class="ce-2k k${k}">${piloto2(D.top[k],k)}<div class="ce-2b"><b class="T">${k+1}</b></div></div>`).join('')}</div>
  <div class="ce-2x">${Array.from({length:18},(_,i)=>`<i style="--x:${(i*53+7)%100};--d:${(i*37)%23};--c:${['#ffd500','#fff','#ffd500','#e8eaed','#111'][i%5]}"></i>`).join('')}</div></div></div>`;

const escolheTema=()=>proposta('podio',TEMAS,{nome:'Ambiente do pódio',atual:temaDe(),acao:'ce-tema'});
function html(D){const R=D.resto,q=R.length;
  const tj=(l,cl='')=>`<div class="ce-tj ${cl}" style="${cr(l)}"><b class="T ce-ps">${posT(l)}</b><i class="ce-cr"></i><span class="T N ce-nm" style="font-size:max(15px,min(calc(var(--h,46px)*.62),calc((100cqw - ${190+(cl&&l.elo!=null?48:0)}px + var(--fg,0px))/${(Math.max(4,l.nome.length)*.47).toFixed(2)})))"><span>${e(l.nome)}</span></span>`;
  return`<div class="ce-pd t-${temaDe()}" data-e="abre" role="dialog" aria-label="Pódio: ${e(D.titulo)}">
  <div class="ce-pal"><canvas class="ce-cv" aria-hidden="true"></canvas>${palco2(D)}</div><i class="ce-gr"></i>
  <header class="ce-top"><i class="ce-bar"><u></u></i><div class="ce-ti"><b class="T">${e(D.titulo)}</b>${selo()}</div><button class="ce-pu" data-a="ce-pular">Pular ${ic('vai')}</button>${botaoAjuda('podio')}<button class="ib ce-x" data-a="fecha" aria-label="Fechar">${ic('x')}</button><div class="ce-op">${escolheTema()}</div></header>
  <div class="ce-ab"><span class="T ce-ab1">Resultado</span><b class="T ce-ab2" style="${cabe(D.titulo,'(100cqw - 40px)',92,40)}">${e(D.titulo)}</b><span class="ce-ab3">${e(D.dataTxt)}</span><span class="ce-ab4">Do último ao primeiro</span></div>
  <ol class="ce-ls" style="--q:${Math.max(q,1)}" aria-label="Do quarto lugar ao último">${R.slice().reverse().map(l=>`<li>${tj(l)}<b class="n ce-df">${l.dif?e(l.dif):l.pos?'':'não classificou'}</b></div></li>`).join('')}</ol>
  ${[0,1,2].map(k=>{const l=D.top[k];if(!l)return'';const inf=[eloN(l),l.pontos?pts(l.pontos):'',k&&l.dif?e(l.dif):'',l.melhor?'volta '+tm(l.melhor):''].filter(Boolean);
    return`<div class="ce-lt" data-k="${k}" style="${cr(l)}"><div class="ce-lt1"><b class="T ce-lp">${k+1}º</b><span class="T ce-lq">${k?k===1?'Segundo lugar':'Terceiro lugar':'Vencedor'}</span></div><div class="ce-lt2"><i class="ce-cr"></i><b class="T N" style="${cabe(l.nome,'(100cqw - 64px)',86,34)}">${e(l.nome)}</b></div><div class="ce-lt3">${inf.map(x=>`<span>${x}</span>`).join('')}</div></div>`}).join('')}
  <div class="ce-ds">${D.destaques.map((d,i)=>`<div class="ce-d1" style="${(q=>q?cr(q):cores(d.nome))(D.linhas.find(l=>l.nome===d.nome))};--i:${i}"><span class="ce-dk">${e(d.titulo)}</span><div><i class="ce-cr"></i><b class="T N">${e(d.nome)}</b>${d.valor?`<b class="n">${e(d.valor)}</b>`:''}</div></div>`).join('')}</div>
  <div class="ce-fm"><div class="ce-f3">${D.top.map((l,k)=>l?`${tj(l,'f')}${l.elo!=null?`<img class="ce-fe" src="img/h${l.elo}.webp" width="432" height="416" alt="${NOMES[l.elo]}" decoding="async">`:''}<b class="n ce-df">${k?(l.dif?e(l.dif):pts(l.pontos)):pts(l.pontos)}</b></div>`:'').join('')}</div>
    ${D.destaques.length?`<p class="ce-fd">${D.destaques.map(d=>`<span><b>${e(d.titulo)}:</b> ${e(d.nome)}${d.valor?' · '+e(d.valor):''}</span>`).join('')}</p>`:''}
    <div class="ce-fb"><button class="bt a" data-ir="etapa:${e(D.id)}">Tabela completa</button><div class="bts"><button class="bt g" data-a="ce-foto">${ic('baixa')}Salvar imagem</button><button class="bt g" data-a="ce-pista" data-v="${e(D.id)}">${ic('d3')}Ver na pista 3D</button></div></div></div>
  </div>`}

const vazio=(t,s)=>`<div class="ce-pd ce-vz" role="dialog" aria-label="Pódio"><header class="ce-top"><div class="ce-ti"><b class="T">Pódio</b>${selo()}</div><button class="ib ce-x" data-a="fecha" aria-label="Fechar">${ic('x')}</button></header><div class="ce-ab"><b class="T ce-ab2" style="font-size:56px">${t}</b><span class="ce-ab3">${s}</span></div></div>`;

// ───── direção: um relógio só para o roteiro; o palco (3D ou 2D) recebe cada passo
const vivos=new WeakMap();
function dirige(el,D,ini){const raiz=el.querySelector('.ce-pd'),bar=raiz.querySelector('.ce-bar u'),B=roteiro(D),calm=calmo(),lis=[...raiz.querySelectorAll('.ce-ls li')].reverse();
  let i=-1,tb=0,pausa=false,morto=false,raf=0,ult=0,P=null,cena=null,modo='',espera=null,marcou=false,segura=0,cv=raiz.querySelector('.ce-cv');
  const st={D,t0:Math.round(performance.now()),get modo(){return modo},get cena(){return cena},get palco(){return P},get passo(){return B[i]}};vivos.set(raiz,st);window.__cena=st;
  const marca=()=>{if(marcou)return;marcou=true;try{S.N?.marcarVisto?.('podio:'+D.id)}catch(er){console.error(er)}};
  // palco: '' (nada ainda) → '3d' ou '2d'
  const poeModo=m=>{if(morto||modo===m)return;modo=m;raiz.classList.toggle('d3',m==='3d');raiz.classList.toggle('d2',m==='2d');if(m==='3d'&&cena&&i>=0){cena.vai(B[i].t,B[i].k,true,st.perto);faixa(true)}};
  const cai2d=()=>{try{P?.mata()}catch(_){}P=null;cena=null;st.erro3d=st.erro3d||'contexto';modo='';poeModo('2d')};
  (async()=>{try{const T3=await carrega3(true);if(morto)return;try{await document.fonts.load('italic 900 80px b-ec')}catch(_){}if(morto)return;
      cv=limpo(cv);P=palco(T3,cv,{perdeu:()=>{if(!morto&&modo!=='2d'){P=null;cena=null;cai2d()}}});cena=cenaPodio(P,D,temaDe());st.T3=T3;st.t3=Math.round(performance.now());
      if(calm||pausa)P.pausa(true);if(modo==='2d'){espera='3d'}else poeModo('3d');if(calm||pausa){P.um();[350,1200].forEach(ms=>setTimeout(()=>{if(!morto&&P&&(calm||pausa))P.um()},ms))}}
    catch(er){st.erro3d=String(er&&er.message||er);try{P?.mata()}catch(_){}P=null;cena=null;if(!morto){modo='';poeModo('2d')}}})();
  const t2=setTimeout(()=>{if(!modo)poeModo('2d')},2600); // 3D demorou: começa no 2D e troca num corte
  // quanto da tela o texto cobre em cada passo (para a câmera enquadrar o pódio no que sobra)
  const g2=raiz.querySelector('.ce-2g'),faixa=seco=>{if(i<0)return;const H=raiz.clientHeight||1,b=B[i],alt=q=>{const el=raiz.querySelector(q);return el?Math.max(0,H-el.offsetTop):0}, // pela caixa de layout: a tarja pode estar no meio de um deslize
      topo=(raiz.querySelector('.ce-top')?.offsetHeight||60)+6;
    const bx=b.t==='abre'?alt('.ce-ab')+8:b.t==='lista'?alt('.ce-ls')+10:b.t==='sobe'?alt('.ce-lt.on')+14:b.t==='dest'?alt('.ce-ds')+14:alt('.ce-fm')+6;
    // o pódio 2D usa a mesma faixa: sobe até ficar acima do texto e encolhe se faltar altura
    raiz.style.setProperty('--lb',Math.round(bx)+'px');const amp=b.t==='sobe'?(b.k?1.4:1.3):1;raiz.style.setProperty('--s2',Math.max(.3,Math.min(1,(H-topo-bx-20)/((g2?.offsetHeight||240)*amp))).toFixed(3));cena?.area(topo/H,bx/H,seco)};
  function vai(n,parado){if(morto||n<0||n>=B.length)return;const b=B[n];i=n;tb=parado?Math.max(0,b.dur-.05):0;
    if(espera==='3d'&&cena){espera=null;modo='';poeModo('3d')}
    raiz.dataset.e=b.t;raiz.dataset.k=b.t==='sobe'?b.k:'';
    if(b.t==='lista'||n>B.findIndex(x=>x.t==='lista'))lis.forEach((li,j)=>{const on=b.t!=='lista'||j<=b.i;li.classList.toggle('on',on);li.classList.toggle('at',b.t==='lista'&&j===b.i)});
    // quem já subiu fica no pódio 2D e na memória da cena
    const sub=B.slice(0,n+1).filter(x=>x.t==='sobe').map(x=>x.k),tudo=b.t==='dest'||b.t==='fim';[0,1,2].forEach(k=>raiz.querySelector('.ce-2k.k'+k)?.classList.toggle('on',tudo||sub.includes(k)));
    raiz.querySelectorAll('.ce-lt').forEach(x=>x.classList.toggle('on',b.t==='sobe'&&+x.dataset.k===b.k));
    raiz.classList.toggle('festa',tudo||(b.t==='sobe'&&b.k===0));
    if(b.t==='fim'||(b.t==='sobe'&&b.k===0)||b.t==='dest')marca();
    if(modo==='3d'&&cena)try{cena.vai(b.t,b.k,parado||calm,parado&&st.perto)}catch(er){console.error(er);cai2d()}
    faixa(parado||calm||n===0);
    if(b.t==='fim'){bar.style.transform='none';if(parado||calm)raiz.classList.add('seco')}}
  const quadro=t=>{raf=0;if(morto)return;const dt=Math.min(.1,ult?(t-ult)/1000:0);ult=t;
    if(!pausa&&i>=0&&B[i].t!=='fim'){tb+=dt;bar.style.transform=`scaleX(${Math.min(1,(B[i].t0+Math.min(tb,B[i].dur))/B.total).toFixed(4)})`;if(tb>=B[i].dur)vai(i+1)}
    if(i<0||B[i].t!=='fim')raf=requestAnimationFrame(quadro)};
  const toca=()=>{if(!raf&&!morto&&!calm&&(i<0||B[i].t!=='fim')){ult=0;raf=requestAnimationFrame(quadro)}};
  const poePausa=v=>{if(pausa===v)return;pausa=v;raiz.classList.toggle('pausa',v);P?.pausa(v||calm)};
  // toque avança, segurar pausa
  let p=null;
  const baixo=ev=>{if(ev.target.closest('button,a')||B[i]?.t==='fim')return;p={t:performance.now(),x:ev.clientX,y:ev.clientY};clearTimeout(segura);segura=setTimeout(()=>{if(p)poePausa(true)},220)};
  const cima=ev=>{if(!p)return;st.perto=false;const q=p;p=null;clearTimeout(segura);const curto=performance.now()-q.t<320&&Math.hypot(ev.clientX-q.x,ev.clientY-q.y)<24;if(pausa&&!st.fixo)poePausa(false);else if(st.fixo&&curto){st.fixo=false;poePausa(false);toca()}
    if(ev.type==='pointerup'&&curto&&!calm)vai(i+1)};
  raiz.addEventListener('pointerdown',baixo);raiz.addEventListener('pointerup',cima);raiz.addEventListener('pointercancel',cima);
  // troca de ambiente no quadro final: refaz a cena 3D com o outro tema (o 2D troca só de classe)
  st.tema=v=>{setOpcao('podio',v);TEMAS.forEach(t=>raiz.classList.toggle('t-'+t[0],t[0]===v));if(raiz.querySelector('.ce-op .prp.ab'))abreProposta('podio');raiz.querySelector('.ce-op').innerHTML=escolheTema();
    if(modo==='3d'&&P&&st.T3){try{const ant=P;P=null;cena=null;ant.mata();cv=limpo(cv);P=palco(st.T3,cv,{perdeu:()=>{if(!morto&&modo!=='2d'){P=null;cena=null;cai2d()}}});cena=cenaPodio(P,D,v);cena.vai(B[i].t,B[i].k,true);faixa(true);if(calm||pausa){P.pausa(true);P.um();setTimeout(()=>{if(!morto&&P&&(calm||pausa))P.um()},400)}}catch(er){console.error(er);cai2d()}}};
  st.pular=()=>{if(st.fixo){st.fixo=false;poePausa(false)}vai(B.length-1,calm)};
  st.foto=()=>foto(st);
  st.mata=()=>{if(morto)return;morto=true;cancelAnimationFrame(raf);clearTimeout(t2);clearTimeout(segura);try{P?.mata()}catch(_){}P=null;cena=null;vivos.delete(raiz);if(window.__cena===st)window.__cena=null;
    if(marcou)setTimeout(()=>{try{nave.refaz()}catch(er){console.error(er)}try{depoisDoPodio(D.id)}catch(er){console.error(er)}},0)}; // se eu mudei de elo nesta bateria, a troca do capacete toca logo depois
  // começo: movimento reduzido vai direto ao quadro final; rota de foto abre parada no ponto pedido
  if(calm){vai(B.length-1,true)}
  else{if(/^c[123]$/.test(ini)){st.perto=true;ini='p'+ini[1]}const alvo={lista:b=>b.t==='lista',p3:b=>b.t==='sobe'&&b.k===2,p2:b=>b.t==='sobe'&&b.k===1,p1:b=>b.t==='sobe'&&b.k===0,dest:b=>b.t==='dest',fim:b=>b.t==='fim'}[ini];let n=alvo?B.findIndex(alvo):-1;
    if(alvo&&ini==='lista'){for(let j=B.length-1;j>=0;j--)if(B[j].t==='lista'){n=j;break}}
    if(n>=0){for(let j=0;j<n;j++)if(B[j].t==='sobe')vai(j,true);vai(n,true);raiz.classList.add('seco');if(B[n].t!=='fim'){st.fixo=true;poePausa(true)}}else{vai(0);toca()}}
  return st}

// ───── imagem para salvar (1080 × 1350): a cena 3D do pódio, ou o desenho 2D, com os nomes embaixo
async function foto(st){const D=st.D,W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');try{await Promise.all(['italic 900 80px b-ec','700 40px b-s'].map(f=>document.fonts.load(f)))}catch(_){}
  const I=n=>`italic 900 ${Math.round(n)}px "b-ec","Arial Narrow",sans-serif`,Sx=n=>`700 ${n}px "b-s",sans-serif`,t=(s,X,Y,f,co='#fff',al='left')=>{x.font=f;x.fillStyle=co;x.textAlign=al;x.fillText(s,X,Y)},cab=(s,n,larg)=>{x.font=I(n);const m=x.measureText(s).width;return m>larg?n*larg/m:n};
  const pol=(co,...p)=>{x.fillStyle=co;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
  let ok3=false;if(st.modo==='3d'&&st.cena){try{x.drawImage(st.cena.foto(W,H),0,0);ok3=true}catch(er){console.error(er)}}
  if(!ok3){ // pódio desenhado
    let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04060d');g.addColorStop(.6,'#131a2e');g.addColorStop(.72,'#0a0b0e');g.addColorStop(1,'#050608');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.save();x.transform(1,0,-.2126,1,0,0);for(let i=0;i<12;i++){x.fillStyle=i%2?'rgba(255,213,0,.07)':'rgba(255,255,255,.025)';x.fillRect(i*130+180,200,65,720)}x.restore();
    const by=950,bs=[[1,150,300,230],[0,400,300,310],[2,650,300,170]];
    for(const[k,bx,bw,bh]of bs){g=x.createLinearGradient(0,by-bh,0,by);g.addColorStop(0,'#2a2c31');g.addColorStop(1,'#0b0c0e');x.fillStyle=g;x.fillRect(bx,by-bh,bw-8,bh);pol('#ffd500',[bx+bw*.62,by-bh],[bx+bw-8,by-bh],[bx+bw-8,by],[bx+bw*.62-bh*.2126,by]);x.fillStyle='#ffd500';x.fillRect(bx,by-bh,bw-8,10);
      t(String(k+1),bx+bw*.3,by-bh*.5+bh*.3,I(Math.min(bh*.95,230)),'#fff','center');const l=D.top[k];if(!l)continue;
      const h=await kitCanvas(l.elo,l.nome);if(h){const[RX0,RY0,RX1,RY1]=(h.quadro||KIT).pil,sx=RX0*h.width,sy=RY0*h.height,sw=(RX1-RX0)*h.width,sh=(RY1-RY0)*h.height,hh=390,w=hh*sw/sh;x.drawImage(h,sx,sy,sw,sh,bx+(bw-8-w)/2,by-bh-hh+6,w,hh)}}}
  // título em cima, nomes embaixo
  const g1=x.createLinearGradient(0,0,0,350);g1.addColorStop(0,'#000');g1.addColorStop(.68,'rgba(0,0,0,.95)');g1.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g1;x.fillRect(0,0,W,350);
  const g2=x.createLinearGradient(0,880,0,H);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.25,'rgba(0,0,0,.86)');g2.addColorStop(1,'#000');x.fillStyle=g2;x.fillRect(0,880,W,H-880);
  pol('#ffd500',[0,54],[470,54],[438,190],[0,190]);t('PÓDIO',44,170,I(150),'#000');const tt=D.titulo.toUpperCase();t(tt,48,256,I(cab(tt,66,984)));t(D.dataTxt,50,298,Sx(30),'#ffd500');
  let y=1010;D.top.forEach((l,k)=>{if(!l)return;const h=92;pol('#fff',[40,y],[1040,y],[1040-h*.2126,y+h],[40,y+h]);pol(k?'#000':'#ffd500',[40,y],[170,y],[170-h*.2126,y+h],[40,y+h]);t(k+1+'º',96,y+70,I(74),k?'#fff':'#000','center');
    x.fillStyle=l.cor[0];x.fillRect(166,y,16,h);x.fillStyle=l.cor[1];x.fillRect(166,y+h*.62,16,h*.38);const nm=l.nome.toUpperCase(),inf=k&&l.dif?l.dif:pts(l.pontos);x.font=I(60);const wi=x.measureText(inf).width;t(nm,204,y+70,I(cab(nm,74,780-wi)),'#000');t(inf,1004,y+68,I(60),'#000','right');y+=h+10});
  t(D.exemplo?'Temporada de exemplo, dados simulados':'Campeonato de kart, Várzea Grande',48,H-22,Sx(26),'#b4bac3');return c}

acao('ce-pular',(_,b)=>vivos.get(b.closest('.ce-pd'))?.pular());
acao('ce-tema',(v,b)=>vivos.get(b.closest('.ce-pd'))?.tema(v));
acao('ce-pista',(v,b)=>{const st=vivos.get(b.closest('.ce-pd'));st?.mata();nave.pista(v)});
acao('ce-foto',async(_,b)=>{const st=vivos.get(b.closest('.ce-pd'));if(!st)return;b.disabled=true;try{const c=await st.foto();nave.card(c,`podio-${st.D.titulo.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'bateria'}.jpg`)}catch(er){console.error(er);aviso('Não consegui montar a imagem agora.',1)}b.disabled=false});

const ultima=()=>{const R=S.D?.R||[];return R[R.length-1]||null};
registra({rota:'podio',titulo:'Pódio 3D',tipo:'cheia',
  monta(ctx){const id=ctx.args[0]||'',D=podioDe(id);ctx.D=D;if(!S.D.R.length)return vazio('Sem largada, sem pódio','O pódio aparece depois da primeira bateria.');if(!D)return vazio('Bateria não encontrada','Abra o pódio pela lista de etapas.');
    if(!D.top.some(Boolean))return vazio('Ninguém se classificou','Esta bateria não tem pódio.');return html(D)},
  liga(el,ctx){if(!ctx.D||!ctx.D.top.some(Boolean))return;const st=dirige(el,ctx.D,ctx.args[1]||'');return()=>st.mata()},
  entrada:{area:'campeonato',secao:'campeonato',curto:'Pódio 3D',icone:'podio',sub:'A última bateria, do último ao primeiro',ordem:12,dado:()=>{const r=ultima();return r?String(r.title||'').replace(/^Etapa (\d+), bateria (\d+)$/,'Etapa $1, bat. $2').slice(0,18):'Sem bateria'}},
  fotos:['podio:s81','podio:s81:lista','podio:s81:p3','podio:s81:p1','podio:s81:dest','podio:s81:fim','teste:podio:teste-1:fim','vazio:podio']});
// botão na tela da bateria (quando ela ainda está tampada, o botão de revelar já é o da própria tampa)
encaixa('etapa:topo',({r})=>r&&r.xs&&r.xs.some(x=>x.pos)&&!tampada(r)?`<button class="ce-chama toc" data-ir="podio:${e(r.id)}"><i>${ic('play')}</i><span><b class="T">Pódio 3D</b><small>Reveja do último ao primeiro</small></span>${ic('vai')}</button>`:'');
