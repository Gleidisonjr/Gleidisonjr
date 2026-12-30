// Rivalidades: confronto direto de dois pilotos ('rival', 'rival:A:B') e o quadro "quem é freguês de quem"
import{registra,acao,encaixa,tela,S,e,ic,capa,cor,cores,pl,mil,curta,etapaDe,batDe,nave,tm}from'../base.js';
import{linha}from'../graf.js';
import{confronto,freguesia,pares,acumulado}from'./fonte.js';
import{comSelo,cedo,cod,curto,tam}from'./pecas.js';

const coresB=(a,b)=>{const x=cor(a),y=cor(b);return x[0]===y[0]?`--ca:${y[1]};--cb:${y[0]}`:cores(b)};
const par=args=>{const D=S.D,A=D.P[args[0]]||D.P[S.eu]||D.L[0];if(!A)return[];let B=D.P[args[1]];if(!B||B===A)B=S.K.rival(D,A)?.q||D.L.find(q=>q!==A);return[A,B]};
const pos=x=>x.pos?x.pos+'º':'NC';
const etapas=d=>new Set(d.map(q=>q.data)).size;
const MS={}; // dados de cada rota aberta, para os toques nos gráficos
function monta(ctx){const T='Rivalidades',D=S.D;if(D.L.length<2)return tela(T,cedo('Rivalidade pede dois','Quando dois pilotos dividirem uma bateria, o confronto direto aparece aqui.'),{fundo:'am'});
  const[A,B]=par(ctx.args),a=A.name,b=B.name,c=confronto(a,b)||{n:0,empates:0,a:{},b:{},duelos:[]},d=c.duelos,sq=c.sequencia,P=pares(),F=freguesia(),L=D.L,ult=d.length-1;
  // 1. placar
  const nomeBt=(n,l)=>{const g=tam(n,8.2,35,5.2);return`<button data-ir="rivalsel:${l}:${e(a)}:${e(b)}" aria-label="${e(n)}. Trocar de piloto"><b class="T N" style="${g.st}">${g.h}</b>${ic('baixo')}</button>`};
  const topo=`<div class="riv nv-rv" style="margin:0;height:204px"><div class="l" style="${cores(a)}"><span style="position:absolute;top:46px;left:0">${capa(a,116)}</span></div><div class="r" style="${coresB(a,b)}"><span style="position:absolute;top:46px;right:0">${capa(b,116)}</span></div><b class="T vs">${c.a.frente||0} a ${c.b.frente||0}</b></div>
  <div class="nv-rnm">${nomeBt(a,'a')}${nomeBt(b,'b')}</div>
  <div class="nv-rsub">${comSelo(c.n?`${pl(c.n,'bateria','baterias')} juntos${c.empates?`, ${pl(c.empates,'empate','empates')}`:''}.${sq&&sq.n>1?` ${e(curto(sq.nome))} vem de ${sq.n} seguidas na frente.`:''}`:'Ainda não dividiram uma bateria.')}</div>`;
  // 2. onde cada um ganha: barra dividida, amarelo à esquerda, branco à direita
  const cabo=(t,x,y,dica)=>x+y?`<div class="nv-cabo"><b class="n${x>=y?' nv-g':''}">${x}</b><div><span>${t}</span><u><i style="flex:${x}"></i><i style="flex:${y}"></i></u></div><b class="n${y>=x?' nv-g':''}">${y}</b></div>`:'';
  const onde=c.n?`<section class="bk esc nv-onde" data-vi><h2>Onde cada um ganha</h2><div class="leg"><span><i style="background:#ffd500"></i>${e(a)}</span><span><i style="background:#fff"></i>${e(b)}</span></div>
    ${cabo('chegou na frente',c.a.frente,c.b.frente)}${cabo('largou na frente',c.a.largada,c.b.largada)}${cabo('volta mais rápida',c.a.volta,c.b.volta)}${cabo('ritmo de corrida',c.a.ritmo,c.b.ritmo)}${cabo('mais regular',c.a.regular,c.b.regular)}${cabo('pódios nessas baterias',c.a.podios,c.b.podios)}${cabo('pontos nessas baterias',c.a.pontos,c.b.pontos)}
    ${c.difVolta!=null&&Math.abs(c.difVolta)>=5?`<p class="s" style="margin-top:14px">Na melhor volta, ${e(c.difVolta<0?a:b)} é ${S.K.f2(Math.abs(c.difVolta)/1000)} s mais rápido em média.</p>`:''}${c.n<4?`<p class="nv-nota">Ainda é cedo: ${pl(c.n,'bateria juntos','baterias juntos')} é pouco para cantar vitória.</p>`:''}</section>`:'';
  // 3. linha do tempo: a posição de cada um em cada bateria; quem chegou na frente fica aceso
  const leit=i=>{const q=d[i];return q?`<b class="T">${pos(q.a)} × ${pos(q.b)}</b><span>${e(q.titulo)}, ${curta(q.data)}<br>${q.vence?e(curto(q.vence))+' na frente':'empate'}</span>`:''};
  const tempo=d.length?`<section class="bk asf" data-vi><h2>Duelo a duelo</h2><div class="lei" id="nv-dl" aria-live="polite">${leit(ult)}</div>
    <div class="hz nv-dz"><div class="nv-duelos" data-nv="duelos" role="img" aria-label="Posição de ${e(a)} e de ${e(b)} em cada bateria que correram juntos" style="--q:${d.length};--e:${etapas(d)}"><div class="nv-dn"><span class="N">${cod(a)}</span><span class="N">${cod(b)}</span></div>${d.map((q,i)=>{const r=D.R.find(z=>z.id===q.id),n=r&&etapaDe(r),pri=!i||d[i-1].data!==q.data;return`<div class="nv-dc${i===ult?' nv-at':''}${pri?' nv-pri':''}"><em>${pri?(n||curta(q.data)):''}</em><i class="${q.vence===a?'nv-va':''}">${q.a.pos??'NC'}</i><i class="${q.vence===b?'nv-vb':''}">${q.b.pos??'NC'}</i></div>`}).join('')}</div></div>
    <p class="s">Toque ou arraste para ler cada bateria. Em cima, o número da etapa.</p></section>`:'';
  // 4. freguesia: os placares mais desiguais e o quadro de todos contra todos
  const tom=(v,n)=>n<3?'nv-t':v/n>=.8?'nv-t4':v/n>.6?'nv-t3':v/n>=.4?'nv-t2':v/n>.2?'nv-t1':'nv-t0';
  const fre=F.filter(x=>x.v>x.d).slice(0,3),mat=L.some(p=>L.some(q=>(P[p.name]?.[q.name]?.n||0)>=3));
  const quadro=`<section class="bk br" data-vi><h2>Quem é freguês de quem</h2>${fre.length?`<p class="s">Os placares mais desiguais em baterias juntos.</p><div class="nv-fre">${fre.map((x,i)=>`<button class="toc" data-troca="rival:${e(x.dono)}:${e(x.fregues)}" style="--i:${i}" aria-label="${e(x.dono)} ${x.v} a ${x.d} em ${e(x.fregues)}"><span class="nv-hm">${capa(x.dono,40)}</span><span class="nv-fn"><b class="T N" style="font-size:min(${tam(x.dono,6.9,38,4.4).fs}cqw,27px)">${e(x.dono)}</b><span>freguês: ${e(x.fregues)}</span></span><b class="T nv-pl">${x.v} a ${x.d}</b><span class="nv-hm">${capa(x.fregues,40)}</span></button>`).join('')}</div>`:`<p class="nv-nota">Ainda é cedo para falar em freguês: ninguém tem três baterias juntos com placar desigual.</p>`}
    ${mat?`<h3 class="h2 nv-h3">Todos contra todos</h3><p class="s">Na linha, quantas vezes o piloto chegou na frente do que está na coluna.</p><div class="lei nv-ml" id="nv-ml" aria-live="polite"><span>Toque num quadrado para ler o placar.</span></div>
    <div class="nv-mz"><div class="nv-mat" data-nv="mat" style="--q:${L.length}" role="img" aria-label="Quadro de todos contra todos: em cada linha, quantas vezes o piloto chegou na frente de cada adversário"><div class="nv-mh"><span></span>${L.map(p=>`<span>${cod(p.name)}</span>`).join('')}</div>${L.map(p=>`<div class="nv-mr"><span class="${p.name===S.eu?'nv-eu':''}">${cod(p.name)}</span>${L.map(q=>{if(p===q)return'<i class="nv-x"></i>';const z=P[p.name]?.[q.name];return z?`<i class="${tom(z.v,z.n)}">${z.n<3?'·':z.v}</i>`:'<i class="nv-t"></i>'}).join('')}</div>`).join('')}</div></div>
    ${L.length>12?'<p class="s" style="margin-top:8px">Arraste o quadro para o lado para ver todos.</p>':''}<div class="nv-esc"><i class="nv-t0"></i><i class="nv-t1"></i><i class="nv-t2"></i><i class="nv-t3"></i><i class="nv-t4"></i><span>de preto, apanha, a amarelo, manda. Ponto: menos de 3 baterias juntos.</span></div>
    <div id="nv-mb"></div>`:''}</section>`;
  // 3b. os dois na temporada inteira (o que a tela Comparar mostrava): números lado a lado e a curva de pontos
  const R=D.R,ln=(t,x,y,f=mil,inv)=>x==null&&y==null?'':`<div><b class="n${x!=null&&(y==null||(inv?x<=y:x>=y))?' nv-g':''}">${x==null?'–':f(x)}</b><span>${t}</span><b class="n${y!=null&&(x==null||(inv?y<=x:y>=x))?' nv-g':''}">${y==null?'–':f(y)}</b></div>`,
    ca=acumulado(A),cb=acumulado(B),mx=Math.ceil(Math.max(...ca,...cb,25)/50)*50,rot=[];R.forEach((r,i)=>{if(!i||R[i-1].date!==r.date)rot.push([i+(R[i+1]?.date===r.date?.5:0),etapaDe(r)?String(etapaDe(r)):curta(r.date)])});
  const temporada=`<section class="bk esc" data-vi><h2>${S.temp==='teste'?'Na pré-temporada':'Na temporada'}</h2><p class="s">Cada um no ${S.temp==='teste'?'dia':'ano'} inteiro, não só nas baterias juntos.</p><div class="nv-cmp">${ln('pontos',A.tot,B.tot)}${ln('vitórias',A.at(1),B.at(1))}${ln('pódios',A.pod,B.pod)}${ln('melhor volta',A.best,B.best,tm,1)}${ln('da melhor volta para a média',A.gap,B.gap,v=>'+'+S.K.f2(v/1000),1)}${ln('força no elo',Math.round(A.elo),Math.round(B.elo))}${ln('XP da carreira',A.xp,B.xp)}</div></section>
  ${R.length>1?`<section class="bk asf"><h2>Pontos ${S.temp==='teste'?'na pré-temporada':'na temporada'}</h2><div class="leg"><span><i style="background:#ffd500"></i>${e(curto(a))}</span><span><i style="background:#fff"></i>${e(curto(b))}</span></div>${linha({n:R.length,fundo:'#24272c',rot,alt:`Pontos acumulados de ${a} e de ${b}`,min:0,max:mx,series:[{v:ca,c:'#ffd500'},{v:cb,c:'#fff'}],le:i=>`<b class="T">${ca[i]} a ${cb[i]}</b><span>${e(R[i].title)}<br>${curta(R[i].date)}</span>`})}<p class="s">Já com o descarte de cada semestre, como no ranking. Toque ou arraste no gráfico.</p></section>`:''}`;
  MS[ctx.rota]={a,b,d,leit,L,P};
  return tela(T,`<div class="nv-rvt esc">${topo}</div>${onde}${tempo}${temporada}${quadro}`,{fundo:'cz',cab:'#fff'})}

// folha para trocar um dos lados
registra({rota:'rivalsel',titulo:'Trocar piloto',tipo:'folha',monta(ctx){const[l,a,b]=ctx.args,sel=l==='a'?a:b,out=l==='a'?b:a;
  return['Confronto com…',`<div class="ops">${S.D.L.filter(p=>p.name!==out).map(p=>`<button data-a="nv-rv" data-v="${l==='a'?e(p.name)+':'+e(b):e(a)+':'+e(p.name)}" aria-pressed="${p.name===sel}">${capa(p.name,38)}<span>${e(p.name)}</span><span class="s" style="flex:none">${p.rank}º</span></button>`).join('')}</div>`]}});
acao('nv-rv',v=>{nave.fecha();nave.troca('rival:'+v,true)});
acao('nv-mb',v=>nave.troca('rival:'+v));

function liga(el,ctx){const m=MS[ctx.rota];if(!m)return;const dz=el.querySelector('.nv-dz'),du=el.querySelector('[data-nv=duelos]'),lei=el.querySelector('#nv-dl');if(dz)dz.scrollLeft=dz.scrollWidth;
  // duelo a duelo: o dedo escolhe a coluna
  if(du){const cs=[...du.querySelectorAll('.nv-dc')];let at=cs.length-1;const mv=ev=>{if(ev.type==='pointermove'&&ev.pointerType==='mouse'&&!ev.buttons)return;const i=cs.findIndex(c=>{const r=c.getBoundingClientRect();return ev.clientX>=r.left&&ev.clientX<r.right});if(i<0||i===at)return;cs[at]?.classList.remove('nv-at');cs[at=i].classList.add('nv-at');lei.innerHTML=m.leit(i)};du.addEventListener('pointerdown',mv);du.addEventListener('pointermove',mv)}
  // todos contra todos: o dedo escolhe o quadrado
  const mt=el.querySelector('[data-nv=mat]'),ml=el.querySelector('#nv-ml'),mb=el.querySelector('#nv-mb');
  if(mt){let sel=null;const mv=ev=>{if(ev.type==='pointermove'&&ev.pointerType==='mouse'&&!ev.buttons)return;const c=ev.target.closest('.nv-mr i');if(!c||c===sel||c.classList.contains('nv-x'))return;const row=c.parentNode,i=[...mt.querySelectorAll('.nv-mr')].indexOf(row),j=[...row.children].indexOf(c)-1,p=m.L[i],q=m.L[j];if(!p||!q)return;
      sel?.classList.remove('nv-at');(sel=c).classList.add('nv-at');const z=m.P[p.name]?.[q.name];ml.innerHTML=z?`<b class="T">${z.v} a ${z.n-z.v}</b><span><span class="N" style="font-weight:700">${e(p.name)}</span> contra <span class="N" style="font-weight:700">${e(q.name)}</span><br>em ${pl(z.n,'bateria','baterias')} juntos</span>`:`<span>${e(p.name)} e ${e(q.name)} ainda não correram juntos.</span>`;
      if(mb)mb.innerHTML=z?`<button class="bt c nv-larga" style="margin-top:14px" data-a="nv-mb" data-v="${e(p.name)}:${e(q.name)}">${ic('troca')}Abrir ${e(p.name)} contra ${e(q.name)}</button>`:''};mt.addEventListener('pointerdown',mv);mt.addEventListener('pointermove',mv)}}

registra({rota:'rival',titulo:'Rivalidades',tipo:'tela',monta,liga,entrada:{secao:'pilotos',sub:'Dois pilotos, frente a frente',ordem:10},fotos:['rival','rival:Juca:Rodrigo','teste:rival']});
encaixa('piloto:rival',({p,rival})=>{const r=rival?.name||rival?.q?.name||rival?.nome||(typeof rival==='string'?rival:null);return p&&r?`<button class="bt g nv-larga" style="margin-top:6px" data-ir="rival:${e(p.name)}:${e(r)}">${ic('raio')}Confronto completo</button>`:''});
