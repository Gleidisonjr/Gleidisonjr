// Sala de troféus ('trofeus' = a de quem disse "Eu sou", ou a lista de pilotos; 'trofeus:Nome'). Folha de cada peça: 'trofeu:Nome:<índice>'.
// A estante é 3D quando há WebGL (estante3d.js, só enquanto a tela está à vista); sem ele vale a estante 2D em SVG, com as mesmas peças e o mesmo toque.
import{registra,acao,encaixa,tela,nave,S,e,ic,temIc,capa,cores,calmo,longa,data,pl,corrida,medSvg,medFechada}from'../base.js';
import{trofeusDe}from'./dados.js';
import{garanteDefs,peca2,arruma,forma}from'./pecas.js';
import{carrega3,palco,livre,limpo}from'./tres.js';
import{cenaEstante}from'./estante3d.js';

const TIPO={campeao:'Taça de campeão',vice:'Taça de vice',terceiro:'Taça de 3º lugar',copa:'Copa paralela',vitoria:'Troféu de vitória',eleito:'Piloto do dia',volta:'Melhor volta',recorde:'Recorde da pista'};
const tempo=s=>String(s).replace(/(^|\s)(\d{1,2}:)?(\d{1,2})\.(\d{3})(?=\s|$)/,'$1$2$3,$4'); // tempo com vírgula, como no resto do app
const cabe=(nome,larg,max,min=30)=>`font-size:clamp(${min}px,calc(${larg} / ${(Math.max(4,nome.length)*.47).toFixed(2)}),${max}px)`;
const icone=(a,b)=>ic(temIc(a)?a:b);
// desenho de uma medalha da estante. A secreta que quem olha ainda não ganhou sai trancada (sem nome nem desenho; o visto diz que o dono da sala já descobriu);
// as outras, pelo ajudante da casca (selinhos de zoeira e de secreta descoberta). TRANCA = reserva, se o pacote da casca não tiver os ajudantes.
const TRANCA='<svg viewBox="-3 0 146 150" role="img" aria-label="Conquista secreta"><circle cx="70" cy="80" r="57" fill="#5b616b"/><circle cx="70" cy="80" r="46" fill="#15171b"/><rect x="52" y="76" width="36" height="28" rx="4" fill="#ffd500"/><path d="M58 76V66a12 12 0 0 1 24 0v10" fill="none" stroke="#ffd500" stroke-width="7"/></svg>';
const medalha=m=>{try{if(m.fechada)return typeof medFechada==='function'?medFechada(true):TRANCA;if(typeof medSvg==='function')return medSvg(m.b,m.nivel,0)}catch(er){console.error(er)}return m.fechada?TRANCA:S.K.svg(m.b,m.nivel,0)};
// marca de exemplo própria: só quando a peça é simulada e a tela não leva o selo da casca (que entra sozinho com S.ex)
const exM=sim=>sim&&!S.ex?'<i class="ex ce-exm" title="Dados simulados">exemplo</i>':'';

// ───── estante 2D: três prateleiras que rolam de lado, peças em SVG, quadro das medalhas no fim
function estante2(T,G,nome){const pr=[0,1,2].map(n=>G.filter(g=>g.prat===n));
  return`<div class="ce-e2"><div class="ce-e2r"><div class="ce-e2m">${pr.map((gs,n)=>`<div class="ce-pr p${n}">${gs.map(g=>`<div class="ce-gp"><div class="ce-pcs">${g.itens.map(it=>`<button class="ce-pc ${forma(it.tipo)} ${it.tipo}" data-ir="trofeu:${e(nome)}:${it.i}" aria-label="${e(it.titulo)}${it.sub?', '+e(tempo(it.sub)):''}">${peca2(it.tipo,it.metal)}</button>`).join('')}</div><span class="ce-gn">${e(g.nome)}${g.itens.length>1?` <b>${g.itens.length}</b>`:''}</span></div>`).join('')}</div>`).join('')}</div>
    ${T.medalhas.length?`<button class="ce-qd" data-ir="conquistas:${e(nome)}" aria-label="Quadro de medalhas: ${pl(T.medalhas.length,'conquista','conquistas')}"><span class="ce-qg">${T.medalhas.map(medalha).join('')}</span><span class="ce-gn">Medalhas <b>${T.medalhas.length}</b></span></button>`:''}</div></div>`}

function corpo(nome){const T=trofeusDe(nome),G=arruma(T.itens),c=T.contagem,tot=T.itens.length,outros=S.D.L.filter(p=>p.name!==nome);
  return`${garanteDefs()}<div class="tit ce-th" style="${cores(nome)}"><span class="ce-tav">${capa(nome,78)}</span><div class="ce-tn"><p class="ce-tk">Sala de troféus${exM(T.exemplo)}</p><h1 class="T N" style="${cabe(nome,'(100cqw - 214px)',64)}">${e(nome)}</h1></div></div>
  <div class="ce-ct">${[['ouro','Ouro'],['prata','Prata'],['bronze','Bronze']].map(([k,r])=>`<div class="ce-m ${k}${c[k]?'':' z'}"><i></i><b class="n">${c[k]}</b><span>${r}</span></div>`).join('')}</div>
  <div class="ce-es${tot?'':' vz'}" data-nome="${e(nome)}"><canvas class="ce-ecv" aria-hidden="true"></canvas><div class="ce-rot" aria-hidden="true"></div>${estante2(T,G,nome)}
    ${tot?'':`<div class="ce-vzo"><b class="T">Estante vazia, por enquanto</b>${T.proximo?`<span>${e(T.proximo.falta)}</span>`:'<span>As peças chegam com vitórias, melhores voltas e títulos.</span>'}</div>`}
</div>${tot||T.medalhas.length?`<p class="ce-dica">${ic('troca')}Arraste de lado. Toque numa peça.</p>`:''}
  ${T.proximo&&tot?`<section class="bk ce-px"><span class="ce-pk">Próximo troféu</span><h2>${e(T.proximo.titulo)}</h2><p class="s">${e(T.proximo.falta)}</p></section>`:''}
  ${tot?`<section class="bk ce-rs"><h2>O que tem na estante</h2><ul>${G.map(g=>`<li><span class="ce-ri">${peca2(g.itens[0].tipo,g.itens[0].metal)}</span><b class="n">${g.itens.length}</b><span>${e(g.longo||g.nome)}</span></li>`).join('')}${T.medalhas.length?`<li><span class="ce-ri ce-rm">${medalha(T.medalhas.find(m=>!m.fechada)||T.medalhas[0])}</span><b class="n">${T.medalhas.length}</b><span>Medalhas de conquista</span></li>`:''}</ul></section>`:''}
  ${outros.length?`<section class="bk ce-ou"><h2>Outras salas</h2><div class="hz">${outros.map(p=>`<button data-troca="trofeus:${e(p.name)}" data-d="1" aria-label="Sala de troféus de ${e(p.name)}">${capa(p.name,58)}<span class="N">${e(p.name)}</span></button>`).join('')}</div></section>`:''}`}

const escolha=()=>{const L=S.D.L;return`<div class="tit"><h1 class="T" style="font-size:min(15cqw,62px)">Sala de troféus</h1><p class="s">Taças, medalhas e recordes de cada piloto. De quem você quer ver?</p></div>${L.length?`<div class="ce-esc">${L.map(p=>{const c=trofeusDe(p.name).contagem,n=c.ouro+c.prata+c.bronze;return`<button class="toc" data-ir="trofeus:${e(p.name)}" style="${cores(p.name)}">${capa(p.name,46)}<b class="T N">${e(p.name)}</b><span class="n">${n?pl(n,'peça','peças'):'vazia'}</span>${ic('vai')}</button>`}).join('')}</div>`:'<div class="vazio"><p class="s">As salas abrem depois da primeira bateria.</p></div>'}`};

// ───── a estante viva: 3D enquanto a tela está à vista; some da tela → solta o contexto
function sala(el,nome){const box=el.querySelector('.ce-es'),rot=box.querySelector('.ce-rot'),corte=el.closest('.corte')||el,T=trofeusDe(nome),D={grupos:arruma(T.itens),medalhas:T.medalhas};
  let P=null,cena=null,morto=false,vis=false,tm=0,vg=0,abrindo=false,falhou=false,cv=box.querySelector('.ce-ecv');const st={t0:Math.round(performance.now()),get modo(){return cena?'3d':'2d'},get palco(){return P},get cena(){return cena},nome};window.__cena=st;
  const fecha=()=>{try{P?.mata()}catch(_){}P=null;cena=null;box.classList.remove('d3');rot.replaceChildren()};
  // nomes dos grupos por cima do canvas: cada um na ponta do seu grupo; na mesma prateleira nunca se atropelam (o da direita é empurrado)
  const rotulos=()=>{if(!cena)return;const L=cena.rotulos;if(rot.children.length!==L.length)rot.innerHTML=L.map(r=>`<span>${e(r.nome)}${r.n>1?` <b>${r.n}</b>`:''}</span>`).join('');const dir={};
    L.forEach((r,i)=>{const o=cena.onde(r),el=rot.children[i],s=el.style,w=el.offsetWidth||80;let x=o[0]>=8?o[0]:Math.min(8,o[3]-w-6);if(dir[r.p]!=null&&x<dir[r.p]+5)x=dir[r.p]+5;const ve=o[2]&&x>-w;if(ve)dir[r.p]=x+w;s.transform=`translate(${x.toFixed(1)}px,${o[1].toFixed(1)}px)`;s.opacity=ve?1:0})};
  async function abre(){if(morto||cena||abrindo||falhou||!vis)return;abrindo=true;try{const T3=await carrega3(false);if(morto||!vis){abrindo=false;return}
      cv=limpo(cv);P=palco(T3,cv,{perdeu:m=>{P=null;cena=null;box.classList.remove('d3');rot.replaceChildren();if(m==='cedido'){clearInterval(vg);vg=setInterval(()=>{if(morto||cena)return clearInterval(vg);if(vis&&livre()){clearInterval(vg);abre()}},1200)}else{falhou=true;st.erro3d='contexto'}}});cena=cenaEstante(P,D,{calmo:calmo(),desenhou:rotulos});box.classList.add('d3');st.t3=Math.round(performance.now())}
    catch(er){st.erro3d=String(er&&er.message||er);falhou=true;fecha()}abrindo=false}
  const olha=()=>{const v=!corte.classList.contains('fora')&&!document.hidden&&box.isConnected;if(v===vis)return;vis=v;clearTimeout(tm);if(v)tm=setTimeout(abre,60);else tm=setTimeout(()=>{if(!vis)fecha()},500)};
  const mo=new MutationObserver(olha);mo.observe(corte,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',olha);olha();
  // gesto: arrasto de lado percorre, toque abre a peça; o arrasto vertical é a rolagem da página (touch-action: pan-y)
  let g=null;
  box.addEventListener('pointerdown',ev=>{if(!cena||ev.target!==cv)return;const r=cv.getBoundingClientRect();if(ev.clientX-r.left<26&&ev.pointerType==='touch')return;g={x:ev.clientX,y:ev.clientY,ux:ev.clientX,ut:performance.now(),v:0,arr:false,id:ev.pointerId};cena.pega()});
  box.querySelector('.ce-e2r')?.addEventListener('scroll',()=>box.classList.add('us'),{passive:true,once:true});
  box.addEventListener('pointermove',ev=>{if(!g||!cena||ev.pointerId!==g.id)return;const dx=ev.clientX-g.ux,t=performance.now();if(!g.arr){if(Math.abs(ev.clientX-g.x)<7)return;g.arr=true;box.classList.add('us');try{cv.setPointerCapture(g.id)}catch(_){}}
    cena.arrasta(dx);const dt=Math.max(1,t-g.ut);g.v=g.v*.6+(dx/dt*1000)*.4;g.ux=ev.clientX;g.ut=t});
  const solta=ev=>{if(!g)return;const q=g;g=null;if(!cena)return;if(q.arr||ev.type!=='pointerup'){cena.solta(performance.now()-q.ut>120?0:q.v);return}cena.solta(0);
    const r=cv.getBoundingClientRect(),a=cena.toca(ev.clientX-r.left,ev.clientY-r.top);if(a==='quadro')nave.ir('conquistas:'+nome);else if(a)setTimeout(()=>{if(!morto)nave.ir(`trofeu:${nome}:${a.i}`)},calmo()?0:230)};
  box.addEventListener('pointerup',solta);box.addEventListener('pointercancel',solta);
  st.mata=()=>{morto=true;clearTimeout(tm);clearInterval(vg);mo.disconnect();document.removeEventListener('visibilitychange',olha);fecha();if(window.__cena===st)window.__cena=null};return st}

registra({rota:'trofeus',titulo:'Sala de troféus',tipo:'tela',
  monta(ctx){const nome=ctx.args[0]||S.eu||'';if(!nome||(!S.D.P[nome]&&!ctx.args[0]))return tela(this.titulo,escolha(),{fundo:'esc'});return tela(this.titulo,corpo(nome),{fundo:'esc'})},
  liga(el,ctx){const b=el.querySelector('.ce-es');if(!b)return;const st=sala(el,b.dataset.nome);return()=>st.mata()},
  entrada:{area:'pilotos',secao:'pilotos',curto:'Troféus',icone:temIc('estante')?'estante':'trofeu',sub:'Taças, medalhas e recordes de cada piloto',ordem:26,dado:()=>{if(!S.eu||!S.D.P[S.eu])return'De cada piloto';const c=trofeusDe(S.eu).contagem,n=c.ouro+c.prata+c.bronze;return n?pl(n,'peça','peças'):'Estante vazia'}},
  fotos:['trofeus:Juca','trofeus:Mauro','trofeus:Vagner','trofeu:Juca:0','trofeu:Juca:14','anon:trofeus','teste:trofeus:Ramon','vazio:trofeus']});

// folha de uma peça: o que é, quando foi e o atalho para a bateria
registra({rota:'trofeu',titulo:'Troféu',tipo:'folha',
  monta(ctx){const nome=ctx.args[0]||'',it=trofeusDe(nome).itens[+ctx.args[1]];if(!it)return['Troféu','<p class="s">Esta peça não está mais na estante.</p>'];
    const dt=it.data?`${longa(it.data)} de ${data(it.data).y}`:'',aqui=it.corrida&&(!it.temporada||it.temporada===S.temp)&&corrida(it.corrida),fora=it.corrida&&!aqui&&it.temporada;
    return[TIPO[it.tipo]||'Troféu',`${garanteDefs()}<div class="ce-fl"><div class="ce-flp">${peca2(it.tipo,it.metal)}</div><div class="ce-flt"><span class="ce-m ${it.metal}"><i></i><span>${it.metal[0].toUpperCase()+it.metal.slice(1)}</span></span>${exM(it.exemplo)}<h3 class="T">${e(it.titulo)}</h3>${it.sub?`<p class="ce-fls">${e(tempo(it.sub))}</p>`:''}<p class="s">${[dt,e(nome)].filter(Boolean).join(' · ')}</p></div></div>
      <div class="bts ce-flb">${aqui?`<button class="bt a" data-ir="etapa:${e(it.corrida)}">Ver a bateria</button>`:fora?`<button class="bt a" data-a="ce-bat" data-v="${e(it.temporada+'|'+it.corrida)}">Ver a bateria</button>`:''}<button class="bt g" data-ir="piloto:${e(nome)}">Ficha do piloto</button></div>`]}});
acao('ce-bat',v=>{const[t,id]=String(v).split('|');try{nave.temp(t,'etapa:'+id)}catch(er){console.error(er)}});

encaixa('piloto:acoes',({p})=>p?`<button class="bt g" data-ir="trofeus:${e(p.name)}">${icone('taca','trofeu')}Troféus</button>`:'');
