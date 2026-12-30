// Simulador de título: a conta de hoje ('titulo') e a mesa de simulação ('titulo:montar')
import{registra,acao,encaixa,tela,S,e,ic,capa,cores,pl,mil,aviso,calmo,SOLTA}from'../base.js';
import{quadro,faltas,chances,regras,chave,valeTitulo,ano,confere}from'./fonte.js';
import{comSelo,cedo,N,lista,cod,curto,tam,flip,pula,vibra}from'./pecas.js';

// ───── o que diz a faixa "Campeão se…"
function frase(q){const s=q.se;
  if(!s)return{tab:'Ainda é cedo',fr:'Ninguém largou ainda',sb:'Depois da primeira bateria, a conta do título aparece aqui.'};
  if(s.tipo==='campeao')return{tab:'Campeão',fr:N(s.nome),h:s.nome,ok:1,sb:s.vice?(s.margem?`${mil(q.linhas[0].pontos)} pontos, ${s.margem} à frente de ${e(s.vice)}.`:`Empatou em pontos com ${e(s.vice)} e levou no desempate.`):''};
  if(s.tipo==='antecipado')return{tab:'Campeão',fr:N(s.nome),h:s.nome,ok:1,sb:`Título garantido com ${pl(s.sobra,'bateria','baterias')} de antecedência.`};
  if(s.tipo==='ultima'){const p=s.precisa;return{tab:s.pos?'Campeão se':'Tudo aberto',h:s.lider,
    fr:s.pos?`${N(s.lider)} ${s.pos===1?'vencer a última':s.pos>=q.linhas.length?'pontuar na última':`chegar em ${s.pos}º ou melhor`}`:'Decide na última bateria',
    sb:p?`${e(s.rival)} leva se vencer${p.comVolta?' com a melhor volta':''} e ${e(s.lider)} ${p.q?`ficar de ${p.q}º para trás`:'não pontuar'}.`:`${e(s.rival)} já não depende só de si.`}}
  const t=s.k==null?'':s.k===s.de?(s.de===2?'as duas':`todas as ${s.de}`):`${s.k} das ${s.de}`;
  return{tab:s.k?'Campeão se':'Tudo aberto',h:s.lider,fr:s.k?`${N(s.lider)} vencer ${t} que faltam`:`${s.vivos.length} pilotos na briga`,
    sb:(s.k?'Sem depender de ninguém. ':'')+(s.cedo?`A conta pode fechar na ${e(s.cedo.rot)}.`:`${s.vivos.length} ainda podem ser campeões.`)}}
const faixa=(q,cap)=>{const f=frase(q),g=f.ok?tam(f.h,cap?17:13.5,cap?74:90):null;return`<div class="nv-se${f.ok?' nv-ok':''}"><b class="T nv-tab">${f.tab}</b>${cap&&f.h?`<span class="nv-hm">${capa(f.h,cap)}</span>`:''}<p class="T nv-fr"${g?` style="${g.st}"`:''}>${g?`<span class="N">${g.h}</span>`:f.fr}</p>${f.sb?`<p class="nv-su">${f.sb}</p>`:''}</div>`};

// ───── a conta de hoje
function estado(){const D=S.D,T='Simulador de título';
  if(!valeTitulo())return tela(T,cedo('O teste não valeu título','As duas baterias de setembro de 2026 foram só para esquentar os motores. A conta do título começa com a temporada.'),{fundo:'am'});
  if(!D.R.length)return tela(T,cedo('Ainda é cedo','Ninguém largou. Depois da primeira bateria, aqui aparece quem pode ser campeão e o que cada um precisa fazer.'),{fundo:'am'});
  const q=quadro(),F=faltas(),viv=q.linhas.filter(l=>l.vivo),mx=Math.max(1,...q.linhas.map(l=>l.max)),fora=q.linhas.filter(l=>!l.vivo),lid=[...q.linhas].sort((a,b)=>b.min-a.min)[0],fim=!F.length;
  const linha=(l,i)=>`<button class="${l.vivo||fim?'':'nv-fo'}${l.nome===S.eu?' nv-eu':''}" data-ir="piloto:${e(l.nome)}" style="--a:${l.pontos/mx*100}%;--b:${l.max/mx*100}%;--i:${i}" aria-label="${e(l.nome)}: ${l.pontos} pontos hoje, pode chegar a ${l.max}${l.vivo?'':', fora da briga'}"><span class="nv-nm"><b${curto(l.nome).length>9?' class="nv-lg"':''}>${e(curto(l.nome))}</b><i class="n">${l.pontos}</i></span><span class="nv-tr cresce"><u></u><i></i></span><b class="n nv-mx">${l.vivo||fim?l.max:'fora'}</b></button>`;
  const corpo=`<section class="tit am nv-th" data-vi><h1 class="T">${fim?`O título de ${ano()}`:`Quem leva ${ano()}?`}</h1>${comSelo(fim?`${D.R.length} baterias, temporada fechada`:`${F.length===1?'falta 1 bateria':`faltam ${F.length} baterias`}, ${q.emJogo} pontos em jogo`)}
    ${q.decidido?`<div class="nv-viv nv-um"><span class="nv-hm bate">${capa(q.campeao,150)}</span><b class="T">campeão<br>${fim?'do ano':'antecipado'}</b></div>`:`<div class="nv-viv${viv.length>9?' nv-dd':''}"><b class="T nv-num bate">${viv.length}</b><span><b class="T">ainda podem<br>ser campeões</b>${viv.length>7?'':`<span class="nv-hs">${viv.map(l=>capa(l.nome,34)).join('')}</span>`}</span></div>${viv.length>7?`<div class="nv-hs nv-hsl">${viv.slice(0,24).map(l=>capa(l.nome,30)).join('')}</div>`:''}`}</section>
  ${faixa(q,58)}
  <section class="bk br" data-vi><h2>Na matemática</h2><p class="s">${fim?'Como terminou.':`Preto é o que cada um tem hoje. Listrado é até onde ainda dá para chegar.${fora.length?` A linha marca os ${lid.min} pontos que ${e(lid.nome)} já garantiu.`:''}`}</p>
    <div class="nv-alc${fora.length&&!fim?' nv-ref':''}" style="--pi:${lid.min/mx*100}%"><div class="nv-h"><span>hoje</span><span></span><span>${fim?'final':'pode chegar a'}</span></div>${q.linhas.map(linha).join('')}</div>
    ${D.R.length<4?`<p class="nv-nota">Ainda é cedo: com ${pl(D.R.length,'bateria','baterias')}, todo mundo está vivo.</p>`:fora.length?`<p class="s" style="margin-top:14px">${lista(fora.map(l=>e(l.nome)))} já não ${fora.length>1?'alcançam':'alcança'} ${e(lid.nome)}, nem vencendo tudo com a melhor volta.</p>`:''}</section>
  ${fim?'':`<i id="nv-chv" class="nv-vig"></i><section class="bk asf" id="nv-ch" hidden><h2>Chance de título</h2><p class="s">Simulação de 1.500 finais de temporada pela força de cada um. Não conta descarte nem melhor volta.</p><div class="hbs"></div></section>`}`;
  return tela(T,corpo,{fundo:'cz',fixo:fim?'':`<div class="nv-pf2"><button class="bt a nv-larga" data-ir="titulo:montar">${ic('play')}Simular as próximas baterias</button></div>`})}

// ───── mesa de simulação
let ST={ch:'',sim:[],i:0,ras:null};
const st=()=>{const c=chave();if(ST.ch!==c)ST={ch:c,sim:[],i:0,ras:null};const n=faltas().length;ST.i=Math.max(0,Math.min(ST.i,ST.sim.length,n-1));return ST};
const copia=b=>({ordem:[...b.ordem],fora:[...b.fora],volta:b.volta});
// a bateria em tela: a simulada, ou um rascunho (repete a anterior; a primeira segue o campeonato)
const atual=()=>{const s=st();if(s.i<s.sim.length)return s.sim[s.i];return s.ras??=s.i?{...copia(s.sim[s.i-1])}:{ordem:S.D.L.map(p=>p.name),fora:[],volta:null}};
const valendo=()=>{const s=st();return s.i<s.sim.length};
const firma=()=>{const s=st();if(s.i===s.sim.length&&s.ras){s.sim.push(s.ras);s.ras=null}};
const pontosDe=(b,n)=>{const R=regras(),k=b.ordem.indexOf(n);return k<0?null:(R.points[k]||0)+(b.volta===n?R.best||0:0)};
const linhasCheg=()=>{const b=atual(),li=(n,k)=>{const p=pontosDe(b,n);return`<li data-p="${e(n)}" class="${k==null?'nv-fo':''}${b.volta===n?' nv-mv':''}" style="${cores(n)}" aria-label="${e(n)}${k==null?', não corre':`, ${k+1}º`}${b.volta===n?', melhor volta':''}"><b class="T nv-ps">${k==null?'':k+1}</b><span class="nv-hm">${capa(n,26)}</span><b class="T N nv-nm${curto(n).length>9?' nv-lg':''}">${e(curto(n))}</b><span class="nv-pt n">${b.volta===n?ic('crono'):''}${p==null?'–':'+'+p}</span></li>`};
  return b.ordem.map(li).join('')+`<li class="nv-sep"><span>${b.fora.length?'não correu':'solte aqui quem não corre'}</span></li>`+b.fora.map(n=>li(n)).join('')};
const linhasTorre=q=>q.linhas.map((l,i)=>{const d=l.posAntes-l.pos;return`<li data-p="${e(l.nome)}" class="${i?'':'nv-li'}${l.vivo?'':' nv-fo'}${l.nome===S.eu?' nv-eu':''}" style="${cores(l.nome)}" aria-label="${l.pos}º ${e(l.nome)}, ${l.pontos} pontos${l.vivo?'':', fora da briga'}"><b class="n nv-ps">${l.pos}</b><i class="nv-cr"></i><b class="T nv-cd">${cod(l.nome)}</b><b class="n nv-pt">${l.pontos}</b><i class="nv-dl ${d>0?'nv-sob':d<0?'nv-cai':''}">${d?Math.abs(d):''}</i></li>`}).join('');
const fichas=()=>{const s=st();return faltas().map((f,j)=>`<button data-a="nv-sim" data-v="vai:${j}" class="${j<s.sim.length?'nv-ok':''}${j===s.i?' nv-at':''}${j>s.sim.length?' nv-trv':''}" aria-pressed="${j===s.i}" aria-label="${e(f.rot)}${j<s.sim.length?', simulada':''}"><span>Etapa ${e(f.etapa)}</span><b class="T">Bateria ${e(f.bat)}</b>${j<s.sim.length?ic('ok'):''}</button>`).join('')};
const controles=()=>{const s=st(),n=faltas().length,ult=s.i===n-1,fim=s.sim.length===n&&ult;return`<div class="nv-pf2"><div class="nv-ctl"><button class="nv-b" data-a="nv-sim" data-v="sorteia">Sortear</button><button class="nv-b" data-a="nv-sim" data-v="forca">Favoritos</button><button class="nv-b" data-a="nv-sim" data-v="limpa"${s.sim.length||s.i?'':' disabled'}>Limpar</button><button class="bt a" data-a="nv-sim" data-v="${fim?'zera':'prox'}">${fim?'De novo':ult?'Fechar':'Próxima'}${fim?'':ic('vai')}</button></div></div>`};
const titCol=()=>{const s=st(),F=faltas();return[`<b>${e(F[s.i].rot)}</b><span>${valendo()?'simulada: arraste para mudar':'arraste para montar a chegada'}</span>`,`<b>Campeonato</b><span>${s.sim.length?`com ${s.sim.length} de ${F.length} simuladas`:'como está hoje'}</span>`]};
function montar(pre){const D=S.D,F=faltas();if(!F.length||!D.R.length||!valeTitulo())return estado();
  if(pre!=null){ST.ch='';const z=st(),f=n=>D.P[n]?.elo||0,o=D.L.map(p=>p.name).sort((a,b)=>f(b)-f(a));for(let k=0;k<Math.min(+pre||0,F.length);k++)z.sim.push({ordem:[...o.slice(k%3),...o.slice(0,k%3)],fora:[],volta:o[k%2]});z.i=Math.min(z.sim.length,F.length-1)} // só para as fotos: 'titulo:montar:5'
  const s=st(),q=quadro(s.sim.map(b=>({ordem:b.ordem,volta:b.volta}))),tc=titCol();
  return tela('Simulador',`<div class="nv-sim${valendo()?'':' nv-ras'}" style="--n:${D.L.length}"><div class="nv-pres">${faixa(q)}</div><div class="hz nv-bats">${fichas()}</div>
    <div class="nv-cols"><div><p class="nv-ct" id="nv-c1">${tc[0]}</p><ol class="nv-cheg" aria-label="Ordem de chegada">${linhasCheg()}</ol></div><div><p class="nv-ct" id="nv-c2">${tc[1]}</p><ol class="nv-torre" aria-label="Campeonato simulado">${linhasTorre(q)}</ol></div></div>
    <p class="nv-dica">Toque num piloto para dar a ele a melhor volta. Abaixo da linha, quem não corre.</p></div>`,{fundo:'esc',cab:'#fff',fixo:controles()})}
// repinta a mesa sem remontar a tela (mantém a rolagem e anima a torre)
function pinta(raiz,o={}){const m=raiz.querySelector('.nv-sim');if(!m)return;const s=st(),q=quadro(s.sim.map(b=>({ordem:b.ordem,volta:b.volta}))),se=m.querySelector('.nv-se'),antes=se.querySelector('.nv-fr').innerHTML,era=se.classList.contains('nv-ok'),tc=titCol();
  m.classList.toggle('nv-ras',!valendo());se.outerHTML=faixa(q);const nv=m.querySelector('.nv-se');if(nv.querySelector('.nv-fr').innerHTML!==antes)pula(nv.querySelector('.nv-fr'));if(!era&&nv.classList.contains('nv-ok')){pula(nv,'scale(1.06)');vibra()}
  m.querySelector('.nv-bats').innerHTML=fichas();if(o.rola)m.querySelector('.nv-bats .nv-at')?.scrollIntoView({block:'nearest',inline:'center',behavior:calmo()?'auto':'smooth'});
  m.querySelector('#nv-c1').innerHTML=tc[0];m.querySelector('#nv-c2').innerHTML=tc[1];
  const cg=m.querySelector('.nv-cheg');if(o.flip)flip(cg,linhasCheg(),300);else if(!o.semCheg)cg.innerHTML=linhasCheg();
  flip(m.querySelector('.nv-torre'),linhasTorre(q));const c=raiz.querySelector('.fixo .nv-pf2');if(c)c.outerHTML=controles();if(s.sim.length===1&&s.i===0)confere(q,s.sim.map(b=>({ordem:b.ordem,volta:b.volta})))}
const embaralha=v=>{for(let i=v.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[v[i],v[j]]=[v[j],v[i]]}return v};
acao('nv-sim',(v,b)=>{const raiz=b.closest('.corte')||b.closest('.dentro')||S.raiz,s=st(),F=faltas(),[c,x]=v.split(':');
  if(c==='vai'){const j=+x;if(j>s.sim.length)return aviso('Simule a bateria anterior primeiro.');if(j===s.i)return;s.i=j;s.ras=null;return pinta(raiz,{rola:1})}
  if(c==='prox'){firma();if(s.i<F.length-1){s.i++;s.ras=null}return pinta(raiz,{rola:1})}
  if(c==='zera'){s.sim=[];s.i=0;s.ras=null;return pinta(raiz,{rola:1,flip:1})}
  if(c==='limpa'){s.sim.length=Math.min(s.sim.length,s.i);s.ras=null;if(s.i>s.sim.length)s.i=s.sim.length;return pinta(raiz,{flip:1})}
  const bt=atual();
  if(c==='sorteia'){embaralha(bt.ordem);if(bt.volta&&!bt.ordem.includes(bt.volta))bt.volta=null;bt.volta=bt.ordem[Math.random()*Math.min(4,bt.ordem.length)|0]||null}
  if(c==='forca'){const f=n=>S.D.P[n]?.elo||0;bt.ordem.sort((a,z)=>f(z)-f(a));bt.volta=bt.ordem[0]||null}
  firma();vibra();pinta(raiz,{flip:1})});

// arrastar para ordenar: só transform; os vizinhos abrem espaço; solta e a torre se reordena
function arrasto(raiz){const rol=raiz.querySelector('.rol'),m=raiz.querySelector('.nv-sim');if(!m)return;let g=null,qd=0;
  const lista=()=>m.querySelector('.nv-cheg');
  const move=()=>{if(!g)return;const dy=g.cy-g.y+(rol.scrollTop-g.s0),d=Math.max(g.tops[0]-g.tops[g.i],Math.min(g.tops[g.n-1]-g.tops[g.i],dy));g.d=d;g.li.style.transform=`translateY(${d}px) scale(1.035)`;
    const c=g.tops[g.i]+d;let k=0;for(let j=0;j<g.n;j++)if(j!==g.i&&(g.tops[j]<c-(j<g.i?g.h/2:-g.h/2)))k++;
    if(k!==g.k){g.k=k;g.its.forEach((x,j)=>{if(j===g.i)return;const sft=j>g.i&&j<=k?-g.passo:j<g.i&&j>=k?g.passo:0;x.style.transform=sft?`translateY(${sft}px)`:''})}};
  const beira=()=>{if(!g||!g.on)return;const r=rol.getBoundingClientRect(),topo=r.top+150,pe=r.bottom-140,v=g.cy<topo?-Math.min(14,(topo-g.cy)/5):g.cy>pe?Math.min(14,(g.cy-pe)/5):0;if(v){rol.scrollTop+=v;move()}qd=requestAnimationFrame(beira)};
  const ini=ev=>{const li=ev.target.closest('.nv-cheg li[data-p]');if(!li||g||ev.button>0)return;const ol=lista(),its=[...ol.children],tops=its.map(x=>x.offsetTop);
    g={li,its,tops,n:its.length,i:its.indexOf(li),k:its.indexOf(li),y:ev.clientY,cy:ev.clientY,s0:rol.scrollTop,t:performance.now(),id:ev.pointerId,h:li.offsetHeight,passo:its.length>1?tops[1]-tops[0]:li.offsetHeight,on:false,d:0};try{ol.setPointerCapture(ev.pointerId)}catch(_){}};
  const mov=ev=>{if(!g||ev.pointerId!==g.id)return;g.cy=ev.clientY;if(!g.on){if(Math.abs(g.cy-g.y)<7)return;g.on=true;g.li.classList.add('nv-pega');lista().classList.add('nv-arr');vibra();qd=requestAnimationFrame(beira)}move();ev.preventDefault()};
  const fim=ev=>{if(!g||ev.pointerId!==g.id)return;const q=g;g=null;cancelAnimationFrame(qd);const ol=lista(),nome=q.li.dataset.p,bt=atual();ol.classList.remove('nv-arr');
    if(!q.on){if(ev.type!=='pointerup'||performance.now()-q.t>500)return; // toque: melhor volta
      if(!bt.ordem.includes(nome))return aviso('Arraste para cima da linha para colocar na corrida.');bt.volta=bt.volta===nome?null:nome;firma();vibra();return pinta(raiz)}
    const de=q.tops[q.i]+q.d,nomes=q.its.map(x=>x.dataset.p||'|');nomes.splice(q.k,0,nomes.splice(q.i,1)[0]);const c=nomes.indexOf('|');
    if(ev.type==='pointerup'&&q.k!==q.i){bt.ordem=nomes.slice(0,c);bt.fora=nomes.slice(c+1);if(bt.volta&&!bt.ordem.includes(bt.volta))bt.volta=null;firma();vibra()}
    pinta(raiz);const li=[...lista().children].find(x=>x.dataset.p===nome);if(li&&!calmo())li.animate([{transform:`translateY(${de-li.offsetTop}px) scale(1.035)`,background:'#ffd500'},{transform:'none',background:'#ffd500'}],{duration:220,easing:SOLTA})};
  m.addEventListener('pointerdown',ini);m.addEventListener('pointermove',mov);m.addEventListener('pointerup',fim);m.addEventListener('pointercancel',fim);
  // o navegador não pode rolar a página durante o arrasto
  const tm=ev=>{if(g?.on)ev.preventDefault()};m.addEventListener('touchmove',tm,{passive:false});
  return()=>{cancelAnimationFrame(qd);g=null}}

registra({rota:'titulo',titulo:'Simulador de título',tipo:'tela',
  monta(ctx){return ctx.args[0]==='montar'?montar(ctx.args[1]):estado()},
  liga(el,ctx){if(ctx.args[0]==='montar'){el.querySelector('.nv-bats .nv-at')?.scrollIntoView({block:'nearest',inline:'center'});return arrasto(el)}
    // a conta das chances é a mais pesada da tela: só roda quando a pessoa rola até lá, e fora do caminho do toque
    const box=el.querySelector('#nv-ch'),vig=el.querySelector('#nv-chv');if(!box||!vig)return;let t=0,io=null;
    const faz=()=>{const c=chances().filter(x=>x.chance>=.005).slice(0,6);if(!c.length||!box.isConnected)return;const pc=v=>v<.01?'<1%':Math.round(v*100)+'%';
      box.querySelector('.hbs').innerHTML=c.map((x,i)=>`<button data-ir="piloto:${e(x.nome)}" aria-label="${e(x.nome)}, ${pc(x.chance)}"><span><b style="font-weight:600">${e(curto(x.nome))}</b></span><span class="cresce" style="--i:${i};--bc:#ffd500"><i style="width:${Math.max(1,x.chance*100)}%"></i></span><span class="n">${pc(x.chance)}</span></button>`).join('');box.hidden=false;box.classList.add('vi')};
    const chama=()=>{io?.disconnect();t=setTimeout(()=>(window.requestIdleCallback||setTimeout)(faz,{timeout:1200}),350)};
    if(typeof IntersectionObserver==='function'){io=new IntersectionObserver(l=>l.some(x=>x.isIntersecting)&&chama(),{rootMargin:'0px 0px 160px 0px'});io.observe(vig)}else chama();return()=>{clearTimeout(t);io?.disconnect()}},
  entrada:{secao:'campeonato',sub:'Quem ainda pode ser campeão',ordem:10},
  fotos:['titulo','titulo:montar','titulo:montar:7','teste:titulo','vazio:titulo']});

// atalho no topo do ranking: a faixa "Campeão se…" leva ao simulador
encaixa('ranking:topo',()=>{if(!valeTitulo()||!S.D.R.length||!faltas().length)return'';const f=frase(quadro());return`<button class="nv-atl toc" data-ir="titulo"><b class="T nv-tab">${f.tab}</b><span class="T nv-fr">${f.fr}</span>${ic('vai')}</button>`});
