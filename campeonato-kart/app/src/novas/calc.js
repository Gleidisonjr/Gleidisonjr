// Cálculos das telas novas. Funções puras: recebem D (temporada), K (motor) e as regras; não tocam em tela.
// Formatos de saída iguais aos de NUCLEO.analises (NOTAS_APP.md), para o núcleo poder assumir sem mexer nas telas.
const soma=a=>a.reduce((x,y)=>x+y,0);
const rk=x=>x?.pos??99;

// ───────────── TÍTULO: pontos por semestre, descarte, máximo e mínimo, "campeão se…"
// total oficial de uma lista de semestres {sem:[pontos por bateria]}
export const total=(H,R)=>{let t=0;for(const s in H){const v=H[s];t+=soma(v);if(v.length>=(R.min??4)&&R.discard)t-=soma([...v].sort((a,b)=>a-b).slice(0,R.discard))}return t};
const mais=(H,extra)=>{const o={};for(const s in H)o[s]=[...H[s]];extra.forEach(([s,p])=>(o[s]??=[]).push(p));return o};
// baterias que faltam: [{etapa, bat, date, sem, rot}]
export function faltam(D,K,R,fut,hoje){const n=Math.max(0,(R.etapas||0)-D.R.length),o=[];if(!n)return o;
  const ult=D.R[D.R.length-1],m=ult&&/Etapa (\d+)/i.exec(ult.title||''),porDia=2;let et=m?+m[1]:0,d0=ult?.date||hoje||'';
  const dias=(fut||[]).filter(f=>f.date>d0);let i=0,usadas=ult?D.R.filter(r=>r.date===ult.date).length:porDia;
  // se o último dia teve só uma bateria lançada, a segunda ainda falta
  if(ult&&usadas<porDia&&m)for(let b=usadas+1;b<=porDia&&o.length<n;b++)o.push({etapa:et,bat:b,date:ult.date});
  while(o.length<n){const f=dias[i++],date=f?.date||o[o.length-1]?.date||d0;et=f?.etapa||et+1;for(let b=1;b<=porDia&&o.length<n;b++)o.push({etapa:et,bat:b,date})}
  o.forEach(x=>{x.sem=x.date?K.half(x.date):'x';x.rot=`Etapa ${x.etapa}, bateria ${x.bat}`});return o}
// sim=[{ordem:[nomes do 1º em diante], volta:nome|null}] para as primeiras baterias de F
export function titulo(D,K,R,F,sim=[],raso){
  const tab=R.points||[],bv=R.best||0,topo=(tab[0]||0)+bv,vice=(tab[1]||0)+bv,U=Math.max(0,F.length-sim.length),ab=F.slice(sim.length);
  const L=D.L.map(p=>{const H={},w=[];D.R.forEach(r=>{const x=p.runs.find(u=>u.r===r)?.x;(H[K.half(r.date)]??=[]).push(x?.p||0);if(x?.pos)w[x.pos]=(w[x.pos]||0)+1});
    const ex=[];let ganho=0;sim.forEach((b,i)=>{const k=b.ordem.indexOf(p.name),v=k<0?0:(tab[k]||0)+(b.volta===p.name?bv:0);ex.push([F[i].sem,v]);if(k>=0)w[k+1]=(w[k+1]||0)+1});
    const Hs=mais(H,ex),pontos=total(Hs,R);return{nome:p.name,p,antes:p.tot,posAntes:p.rank,H:Hs,w,pontos,ganho:pontos-p.tot,
      max:total(mais(Hs,ab.map(f=>[f.sem,topo])),R),min:total(mais(Hs,ab.map(f=>[f.sem,0])),R)}});
  L.sort((a,b)=>{let d=b.pontos-a.pontos;for(let i=1;!d&&i<21;i++)d=(b.w[i]||0)-(a.w[i]||0);return d||a.nome.localeCompare(b.nome)});L.forEach((l,i)=>l.pos=i+1);
  // vivo = vencendo tudo o que falta, passa o mínimo garantido de todos os outros (com o desempate oficial: vitórias, 2ºs…, nome), igual ao núcleo
  const ganha=(a,b)=>{let d=a.t-b.t;for(let i=1;!d&&i<21;i++)d=(a.w[i]||0)-(b.w[i]||0);return d||b.nome.localeCompare(a.nome)};
  const piso=Math.max(0,...L.map(l=>l.min));L.forEach(l=>{const w=[...l.w];w[1]=(w[1]||0)+U;l.vivo=L.every(y=>y===l||ganha({t:l.max,w,nome:l.nome},{t:y.min,w:y.w,nome:y.nome})>0);l.atras=L[0]?L[0].pontos-l.pontos:0});
  const lid=L[0],o={restantes:F.length,abertas:U,simuladas:sim.length,maxBateria:topo,emJogo:topo*U,linhas:L,decidido:false,campeao:null,se:null,piso};
  if(!lid||!D.R.length&&!sim.length)return o;
  const outros=L.slice(1),com=(l,ex)=>total(mais(l.H,ex),R);
  if(!U){o.decidido=true;o.campeao=lid.nome;o.se={tipo:'campeao',nome:lid.nome,margem:outros[0]?lid.pontos-outros[0].pontos:0,vice:outros[0]?.nome||null};return o}
  const vivos=L.filter(l=>l.vivo).map(l=>l.nome);
  if(vivos.length===1){o.decidido=true;o.campeao=vivos[0];o.se={tipo:'antecipado',nome:vivos[0],sobra:U,vice:L.find(l=>l.nome!==vivos[0])?.nome||null};return o}
  if(raso)return o;
  const rival=[...outros].sort((a,b)=>b.max-a.max)[0];
  if(U===1){const s=ab[0].sem,n=Math.max(L.length,tab.length);let pos=0;
    for(let q=1;q<=n+1;q++){const lt=com(lid,[[s,q>n?0:tab[q-1]||0]]);if(outros.every(y=>com(y,[[s,q===1?vice:topo]])<lt))pos=q;else break}
    // o que o rival precisa: vencer (com ou sem a melhor volta) e o líder chegar de q.º para trás
    let precisa=null;for(const comVolta of[false,true]){const rt=com(rival,[[s,(tab[0]||0)+(comVolta?bv:0)]]);for(let q=2;q<=n+1;q++)if(com(lid,[[s,q>n?0:(tab[q-1]||0)+(comVolta?0:bv)]])<rt){precisa={comVolta,q:q>n?null:q};break}if(precisa&&!outros.every(y=>y===rival||com(y,[[s,vice]])<rt))precisa=null;if(precisa)break}
    o.se={tipo:'ultima',lider:lid.nome,pos:pos>n?n:pos,folga:pos>n,rival:rival.nome,precisa,vivos,em:ab[0]};return o}
  // quantas vitórias bastam, sem depender de ninguém (pior caso: rivais em 2º com a melhor volta nessas, vencendo as outras)
  let k=null;for(let q=1;q<=U&&k==null;q++){const ok=[ab.slice(0,q),ab.slice(U-q)].every(g=>{const lt=com(lid,ab.map(f=>[f.sem,g.includes(f)?tab[0]||0:0]));return outros.every(y=>com(y,ab.map(f=>[f.sem,g.includes(f)?vice:topo]))<lt)});if(ok)k=q}
  // a bateria mais cedo em que a conta pode fechar: o líder vence sozinho, com a melhor volta, até ninguém mais alcançar
  let cedo=null;for(let j=1;j<=U&&!cedo;j++)if(titulo(D,K,R,F,[...sim,...Array.from({length:j},()=>({ordem:[lid.nome],volta:lid.nome}))],true).decidido)cedo={...ab[j-1],n:j};
  o.se={tipo:'vitorias',lider:lid.nome,k,de:U,cedo,vivos,rival:rival.nome,dif:lid.pontos-rival.pontos};return o}

// total oficial depois de cada bateria (mesma regra do ranking: descarte por semestre quando o semestre tem o mínimo de baterias)
export function acumulado(D,K,R,p){const H={};return D.R.map(r=>{(H[K.half(r.date)]??=[]).push(p.runs.find(u=>u.r===r)?.x.p||0);return total(H,R)})}

// ───────────── CONFRONTO DIRETO e FREGUESIA
export function confronto(D,K,na,nb){const A=D.P[na],B=D.P[nb];if(!A||!B)return null;const z=n=>({nome:n,frente:0,volta:0,ritmo:0,regular:0,largada:0,vitorias:0,podios:0,pontos:0}),a=z(na),b=z(nb),duelos=[],dv=[];let empates=0;
  A.runs.forEach(u=>{const v=B.runs.find(k=>k.r===u.r);if(!v)return;const x=u.x,y=v.x,lado=(p,q,c)=>{if(p==null||q==null||p===q)return;(p<q?a:b)[c]++};
    const vence=rk(x)<rk(y)?na:rk(x)>rk(y)?nb:null;if(vence===na)a.frente++;else if(vence===nb)b.frente++;else empates++;
    lado(x.best,y.best,'volta');lado(K.pace(x),K.pace(y),'ritmo');lado(x.gap,y.gap,'regular');lado(x.grid,y.grid,'largada');
    [[a,x],[b,y]].forEach(([s,q])=>{if(q.pos===1)s.vitorias++;if(q.pos&&q.pos<4)s.podios++;s.pontos+=q.p||0});if(x.best&&y.best)dv.push(x.best-y.best);
    const lad=q=>({pos:q.pos,best:q.best,ritmo:K.pace(q),grid:q.grid??null,p:q.p});duelos.push({id:u.r.id,titulo:u.r.title,data:u.r.date,vence,a:lad(x),b:lad(y)})});
  let seq=null;for(let i=duelos.length-1;i>=0;i--){const v=duelos[i].vence;if(!v||seq&&v!==seq.nome)break;seq=seq?{nome:v,n:seq.n+1}:{nome:v,n:1}}
  return{n:duelos.length,empates,a,b,difVolta:dv.length?soma(dv)/dv.length:null,sequencia:seq&&seq.n>1?seq:null,duelos}}
// todos os pares: M[a][b] = {n, v} (v = vezes que a chegou na frente de b)
export function pares(D){const M={};D.L.forEach(p=>{M[p.name]={}});D.R.forEach(r=>r.xs.forEach(x=>r.xs.forEach(y=>{if(x===y)return;const c=M[x.who][y.who]??={n:0,v:0};c.n++;if(rk(x)<rk(y))c.v++})));return M}
export function freguesia(D,min=3){const M=pares(D),o=[];D.L.forEach((p,i)=>D.L.slice(i+1).forEach(q=>{const c=M[p.name][q.name],d=M[q.name][p.name];if(!c||c.n<min)return;const v=c.v,x=d.v;if(v===x)return;o.push(v>x?{dono:p.name,fregues:q.name,n:c.n,v,d:x}:{dono:q.name,fregues:p.name,n:c.n,v:x,d:v})}));
  return o.sort((a,b)=>(b.v-b.d)/b.n-(a.v-a.d)/a.n||b.n-a.n)}

// ───────────── EFEITO DO KART
export function karts(D,K){const am=k=>k.uses<4||k.pil<2?'pouca':k.uses<8||k.pil<4?'media':'boa',fmt=(k,mod)=>{const m=/^(.*) (\S+)$/.exec(k.k);return{kart:k.k,modelo:mod?k.k:m?m[1]:'',n:mod?null:m?m[2]:k.k,efeito:k.eff,usos:k.uses,pilotos:k.pil,amostra:am(k)}};
  const ks=K.karts(D,x=>x.n&&x.model?x.model+' '+x.n:x.n?String(x.n):null),ef={};ks.forEach(k=>ef[k.k]=k.eff);
  const sorte=D.L.map(p=>{const v=p.runs.map(u=>ef[u.x.n&&u.x.model?u.x.model+' '+u.x.n:String(u.x.n||'')]).filter(q=>q!=null);return{nome:p.name,efeito:v.length?soma(v)/v.length:null,usos:v.length}}).filter(s=>s.efeito!=null).sort((a,b)=>a.efeito-b.efeito);
  return{karts:ks.map(k=>fmt(k)),modelos:K.karts(D,x=>x.model||null).map(k=>fmt(k,1)),sorte}}

// ───────────── RECORDES e HALL (Ds = temporadas a somar: [{id, nome, D}], em ordem de tempo)
const corridas=Ds=>Ds.flatMap(t=>t.D.R.map(r=>({r,t}))).sort((a,b)=>(a.r.date+a.r.start).localeCompare(b.r.date+b.r.start));
export function recordes(Ds){const all=corridas(Ds),pistas={};
  all.forEach(({r,t})=>{const P=pistas[r.track||'Pista']??={pista:r.track||'Pista',v:[],evolucao:[],quase:[],rec:null};
    const ok=r.xs.filter(x=>x.best).sort((a,b)=>a.best-b.best),ant=P.rec;
    ok.forEach((x,i)=>{const it={nome:x.who,tempo:x.best,corrida:r.id,titulo:r.title,data:r.date,kart:x.n,modelo:x.model,temporada:t.id,tnome:t.nome};P.v.push(it);
      if(ant!=null&&x.best>=ant&&x.best-ant<=300)P.quase.push({...it,falta:x.best-ant,alvo:ant});
      if(!i&&(ant==null||x.best<ant)){P.evolucao.push({...it,baixou:ant==null?null:ant-x.best});P.rec=x.best}})});
  const out=Object.values(pistas).map(P=>{const v=P.v.sort((a,b)=>a.tempo-b.tempo),um=(f)=>{const s=new Set();return v.filter(x=>{const k=f(x);if(k==null||s.has(k))return false;s.add(k);return true})};
    return{pista:P.pista,top:um(x=>x.nome),voltas:v.slice(0,10),porKart:um(x=>x.kart?(x.modelo||'')+' '+x.kart:null),porModelo:um(x=>x.modelo||null),porTemporada:um(x=>x.temporada),evolucao:P.evolucao,quase:P.quase.sort((a,b)=>a.falta-b.falta).slice(0,5),total:v.length}}).sort((a,b)=>b.total-a.total);
  return{pistas:out,...lideres(Ds)}}
// recordistas: listas [{nome,n}] do maior para o menor
export function lideres(Ds){const all=corridas(Ds),P={},g=n=>P[n]??={nome:n,v:0,p:0,f:0,b:0,sv:0,sp:0,msv:0,msp:0};
  all.forEach(({r})=>r.xs.forEach(x=>{const s=g(x.who);s.b++;if(x.pos===1)s.v++;if(x.pos&&x.pos<4)s.p++;if(r.f===x)s.f++;s.sv=x.pos===1?s.sv+1:0;s.sp=x.pos&&x.pos<4?s.sp+1:0;s.msv=Math.max(s.msv,s.sv);s.msp=Math.max(s.msp,s.sp)}));
  const L=Object.values(P),top=k=>L.filter(s=>s[k]>0).sort((a,b)=>b[k]-a[k]||b.v-a.v||b.p-a.p).map(s=>({nome:s.nome,n:s[k]}));
  return{vitorias:top('v'),podios:top('p'),voltasRapidas:top('f'),baterias:top('b'),seqVitorias:top('msv').filter(s=>s.n>1),seqPodios:top('msp').filter(s=>s.n>1)}}
// campeões por semestre (D.champs), do ano (temporada fechada) e a disputa em andamento
export function hall(Ds,K,atual,hoje,R){const campeoes=[];let emDisputa=null;
  Ds.forEach(t=>{const D=t.D;if(!D.R.length||t.semTitulo)return;const ano=D.R[0].date.slice(0,4),fim=t.fechada??(t.id!==atual||(!!R?.etapas&&D.R.length>=R.etapas));
    (D.champs||[]).forEach(c=>campeoes.push({temporada:t.id,tnome:t.nome,ano,semestre:+c.s.slice(-1),nome:c.name,pontos:c.pts,baterias:c.races}));
    if(fim&&D.L[0])campeoes.push({temporada:t.id,tnome:t.nome,ano,semestre:null,nome:D.L[0].name,pontos:D.L[0].tot,baterias:D.R.length});
    else if(t.id===atual&&D.L[0]){const s=K.half(hoje||D.R[D.R.length-1].date),rs=D.R.filter(r=>K.half(r.date)===s),o=[...D.L].sort((a,b)=>(b.half?.[s]||0)-(a.half?.[s]||0));
      emDisputa={temporada:t.id,tnome:t.nome,ano,semestre:+s.slice(-1),baterias:rs.length,lider:rs.length?o[0].name:null,pontos:rs.length?o[0].half[s]||0:0,vice:rs.length&&o[1]?o[1].name:null,vantagem:rs.length&&o[1]?(o[0].half[s]||0)-(o[1].half[s]||0):0,
        anual:{lider:D.L[0].name,pontos:D.L[0].tot,vice:D.L[1]?.name||null,vantagem:D.L[1]?D.L[0].tot-D.L[1].tot:0,baterias:D.R.length,faltam:Math.max(0,(R?.etapas||0)-D.R.length)}}}});
  return{campeoes:campeoes.reverse(),emDisputa,lideres:lideres(Ds)}}

// ───────────── RETROSPECTIVA
export function retro(D,K,nome,temporada){const p=D.P[nome];if(!p||!p.runs.length)return null;const runs=p.runs,ids=new Set(runs.map(u=>u.r.id));
  const voltas=soma(runs.map(u=>u.x.laps||0)),km=soma(runs.map(u=>(u.x.laps||0)*(+(/(\d+)\s*m/.exec(u.r.track||'')||[0,1000])[1])))/1000;
  const mv=runs.filter(u=>u.x.best).sort((a,b)=>a.x.best-b.x.best)[0],ant=u=>{const i=runs.indexOf(u);return i>0?runs[i-1]:null};
  // melhor corrida: melhor posição; no empate, a que mais pontuou e a que mais subiu sobre a anterior
  const mc=[...runs].filter(u=>u.x.pos).sort((a,b)=>a.x.pos-b.x.pos||b.x.p-a.x.p||((rk(ant(b)?.x)-b.x.pos)-(rk(ant(a)?.x)-a.x.pos))||b.r.xs.length-a.r.xs.length)[0];
  const rv=K.rival(D,p),curva=D.R.filter(r=>p.eh[r.id]!=null).map(r=>({corrida:r.id,v:p.eh[r.id]})),e0=eloAntes(p,ids);
  const med=K.ALL.map(b=>{const n=(p.got[b.id]||[]).filter(id=>ids.has(id)).length;return{id:b.id,n,nivel:K.lv(b,p.c[b.id])}}).filter(m=>m.n).sort((a,b)=>b.nivel-a.nivel||b.n-a.n);
  let sp=0,msp=0;runs.forEach(u=>{sp=u.x.pos&&u.x.pos<4?sp+1:0;msp=Math.max(msp,sp)});
  const xpFim=p.xp??0,xpIni=Math.max(0,xpFim-xpGanho(K,p,ids));
  return{nome,temporada,baterias:runs.length,voltas,km,pontos:p.tot,pos:p.rank,vitorias:p.at(1),podios:p.pod,
    melhorVolta:mv?{tempo:mv.x.best,corrida:mv.r.id,titulo:mv.r.title,data:mv.r.date}:null,
    melhorCorrida:mc?{corrida:mc.r.id,titulo:mc.r.title,data:mc.r.date,pos:mc.x.pos,ganhou:ant(mc)?.x.pos?ant(mc).x.pos-mc.x.pos:0,pontos:mc.x.p,de:mc.r.xs.length}:null,
    rival:rv?{nome:rv.q.name,n:rv.n,frente:rv.w,distancia:rv.m}:null,
    elo:{inicio:e0,fim:p.elo,pico:Math.max(e0,...curva.map(c=>c.v)),curva},xp:{inicio:xpIni,fim:xpFim},medalhas:med,consistencia:p.gap,seqPodios:msp}}
// força antes da primeira bateria da temporada: o valor anterior na ordem da carreira (p.eh guarda a força depois de cada bateria), ou 1.000
function eloAntes(p,ids){const ks=Object.keys(p.eh),i=ks.findIndex(k=>ids.has(k));return i>0?p.eh[ks[i-1]]:1000}
// XP ganho nesta temporada: 50 por bateria, 3 por ponto da tabela fixa e 20 por nível de medalha subido com as baterias dela
function xpGanho(K,p,ids){const T=[25,18,15,12,10,8,6,4,2,1];return p.runs.length*50+soma(p.runs.map(u=>u.x.pos?(T[u.x.pos-1]||0)+(u.x.delta===0?1:0):0))*3+soma(K.ALL.map(b=>{const c=p.c[b.id]||0,n=(p.got[b.id]||[]).filter(id=>ids.has(id)).length;return(K.lv(b,c)-K.lv(b,c-n))*20}))}
// "título" bem-humorado: a primeira regra em que o piloto se destaca no grupo (sempre um fato dos dados)
export function apelido(D,K,nome,teste){const p=D.P[nome];if(!p)return null;const N=D.R.length,ids=new Set(D.R.map(r=>r.id)),md=v=>v.length?soma(v)/v.length:null,vz=(n,a,b)=>n+' '+(n===1?a:b),tm=v=>K.tm(v).replace('.',',');
  const st=q=>{const pos=q.runs.map(u=>u.x.pos).filter(Boolean),m=md(pos),h=pos.length>>1;
    return{n:q.runs.length,vit:q.at(1),vice:q.at(2),quarto:q.at(4),fast:q.runs.filter(u=>u.fast).length,nc:q.runs.filter(u=>!u.x.pos).length,pen:q.runs.filter(u=>u.x.pen>0).length,falta:N-q.runs.length,ult:q.runs.filter(u=>u.last).length,pod:q.pod,best:q.best,gap:q.gap,
      osc:pos.length>3?Math.sqrt(soma(pos.map(v=>(v-m)**2))/pos.length):null,reg:q.gap!=null&&q.runs.length>3?-q.gap:null,sobe:pos.length>=6?md(pos.slice(0,h))-md(pos.slice(-h)):null,
      gig:(q.got?.gigante||[]).filter(id=>ids.has(id)).length,meio:q.runs.filter(u=>u.x.pos&&u.x.pos>3&&u.x.pos<=Math.ceil(u.r.xs.length*.7)).length}};
  const eu=st(p),G=D.L.filter(q=>q!==p).map(st),mx=k=>Math.max(-Infinity,...G.map(g=>g[k]??-Infinity)),so=(k,min=1)=>eu[k]!=null&&eu[k]>=min&&eu[k]>mx(k),co=(k,min=1)=>eu[k]!=null&&eu[k]>=min&&eu[k]>=mx(k),um=N<4?1:2;
  const R=[
    ['vit','Dono do degrau mais alto',()=>so('vit',um)&&`${vz(eu.vit,'vitória','vitórias')} em ${vz(eu.n,'bateria','baterias')}. Ninguém venceu mais.`],
    ['vice','Vice de carteirinha',()=>so('vice',2)&&`${eu.vice} segundos lugares. Sempre quase.`],
    ['quarto','Sócio da trave',()=>so('quarto',2)&&`${eu.quarto} quartos lugares, colado no pódio.`],
    ['ult','Guardião da lanterna',()=>so('ult',2)&&`Fechou a fila ${vz(eu.ult,'vez','vezes')}. Alguém tem de apagar a luz.`],
    ['nc','Amigo da brita',()=>so('nc',um)&&`${vz(eu.nc,'bateria','baterias')} sem completar 75% das voltas.`],
    ['pen','Barbeiro oficial',()=>so('pen',um)&&`${vz(eu.pen,'punição','punições')}. O grupo agradece o espetáculo.`],
    ['uma','Uma volta só',()=>so('gap',4000)&&`Na média, girou a ${K.f2(eu.gap/1000)} s da própria melhor volta.`],
    ['fast','Rei da volta voadora',()=>so('fast',2)&&`Fez a melhor volta em ${eu.fast} baterias. Ninguém fez mais.`],
    ['rec','Dono do recorde',()=>eu.best!=null&&G.every(g=>g.best==null||eu.best<g.best)&&`Fez a volta mais rápida ${teste?'da pré-temporada':'do ano'}: ${tm(eu.best)}.`],
    ['falta','Turista',()=>N>=4&&co('falta',3)&&(eu.pod/eu.n>=.5?['Turista de luxo',`Faltou a ${eu.falta} baterias e, quando veio, foi ao pódio em ${eu.pod} de ${eu.n}.`]:`Faltou a ${eu.falta} baterias. Quando vem, vem passear.`)],
    ['pod','Figurinha do pódio',()=>so('pod',2)&&`${eu.pod} pódios em ${vz(eu.n,'bateria','baterias')}. Já sabem onde ele fica na foto.`],
    ['gig','Caça-líder',()=>so('gig',2)&&`Chegou ${eu.gig} vezes na frente de quem liderava o campeonato.`],
    ['sobe','Em ascensão',()=>so('sobe',.8)&&`Na segunda metade das suas baterias, chegou em média ${K.f1(eu.sobe)} ${eu.sobe<2?'posição':'posições'} mais à frente.`],
    ['osc','Montanha-russa',()=>so('osc',1.5)&&'Ninguém varia tanto de posição de uma bateria para outra.'],
    ['reg','Reloginho',()=>N>=4&&so('reg',-Infinity)&&`O mais regular do grupo: média a ${K.f2(eu.gap/1000)} s da própria melhor volta.`],
    ['meio','Senhor meiuca',()=>so('meio',3)&&`${eu.meio} chegadas no meio do pelotão. Nem lá, nem cá.`],
    ['pres','Cadeira cativa',()=>N>=4&&eu.falta===0&&`Correu todas as ${N} baterias. Presença de chamada.`]];
  for(const[id,t,f]of R){const r=f();if(r)return Array.isArray(r)?{id,titulo:r[0],texto:r[1]}:{id,titulo:t,texto:r}}
  return{id:'pelotao',titulo:'Peça do pelotão',texto:`${vz(eu.n,'bateria','baterias')} ${teste?'na pré-temporada':'no ano'}, sempre na disputa.`}}

// ───────────── VOTOS de exemplo (só para a temporada simulada, quando o núcleo não responde)
export function votosExemplo(D,r,eu){const seed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=Math.imul(h^h>>>15,2246822507)>>>0;h=Math.imul(h^h>>>13,3266489909)>>>0;return((h^=h>>>16)>>>0)/4294967296}},rnd=seed('v'+r.id);
  const ant=D.R[r.i-1],peso=x=>{if(!x.pos)return.2;const a=ant?.xs.find(q=>q.who===x.who),sub=a?.pos?Math.max(0,a.pos-x.pos):0;return(x.pos===1?3:x.pos<4?1.6:.6)+sub*1.2+(r.f===x?1.2:0)},n={};
  D.L.forEach(v=>{if(v.name===eu)return;const c=r.xs.filter(x=>x.who!==v.name),t=soma(c.map(peso));let q=rnd()*t;for(const x of c){q-=peso(x);if(q<=0){n[x.who]=(n[x.who]||0)+1;break}}});
  return Object.entries(n).map(([nome,k])=>({nome,n:k})).sort((a,b)=>b.n-a.n||a.nome.localeCompare(b.nome))}
