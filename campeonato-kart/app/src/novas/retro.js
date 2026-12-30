// Retrospectiva do ano, por piloto, em cartões ('retro', 'retro:Nome', 'retro:Nome:3' abre no 4º cartão)
import{registra,acao,encaixa,S,e,ic,capa,av,cor,cores,pl,mil,num,tm,longa,carro,nave,aviso}from'../base.js';
import{cartoes}from'../resumo.js';
import{retro,apelido,ano,faltas,valeTitulo}from'./fonte.js';
import{tam,curto,fechada,medalha,nomeMed}from'./pecas.js';

const fu=n=>`<div class="fund" style="--fc:${cor(n)[0]}"><i></i></div>`;
const f1=v=>S.K.f1(v),f2=v=>S.K.f2(v);
// nome grande que cabe na largura do cartão (encolhe; se for comprido demais, quebra em duas linhas)
const grande=(n,max=27)=>{const g=tam(n,max,91);return`<div class="T N gde" style="${g.st}">${g.h}</div>`};
// quem ainda não correu (ou ninguém escolhido): diz isso e oferece a retrospectiva dos outros
function semCorrida(nome){const D=S.D,teste=S.temp==='teste',L=D.L.slice(0,18);
  if(!D.R.length)return[['am',`<div class="pn" style="margin-top:auto"><div class="T med">Ainda é cedo</div><div class="rev"><div class="T gde nv-rtit">Sem largada, sem história</div></div><p class="tx">A retrospectiva aparece depois da primeira bateria.</p></div>`]];
  return[['asf',`<div class="T med" style="color:#ffd500">${nome?'Ainda não correu':'Retrospectiva'}</div>${nome?grande(nome,22):'<div class="T gde nv-rtit">De quem?</div>'}<p class="tx">${nome?`${e(curto(nome))} ainda não largou ${teste?'na pré-temporada':'em '+ano()}. A retrospectiva aparece depois da primeira bateria.`:'Escolha um piloto para ver o ano dele em cartões.'}</p>
    <div class="T" style="font-size:30px;margin-top:auto;padding-top:14px">${nome?'Veja a de quem já correu':'Quem já correu'}</div><div class="nv-rqs${L.length>12?' nv-r3c':''}">${L.map(p=>`<button data-ir="retro:${e(p.name)}" aria-label="Retrospectiva de ${e(p.name)}">${capa(p.name,28)}<span>${e(curto(p.name))}</span></button>`).join('')}</div>`]]}
export function slides(nome){const D=S.D,K=S.K,r=D.P[nome]?retro(nome):null,p=D.P[nome];if(!r)return semCorrida(nome);
  // na retrospectiva de outra pessoa não se fala "você": vai o primeiro nome
  const meu=nome===S.eu,ele=e(curto(nome)),teste=S.temp==='teste',aberto=!teste&&valeTitulo()&&faltas().length>0,o=[],el0=K.elo(r.elo.inicio),el1=K.elo(r.elo.fim),c1=K.car(r.xp.fim),c0=K.car(r.xp.inicio),ap=apelido(nome),per=teste?'na pré-temporada':'no ano';
  // 1. capa
  o.push(['am',`${fu(nome)}<div class="nv-rcapa bate" style="--i:3">${av(p)}</div><div class="pn"><div class="T med">${teste?'A pré-temporada de':`O ${ano()} de`}</div><div class="rev">${grande(nome)}</div><p class="tx">${aberto?'A temporada ainda não acabou. Isto é o ano até aqui.':teste?'Duas baterias de verdade, em 5 de setembro de 2026.':'O ano inteiro em poucos cartões.'}</p></div>`]);
  // 2. números
  o.push(['',`<div class="T med" style="margin-top:6px">${meu?'Você girou':`${ele} girou`}</div><div class="T nv-rg" style="color:#ffd500">${num(r.voltas,'data-t="900"')}</div><div class="T med">${r.voltas===1?'volta':'voltas'}</div><p class="tx">${r.km?`${Number.isInteger(r.km)?mil(r.km):f1(r.km)} km de pista em ${pl(r.baterias,'bateria','baterias')}.`:`Em ${pl(r.baterias,'bateria','baterias')}.`}</p>
    <div class="nv-r3">${[[r.pontos,r.pontos===1?'ponto':'pontos'],[r.vitorias,r.vitorias===1?'vitória':'vitórias'],[r.podios,r.podios===1?'pódio':'pódios'],[r.pos+'º',teste?'na pré-temporada':'no campeonato']].map((x,i)=>`<div class="desl" style="--i:${i*3+3}"><b class="n">${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`]);
  // 3. melhor volta
  if(r.melhorVolta)o.push(['am',`${fu(nome)}<div style="margin-top:auto" class="pn"><div class="T med">${meu?'Sua volta mais rápida':'A volta mais rápida'}</div><div class="T gde bate" style="font-size:clamp(112px,38cqw,176px);letter-spacing:-.045em;transform-origin:0 50%">${tm(r.melhorVolta.tempo)}</div><p class="tx">${e(r.melhorVolta.titulo)}, ${longa(r.melhorVolta.data)}.${r.consistencia!=null?` Na média, ${meu?'você gira':`${ele} gira`} a ${f2(r.consistencia/1000)} s dela.`:''}</p></div><div style="margin:auto 0 0 auto">${capa(nome,150)}</div>`]);
  // 4. melhor corrida
  const mc=r.melhorCorrida;if(mc&&mc.pos)o.push(['asf',`<div class="T med">${meu?'Sua melhor bateria':'A melhor bateria'}</div><div class="T nv-rg bate" style="color:#ffd500">${mc.pos}<small>º</small></div><div class="pn nv-rpn"><div class="T" style="font-size:44px">${e(mc.titulo)}</div><p class="tx">${longa(mc.data)}${mc.de?`, entre ${mc.de} pilotos`:''}.</p></div>
    <div class="ms">${[mc.pontos?[`+${mc.pontos}`,mc.volta?'pontos, com a melhor volta':'pontos na conta']:null,mc.subiu>0?[`+${mc.subiu}`,`${mc.subiu===1?'posição':'posições'} sobre a bateria anterior`]:null,mc.ganhou>0?[`+${mc.ganhou}`,'de força no elo']:null].filter(Boolean).map((x,i)=>`<div class="desl nv-rl" style="--i:${i*3+4}"><b class="n">${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div><div class="nv-rsob">${capa(nome,150)}</div>`]);
  // 5. rival
  if(r.rival&&D.P[r.rival.nome]){const q=r.rival,cb=cor(q.nome)[0]===cor(nome)[0]?`--ca:${cor(q.nome)[1]};--cb:${cor(q.nome)[0]}`:cores(q.nome);o.push(['',`<div class="T med">${meu?'Seu rival':'O rival'} ${teste?'na pré-temporada':'do ano'}</div><div class="riv nv-rriv"><div class="l" style="${cores(nome)}">${capa(nome,116)}</div><div class="r" style="${cb}">${capa(q.nome,116)}</div><b class="T vs bate" style="--i:5">${q.frente} a ${q.n-q.frente}</b></div><div class="pn"><div class="rev">${grande(q.nome)}</div><p class="tx">Correram juntos ${pl(q.n,'vez','vezes')} e ${meu?'você':ele} chegou na frente em ${q.frente}. Em média, terminam a ${f1(q.distancia)} ${q.distancia<2?'posição':'posições'} um do outro.</p></div>`])}
  // 6. elo e carreira
  const dE=Math.round(r.elo.fim-r.elo.inicio),dX=Math.round(r.xp.fim-r.xp.inicio);
  o.push(['asf',`<div class="T med">${el1.i>el0.i?(meu?'Você subiu de elo':'Subiu de elo'):el1.i<el0.i?'O elo cobrou':'Elo mantido'}</div><div class="nv-relo">${el1.i!==el0.i?`<img src="img/h${el0.i}.webp" alt="${el0.name}" class="nv-de"><i>${ic('vai')}</i>`:''}<img src="img/h${el1.i}.webp" alt="${el1.name}" class="bate" style="--i:4"></div><div class="T" style="font-size:52px;margin-top:4px">${el1.i!==el0.i?`${el0.name} para ${el1.name}`:el1.name}</div><p class="tx">${mil(r.elo.fim)} de força${dE?`, ${dE>0?'+':'−'}${Math.abs(dE)} ${per}`:''}. O pico foi ${mil(r.elo.pico)}.</p>
    <div class="nv-rcar"><div class="carro ${c1.i<4?'kart':''}"><img src="${carro(c1.i)}" alt=""></div><b class="T">${c1.name}</b><span>${mil(r.xp.fim)} XP na carreira${dX>0&&dX<r.xp.fim?`, ${mil(dX)} ganhos ${per}`:''}${c1.i>c0.i?`. Saiu do ${c0.name}.`:''}</span></div>`]);
  // 7. medalhas
  const md=r.medalhas||[];if(md.length){const tot=md.reduce((a,m)=>a+m.n,0);o.push(['',`<div class="T" style="font-size:150px;line-height:.76;color:#ffd500;margin-top:14px">${num(tot)}</div><div class="T med" style="margin-top:8px">${tot===1?'medalha':'medalhas'} ${per}</div><p class="tx">${pl(md.length,'conquista diferente','conquistas diferentes')}. As de nível mais alto:</p><div class="ms">${md.map(m=>[m,K.ALL.find(x=>x.id===m.id)]).filter(q=>q[1]).slice(0,4).map(([m,b],i)=>{const f=fechada(b); // secreta que quem olha ainda não ganhou: medalha fechada, sem nome, desenho, nível nem motivo
      return`<div class="desl" style="--i:${i*3+4}">${medalha(b,Math.max(0,m.nivel),p.c[b.id],true)}<span><b class="T">${nomeMed(b)}</b>${f?`${ele} já descobriu`:`${m.n}× ${per}, nível ${Math.max(0,m.nivel)+1}`}</span></div>`}).join('')}</div>`])}
  // 8. o título bem-humorado
  if(ap)o.push(['am',`${fu(nome)}<div class="nv-rcapa nv-peq bate" style="--i:3">${capa(nome,200)}</div><div class="pn"><div class="T med">${meu?'Seu título':'O título'} ${teste?'da pré-temporada':'do ano'}</div><div class="rev"><div class="T gde nv-rtit">${ap.titulo}</div></div><p class="tx">${ap.texto}</p></div>`]);
  // 9. card para mandar
  o.push(['asf',`<div class="T med">Para mandar no grupo</div><div class="nv-rcard" data-nome="${e(nome)}"><i></i></div><div class="bts" style="margin-top:auto;padding-top:12px"><button class="bt a" data-a="nv-rcard" data-v="${e(nome)}">${ic('manda')}Salvar ou mandar</button><button class="bt g" data-ir="piloto:${e(nome)}">Ficha</button></div>`]);
  return o}

// card 1080 x 1350, no mesmo traço do card da bateria
const img=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
export async function desenha(nome){const K=S.K,r=retro(nome),ap=apelido(nome);if(!r)return null;try{await Promise.all(['italic 900 80px b-ec','700 40px b-ec','600 34px b-s'].map(f=>document.fonts.load(f)))}catch(_){}
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),t=(s,X,Y,f,co='#000',al='left')=>{x.font=f;x.fillStyle=co;x.textAlign=al;x.fillText(s,X,Y)},I=n=>`italic 900 ${n}px b-ec`,R=n=>`750 ${n}px b-ec`,Sx=n=>`600 ${n}px b-s`,k=cor(nome);
  const pol=(co,...p)=>{x.fillStyle=co;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
  x.fillStyle='#ffd500';x.fillRect(0,0,1080,1350);pol(k[0],[640,0],[1080,0],[1080,640],[504,640]);pol(k[1],[640,0],[676,0],[540,640],[504,640]);
  t(S.temp==='teste'?'Pré-temporada':'Retrospectiva',56,140,I(104));t(S.temp==='teste'?'5 de setembro de 2026':ano(),60,236,I(96));
  const h=await img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(K.helm(nome,460)));if(h)x.drawImage(h,580,120,460,432);
  pol('#fff',[0,440],[1000,440],[952,650],[0,650]);x.font=I(230);const nw=x.measureText(nome.toUpperCase()).width,sz=nw>860?230*860/nw:230;t(nome.toUpperCase(),50,616,I(sz));
  x.fillStyle='#000';x.fillRect(0,650,1080,700);
  const st=[[r.pos+'º','no campeonato'],[String(r.pontos),r.pontos===1?'ponto':'pontos'],[String(r.vitorias),r.vitorias===1?'vitória':'vitórias'],[String(r.podios),r.podios===1?'pódio':'pódios']];
  st.forEach((q,i)=>{const X=56+i*250;t(q[0],X,790,R(118),i?'#fff':'#ffd500');t(q[1],X+2,838,Sx(30),'#b4bac3')});
  x.fillStyle='#ffffff2b';x.fillRect(56,880,968,2);
  const l2=[[r.melhorVolta?tm(r.melhorVolta.tempo):'–','melhor volta'],[mil(r.voltas),r.voltas===1?'volta':'voltas'],[K.elo(r.elo.fim).name,'elo'],[K.car(r.xp.fim).name,'carreira']];
  l2.forEach((q,i)=>{const X=56+(i%2)*500,Y=968+Math.floor(i/2)*128;t(q[0],X,Y,I(76),'#fff');t(q[1],X+2,Y+40,Sx(30),'#b4bac3')});
  if(ap){pol('#ffd500',[0,1196],[1080,1196],[1080,1290],[0,1290]);x.font=I(64);const w=x.measureText(ap.titulo).width;t(ap.titulo,56,1266,I(w>960?64*960/w:64))}
  t(S.ex?'Temporada de exemplo, dados simulados':'Campeonato de kart, Várzea Grande',56,1330,Sx(26),'#b4bac3');return c}
const cache=new Map();
const cardDe=n=>{const k=n+'|'+S.temp+'|'+S.D.R.length;if(!cache.has(k)){cache.clear();cache.set(k,desenha(n))}return cache.get(k)};
acao('nv-rcard',async(nome,b)=>{b.disabled=true;try{const c=await cardDe(nome);if(c)nave.card(c,`retrospectiva-${ano()}-${nome.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.jpg`)}catch(er){aviso('Não consegui montar o card agora.',1)}b.disabled=false});

registra({rota:'retro',titulo:'Retrospectiva',tipo:'cheia',
  // sem nome na rota: a de quem disse "Eu sou". Quem não correu vê isso dito, nunca a retrospectiva de outra pessoa
  monta(ctx){const nome=ctx.args[0]||S.eu||'',L=slides(nome);return cartoes(L,{titulo:nome?`Retrospectiva de ${curto(nome)}`:'Retrospectiva',comeco:Math.min(+ctx.args[1]||0,L.length-1),tempo:6200})},
  // o último cartão mostra a prévia do card: desenha quando ele entra
  liga(el){const poe=async box=>{if(box.dataset.ok)return;box.dataset.ok=1;const c=await cardDe(box.dataset.nome);if(!c||!box.isConnected)return;const im=new Image();im.alt='Card da retrospectiva de '+box.dataset.nome;im.src=c.toDataURL('image/jpeg',.86);box.replaceChildren(im)},ve=()=>el.querySelectorAll('.nv-rcard').forEach(poe);
    const mo=new MutationObserver(ve);mo.observe(el,{childList:true,subtree:true});ve();return()=>mo.disconnect()},
  entrada:{secao:'pilotos',sub:'Seu ano em cartões',ordem:20},
  fotos:['retro:Mauro','retro:Mauro:1','retro:Mauro:2','retro:Mauro:3','retro:Mauro:4','retro:Mauro:5','retro:Mauro:6','retro:Mauro:7','retro:Mauro:8','retro:Vagner:1','retro:Vagner:7','retro:Ninguem','anon:retro','teste:retro:Ramon']});
encaixa('piloto:fim',({p})=>p?.runs?.length?`<section class="bk am nv-rchama"><h2>O ${S.temp==='teste'?'2026':'ano'} de <span class="N">${e(p.name)}</span></h2><p class="s">Voltas, melhor bateria, rival, elo, medalhas e um título de zoeira, em cartões.</p><button class="bt" style="margin-top:14px" data-ir="retro:${e(p.name)}">${ic('play')}Ver a retrospectiva</button></section>`:'');
