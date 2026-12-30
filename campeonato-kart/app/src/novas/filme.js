// Filme do campeonato: a classificação oficial depois de cada bateria, animada, mostrando quem subiu e quem caiu na temporada.
// Rota 'filme[:torre|linhas][:lista][:<quadro>]'. Dados: NUCLEO.analises.filme() (fonte.js; sem ela, a mesma conta feita aqui).
// Duas versões para o dono escolher (opcao 'filme'): 'torre' (a tabela se reordena, com a barra de pontos) e 'linhas' (o caminho de cada piloto, posição por bateria).
// É gráfico de dados: um eixo só (pontos na torre, posição nas linhas), a cor é a do piloto (nunca a da posição) e fica só nas marcas; nome e número em cor de texto.
import{registra,acao,tela,S,e,ic,pl,cor,cores,capa,curta,calmo,opcao,setOpcao,proposta}from'../base.js';
import{filme}from'./fonte.js';
import{comSelo,cedo,curto,larg,pula}from'./pecas.js';

const VERS=[['torre','Torre'],['linhas','Linhas']],MAXA=4,HMIN=15; // no máximo 4 linhas acesas de cada vez
const PAUSA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/></svg>';
// estado que sobrevive à remontagem da tela: quadro em tela, tocando, velocidade, lista, linhas acesas à mão (null = automático)
let k=0,toca=false,vel=1,lista=false,chave='',aberta=null,relogio=0,raf=0,pins=null,saiu=0;const jaTocou={};

// ───── o que se tira do filme (uma vez por objeto: fonte.js devolve o mesmo enquanto os dados não mudam)
let F0=null,FD=null;
function dados(){const f=filme();if(f===F0&&FD)return FD;F0=f;const n=Math.min(f.etapas.length,f.quadros.length),Q=f.quadros.slice(0,n).map(q=>(q||[]).filter(x=>x&&x.nome)),E=f.etapas.slice(0,n);
  // pilotos na ordem do último quadro; cada um com a sua linha do tempo (null antes de estrear)
  const nomes=[],de={};[...Q].reverse().forEach(q=>q.forEach(x=>{if(!nomes.includes(x.nome))nomes.push(x.nome)}));Q.forEach((q,i)=>q.forEach(x=>(de[x.nome]??=Array(n).fill(null))[i]=x));
  const dias=[];E.forEach(t=>{if(!dias.includes(t.data))dias.push(t.data)});
  const dia=E.map(t=>dias.indexOf(t.data)),vir=E.map(t=>(f.viradas||[]).filter(v=>v&&v.corrida===t.corrida).map(v=>String(v.texto||'').trim()).filter(Boolean));
  // quem já esteve na ponta até cada quadro, do mais recente para o mais antigo
  const lid=[];let l=[];Q.forEach(q=>{const a=q[0]?.nome;if(a)l=[a,...l.filter(x=>x!==a)];lid.push(l)});
  return FD={n,Q,E,nomes,de,dia,dias,vir,lid,max:Math.max(1,...Q.flatMap(q=>q.map(x=>x.pts||0)))}}
const versao=ctx=>{const a=ctx?.args.find(x=>VERS.some(v=>v[0]===x));return a||(VERS.some(v=>v[0]===opcao?.('filme'))?opcao('filme'):'torre')};
const rotE=(D,i)=>String(D.E[i].curto||'').split(' ')[0]||'E'+(D.dia[i]+1);
// o que mudou para o piloto neste quadro: subiu, caiu ou estreou
const mov=(x,i)=>!x?'':x.antes==null?(i?'novo':''):x.antes>x.pos?'sob':x.antes<x.pos?'cai':'';
const selo=(x,i)=>{const m=mov(x,i);return m==='sob'?`<span class="nv-fdl nv-sob" aria-label="subiu ${x.antes-x.pos}">${x.antes-x.pos}</span>`:m==='cai'?`<span class="nv-fdl nv-cai" aria-label="caiu ${x.pos-x.antes}">${x.pos-x.antes}</span>`:m==='novo'?'<span class="nv-fdl nv-novo">estreia</span>':'<span class="nv-fdl"></span>'};
// legenda do quadro: a virada (texto do núcleo); sem virada, quem lidera e por quanto
function legenda(D,i){const v=D.vir[i],q=D.Q[i];
  if(v.length)return`<b class="T" style="font-size:clamp(14px,calc((100cqw - 32px) / ${Math.max(6,larg(v[0])).toFixed(2)}),var(--fvm,27px))">${e(v[0])}</b>${v[1]?`<span>${e(v[1])}</span>`:''}`;
  const a=q[0],b=q[1];if(!a)return'';const d=b?a.pts-b.pts:0;return`<span>${e(curto(a.nome))} lidera${b?d?`, ${pl(d,'ponto','pontos')} à frente de ${e(curto(b.nome))}`:`, empatado em pontos com ${e(curto(b.nome))}`:''}.</span>`}
const falado=(D,i)=>`Classificação depois de ${D.E[i].titulo}: ${D.Q[i].map(x=>`${x.pos}º ${x.nome}, ${x.pts}`).join('; ')}.`;

// ───── peças do palco
const linhaT=(D,nome,i)=>{const x=D.de[nome][i],eu=nome===S.eu;
  return`<li data-p="${e(nome)}" class="${x?'':'nv-fno'}${eu?' nv-eu':''}" style="--p:${(x?x.pos:D.nomes.length)-1};--w:${x?(x.pts/D.max).toFixed(4):0};${cores(nome)}"><b class="T nv-ps">${x?x.pos:''}</b><i class="nv-fcr"></i><span class="nv-nm">${eu?`<b>${e(curto(nome))}</b>`:e(curto(nome))}</span><span class="nv-fbr"><i></i></span><b class="n nv-pt">${x?x.pts:''}</b>${selo(x,i)}</li>`};
const linhaL=(D,nome,i)=>{const x=D.de[nome][i],eu=nome===S.eu;
  return`<li data-p="${e(nome)}" class="${x?'':'nv-fno'}${eu?' nv-eu':''}" style="--p:${(x?x.pos:D.nomes.length)-1};${cores(nome)}"><i class="nv-fcr"></i><span class="nv-nm">${eu?`<b>${e(curto(nome))}</b>`:e(curto(nome))}</span><b class="n nv-pt">${x?x.pts:''}</b></li>`};
const corpoK=(D,i)=>D.Q[i].map(x=>`<tr class="${x.nome===S.eu?'nv-eu':''}"><td class="n">${x.pos}º</td><th scope="row"><div><i class="nv-fcr" style="${cores(x.nome)}"></i><span>${e(x.nome)}</span></div></th><td class="n">${x.pts}</td><td>${selo(x,i)}</td></tr>`).join('');
const trilho=D=>{const pe=D.dias.length>12?2:1;
  return`<div class="nv-fmx" role="slider" tabindex="0" aria-label="Linha do tempo do campeonato" aria-valuemin="1" aria-valuemax="${D.n}" aria-valuenow="${k+1}" aria-valuetext="${e(D.E[k].titulo)}" style="--x:${(k/(D.n-1)).toFixed(4)}"><span class="nv-fxt"><i class="nv-fxf"></i>${D.E.map((t,i)=>`<i class="nv-fxk${i&&D.dia[i]===D.dia[i-1]?'':' nv-e1'}${i<=k?' nv-on':''}" style="left:${(i/(D.n-1)*100).toFixed(2)}%"></i>`).join('')}<i class="nv-fxh"></i></span><span class="nv-fxe" aria-hidden="true">${D.E.map((t,i)=>i&&D.dia[i]===D.dia[i-1]||D.dia[i]%pe?'':`<i style="left:${(i/(D.n-1)*100).toFixed(2)}%">${e(rotE(D,i))}</i>`).join('')}</span></div>`};
const txToca=fim=>toca?[PAUSA+'Pausar','Pausar','p']:fim?[ic('gira')+'Do começo','Ver do começo','r']:[ic('play')+'Tocar','Tocar o filme','t'];
function botoes(D){const fim=k>=D.n-1,cal=calmo()||lista,t=txToca(fim);
  return`<div class="nv-fmb${cal?' nv-cal':''}"><button class="nv-b" data-a="nv-fpas" data-v="-1" aria-label="Bateria anterior"${k?'':' disabled'}>${ic('volta')}${cal?'<span>Anterior</span>':''}</button>${cal?'':`<button class="bt a nv-fpl" data-a="nv-ftoca" data-s="${t[2]}" aria-label="${t[1]}">${t[0]}</button>`}<button class="nv-b" data-a="nv-fpas" data-v="1" aria-label="Próxima bateria"${fim?' disabled':''}>${cal?'<span>Próxima</span>':''}${ic('vai')}</button>${cal?'':`<button class="nv-b nv-fve" data-a="nv-fvel" aria-label="Velocidade ${vel}x. Trocar">${vel}x</button>`}</div>`}
function palco(D,v){
  if(lista)return`<table class="nv-fmk"><thead><tr><th scope="col">Pos.</th><th scope="col">Piloto</th><th scope="col">Pontos</th><th scope="col">Mudou</th></tr></thead><tbody>${corpoK(D,k)}</tbody></table>`;
  if(v==='linhas')return`<div class="nv-fmp" role="img" aria-label="${e(falado(D,k))}"><svg class="nv-fmg" aria-hidden="true"></svg><ol class="nv-fmr" aria-hidden="true">${D.nomes.map(n=>linhaL(D,n,k)).join('')}</ol></div>`;
  return`<div class="nv-fmp" role="img" aria-label="${e(falado(D,k))}"><ol class="nv-fmr" aria-hidden="true">${D.nomes.map(n=>linhaT(D,n,k)).join('')}</ol></div>`}
const momentos=D=>{const L=[];D.vir.forEach((v,i)=>v.forEach(t=>L.push([i,t])));if(!L.length)return'';
  return`<section class="bk asf nv-fmv" data-vi><h2>Viradas da temporada</h2><p class="s">Toque numa virada para ver o quadro dela.</p><div class="nv-fvl">${L.map(([i,t])=>`<button data-a="nv-fvai" data-v="${i}"><span class="n">${e(D.E[i].curto||rotE(D,i))}</span><span><b>${e(t)}</b><span>${e(D.E[i].titulo)}, ${curta(D.E[i].data)}</span></span>${ic('vai')}</button>`).join('')}</div></section>`};

function monta(ctx){const T='Filme do campeonato';
  if(!S.D.R.length)return tela(T,cedo('O filme começa na primeira bandeirada','A cada bateria a tabela ganha um quadro. Aqui passa a temporada inteira: quem subiu, quem caiu e quando a ponta trocou de mãos.'),{fundo:'am'});
  const D=dados();if(!D.n)return tela(T,cedo('O filme ainda não tem quadros','Assim que a primeira bateria entrar na conta, a animação da tabela aparece aqui.'),{fundo:'am'});
  const ch=S.temp+'|'+D.n+'|'+(D.E[D.n-1].corrida||'');if(ch!==chave){chave=ch;k=D.n-1;toca=false;pins=null}
  // pedidos da rota valem uma vez por abertura: versão, lista, quadro. Sem pedido de quadro, a primeira visita começa tocando do início
  if(!ctx.pediu){ctx.pediu=1;lista=ctx.args.includes('lista');const q=ctx.args.map(Number).find(x=>x>=1);
    if(q){k=Math.min(D.n,Math.round(q))-1;toca=false}else if(!lista&&D.n>1&&!jaTocou[ch]&&!calmo()&&!navigator.webdriver){jaTocou[ch]=1;k=0;toca=true}}
  k=Math.max(0,Math.min(D.n-1,k));if(D.n<2||lista)toca=false;if(pins)pins=pins.filter(n=>D.de[n]);
  const v=D.n>1?versao(ctx):'torre',t=D.E[k];
  const topo=`<section class="tit esc nv-fh" data-vi><h1 class="T">Filme<span> do campeonato</span></h1>${comSelo(D.n>1?'Quem subiu e quem caiu, bateria a bateria.':'Com uma bateria só, o filme tem um quadro. Na próxima ele começa a andar.')}</section>`;
  const st=`<section class="nv-fm nv-v${lista?'lista':v}${D.nomes.length>12?' nv-mts':''}" style="--n:${D.nomes.length};--d:110ms" data-n="${D.n}"><header class="nv-fmc"><b class="T nv-fmt">${e(t.titulo)}</b><span class="nv-fmd">${curta(t.data)}</span><span class="n nv-fmn" aria-label="Bateria ${k+1} de ${D.n}">${k+1}/${D.n}</span></header>
  <p class="nv-fml" aria-live="polite">${legenda(D,k)}</p>${palco(D,v)}</section>
  ${D.n>1&&v==='linhas'&&!lista?`<div class="nv-fmq"><p>Toque num piloto para acender ou apagar a linha dele.</p><div class="hz">${D.nomes.map(n=>`<button data-a="nv-fpin" data-v="${e(n)}" aria-pressed="false" style="${cores(n)}">${capa(n,26)}${e(curto(n))}</button>`).join('')}</div></div>`:''}
  <div class="nv-fmo"><button class="fio" data-a="nv-flista">${lista?`Voltar para a animação ${ic('play')}`:`Ver em lista ${ic('lista')}`}</button></div>${D.n>1?proposta('filme',VERS,{nome:'Visual do filme',atual:v,acao:'nv-fver'}):''}`;
  // os controles ficam presos no pé da tela (o `fixo` da casca): estão sempre à mão, com qualquer número de pilotos e em qualquer menu, e o botão da Pista 3D recolhe em vez de cobrir
  return tela(T,topo+st+momentos(D),{fundo:'esc',cab:'#fff',fixo:D.n>1?`<div class="nv-fmf nv-v${lista?'lista':v}" style="--d:110ms">${trilho(D)}${botoes(D)}</div>`:''})}

// ───── linhas: o desenho (depende da largura de verdade, então nasce no liga e se refaz quando ela muda)
function desenha(el,D){const sv=el.querySelector('.nv-fmg'),li=el.querySelector('.nv-fmr li');if(!sv||!li)return;const W=Math.floor(sv.getBoundingClientRect().width),h=li.offsetHeight||30;if(W<60)return;
  const P=h+2,n=D.n,N=D.nomes.length,H=N*P-2,PL=24,PR=9,X=i=>n>1?PL+i*(W-PL-PR)/(n-1):(PL+W-PR)/2,Y=p=>(p-1)*P+h/2,d={};
  D.nomes.forEach(nm=>{let s='',on=false;D.de[nm].forEach((x,i)=>{if(!x){on=false;return}s+=(on?'L':'M')+X(i).toFixed(1)+' '+Y(x.pos).toFixed(1);on=true});d[nm]=s});
  sv.setAttribute('viewBox',`0 0 ${W} ${H+20}`);sv.setAttribute('height',H+20);sv.geo={X,Y,d,W};delete sv.dataset.a;
  // ordem: linhas finas de todos, linhas acesas, cortina que esconde o futuro, grade e eixos por cima, pontas das linhas acesas
  sv.innerHTML=`<g class="nv-s0">${D.nomes.map(nm=>`<path d="${d[nm]}"/>`).join('')}</g><g class="nv-s1"></g><rect class="nv-sc" x="0" y="-3" width="${W+4}" height="${H+6}"/>
  <g class="nv-sg">${Array.from({length:N},(_,p)=>`<path d="M${PL-5} ${Y(p+1)}H${W}"/><text x="${PL-9}" y="${Y(p+1)+4}" text-anchor="end">${p+1}</text>`).join('')}</g>
  <g class="nv-sx">${D.E.map((t,i)=>i&&D.dia[i]===D.dia[i-1]||D.dia[i]%(D.dias.length>12?2:1)?'':`<text x="${X(i).toFixed(1)}" y="${H+15}" text-anchor="middle">${e(rotE(D,i))}</text>`).join('')}</g><g class="nv-sd"></g>`;
  pintaL(el,D)}
// linhas acesas: as escolhidas à mão; sem escolha, você e quem já esteve na ponta até este quadro
function acesos(D,i){if(pins)return pins.filter(n=>D.de[n]);const o=[],p=n=>{if(n&&D.de[n]&&!o.includes(n)&&o.length<MAXA)o.push(n)};p(S.eu);(D.lid[i]||[]).forEach(p);return o}
function pintaL(el,D){const sv=el.querySelector('.nv-fmg'),g=sv?.geo;if(!g)return;const A=acesos(D,k),x=g.X(k),key=A.join('|');
  sv.querySelector('.nv-sc').style.transform=`translateX(${x.toFixed(1)}px)`;
  if(sv.dataset.a!==key){sv.dataset.a=key;
    sv.querySelector('.nv-s1').innerHTML=A.map(n=>{const c=cor(n);return`<path class="nv-sa" d="${g.d[n]}"/><path d="${g.d[n]}" stroke="${e(c[0])}" stroke-width="4.6"/><path d="${g.d[n]}" stroke="${e(c[1])}" stroke-width="1.5"/>`}).join('');
    sv.querySelector('.nv-sd').innerHTML=A.map(n=>{const c=cor(n);return`<g data-p="${e(n)}"><circle class="nv-sa" r="7.6"/><circle r="5.6" fill="${e(c[0])}"/><circle r="2.2" fill="${e(c[1])}"/></g>`}).join('')}
  sv.querySelectorAll('.nv-sd g').forEach(o=>{const p=D.de[o.dataset.p]?.[k];o.style.opacity=p?1:0;if(p)o.style.transform=`translate(${x.toFixed(1)}px,${g.Y(p.pos).toFixed(1)}px)`});
  el.querySelectorAll('.nv-fmr li').forEach(l=>l.classList.toggle('nv-ac',A.includes(l.dataset.p)));
  el.querySelectorAll('.nv-fmq button').forEach(b=>b.setAttribute('aria-pressed',A.includes(b.dataset.v)))}

// ───── andar: troca o quadro no lugar (sem remontar a tela), para as linhas e as barras deslizarem
const passo=()=>vel===2?820:1650,desliza=()=>vel===2?430:780;
function atB(el,D){const fim=k>=D.n-1,q=s=>el.querySelector(s),a=q('[data-a="nv-fpas"][data-v="-1"]'),p=q('[data-a="nv-fpas"][data-v="1"]'),v=q('.nv-fve'),t=q('.nv-fpl');
  if(a)a.disabled=!k;if(p)p.disabled=fim;if(v){v.textContent=vel+'x';v.setAttribute('aria-label',`Velocidade ${vel}x. Trocar`)}
  if(t){const x=txToca(fim);if(t.dataset.s!==x[2]){t.dataset.s=x[2];t.innerHTML=x[0];t.setAttribute('aria-label',x[1])}}}
// pontos que sobem contando (só de um quadro para o seguinte, com animação ligada)
function corre(st,D,de,para,ms){cancelAnimationFrame(raf);const L=[];st.querySelectorAll('.nv-fmr li').forEach(li=>{const a=D.de[li.dataset.p]?.[de],b=D.de[li.dataset.p]?.[para];if(a&&b&&a.pts!==b.pts)L.push([li.querySelector('.nv-pt'),a.pts,b.pts])});if(!L.length)return;
  const t0=performance.now(),f=t=>{const q=Math.min(1,(t-t0)/ms),z=1-(1-q)**3;L.forEach(([n,a,b])=>{n.textContent=Math.round(a+(b-a)*z)});if(q<1&&st.isConnected)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function poe(el,D,i,suave){const ant=k;i=Math.max(0,Math.min(D.n-1,i));k=i;const st=el.querySelector('.nv-fm');if(!st)return;suave=suave&&!calmo();const t=D.E[i],anda1=suave&&i===ant+1;
  st.style.setProperty('--d',(suave?desliza():110)+'ms');el.querySelector('.nv-fmf')?.style.setProperty('--d',(suave?desliza():110)+'ms');cancelAnimationFrame(raf);
  st.querySelector('.nv-fmt').textContent=t.titulo;st.querySelector('.nv-fmd').textContent=curta(t.data);const c=st.querySelector('.nv-fmn');c.textContent=`${i+1}/${D.n}`;c.setAttribute('aria-label',`Bateria ${i+1} de ${D.n}`);
  const lg=st.querySelector('.nv-fml'),h=legenda(D,i);if(lg.innerHTML!==h){lg.innerHTML=h;if(suave&&D.vir[i].length)pula(lg.firstElementChild,'translateX(-20px)')}
  st.querySelectorAll('.nv-fmr li').forEach(li=>{const x=D.de[li.dataset.p]?.[i];li.classList.toggle('nv-fno',!x);li.classList.remove('nv-pis');if(!x)return;li.style.setProperty('--p',x.pos-1);
    const ps=li.querySelector('.nv-ps'),pt=li.querySelector('.nv-pt'),mv=li.querySelector('.nv-fdl');if(ps){ps.textContent=x.pos;li.style.setProperty('--w',(x.pts/D.max).toFixed(4))}if(pt)pt.textContent=x.pts;if(mv)mv.outerHTML=selo(x,i);
    if(anda1&&x.antes!=null&&x.antes>x.pos){void li.offsetWidth;li.classList.add('nv-pis')}});
  if(anda1)corre(st,D,ant,i,Math.min(620,desliza()));
  const pa=st.querySelector('.nv-fmp');if(pa)pa.setAttribute('aria-label',falado(D,i));const tb=st.querySelector('.nv-fmk tbody');if(tb)tb.innerHTML=corpoK(D,i);
  const sl=el.querySelector('.nv-fmx');if(sl){sl.style.setProperty('--x',(i/(D.n-1)).toFixed(4));sl.setAttribute('aria-valuenow',i+1);sl.setAttribute('aria-valuetext',t.titulo);sl.querySelectorAll('.nv-fxk').forEach((q,j)=>q.classList.toggle('nv-on',j<=i))}
  pintaL(el,D);atB(el,D)}
// a tela está mesmo à vista? (no topo da pilha, aba aberta); coberta = folha ou tela cheia por cima (o filme espera, sem andar)
const vivo=el=>el.isConnected&&!document.hidden&&!(el.closest('.corte')||el).classList.contains('fora');
const coberta=()=>!!S.raiz?.querySelector('.folha,.cheia');
function pausa(){toca=false;clearTimeout(relogio);relogio=0;const a=aberta;if(a?.el.isConnected)atB(a.el,dados())}
function anda(espera){clearTimeout(relogio);const a=aberta;if(!toca||!a)return;const D=dados();
  relogio=setTimeout(()=>{if(!toca||aberta!==a)return;if(!vivo(a.el))return pausa();if(coberta())return anda(500);if(k>=D.n-1)return pausa();poe(a.el,D,k+1,true);if(k>=D.n-1)return pausa();anda()},espera??passo()+(D.vir[k].length?vel===2?420:850:0))}
// ao tocar, o palco inteiro tem de estar à vista: rola só o que faltar (o que está acima dele, como o seletor de versão, continua na tela se couber)
function mostra(el){const st=el.querySelector('.nv-fm'),r=el.querySelector('.rol');if(!st||!r)return;const a=st.getBoundingClientRect(),b=r.getBoundingClientRect(),fx=el.querySelector('.fixo'),topo=b.top+58,
    // o pé da área livre: o alto da faixa dos controles; sem ela (um quadro só), acima da barra do menu com folga para o botão do meio
    fundo=fx&&fx.offsetHeight?fx.getBoundingClientRect().top-6:b.bottom-(parseFloat(getComputedStyle(r).paddingBottom)||0)-10,alto=a.height>fundo-topo;
  // já está bom: o palco cabe e está inteiro à vista; ou é maior que a área livre e ela está toda dentro dele (a pessoa rolou para ver os últimos: não puxa de volta)
  if(alto?a.top<=topo+1&&a.bottom>=fundo-1:a.top>=topo&&a.bottom<=fundo)return;
  // palco maior que a área livre: vindo de cima, ou de bem depois dele, mostra o alto (bateria, legenda e os primeiros); com o pé dele ainda na tela, só encosta o pé
  const d=alto?(a.top>topo||a.bottom<topo+120?a.top-topo:a.bottom-fundo):(a.top<topo?a.top-topo:a.bottom-fundo);r.scrollTo({top:Math.max(0,r.scrollTop+d),behavior:calmo()?'auto':'smooth'})}

// a tabela inteira à vista sem rolar: a altura de cada linha sai do espaço que sobra entre a legenda e os controles (medido, então vale para qualquer menu e aparelho)
function encaixaAltura(el,D){const st=el.querySelector('.nv-fm'),p=st?.querySelector('.nv-fmp'),r=el.querySelector('.rol');if(!p||!r)return;const fx=el.querySelector('.fixo'),pe=st.classList.contains('nv-vlinhas')?20:0;
  const fundo=fx?.offsetHeight?fx.getBoundingClientRect().top:r.getBoundingClientRect().bottom-(parseFloat(getComputedStyle(r).paddingBottom)||0),livre=fundo-(p.getBoundingClientRect().top+r.scrollTop)-6-pe;
  st.style.setProperty('--h',Math.max(HMIN,Math.min(32,Math.floor(livre/D.nomes.length*2)/2-2))+'px')}

function liga(el,ctx){const D=dados(),eu={ctx,el};aberta=eu;let ro=null,arr=null;const mede=()=>{if(!el.isConnected)return;const s=el.querySelector('.nv-fm'),a=s?.style.getPropertyValue('--h');encaixaAltura(el,D);if(s&&a!==s.style.getPropertyValue('--h'))desenha(el,D)};
  encaixaAltura(el,D);const tq=setTimeout(mede,360),rh=typeof ResizeObserver==='function'?new ResizeObserver(mede):null;[el.querySelector('.rol'),el.querySelector('.fixo')].forEach(x=>x&&rh?.observe(x));
  // a tela foi refeita no meio do filme (dados novos, largura): segue tocando; saiu e voltou depois: fica parada onde estava
  if(saiu){if(!toca&&Date.now()-saiu<600&&k<D.n-1&&D.n>1&&!lista)toca=true;saiu=0}atB(el,D);
  const sv=el.querySelector('.nv-fmg');if(sv){desenha(el,D);if(typeof ResizeObserver==='function'){let w=sv.clientWidth;ro=new ResizeObserver(()=>{if(sv.isConnected&&Math.abs(sv.clientWidth-w)>1){w=sv.clientWidth;desenha(el,D)}});ro.observe(sv)}}
  // arrastar a linha do tempo; no gráfico de linhas também, mas só depois de o dedo andar de lado (para não brigar com a rolagem)
  const fr=ev=>{const r=arr.ref.getBoundingClientRect(),g=arr.geo;return Math.round((g?(ev.clientX-r.left-g.X(0))/Math.max(1,g.X(D.n-1)-g.X(0)):(ev.clientX-r.left)/Math.max(1,r.width))*(D.n-1))};
  const mexe=ev=>{if(!arr)return;if(!arr.on){if(Math.abs(ev.clientX-arr.x0)<9)return;arr.on=1;pausa()}const i=fr(ev);if(i!==k)poe(el,D,i,false)};
  el.addEventListener('pointerdown',ev=>{if(D.n<2)return;const s=ev.target.closest?.('.nv-fmx'),g=!s&&ev.target.closest?.('.nv-fmg');if(!s&&!g)return;
    arr=s?{ref:s.querySelector('.nv-fxt'),on:1}:{ref:g,geo:g.geo,on:0,x0:ev.clientX};if(g&&!g.geo){arr=null;return}try{(s||g).setPointerCapture(ev.pointerId)}catch(_){}if(s){pausa();mexe(ev);mostra(el)}});
  el.addEventListener('pointermove',mexe);const solta=()=>{arr=null};el.addEventListener('pointerup',solta);el.addEventListener('pointercancel',solta);
  el.addEventListener('keydown',ev=>{if(!ev.target.closest?.('.nv-fmx'))return;const i={ArrowLeft:k-1,ArrowDown:k-1,ArrowRight:k+1,ArrowUp:k+1,Home:0,End:D.n-1}[ev.key];if(i==null)return;ev.preventDefault();pausa();poe(el,D,i,false);mostra(el)});
  let tm=0;if(toca){tm=setTimeout(()=>el.isConnected&&vivo(el)&&mostra(el),320);anda(1150)}
  return()=>{clearTimeout(tm);clearTimeout(tq);rh?.disconnect();if(aberta===eu){clearTimeout(relogio);relogio=0;cancelAnimationFrame(raf);aberta=null;if(toca){toca=false;saiu=Date.now()}}ro?.disconnect()}}

acao('nv-ftoca',()=>{const a=aberta;if(!a)return;const D=dados();if(toca)return pausa();let esp=260;if(k>=D.n-1){poe(a.el,D,0,false);esp=900}toca=true;atB(a.el,D);mostra(a.el);anda(esp)});
acao('nv-fpas',v=>{const a=aberta;if(!a)return;pausa();poe(a.el,dados(),k+(+v||0),true);mostra(a.el)});
acao('nv-fvel',()=>{vel=vel===1?2:1;const a=aberta;if(a)atB(a.el,dados())});
acao('nv-fvai',v=>{const a=aberta;if(!a)return;pausa();poe(a.el,dados(),+v||0,false);mostra(a.el)});
acao('nv-flista',()=>{pausa();lista=!lista;aberta?.ctx.refaz()});
acao('nv-fver',v=>{if(!VERS.some(q=>q[0]===v))return;pausa();setOpcao?.('filme',v);lista=false;const a=aberta;if(a){a.ctx.args=a.ctx.args.filter(x=>!VERS.some(q=>q[0]===x));a.ctx.refaz()}});
// acender ou apagar uma linha: a primeira escolha parte do que já estava aceso; a quinta tira a mais antiga
acao('nv-fpin',n=>{const a=aberta;if(!a)return;const D=dados();pins??=acesos(D,k);const i=pins.indexOf(n);if(i>=0)pins.splice(i,1);else{pins.push(n);if(pins.length>MAXA)pins.shift()}pintaL(a.el,D)});

registra({rota:'filme',titulo:'Filme do campeonato',tipo:'tela',monta,liga,
  entrada:{area:'campeonato',secao:'campeonato',curto:'Filme',icone:'filme',sub:'A tabela, bateria a bateria',ordem:12,dado:()=>{const n=S.D?.R?.length||0;return n?pl(n,'bateria','baterias'):''}},
  fotos:['filme','filme:linhas','filme:torre:7','filme:linhas:7','filme:lista','teste:filme','teste:filme:linhas','vazio:filme']});
